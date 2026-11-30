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
import { fileURLToPath } from "node:url";
import { scrubbedParentEnv } from "@deepseek-ai/dsh-subprocess";
import { jsonTool } from "./json.js";
import { dotnetSdk, studioInstalls } from "./build.js";
import { ocrProbe, TESSERACT_PACKAGE_ID } from "./chain.js";

/** The one host route the row's settings page reads and posts to. */
export const TOOLCHAIN_ROUTE = "/engineering/optix/toolchain";
/** The needs this bundle knows how to install, with a package manager or a script. */
const INSTALLABLE = new Set(["dotnet", "tesseract", "service"]);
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

/**
 * The installers this bundle ships, one per need that can be installed at all.
 *
 * `winget` is only a convenience: a machine without App Installer has no install
 * path unless the payload carries one, and until 0.108.0 it did not. These
 * scripts are the path - per-user, unelevated, and each one prints what it
 * downloads and where it writes before it does anything.
 */
const TOOLCHAIN_SCRIPTS = {
	dotnet: "install-dotnet.ps1",
	tesseract: "install-tesseract.ps1",
	service: "install-ftx-mcp.ps1",
};
/** The scripts that remove what the installers made. */
const UNINSTALL_SCRIPTS = {
	service: "uninstall-ftx-mcp.ps1",
};
/** Resolved from this module, so the packaged `vendor/optix/toolchain/` is found too. */
const SCRIPT_ROOT = fileURLToPath(new URL("../toolchain/", import.meta.url));
/** Every bundled installer is PowerShell. */
const POWERSHELL = "powershell.exe";

/**
 * The absolute path of a bundled installer, or "" when the payload lacks it.
 * @param need - `dotnet`, `tesseract` or `service`.
 * @param mode - `install` or `uninstall`.
 * @returns The script path, or an empty string.
 */
export function scriptPath(need, mode = "install") {
	const file = mode === "uninstall" ? UNINSTALL_SCRIPTS[need] : TOOLCHAIN_SCRIPTS[need];
	if (file === undefined) return "";
	const path = join(SCRIPT_ROOT, file);
	return existsSync(path) ? path : "";
}

/**
 * Run one bundled installer and resolve its combined output, never rejecting.
 * @param path - Script path from `scriptPath`.
 * @param args - Script arguments.
 * @param signal - Cancellation.
 * @returns `{ ok, output, code }`.
 */
