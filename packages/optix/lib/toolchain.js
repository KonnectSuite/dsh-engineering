/**
 * What this machine needs for FactoryTalk Optix work, in one report that both the
 * Optix row's settings page and `optix_toolchain` read.
 *
 * The bundle installs nothing when it is installed: the package is JavaScript and
 * assets, with no lifecycle script, and the only mandatory dependency is Studio
 * itself - a licensed Rockwell product the engineer installs with their own
 * account. Everything else is optional and, until now, only appeared as a
 * refusal halfway through a session (a `dotnet_sdk_missing` from `optix_build`,
 * an `ocrExecutable` complaint from `optix_ocr`, a silent bridge for the
 * companion service). This module makes those four facts visible where the
 * engineer configures the row, and offers the two one-command installs.
 *
 * Why not ship them: the market refuses a tarball over 64 MiB unpacked
 * (`scripts/check-package.mjs`) and this bundle already uses about 23 MiB.
 * Tesseract alone is roughly 100 MB unpacked, embeddable Python plus the service's
 * venv is larger still, and the service is machine-level by design - two
 * scheduled tasks, DPAPI tokens, a private Chrome profile. None of that fits in
 * a package, so the honest shape is a status surface with buttons that run one
 * fixed command, never a shell built from user input.
 *
 * @module optix-toolchain
 */
import { execFile } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { scrubbedParentEnv } from "@deepseek-ai/dsh-subprocess";
import { jsonTool } from "./json.js";
import { dotnetSdk, studioInstalls } from "./build.js";
import { ocrProbe, TESSERACT_PACKAGE_ID } from "./chain.js";

/** The one host route the row's settings page reads and posts to. */
export const TOOLCHAIN_ROUTE = "/engineering/optix/toolchain";
/** The two needs a fixed install command exists for. */
const INSTALLABLE = new Set(["dotnet", "tesseract"]);
/** Package ids, spelled out here so a caller can read the command in the report. */
const DOTNET_PACKAGE_ID = "Microsoft.DotNet.SDK.8";
const TESSERACT_UPSTREAM = "https://github.com/UB-Mannheim/tesseract/wiki";
const SERVICE_UPSTREAM = "https://github.com/asqi-carter/ftx-mcp";
/** An install is a download plus its own installer; it gets more room than a probe. */
const INSTALL_TIMEOUT_MS = 300000;
/** A token outlives one page interaction, not a session. */
const TOKEN_TTL_MS = 120000;
/** The panel sends a two-field object; anything bigger is not that panel. */
const MAX_BODY_BYTES = 8192;
/** How much installer output the report carries back. */
const OUTPUT_TAIL = 400;
/** The order the page shows them in: the mandatory one first. */
const NEED_ORDER = ["studio", "dotnet", "tesseract", "service"];

