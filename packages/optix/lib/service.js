/**
 * The companion ftx-mcp service: report it, and start it the first time Optix bridge work needs it.
 *
 * Two things answer on this machine, and they are not the same:
 *
 * - the **bridge** on `:8768`, a C# NetLogic that runs inside Studio. Every `optix_*` authoring call goes
 *   here, and it need not know this module exists;
 * - the **service**, a Python process registered as the `ftx-mcp` scheduled task (HTTP `:8765`, MCP `:8766`),
 *   which owns the half of the work the bridge cannot do: CDP capture, save automation, emulator runs,
 *   OCR and the native screenshot path.
 *
 * An agent cannot tell those apart from an error message, so it does the human thing: it reads "Bridge
 * unavailable" and starts guessing about Studio. Measured on 2026-11-30 - one working session began with
 * the service simply not running, and the first ten minutes went into diagnosing a bridge that was fine.
 *
 * The owner's rule is the behaviour encoded here: **no always-on autostart** (nothing at logon, nothing on
 * a status read) - instead, when Optix bridge work actually happens, check the service, and if it is not
 * running, start it and continue. `optix_status` reports; only a bridge call starts.
 *
 * What it never does: install anything, rewrite the scheduled task (`Start-ScheduledTask` only, so a task
 * registered from an elevated shell cannot fail with `0x80070005`), enable an autostart trigger, or touch
 * Studio. Every command string is a fixed ASCII literal with one validated task name in it.
 *
 * @module
 */
import { spawn } from "node:child_process";
import { access } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

/** The scheduled task that owns the service (bootstrap/_common.ps1: `$Script:FtxTaskName`). */
export const SERVICE_TASK = "ftx-mcp";

/** The scheduled task that owns the headless CDP browser (bootstrap/_common.ps1: `$Script:FtxCdpTaskName`). */
export const SERVICE_CHROME_TASK = "ftx-mcp-chrome-cdp";

/** The CDP endpoint the service's chrome task publishes. */
export const SERVICE_CDP_URL = "http://127.0.0.1:9222";

/** Service version whose authoring features this bundle was measured against. */
export const SERVICE_MIN_VERSION = "1.0.9";

/** A task name that is safe to put inside a single-quoted PowerShell literal. */
const TASK_NAME = /^[A-Za-z0-9][A-Za-z0-9 _.-]{0,127}$/u;

/** How long a `/health` probe may take before the service is called unreachable. */
const PROBE_TIMEOUT_MS = 1_500;

/** How long a PowerShell probe may take; a wedged task scheduler must not hang an authoring call. */
const POWERSHELL_TIMEOUT_MS = 8_000;

/** How often `start` re-probes `/health` while waiting for the service to come up. */
const POLL_MS = 500;

/** How long a start may take before it is reported as a timeout (a cold venv import takes a few seconds). */
const START_TIMEOUT_MS = 45_000;

/** How long a verdict is reused, so a session that makes twenty bridge calls probes once. */
const CACHE_MS = 60_000;

/** How long a failed start suppresses another attempt, so a broken install is not restarted per call. */
const RETRY_AFTER_MS = 300_000;

/**
 * The service URL this host implies, honouring the documented port override.
 *
 * `setup.ps1` reads `OPTIX_HTTP_PORT` (bootstrap/_common.ps1:24-28), and a side-by-side install is started
 * with it - the trial that produced this feature ran its second copy on 8775 for exactly that reason.
 * @param env - Process environment.
 * @returns The HTTP base URL of the service.
 */
export function serviceUrlFromEnv(env = process.env) {
	const port = Number(env?.OPTIX_HTTP_PORT);
	return Number.isSafeInteger(port) && port > 0 && port < 65_536 ? `http://127.0.0.1:${port}` : "http://127.0.0.1:8765";
}

/**
 * Read the fields `/health` promises, tolerating an older or newer service.
 * @param json - Parsed `/health` body.
 * @returns The facts a caller can act on, with absent ones omitted.
 */