export function runScript(path, args, signal) {
	// -ExecutionPolicy Bypass is scoped to this process and is the documented way
	// to run a shipped script on a box whose policy forbids unsigned files. The
	// script itself is in the tarball the engineer installed.
	return runCommand(POWERSHELL, ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-File", path, ...args], INSTALL_TIMEOUT_MS, signal);
}

/** Strip the escape sequences winget writes for its progress spinner. */
function stripAnsi(text) {
	return String(text ?? "").replace(/\u001B\[[0-9;]*[A-Za-z]/gu, "");
}

/** The last part of an installer log, which is where the failure lives. */
function tail(text) {
	const clean = stripAnsi(text).trim();
	return clean.length <= OUTPUT_TAIL ? clean : `…${clean.slice(-OUTPUT_TAIL)}`;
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
 * The fixed way to install one need, or the reason there is none.
 *
 * Three methods, in the order the report prefers them: `winget` when a package
 * manager is present, `script` when the payload ships an installer for the need,
 * and `none` when neither exists (Studio: Rockwell's own installer, with an
 * account that owns the licence).
 * @param need - `dotnet`, `tesseract` or `service`.
 * @param environment - `environmentReport` result.
 * @returns `{ need, method, command, script, display, caveat }`.
 */
export async function installPlan(need, environment) {
	const winget = environment.winget;
	const script = scriptPath(need);
	if (need === "dotnet") {
		const args = ["install", "--id", DOTNET_PACKAGE_ID, "--accept-package-agreements", "--accept-source-agreements"];
		if (winget !== "") return {
			need,
			method: "winget",
			command: [winget, ...args],
			script: "",
			display: `winget ${args.join(" ")}`,
			caveat: "The SDK is machine-wide, so Windows may ask for an administrator's consent; the install runs unelevated and reports what the installer says.",
		};
		if (script !== "") return {
			need,
			method: "script",
			command: [],
			script,
			display: "run this bundle's install-dotnet.ps1",
			caveat: "Downloads Microsoft's dotnet-install.ps1, then the SDK, under %LOCALAPPDATA%\\Microsoft\\dotnet and adds that folder to your user PATH. No administrator prompt.",
		};
		return {
			need,
			method: "none",
			command: [],
			script: "",
			display: `winget install --id ${DOTNET_PACKAGE_ID}`,
			caveat: `No package manager and no bundled installer: install the .NET 8 SDK from Microsoft's download page, then press Recheck.`,
		};
	}
	if (need === "tesseract") {
		const args = ["install", "--id", TESSERACT_PACKAGE_ID, "--accept-package-agreements", "--accept-source-agreements"];
		if (winget !== "") return {
			need,
			method: "winget",
			command: [winget, ...args],
			script: "",
			display: `winget ${args.join(" ")}`,
			caveat: `Tesseract installs machine-wide, so Windows may ask for an administrator's consent. Upstream instructions: ${TESSERACT_UPSTREAM}.`,
		};
		if (script !== "") return {
			need,
			method: "script",
			command: [],
			script,
			display: "run this bundle's install-tesseract.ps1",
			caveat: "Downloads the pinned UB Mannheim 5.4.0 setup (about 48 MB), checks its SHA-256 and signer, and installs it under %LOCALAPPDATA%\\Programs\\Tesseract-OCR. No administrator prompt.",
		};
		return {
			need,
			method: "none",
			command: [],
			script: "",
			display: `winget install --id ${TESSERACT_PACKAGE_ID}`,
			caveat: `No package manager and no bundled installer: install Tesseract from ${TESSERACT_UPSTREAM}, then set ocrExecutable to its tesseract.exe.`,
		};
	}
	if (need === "service") {
		if (script !== "") return {
			need,
			method: "script",
			command: [],
			script,
			display: "run this bundle's install-ftx-mcp.ps1",
			caveat: "Installs ftx-mcp from PyPI into a private virtual environment under %LOCALAPPDATA%\\ftx-mcp, registers one scheduled task with no trigger, and starts it. Needs Python 3.10 or newer; installs nothing machine-wide.",
		};
		return {
			need,
			method: "none",
			command: [],
			script: "",
			display: "",
			caveat: `No bundled installer in this payload: set the service up from ${SERVICE_UPSTREAM}, then press Recheck.`,
		};
	}
	return {
		need,
		method: "none",
		command: [],
		script: "",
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
		// How the install would happen: `winget`, `script` (this bundle's own
		// installer) or `none`. The page names the method on the button, because
		// "install" that silently downloads 48 MB is not the same promise as one
		// fixed package-manager command.
		method: fields.method ?? "none",
		uninstallable: fields.uninstallable === true,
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
		// A refresh must reach the service verdict too: its probe is cached for a
		// minute, and a cached "not installed" right after an install leaves the
		// Install button on screen for a service that is already running.
		service: probe.service ?? (() => (service === undefined ? Promise.resolve({ installed: false, up: false, reason: "no_service_handle" }) : service.state(signal, { refresh }))),
	};
	const [installs, sdk, ocr, serviceState] = await Promise.all([
		look.studio(),
		look.dotnet(),
		look.tesseract(),
		look.service(),
	]);
	signal?.throwIfAborted();
	const needs = [];
	// Every row states how it would be installed. `winget` is preferred where it
	// exists; otherwise the bundled installer is the path, and a row with neither
	// says so instead of offering a button that cannot work.
	const dotnetPlan = await installPlan("dotnet", environment);
	const tesseractPlan = await installPlan("tesseract", environment);
	const servicePlan = await installPlan("service", environment);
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
			: `${newestStudio.studio_exe} · ${studio.length === 1 ? "one install" : `${studio.length} installs`} found`,
	}));
	needs.push(row("dotnet", {
		title: ".NET 8 SDK",
		required: false,
		state: sdk.available === true ? "ready" : "missing",
		version: Array.isArray(sdk.sdks) && sdk.sdks.length > 0 ? String(sdk.sdks.at(-1)) : "",
		enables: "optix_build: the offline compile that catches a NetLogic error before Studio's own build does. Studio compiles its own solution without it.",
		installable: sdk.available !== true && dotnetPlan.method !== "none",
		method: dotnetPlan.method,
		action: sdk.available === true || dotnetPlan.method === "none" ? "none" : "install",
		command: sdk.available === true ? "" : dotnetPlan.display,
		detail: sdk.available === true ? "" : sdk.error === "" ? "No SDK answered `dotnet --list-sdks`." : sdk.error,
		caveat: sdk.available !== true && dotnetPlan.method === "none" ? dotnetPlan.caveat : "",
	}));
	const tesseractPresent = ocr.installed === true || String(ocr.discovered ?? "") !== "";
	needs.push(row("tesseract", {
		title: "Tesseract OCR",
		required: false,
		state: tesseractPresent ? "ready" : "missing",
		enables: "optix_ocr: reading text from a canvas or a screenshot when the model cannot be queried. Everything else works without it.",
		installable: !tesseractPresent && tesseractPlan.method !== "none",
		method: tesseractPlan.method,
		action: tesseractPresent || tesseractPlan.method === "none" ? "none" : "install",
		command: tesseractPresent ? "" : tesseractPlan.display,
		detail: tesseractPresent
			? `${ocr.installed === true ? ocr.executable : ocr.discovered}${ocr.traineddata === true ? "" : ` · ${String(ocr.language ?? "eng")}.traineddata missing in ${String(ocr.tessdata ?? "")}`}`
			: "Not installed here.",
		caveat: tesseractPresent || tesseractPlan.method !== "none" ? "" : tesseractPlan.caveat,
	}));
	const serviceInstalled = serviceState?.installed === true;
	const serviceUp = serviceState?.up === true;
	const serviceRoot = String(serviceState?.root ?? "");
	// The installer writes this marker; its absence means the tree came from
	// somewhere else (a git checkout, another tool) and must not be deleted here.
	const serviceManaged = serviceRoot !== "" && existsSync(join(serviceRoot, ".arya-install.json"));
	needs.push(row("service", {
		title: "Companion service (ftx-mcp)",
		required: false,
		state: serviceUp ? "ready" : serviceInstalled ? "stopped" : "not_installed",
		version: String(serviceState?.version ?? ""),
		enables: "Trusted CDP capture, save automation and native input. The bridge, the model reads, authoring, templates and file work need none of it.",
		installable: !serviceInstalled && servicePlan.method !== "none",
		method: servicePlan.method,
		uninstallable: serviceManaged,
		action: serviceUp ? "none" : serviceInstalled ? "start" : servicePlan.method === "none" ? "none" : "install",
		command: serviceUp || serviceInstalled ? "" : servicePlan.display,
		detail: serviceUp
			? `Answering ${String(serviceState?.url ?? settings.serviceUrl)} · started on use by the first bridge call`
			: serviceInstalled
				? `Installed at ${serviceRoot}, stopped. Start it here or let the next bridge call start it.`
				: servicePlan.method === "none"
					? `Not installed. Optional: the upstream installer at ${SERVICE_UPSTREAM} sets up Python, the venv and the scheduled task.`
					: "Not installed. The button installs it from PyPI into a private virtual environment under your profile, then starts it.",
		caveat: serviceInstalled || servicePlan.method !== "none" ? "" : servicePlan.caveat,
	}));
	const missingRequired = needs.filter((need) => need.required && need.state !== "ready");
	const missingOptional = needs.filter((need) => !need.required && need.state !== "ready");
	// "Missing" means absent, not merely stopped: a stopped service has a Start
	// button and needs no installer, and telling an engineer "no installer can
	// fix that" about a service that is installed and idle is wrong.
	const absent = missingOptional.filter((need) => need.state === "missing" || need.state === "not_installed");
	const stopped = missingOptional.filter((need) => need.state === "stopped");
	const installableAbsent = absent.filter((need) => need.installable);
	const sentences = [];
	if (missingRequired.length > 0) sentences.push(`Install FactoryTalk Optix Studio 1.8.1 first: ${missingRequired.map((need) => need.title).join(", ")} is missing, and no Optix tool works without it.`);
	if (absent.length > 0) {
		sentences.push(`Required dependencies are present. ${absent.map((need) => need.title).join(", ")} ${absent.length === 1 ? "is" : "are"} missing, and ${installableAbsent.length === absent.length ? "can be installed from this page." : installableAbsent.length === 0 ? "no installer here can fix that: read the row's detail, install it, then press Recheck." : `${installableAbsent.map((need) => need.title).join(", ")} can be installed from this page; the rest needs the manual step its row describes.`}`);
	}
	if (stopped.length > 0) sentences.push(`${stopped.map((need) => need.title).join(", ")} ${stopped.length === 1 ? "is" : "are"} stopped: press Start, or let the next bridge call start it.`);
	if (sentences.length === 0) sentences.push("Every dependency is present. Nothing to install.");
	return {
		environment,
		needs,
		ready: missingRequired.length === 0,
		missing_required: missingRequired.map((need) => need.id),
		missing_optional: missingOptional.map((need) => need.id),
		next: sentences.join(" "),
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
		if (!INSTALLABLE.has(need)) throw new Error(`Only dotnet, tesseract and the companion service have an install path; "${need}" is installed by its own product, with the account that owns the licence`);
		if (settings.toolchainInstall === false) throw new Error("Installing host dependencies is disabled; set toolchainInstall in the Optix row's configuration");
		const plan = await installPlan(need, environment);
		if (plan.method === "none") return {
			action,
			need,
			ok: false,
			state: "manual",
			command: plan.display,
			output_tail: "",
			caveat: plan.caveat,
			report: await toolchainReport(settings, { signal, refresh: true, service, probe }),
		};
		// Two delivery methods, one shape: a package manager command where the
		// machine has one, otherwise the installer this payload ships.
		const result = plan.method === "winget"
			? await runCommand(plan.command[0], plan.command.slice(1), INSTALL_TIMEOUT_MS, signal)
			: await runScript(plan.script, [], signal);
		const report = await toolchainReport(settings, { signal, refresh: true, service, probe });
		const state = report.needs.find((entry) => entry.id === need)?.state ?? "missing";
		// An installer that finished is not a failure just because this process
		// cannot see the result yet: a PATH change reaches new processes only.
		return {
			action,
			need,
			ok: state === "ready",
			state,
			command: plan.display,
			output_tail: tail(result.output),
			caveat: state === "ready"
				? ""
				: result.code !== 0
					? `${plan.caveat} The installer exited with ${result.code}; read the output above.`
					: `${plan.caveat} The installer finished, but this process still reports the need as missing. A PATH change reaches only new processes: restart AryaCode and press Recheck.`,
			report,
		};
	}
	if (action === "uninstall") {
		// Only the service is installed by this bundle, so only it can be removed here.
		if (need !== "service") throw new Error(`Only the companion service has an uninstall; "${need}" is removed by its own product`);
		if (settings.toolchainInstall === false) throw new Error("Changing host dependencies is disabled; set toolchainInstall in the Optix row's configuration");
		const path = scriptPath("service", "uninstall");
		if (path === "") throw new Error("This payload does not carry uninstall-ftx-mcp.ps1, so the service must be removed by hand");
		const result = await runScript(path, [], signal);
		const report = await toolchainReport(settings, { signal, refresh: true, service, probe });
		const state = report.needs.find((entry) => entry.id === "service")?.state ?? "not_installed";
		return {
			action,
			need,
			ok: result.code === 0 && state === "not_installed",
			state,
			command: "run this bundle's uninstall-ftx-mcp.ps1",
			output_tail: tail(result.output),
			caveat: state === "not_installed" ? "" : "The uninstaller did not finish; the service is still on this machine. Read the output above.",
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

/** The actions the page may post; the tool exposes the same set as parameters. */
const ROUTE_ACTIONS = ["install", "uninstall", "start", "stop", "recheck"];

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
					if (!ROUTE_ACTIONS.includes(action)) {
						answer(response, 400, { ok: false, error: `unknown action "${action}"` });
						return;
					}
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
		description: "Report the host dependencies FactoryTalk Optix work needs - Studio 1.8.1, the .NET 8 SDK, Tesseract and the optional ftx-mcp companion service - and install or remove the ones this bundle can. The bundle installs nothing when it is installed: this is the tool that answers what is missing on this machine, and the Optix row's settings page shows the same report with the same buttons. Each install has two paths: winget where the machine has App Installer, otherwise an installer shipped in this bundle (per-user, unelevated, printing its download and destination first). Studio is a licensed product and is never installed from here. Call report before telling an engineer that a compile, an OCR read or a capture cannot be done, and call install only with their agreement, because it downloads software.",
		parameters: {
			action: {
				type: "string",
				enum: ["report", "install", "uninstall", "recheck"],
				description: "report lists every dependency and its state; install runs the installer for need and reports again; uninstall removes the companion service this bundle installed; recheck re-reads the machine without changing it."
			},
			need: {
				type: "string",
				enum: ["dotnet", "tesseract", "studio", "service"],
				description: "Which dependency the action concerns. install accepts dotnet, tesseract and service; uninstall accepts service only; studio only ever reports, because Rockwell's installer needs the account that owns the licence."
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
			if (action === "install" || action === "uninstall") {
				const result = await toolchainAction(settings, { action, need, signal: exec.signal, service });
				return {
					...result,
					next: result.ok
						? (action === "install" ? `${need} is ready. The tool that refused it works now.` : "The companion service is gone; copies of it on PATH would still answer.")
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