/** Strip the escape sequences winget writes for its progress spinner. */
function stripAnsi(text) {
	return String(text ?? "").replace(/\u001B\[[0-9;]*[A-Za-z]/gu, "");
}

/** The last part of an installer log, which is where the failure lives. */
function tail(text) {
	const clean = stripAnsi(text).trim();
	return clean.length <= OUTPUT_TAIL ? clean : `â€¦${clean.slice(-OUTPUT_TAIL)}`;
}

/**
 * Whether an executable is reachable the way a spawned child would find it.
 *
 * A probe of the host is not the same question as `resolveCommand` in `chain.js`
 * (which answers for Tesseract): this one has to find `winget`, whose Windows
 * entry is an alias under the per-user `WindowsApps` folder that a scrubbed
 * environment may not name.
 * @param name - Executable name without an extension.
 * @param env - Environment to search.
 * @returns The absolute path, or an empty string.
 */
export function commandOnPath(name, env = process.env) {
	const extensions = String(env.PATHEXT ?? ".COM;.EXE;.BAT;.CMD").split(";").filter(Boolean);
	const candidates = [];
	for (const directory of String(env.PATH ?? "").split(";").filter(Boolean)) {
		for (const extension of extensions) candidates.push(join(directory, `${name}${extension.toLowerCase()}`), join(directory, `${name}${extension.toUpperCase()}`));
	}
	// winget's alias and its packaged binary, in case PATH lost the WindowsApps folder.
	if (name.toLowerCase() === "winget" && env.LOCALAPPDATA !== undefined) {
		candidates.push(join(env.LOCALAPPDATA, "Microsoft", "WindowsApps", "winget.exe"));
		candidates.push(join(env.ProgramFiles ?? "", "WindowsApps", "Microsoft.DesktopAppInstaller_8wekyb3d8bbwe", "winget.exe"));
	}
	for (const candidate of candidates) if (existsSync(candidate)) return candidate;
	return "";
}

/**
 * Run one command and resolve its combined output, never rejecting.
 *
 * An install that fails is a report, not an exception: the page has to show the
 * installer's own words, and `optix_toolchain` has to answer with them.
 * @param command - Executable.
 * @param args - Arguments.
 * @param timeoutMs - How long the child may run.
 * @param signal - Cancellation.
 * @returns `{ ok, output, code }`.
 */
export function runCommand(command, args, timeoutMs, signal) {
	return new Promise((resolve) => {
		execFile(command, args, {
			env: scrubbedParentEnv(),
			windowsHide: true,
			timeout: timeoutMs,
			maxBuffer: 4_000_000,
			encoding: "utf8",
			signal,
		}, (error, stdout, stderr) => {
			const output = `${stdout ?? ""}\n${stderr ?? ""}`.trim();
			resolve({
				ok: error === null,
				output,
				code: error === null ? 0 : typeof error.code === "number" ? error.code : 1,
			});
		});
	});
}

/**
 * What the machine offers before any need is probed.
 * @param env - Environment to search for the package manager.
 * @returns `{ platform, winget, package_manager }`.
 */
export function environmentReport(env = process.env) {
	const winget = commandOnPath("winget", env);
	return {
		platform: process.platform,
		winget,
		// The page shows this line under a failed install: no package manager is a
		// manual step, not a bug in the row.
		package_manager: winget === "" ? "none" : "winget",
	};
}

/**
 * The fixed command that installs one need, or the reason there is none.
 * @param need - `dotnet` or `tesseract`.
 * @param environment - `environmentReport` result.
 * @returns `{ need, command, display, caveat }`; `command` is empty when there is nothing to run.
 */
export async function installPlan(need, environment) {
	const winget = environment.winget;
	if (need === "dotnet") {
		const args = ["install", "--id", DOTNET_PACKAGE_ID, "--accept-package-agreements", "--accept-source-agreements"];
		if (winget === "") return {
			need,
			command: [],
			display: `winget install --id ${DOTNET_PACKAGE_ID}`,
			caveat: `winget is not installed on this machine: install the .NET 8 SDK from Microsoft's download page, then press Recheck.`,
		};
		return {
			need,
			command: [winget, ...args],
			display: `winget ${args.join(" ")}`,
			caveat: "The SDK is machine-wide, so Windows may ask for an administrator's consent; the install runs unelevated and reports what the installer says.",
		};
	}
	if (need === "tesseract") {
		const args = ["install", "--id", TESSERACT_PACKAGE_ID, "--accept-package-agreements", "--accept-source-agreements"];
		if (winget === "") return {
			need,
			command: [],
			display: `winget install --id ${TESSERACT_PACKAGE_ID}`,
			caveat: `winget is not installed on this machine: install Tesseract from ${TESSERACT_UPSTREAM}, then set ocrExecutable to its tesseract.exe.`,
		};
		return {
			need,
			command: [winget, ...args],
			display: `winget ${args.join(" ")}`,
			caveat: `Tesseract installs machine-wide, so Windows may ask for an administrator's consent. Upstream instructions: ${TESSERACT_UPSTREAM}.`,
		};
	}
	return {
		need,
		command: [],
		display: "",
		caveat: `${need} is not installed by this bundle.`,
	};
}

/** One row of the report, with the fields the page renders and the tool returns. */
function row(need, fields) {
	return {
		id: need,
		title: fields.title,
		required: fields.required === true,
		state: fields.state,
		version: fields.version ?? "",
		enables: fields.enables,
		installable: fields.installable === true,
		action: fields.action ?? "none",
		command: fields.command ?? "",
		caveat: fields.caveat ?? "",
		detail: fields.detail ?? "",
	};
}

/**
 * Report every need, required first.
 *
 * `probe` exists so the tests can answer without touching this machine; the real
 * probes are the modules the tools already use, so the page cannot disagree with
 * a refusal.
 * @param settings - Resolved Optix deployment settings.
 * @param options - `{ signal, refresh, service, probe }`.
 * @returns `{ environment, needs, ready, missing_required, missing_optional, next }`.
 */
export async function toolchainReport(settings, { signal, refresh = false, service, probe = {} } = {}) {
	signal?.throwIfAborted();
	const environment = probe.environment === undefined ? environmentReport() : await probe.environment();
	const look = {
		studio: probe.studio ?? (() => studioInstalls()),
		dotnet: probe.dotnet ?? (() => dotnetSdk({ refresh })),
		tesseract: probe.tesseract ?? (() => ocrProbe(settings.ocr)),
		service: probe.service ?? (() => (service === undefined ? Promise.resolve({ installed: false, up: false, reason: "no_service_handle" }) : service.state(signal))),
	};
	const [installs, sdk, ocr, serviceState] = await Promise.all([
		look.studio(),
		look.dotnet(),
		look.tesseract(),
		look.service(),
	]);
	signal?.throwIfAborted();
	const needs = [];
	// A row may only offer an install when a command actually exists on this machine:
	// the honest answer without winget is the manual step, not a button that fails.
	const dotnetPlan = await installPlan("dotnet", environment);
	const tesseractPlan = await installPlan("tesseract", environment);
	const studio = Array.isArray(installs) ? installs : [];
	const newestStudio = studio.at(-1);
	needs.push(row("studio", {
		title: "FactoryTalk Optix Studio 1.8.1",
		required: true,
		state: newestStudio === undefined ? "missing" : "ready",
		version: newestStudio === undefined ? "" : newestStudio.version,
		enables: "Every Optix tool: the bridge runs inside Studio, so nothing reads or authors a project without it.",
		// Studio is a licensed Rockwell product: no button can install it.
		installable: false,
		action: "none",
		detail: newestStudio === undefined
			? "Not installed here. Install FactoryTalk Optix 1.8.1 from Rockwell with the account that owns the licence, then press Recheck."
			: `${newestStudio.studio_exe} Â· ${studio.length === 1 ? "one install" : `${studio.length} installs`} found`,
	}));
	needs.push(row("dotnet", {
		title: ".NET 8 SDK",
		required: false,
		state: sdk.available === true ? "ready" : "missing",
		version: Array.isArray(sdk.sdks) && sdk.sdks.length > 0 ? String(sdk.sdks.at(-1)) : "",
		enables: "optix_build: the offline compile that catches a NetLogic error before Studio's own build does. Studio compiles its own solution without it.",
		installable: sdk.available !== true && dotnetPlan.command.length > 0,
		action: sdk.available === true || dotnetPlan.command.length === 0 ? "none" : "install",
		detail: sdk.available === true ? "" : sdk.error === "" ? "No SDK answered `dotnet --list-sdks`." : sdk.error,
		caveat: sdk.available !== true && dotnetPlan.command.length === 0 ? dotnetPlan.caveat : "",
	}));
	const tesseractPresent = ocr.installed === true || String(ocr.discovered ?? "") !== "";
	needs.push(row("tesseract", {
		title: "Tesseract OCR",
		required: false,
		state: tesseractPresent ? "ready" : "missing",
		enables: "optix_ocr: reading text from a canvas or a screenshot when the model cannot be queried. Everything else works without it.",
		installable: !tesseractPresent && tesseractPlan.command.length > 0,
		action: tesseractPresent || tesseractPlan.command.length === 0 ? "none" : "install",
		detail: tesseractPresent
			? `${ocr.installed === true ? ocr.executable : ocr.discovered}${ocr.traineddata === true ? "" : ` Â· ${String(ocr.language ?? "eng")}.traineddata missing in ${String(ocr.tessdata ?? "")}`}`
			: "Not installed here.",
		caveat: tesseractPresent || tesseractPlan.command.length > 0 ? "" : tesseractPlan.caveat,
	}));
	const serviceInstalled = serviceState?.installed === true;
	const serviceUp = serviceState?.up === true;
	needs.push(row("service", {
		title: "Companion service (ftx-mcp)",
		required: false,
		state: serviceUp ? "ready" : serviceInstalled ? "stopped" : "not_installed",
		version: String(serviceState?.version ?? ""),
		enables: "Trusted CDP capture, save automation and native input. The bridge, the model reads, authoring, templates and file work need none of it.",
		// Installing it means Python, a venv and two scheduled tasks: the upstream
		// installer owns that, and this bundle never runs it.
		installable: false,
		action: serviceInstalled && !serviceUp ? "start" : "none",
		detail: serviceUp
			? `Answering ${String(serviceState?.url ?? settings.serviceUrl)} Â· started on use by the first bridge call`
			: serviceInstalled
				? `Installed at ${String(serviceState?.root ?? "")}, stopped. Start it here or let the next bridge call start it.`
				: `Not installed. Optional: the upstream installer at ${SERVICE_UPSTREAM} sets up Python, the venv and the two scheduled tasks.`,
		caveat: serviceInstalled && !serviceUp ? "" : serviceState?.reason === "task_not_registered" ? "No `ftx-mcp` scheduled task is registered." : "",
	}));
	const missingRequired = needs.filter((need) => need.required && need.state !== "ready");
	const missingOptional = needs.filter((need) => !need.required && need.state !== "ready");
	return {
		environment,
		needs,
		ready: missingRequired.length === 0,
		missing_required: missingRequired.map((need) => need.id),
		missing_optional: missingOptional.map((need) => need.id),
		next: missingRequired.length > 0
			? `Install FactoryTalk Optix Studio 1.8.1 first: ${missingRequired.map((need) => need.title).join(", ")} is missing, and no Optix tool works without it.`
			: missingOptional.length === 0
				? "Every dependency is present. Nothing to install."
				: `Required dependencies are present. Optional and missing: ${missingOptional.map((need) => need.title).join(", ")}; install the one a tool just refused.`,
	};
}

/**
 * Run one action and report the machine afterwards.
 *
 * The consent gate is `settings.toolchainInstall` for a download and
 * `settings.allowServiceStop` for stopping the service; neither is `allowWrites`,
 * which governs the project.
 * @param settings - Resolved Optix deployment settings.
 * @param options - `{ action, need, signal, service, probe }`.
 * @returns `{ action, need, ok, state, command, output_tail, caveat, report }`.
 */
export async function toolchainAction(settings, { action = "recheck", need = "", signal, service, probe = {} } = {}) {
	signal?.throwIfAborted();
	const environment = probe.environment === undefined ? environmentReport() : await probe.environment();
	if (action === "install") {
		if (!INSTALLABLE.has(need)) throw new Error(`Only dotnet and tesseract have an install command; "${need}" is installed by its own product or its upstream installer`);
		if (settings.toolchainInstall === false) throw new Error("Installing host dependencies is disabled; set toolchainInstall in the Optix row's configuration");
		const plan = await installPlan(need, environment);
		if (plan.command.length === 0) return {
			action,
			need,
			ok: false,
			state: "manual",
			command: plan.display,
			output_tail: "",
			caveat: plan.caveat,
			report: await toolchainReport(settings, { signal, refresh: true, service, probe }),
		};
		const result = await runCommand(plan.command[0], plan.command.slice(1), INSTALL_TIMEOUT_MS, signal);
		const report = await toolchainReport(settings, { signal, refresh: true, service, probe });
		const state = report.needs.find((entry) => entry.id === need)?.state ?? "missing";
		return {
			action,
			need,
			ok: state === "ready",
			state,
			command: plan.display,
			output_tail: tail(result.output),
			caveat: state === "ready" ? "" : `${plan.caveat} The installer exited ${result.code === 0 ? "successfully but the need is still missing" : `with ${result.code}`}.`,
			report,
		};
	}
	if (action === "start" || action === "stop") {
		if (service === undefined) throw new Error("This host has no service handle, so the companion service cannot be started from here");
		if (action === "stop" && settings.allowServiceStop !== true) throw new Error("Stopping the ftx-mcp service requires allowServiceStop in the plugin configuration");
		const result = action === "start" ? await service.start(signal) : await service.stop();
		return {
			action,
			need: "service",
			ok: action === "start" ? result?.up === true : result?.stopped === true,
			state: "",
			command: "",
			output_tail: "",
			caveat: "",
			report: await toolchainReport(settings, { signal, service, probe }),
		};
	}
	return {
		action: "recheck",
		need,
		ok: true,
		state: "",
		command: "",
		output_tail: "",
		caveat: "",
		report: await toolchainReport(settings, { signal, refresh: true, service, probe }),
	};
}

/** Single-use, short-lived tokens, so a page cannot be driven by another origin. */
const tokens = new Map();

/** @returns A fresh token, expiring in `TOKEN_TTL_MS`. */
function issueToken() {
	const now = Date.now();
	for (const [key, expires] of tokens) if (expires <= now) tokens.delete(key);
	const token = randomBytes(16).toString("hex");
	tokens.set(token, now + TOKEN_TTL_MS);
	return token;
}

/**
 * Consume a token: a second post with the same one is refused.
 * @param token - The header value.
 * @returns true when it was valid and unused.
 */
function redeemToken(token) {
	if (typeof token !== "string" || token === "") return false;
	const expires = tokens.get(token);
	if (expires === undefined) return false;
	tokens.delete(token);
	return expires > Date.now();
}

/**
 * Whether a request came from the app's own page.
 *
 * `sec-fetch-site` is the reliable signal for a browser; `origin` covers the
 * rest. A request that carries neither is still token-gated, because the token is
 * only ever handed to the page that loaded the route.
 * @param request - The node request.
 * @returns true when the browser says the request is same-origin, or says nothing.
 */
function sameOrigin(request) {
	const site = request.headers["sec-fetch-site"];
	if (site !== undefined && site !== "same-origin") return false;
	const origin = request.headers.origin;
	if (origin === undefined) return true;
	try {
		return new URL(origin).host === request.headers.host;
	} catch {
		return false;
	}
}

/** Write one JSON answer. */
function answer(response, status, body) {
	response.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
	response.end(JSON.stringify(body));
}

/** Read a small JSON body, refusing anything that is not one. */
function readBody(request) {
	return new Promise((resolve, reject) => {
		const chunks = [];
		let size = 0;
		request.on("data", (chunk) => {
			size += chunk.length;
			if (size > MAX_BODY_BYTES) {
				reject(new Error(`request body over ${MAX_BODY_BYTES} bytes`));
				request.destroy();
				return;
			}
			chunks.push(chunk);
		});
		request.on("end", () => {
			const text = Buffer.concat(chunks).toString("utf8").trim();
			if (text === "") return resolve({});
			try {
				const value = JSON.parse(text);
				if (value === null || typeof value !== "object" || Array.isArray(value)) return reject(new Error("body must be a JSON object"));
				resolve(value);
			} catch {
				reject(new Error("body is not JSON"));
			}
		});
		request.on("error", reject);
	});
}

/**
 * Mount the row page's status route.
 *
 * The route only exists when the host has a web server, exactly like the
 * FactoryTalk View live route: a CLI host keeps the tools and simply has no page.
 * A GET only reads; every mutation is a POST carrying the token the GET issued.
 * @param ctx - Cordis context of the mounting row.
 * @param settings - Resolved Optix deployment settings.
 * @param options - `{ service }`.
 */
export function mountToolchainRoutes(ctx, settings, { service } = {}) {
	ctx.inject?.(['webServer'], (scope) => {
		const register = () => {
			scope.webServer?.register({
				kind: "exact",
				path: TOOLCHAIN_ROUTE,
				handler: async (request, response) => {
					if (request.method === "GET") {
						const report = await toolchainReport(settings, { service }).catch((error) => ({
							environment: environmentReport(),
							needs: [],
							ready: false,
							missing_required: [],
							missing_optional: [],
							next: "",
							error: error instanceof Error ? error.message : String(error),
						}));
						answer(response, 200, { ok: report.error === undefined, report, token: issueToken(), expires_in_s: TOKEN_TTL_MS / 1000 });
						return;
					}
					if (request.method !== "POST") {
						answer(response, 405, { ok: false, error: "GET or POST only" });
						return;
					}
					if (!sameOrigin(request)) {
						answer(response, 403, { ok: false, error: "cross-origin request refused" });
						return;
					}
					if (!redeemToken(request.headers["x-engineering-token"])) {
						answer(response, 403, { ok: false, error: "missing or expired token: reload the panel" });
						return;
					}
					let body;
					try {
						body = await readBody(request);
					} catch (error) {
						answer(response, 400, { ok: false, error: error instanceof Error ? error.message : String(error) });
						return;
					}
					const action = typeof body.action === "string" ? body.action : "recheck";
					const need = typeof body.need === "string" ? body.need : "";
					if (action !== "recheck" && !NEED_ORDER.includes(need)) {
						answer(response, 400, { ok: false, error: `unknown need "${need}"` });
						return;
					}
					try {
						answer(response, 200, await toolchainAction(settings, { action, need, service }));
					} catch (error) {
						// A refusal is a documented answer, not a 500: the panel prints it.
						answer(response, 409, { ok: false, error: error instanceof Error ? error.message : String(error) });
					}
				},
			});
		};
		return scope.effect?.(register, "optix-toolchain: routes") ?? register();
	});
}

/**
 * Register `optix_toolchain` and, when the host has one, the row page's route.
 * @param ctx - Cordis context.
 * @param settings - Resolved Optix deployment settings.
 * @param options - `{ service }`, the same handle the bridge uses.
 */
export function applyToolchain(ctx, settings, { service } = {}) {
	mountToolchainRoutes(ctx, settings, { service });
	ctx.effect(() => ctx.tools.register(jsonTool({
		name: "optix_toolchain",
		description: "Report the host dependencies FactoryTalk Optix work needs - Studio 1.8.1, the .NET 8 SDK, Tesseract and the optional ftx-mcp companion service - and install the two that are one fixed command. The bundle installs nothing when it is installed: this is the tool that answers what is missing on this machine, and the Optix row's settings page shows the same report with the same buttons. Studio is a licensed product and is never installed from here; the companion service has its own upstream installer and is only started or stopped. Call report before telling an engineer that a compile, an OCR read or a capture cannot be done, and call install only with their agreement, because it downloads software.",
		parameters: {
			action: {
				type: "string",
				enum: ["report", "install", "recheck"],
				description: "report lists every dependency and its state; install runs the one fixed command for need (dotnet or tesseract) and reports again; recheck re-reads the machine without changing it."
			},
			need: {
				type: "string",
				enum: ["dotnet", "tesseract", "studio", "service"],
				description: "Which dependency the action concerns. install accepts dotnet and tesseract; studio and service only ever report (start the service with optix_service)."
			}
		},
		output: {
			schema: { type: "json" },
			render: (_args, value) => [{
				type: "text",
				text: JSON.stringify(value, null, 2)
			}]
		},
		presentCall: () => ({
			card: "generic",
			title: "Optix dependencies",
			kind: "read"
		}),
		async execute(args = {}, exec) {
			const action = args.action ?? "report";
			const need = args.need ?? "";
			exec.signal.throwIfAborted();
			if (action === "install") {
				if (need === "studio" || need === "service") throw new Error(`${need} is not installed from this bundle: Studio comes from Rockwell, and the companion service has its own upstream installer`);
				const result = await toolchainAction(settings, { action, need, signal: exec.signal, service });
				return {
					...result,
					next: result.ok
						? `${need} is ready. The tool that refused it works now.`
						: result.state === "manual"
							? result.caveat
							: `${need} did not land: read output_tail for the installer's own words, then fix that and press Recheck.`,
				};
			}
			const report = await toolchainReport(settings, { signal: exec.signal, refresh: action === "recheck", service });
			return { action, ...report };
		}
	})));
}