export function parseHealth(json) {
	if (json === null || typeof json !== "object" || Array.isArray(json)) return {};
	const bind = json.bind !== null && typeof json.bind === "object" ? json.bind : {};
	const out = {};
	if (typeof json.version === "string" && json.version !== "") out.version = json.version;
	if (json.ok === true) out.ok = true;
	if (typeof bind.http_port === "number") out.ports = { http: bind.http_port };
	if (typeof bind.mcp_port === "number") out.ports = { ...out.ports, mcp: bind.mcp_port };
	for (const [key, source] of [
		["studio_exe", "studio_exe"],
		["projects_root", "projects_root"],
		["service_path", "service_path"],
		["runtime_test_port", "runtime_test_port"],
		["interactive_session", "interactive_session"],
		["bridge_source", "bridge_source"]
	]) {
		if (json[source] !== void 0 && json[source] !== null) out[key] = json[source];
	}
	return out;
}

/**
 * Summarise `/doctor` into what a report can carry.
 * @param json - Parsed `/doctor` body.
 * @returns `ready`, the failing checks with their fixes, and their count.
 */
export function parseDoctor(json) {
	if (json === null || typeof json !== "object" || Array.isArray(json)) return {
		ready: false,
		checks: 0,
		failed: []
	};
	const checks = Array.isArray(json.checks) ? json.checks : [];
	const failed = checks.filter((entry) => entry?.ok !== true).map((entry) => ({
		name: String(entry?.name ?? ""),
		required: entry?.required === true,
		...(entry?.detail === void 0 ? {} : { detail: String(entry.detail) }),
		...(entry?.fix === void 0 ? {} : { fix: String(entry.fix) })
	}));
	const lifecycle = json.service_lifecycle?.entries;
	return {
		ready: json.ready === true,
		checks: checks.length,
		failed,
		...(Array.isArray(lifecycle) ? {
			lifecycle_events: lifecycle.length
		} : {})
	};
}

/**
 * Run a fixed PowerShell snippet and return its stdout.
 *
 * PowerShell is the only locale-stable way to ask the Task Scheduler, and every snippet here is a constant
 * with one validated task name substituted - no caller input, no paths, no quotes from outside.
 * @param script - The snippet.
 * @param timeoutMs - Budget; the child is killed when it expires.
 * @returns `{ ok, stdout, stderr }`; a killed or failed child is `ok: false`, never a throw.
 */
export async function runPowerShell(script, timeoutMs = POWERSHELL_TIMEOUT_MS) {
	if (process.platform !== "win32") return {
		ok: false,
		stdout: "",
		stderr: "unsupported_platform"
	};
	return await new Promise((resolve) => {
		let settled = false;
		const done = (value) => {
			if (settled) return;
			settled = true;
			resolve(value);
		};
		const child = spawn("powershell.exe", [
			"-NoProfile",
			"-NonInteractive",
			"-Command",
			script
		], {
			stdio: ["ignore", "pipe", "pipe"],
			windowsHide: true
		});
		const timer = setTimeout(() => {
			try {
				child.kill();
			} catch {}
			done({
				ok: false,
				stdout: "",
				stderr: "timeout"
			});
		}, timeoutMs);
		const out = [];
		const err = [];
		child.stdout?.on("data", (chunk) => out.push(chunk));
		child.stderr?.on("data", (chunk) => err.push(chunk));
		child.on("error", (error) => {
			clearTimeout(timer);
			done({
				ok: false,
				stdout: "",
				stderr: String(error?.message ?? error)
			});
		});
		child.on("close", (code) => {
			clearTimeout(timer);
			const stdout = Buffer.concat(out).toString("utf8").trim();
			const stderr = Buffer.concat(err).toString("utf8").trim();
			done({
				ok: code === 0,
				stdout,
				stderr
			});
		});
	});
}

/**
 * Read the service task's registration and last result.
 *
 * `Get-ScheduledTask` + `Get-ScheduledTaskInfo` rather than `schtasks /query`: the text form is localised
 * (the state is the word "Running" in English and something else elsewhere), while the object model is not.
 * @param task - Task name, already validated.
 * @param run - PowerShell runner, injected by tests.
 * @returns `{ registered, state, last_result, execute, working_directory }`; `queried: false` when the query itself failed.
 */
export async function taskState(task, run = runPowerShell) {
	if (!TASK_NAME.test(task)) throw new Error(`invalid service task name: ${task}`);
	const script = [
		`$t = Get-ScheduledTask -TaskName '${task}' -ErrorAction SilentlyContinue;`,
		"if (-not $t) { '{\"registered\":false}' } else {",
		`$i = Get-ScheduledTaskInfo -TaskName '${task}';`,
		"$o = @{ registered = $true; state = [string]$t.State; last_result = $i.LastTaskResult; execute = [string]$t.Actions[0].Execute; working_directory = [string]$t.Actions[0].WorkingDirectory };",
		"if ($i.LastRunTime) { $o.last_run = $i.LastRunTime.ToUniversalTime().ToString('o') };",
		"$o | ConvertTo-Json -Compress }"
	].join(" ");
	const result = await run(script);
	if (!result.ok || result.stdout === "") return {
		registered: false,
		queried: false,
		...(result.stderr === "" ? {} : { error: result.stderr })
	};
	let parsed;
	try {
		parsed = JSON.parse(result.stdout);
	} catch {
		return {
			registered: false,
			queried: false,
			error: `unreadable task state: ${result.stdout.slice(0, 200)}`
		};
	}
	if (parsed?.registered !== true) return {
		registered: false,
		queried: true
	};
	return {
		registered: true,
		queried: true,
		state: String(parsed.state ?? ""),
		...(Number.isSafeInteger(parsed.last_result) ? { last_result: parsed.last_result } : {}),
		...(typeof parsed.last_run === "string" ? { last_run: parsed.last_run } : {}),
		...(typeof parsed.execute === "string" && parsed.execute !== "" ? { execute: parsed.execute } : {}),
		...(typeof parsed.working_directory === "string" && parsed.working_directory !== "" ? { working_directory: parsed.working_directory } : {})
	};
}

/**
 * Ask the Task Scheduler to start the service.
 * @param task - Task name, already validated.
 * @param run - PowerShell runner, injected by tests.
 * @returns `{ ok }` or `{ ok: false, error }`.
 */
export async function startTask(task, run = runPowerShell) {
	if (!TASK_NAME.test(task)) throw new Error(`invalid service task name: ${task}`);
	const script = `try { Start-ScheduledTask -TaskName '${task}' -ErrorAction Stop; '{\"ok\":true}' } catch { '{\"ok\":false}' }`;
	const result = await run(script);
	if (!result.ok) return {
		ok: false,
		error: result.stderr === "" ? "start_failed" : result.stderr
	};
	try {
		const parsed = JSON.parse(result.stdout);
		return parsed?.ok === true ? { ok: true } : {
			ok: false,
			error: "task_scheduler_refused"
		};
	} catch {
		return {
			ok: false,
			error: `unreadable start answer: ${result.stdout.slice(0, 200)}`
		};
	}
}

/**
 * Stop the service task (never the bridge, never Studio).
 * @param task - Task name, already validated.
 * @param run - PowerShell runner, injected by tests.
 * @returns `{ ok }` or `{ ok: false, error }`.
 */
export async function stopTask(task, run = runPowerShell) {
	if (!TASK_NAME.test(task)) throw new Error(`invalid service task name: ${task}`);
	const script = `try { Stop-ScheduledTask -TaskName '${task}' -ErrorAction Stop; '{\"ok\":true}' } catch { '{\"ok\":false}' }`;
	const result = await run(script);
	if (!result.ok) return {
		ok: false,
		error: result.stderr === "" ? "stop_failed" : result.stderr
	};
	try {
		const parsed = JSON.parse(result.stdout);
		return parsed?.ok === true ? { ok: true } : {
			ok: false,
			error: "task_scheduler_refused"
		};
	} catch {
		return {
			ok: false,
			error: `unreadable stop answer: ${result.stdout.slice(0, 200)}`
		};
	}
}

/**
 * Probe the service's `/health`.
 *
 * A `401` is not "down": the service is answering and wants a token. Reporting it as down is what sends an
 * agent to restart a healthy process.
 * @param url - HTTP base URL.
 * @param timeoutMs - Budget for the probe.
 * @param signal - Caller cancellation.
 * @returns `{ up, status, health?, auth?, error? }`.
 */
export async function probeService(url, timeoutMs = PROBE_TIMEOUT_MS, signal) {
	const timeout = AbortSignal.timeout(timeoutMs);
	const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;
	try {
		const response = await fetch(new URL("/health", url), {
			signal: combined,
			redirect: "error"
		});
		const text = await response.text().catch(() => "");
		if (response.status === 401) return {
			up: true,
			status: 401,
			auth: "required"
		};
		if (!response.ok) return {
			up: false,
			status: response.status,
			error: `HTTP ${response.status}`
		};
		let parsed;
		try {
			parsed = JSON.parse(text);
		} catch {
			return {
				up: false,
				status: response.status,
				error: "not the ftx-mcp service: /health did not answer JSON"
			};
		}
		const health = parseHealth(parsed);
		if (health.ok !== true) return {
			up: false,
			status: response.status,
			error: "not the ftx-mcp service: /health answered without ok"
		};
		return {
			up: true,
			status: response.status,
			health
		};
	} catch (error) {
		if (signal?.aborted) throw error;
		return {
			up: false,
			status: 0,
			error: String(error?.cause?.code ?? error?.message ?? error)
		};
	}
}

/**
 * Probe the service's `/doctor`.
 * @param url - HTTP base URL.
 * @param timeoutMs - Budget for the probe.
 * @param signal - Caller cancellation.
 * @returns `{ answered, ready?, failed?, error? }`.
 */
export async function probeDoctor(url, timeoutMs = 10_000, signal) {
	const timeout = AbortSignal.timeout(timeoutMs);
	const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;
	try {
		const response = await fetch(new URL("/doctor", url), {
			signal: combined,
			redirect: "error"
		});
		if (!response.ok) return {
			answered: false,
			error: `HTTP ${response.status}`
		};
		return {
			answered: true,
			...parseDoctor(await response.json())
		};
	} catch (error) {
		if (signal?.aborted) throw error;
		return {
			answered: false,
			error: String(error?.cause?.code ?? error?.message ?? error)
		};
	}
}

/**
 * Probe the CDP endpoint the chrome task publishes.
 * @param url - CDP base URL.
 * @returns `{ url, listening, version? }`.
 */
export async function cdpState(url = SERVICE_CDP_URL) {
	try {
		const response = await fetch(new URL("/json/version", url), {
			signal: AbortSignal.timeout(800),
			redirect: "error"
		});
		if (!response.ok) return {
			url,
			listening: false
		};
		const body = await response.json();
		return {
			url,
			listening: true,
			...(typeof body?.Browser === "string" ? { version: body.Browser } : {})
		};
	} catch {
		return {
			url,
			listening: false
		};
	}
}

/**
 * Find the ftx-mcp install folder.
 *
 * The registered task is the most authoritative witness: it names the interpreter and the working
 * directory the service actually runs from, so a checkout that moved is still found. The env override and
 * the config come first because a side-by-side install (a trial copy on its own ports) must be addressable
 * without touching the machine's registration.
 * @param options - `env`, `settings`, `task` (a `taskState` result), `home`.
 * @returns `{ root, how, python }`; `root` is `""` when nothing was found.
 */
export async function locateInstall(options = {}) {
	const env = options.env ?? process.env;
	const settings = options.settings ?? {};
	const task = options.task ?? {};
	const home = options.home ?? homedir();
	const candidates = [
		{
			root: env.OPTIX_SERVICE_ROOT,
			how: "env"
		},
		{
			root: settings.serviceRoot,
			how: "config"
		},
		{
			root: task.working_directory,
			how: "task"
		},
		{
			root: join(home, "ftx-mcp"),
			how: "default"
		}
	];
	for (const candidate of candidates) {
		const root = typeof candidate.root === "string" ? candidate.root.trim() : "";
		if (root === "") continue;
		const found = await installAt(root);
		if (found !== null) return {
			...found,
			how: candidate.how
		};
	}
	return {
		root: "",
		how: "",
		python: ""
	};
}

/**
 * Whether a folder is an ftx-mcp checkout.
 * @param root - Candidate folder.
 * @returns The facts, or null when the layout is absent.
 */
async function installAt(root) {
	const scripts = join(root, "bootstrap", "services.ps1");
	const python = join(root, ".venv", "Scripts", "python.exe");
	const hasScripts = await access(scripts).then(() => true, () => false);
	if (!hasScripts) return null;
	const hasPython = await access(python).then(() => true, () => false);
	return {
		root,
		python: hasPython ? python : "",
		scripts
	};
}

/**
 * The service handle the plugin keeps for the life of a session.
 *
 * One instance per plugin mount: it caches the verdict so a session that makes twenty bridge calls probes
 * once, and it backs off after a failed start so a broken install is not restarted per call. Every method
 * is total - nothing here throws at a caller, because a missing service must never fail an authoring call.
 * @param settings - Resolved plugin configuration.
 * @param options - Injection seam for tests: `run`, `probe`, `now`, `pollMs`, `cacheMs`, `retryAfterMs`, `env`, `home`.
 * @returns The handle.
 */
export function createService(settings, options = {}) {
	const url = settings.serviceUrl;
	const task = settings.serviceTask ?? SERVICE_TASK;
	const run = options.run ?? runPowerShell;
	const now = options.now ?? (() => Date.now());
	const pollMs = options.pollMs ?? POLL_MS;
	const cacheMs = options.cacheMs ?? CACHE_MS;
	const retryAfterMs = options.retryAfterMs ?? RETRY_AFTER_MS;
	const startTimeoutMs = settings.serviceStartTimeoutMs ?? START_TIMEOUT_MS;
	const probe = options.probe ?? ((signal) => probeService(url, PROBE_TIMEOUT_MS, signal));
	let last = null;
	let backoffUntil = 0;
	let inflight = null;
	/**
	 * Detect only: probe, task, install folder. Never starts anything.
	 * @param signal - Caller cancellation.
	 * @returns The report.
	 */
	const detect = async (signal) => {
		const probed = await probe(signal);
		if (probed.up) return {
			url,
			up: true,
			...(probed.health?.version === void 0 ? {} : { version: probed.health.version }),
			...(probed.auth === void 0 ? {} : { auth: probed.auth }),
			installed: true,
			started: false,
			checked_at: new Date(now()).toISOString()
		};
		const state = await taskState(task, run);
		const install = await locateInstall({
			env: options.env,
			settings,
			home: options.home,
			task: state
		});
		return {
			url,
			up: false,
			installed: install.root !== "",
			...(install.root === "" ? {} : { root: install.root, how: install.how }),
			started: false,
			reason: state.registered ? "down" : "task_not_registered",
			task: state,
			...(probed.error === void 0 ? {} : { error: probed.error }),
			checked_at: new Date(now()).toISOString()
		};
	};
	/**
	 * Start the task and wait for `/health`, bounded by `serviceStartTimeoutMs`.
	 * @param state - The task state the caller already read.
	 * @param signal - Caller cancellation.
	 * @returns The report.
	 */
	const startAndWait = async (state, signal) => {
		const began = now();
		// The headless CDP browser is a second task with no triggers of its own; capture needs it, so it is
		// started alongside the service and its failure never blocks the service verdict.
		const chrome = await startTask(SERVICE_CHROME_TASK, run);
		const start = await startTask(task, run);
		if (!start.ok) {
			backoffUntil = began + retryAfterMs;
			return {
				url,
				up: false,
				installed: true,
				started: false,
				reason: "start_failed",
				error: start.error,
				task: state,
				checked_at: new Date(began).toISOString()
			};
		}
		const deadline = began + startTimeoutMs;
		while (now() < deadline) {
			if (signal?.aborted) break;
			await new Promise((resolve) => setTimeout(resolve, pollMs));
			const probed = await probe(signal).catch(() => ({
				up: false
			}));
			if (probed.up === true) {
				const after = await taskState(task, run);
				return {
					url,
					up: true,
					installed: true,
					started: true,
					started_by: "first bridge use",
					...(chrome.ok ? { chrome_task_started: true } : {}),
					...(probed.health?.version === void 0 ? {} : { version: probed.health.version }),
					waited_s: Math.round((now() - began) / 100) / 10,
					task: after,
					checked_at: new Date(now()).toISOString()
				};
			}
		}
		backoffUntil = now() + retryAfterMs;
		const after = await taskState(task, run);
		return {
			url,
			up: false,
			installed: true,
			started: false,
			reason: "timeout",
			waited_s: Math.round((now() - began) / 100) / 10,
			task: after,
			checked_at: new Date(now()).toISOString()
		};
	};
	return {
		/** Detected configuration, for reports and tests. */
		config: {
			url,
			task,
			onUse: settings.serviceOnUse !== false,
			startTimeoutMs
		},
		/**
		 * The cached verdict, or a fresh detection when nothing has run yet. Never starts.
		 * @param signal - Caller cancellation.
		 * @param options - `refresh` ignores the cache, for a caller that just changed the service.
		 * @returns The report.
		 */
		async report(signal, { refresh = false } = {}) {
			if (!refresh && last !== null && now() - last.at < cacheMs) return last.verdict;
			const verdict = await detect(signal).catch((error) => ({
				url,
				up: false,
				installed: false,
				started: false,
				reason: "probe_failed",
				error: String(error?.message ?? error),
				checked_at: new Date(now()).toISOString()
			}));
			last = {
				at: now(),
				verdict
			};
			return verdict;
		},
		/**
		 * The on-use check: detect, and start the task when the service is down.
		 * @param signal - Caller cancellation.
		 * @returns The report, with `started: true` when this call started the service.
		 */
		async ensure(signal) {
			if (settings.serviceOnUse === false) return {
				url,
				skipped: true,
				reason: "serviceOnUse_disabled",
				checked_at: new Date(now()).toISOString()
			};
			if (last !== null && now() - last.at < cacheMs) {
				const verdict = last.verdict;
				const settled = verdict.up === true || verdict.reason === "task_not_registered" || verdict.installed === false;
				if (settled) return verdict;
			}
			if (now() < backoffUntil) return last?.verdict ?? {
				url,
				up: false,
				started: false,
				reason: "backoff",
				checked_at: new Date(now()).toISOString()
			};
			if (inflight !== null) return inflight;
			inflight = (async () => {
				const verdict = await detect(signal).catch(() => null);
				if (verdict === null) return {
					url,
					up: false,
					started: false,
					reason: "probe_failed",
					checked_at: new Date(now()).toISOString()
				};
				if (verdict.up === true || verdict.installed === false || verdict.reason === "task_not_registered") {
					last = {
						at: now(),
						verdict
					};
					return verdict;
				}
				const started = await startAndWait(verdict.task ?? {
					registered: true
				}, signal);
				last = {
					at: now(),
					verdict: started
				};
				return started;
			})().finally(() => {
				inflight = null;
			});
			return inflight;
		},
		/**
		 * Force a start attempt, whatever the cache says.
		 * @param signal - Caller cancellation.
		 * @returns The report.
		 */
		async start(signal) {
			const state = await taskState(task, run);
			const install = await locateInstall({
				env: options.env,
				settings,
				home: options.home,
				task: state
			});
			if (!state.registered) return {
				url,
				up: false,
				installed: install.root !== "",
				started: false,
				reason: "task_not_registered",
				task: state,
				checked_at: new Date(now()).toISOString()
			};
			backoffUntil = 0;
			const verdict = await startAndWait(state, signal);
			last = {
				at: now(),
				verdict
			};
			return verdict;
		},
		/**
		 * Stop the service task.
		 * @returns `{ stopped }` or `{ stopped: false, error }`.
		 */
		async stop() {
			// The headless CDP browser is stopped with the service so a stop leaves no orphan chrome behind.
			const chrome = await stopTask(SERVICE_CHROME_TASK, run);
			const result = await stopTask(task, run);
			last = null;
			return result.ok ? {
				stopped: true,
				chrome_stopped: chrome.ok
			} : {
				stopped: false,
				error: result.error
			};
		},
		/**
		 * Pass the service's own doctor through, with the failing checks named.
		 * @param signal - Caller cancellation.
		 * @returns The doctor report.
		 */
		async doctor(signal) {
			return await probeDoctor(url, 10_000, signal);
		},
		/**
		 * The state the diagnostics tools read: never starts, never throws.
		 * @param signal - Caller cancellation.
		 * @param options - `refresh` ignores the cached verdict.
		 * @returns The cached or freshly detected report plus the CDP endpoint.
		 */
		async state(signal, options = {}) {
			const report = await this.report(signal, options);
			return {
				...report,
				cdp: await cdpState()
			};
		}
	};
}