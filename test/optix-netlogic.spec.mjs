import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import {
	MARKER,
	NETLOGIC_RULES,
	TEMPLATES,
	buildNetSolution,
	checkName,
	findCsproj,
	findProjectRoot,
	netSolutionDir,
	parseClass,
	readNetLogic,
	removeNetLogicFile,
	reviewNetLogic,
	templateCode,
	writeNetLogic
} from "../packages/optix/lib/netlogic.js";

const plugin = readFileSync(new URL("../packages/optix/lib/index.js", import.meta.url), "utf8");

/** A throwaway project root with the two files the NetLogic tools read. */
async function scratch() {
	const root = await mkdtemp(join(tmpdir(), "optix-netlogic-"));
	const netSolution = join(root, "ProjectFiles", "NetSolution");
	await rm(netSolution, { recursive: true, force: true });
	await writeFile(join(root, "Demo.optix"), "Name: Demo\nNodes:\n- File: Nodes/UI/UI.yaml\n");
	await (await import("node:fs/promises")).mkdir(netSolution, { recursive: true });
	await writeFile(join(netSolution, "Demo.csproj"), "<Project Sdk=\"Microsoft.NET.Sdk\"></Project>");
	return root;
}

test("a design template is a BaseNetLogic class with one exported method and the marker comment", () => {
	const code = templateCode({ name: "ProjectInfo", kind: "design", template: "blank" });
	assert.equal(code.split("\n")[0].startsWith(MARKER), true);
	assert.match(code, /public class ProjectInfo : BaseNetLogic/u);
	assert.match(code, /\[ExportMethod\]/u);
	assert.match(code, /public void Ping\(\)/u);
	assert.doesNotMatch(code, /PeriodicTask/u);
});

test("a runtime periodic template owns a PeriodicTask and stops it", () => {
	const code = templateCode({ name: "LineClock", kind: "runtime", template: "periodic" });
	assert.match(code, /public class LineClock : BaseNetLogic/u);
	assert.match(code, /new PeriodicTask\(Tick, 1000, LogicObject\)/u);
	assert.match(code, /task\.Start\(\)/u);
	assert.match(code, /task\.Dispose\(\)/u);
	assert.match(code, /using FTOptix\.HMIProject;/u);
	assert.doesNotMatch(code, /\[ExportMethod\]/u);
});

test("a runtime blank template has Start and Stop and no schedule", () => {
	const code = templateCode({ name: "Latch", kind: "runtime", template: "blank" });
	assert.match(code, /public override void Start\(\)/u);
	assert.match(code, /public override void Stop\(\)/u);
	assert.doesNotMatch(code, /PeriodicTask/u);
});

test("parseClass reads the class, the base type and the exported methods", () => {
	const parsed = parseClass(templateCode({ name: "ProjectInfo", kind: "design", template: "blank" }));
	assert.equal(parsed.className, "ProjectInfo");
	assert.equal(parsed.baseClass, "BaseNetLogic");
	assert.equal(parsed.kind, "design");
	assert.equal(parsed.hasStart, false);
	assert.deepEqual(parsed.exportMethods, ["Ping"]);
	assert.ok(parsed.lines > 5);
});

test("a class name has to be a C# identifier", () => {
	assert.equal(checkName("LineSimulator"), "LineSimulator");
	for (const bad of ["1Line", "line-sim", "", "a b", "x".repeat(65)]) {
		assert.throws(() => checkName(bad), /class name/u);
	}
});

test("the root carries the project file and the NetSolution folder the class lives in", async () => {
	const root = await scratch();
	try {
		const resolved = await findProjectRoot("Demo", root);
		assert.equal(resolved.root, root);
		assert.equal(resolved.optixFile, join(root, "Demo.optix"));
		assert.equal(netSolutionDir(root), join(root, "ProjectFiles", "NetSolution"));
		assert.equal(await findCsproj(root), join(root, "ProjectFiles", "NetSolution", "Demo.csproj"));
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test("writing a class refuses empty code and a class name that is not the node name", async () => {
	const root = await scratch();
	try {
		await assert.rejects(() => writeNetLogic(root, "Probe", "   "), /code is empty/u);
		await assert.rejects(
			() => writeNetLogic(root, "Probe", templateCode({ name: "Other", kind: "design", template: "blank" })),
			/must match/u
		);
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test("a write is guarded by the hash the caller read, so a concurrent edit is not lost", async () => {
	const root = await scratch();
	try {
		const first = await writeNetLogic(root, "Probe", templateCode({ name: "Probe", kind: "design", template: "blank" }));
		await assert.rejects(
			() => writeNetLogic(root, "Probe", templateCode({ name: "Probe", kind: "design", template: "blank" }), { expectSha256: "0".repeat(64) }),
			/sha256|changed|hash/u
		);
		const read = await readNetLogic(root, "Probe");
		assert.equal(read.sha256, first.sha256);
		assert.equal(read.className, "Probe");
		const second = await writeNetLogic(root, "Probe", `${read.code}\n// touched\n`, { expectSha256: first.sha256 });
		assert.notEqual(second.sha256, first.sha256);
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test("removing a class that is already gone reports that it removed nothing", async () => {
	const root = await scratch();
	try {
		const missing = await removeNetLogicFile(root, "NeverThere");
		assert.equal(missing.removed, false);
		assert.match(missing.file, /NeverThere\.cs$/u);
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test("the build reports a project path even when it cannot compile", async () => {
	const root = await scratch();
	try {
		const result = await buildNetSolution(root, { timeoutMs: 120_000 });
		assert.equal(typeof result.project, "string");
		assert.equal(typeof result.ok, "boolean");
		assert.ok(Array.isArray(result.errors));
		assert.ok(Array.isArray(result.warnings));
		assert.equal(typeof result.locked, "boolean");
	} finally {
		await rm(root, { recursive: true, force: true });
	}
});

test("the tool exposes list read add edit delete build and run, and gates the writes", () => {
	assert.match(plugin, /name: "optix_script"/u);
	for (const action of ["list", "read", "add", "edit", "delete", "build", "run"]) {
		assert.match(plugin, new RegExp(`"${action}"`, "u"));
	}
	assert.match(plugin, /if \(action === "add" \|\| action === "edit" \|\| action === "delete"\) allowWrite\(true\);/u);
	assert.match(plugin, /action === "run" && settings\.allowInvoke !== true/u);
	assert.match(plugin, /not written by this tool \(no marker comment\)/u);
	assert.match(plugin, /lives inside an imported library composite/u);
	assert.match(plugin, /import \{[^}]*findNetLogicNode[^}]*\} from "\.\/netlogic\.js";/u);
});

test("a class that Studio has not loaded is reported as such, not as a broken method", () => {
	assert.match(plugin, /status: "not-loaded"/u);
	assert.match(plugin, /loaded NetLogic assembly predates it/u);
});

test("an observer template subscribes in Start and unsubscribes in Stop", () => {
	const code = templateCode({ name: "Watcher", kind: "runtime", template: "observer" });
	assert.match(code, /watched\.VariableChange \+= OnValueChange;/u);
	assert.match(code, /watched\.VariableChange -= OnValueChange;/u);
	assert.match(code, /private void OnValueChange\(object sender, VariableChangeEventArgs e\)/u);
	assert.match(code, /try\s*\{/u);
	assert.doesNotMatch(code, /PeriodicTask/u);
});

test("the nav template drives the owner PanelLoader from the NodeId the handler passes", () => {
	const code = templateCode({ name: "NavLogic", kind: "runtime", template: "nav" });
	assert.match(code, /using FTOptix\.UI;/u);
	assert.match(code, /public class NavLogic : BaseNetLogic/u);
	assert.match(code, /loader = Owner as PanelLoader;/u);
	assert.match(code, /\[ExportMethod\]/u);
	assert.match(code, /public void Open\(UAManagedCore\.NodeId screenId\)/u);
	assert.match(code, /InformationModel\.GetObject\(screenId\)/u);
	assert.match(code, /var screen = node as ScreenType;/u);
	assert.match(code, /loader\.ChangePanel\(screen\);/u);
	assert.match(code, /loader = null;/u);
	assert.doesNotMatch(code, /"\/Objects\//u);
	assert.equal(reviewNetLogic(code, { name: "NavLogic", kind: "runtime" }).counts.critical, 0);
});

test("the login template logs in through the Users alias without a hard-coded path", () => {
	const code = templateCode({ name: "LoginLogic", kind: "runtime", template: "login" });
	assert.match(code, /using FTOptix\.Core;/u);
	assert.match(code, /\[ExportMethod\]/u);
	assert.match(code, /public void PerformLogin\(string username, string password, out bool loginResult\)/u);
	assert.match(code, /LogicObject\.GetAlias\("Users"\)/u);
	assert.match(code, /user\.PasswordVariable\.RemoteRead\(\);/u);
	assert.match(code, /loginResult = Session\.ChangeUser\(username, password\);/u);
	assert.match(code, /loginResult = false;/u);
	assert.doesNotMatch(code, /"\/Objects\//u);
	assert.equal(reviewNetLogic(code, { name: "LoginLogic", kind: "runtime" }).counts.critical, 0);
});

test("the fixture template proves a pointer and a datatype without starting the runtime, and puts the value back", () => {
	const code = templateCode({ name: "ProbeLine", kind: "design", template: "fixture" });
	const review = reviewNetLogic(code, { name: "ProbeLine", kind: "design" });
	assert.equal(review.verdict, "clean");
	assert.deepEqual(review.counts, { critical: 0, warning: 0, info: 0 });
	// The whole point of a fixture: Studio runs an [ExportMethod] at design time, so this
	// is the only route that exercises a NetLogic class when the runtime is not running.
	assert.match(code, /\[ExportMethod\]\n\s*public string RunFixture\(\)/u);
	// Same pointer resolution the runtime class uses, so it fails where that class fails.
	assert.match(code, /IUAVariable target = LogicObject\.GetVariable\("Target"\);/u);
	assert.match(code, /targetId = \(NodeId\)target\.Value;/u);
	assert.match(code, /targetId == null \|\| targetId == NodeId\.Empty/u);
	assert.match(code, /IUAVariable value = InformationModel\.GetVariable\(targetId\);/u);
	// Read, write, restore. The write is the proof; the restore is what keeps a probe from
	// damaging the project it was run against, which is OPTIX-NL-15.
	assert.match(code, /dynamic before = value\.Value;\n\s*value\.Value = before;\n\s*dynamic after = value\.Value;/u);
	assert.match(code, /"restored\\":true/u);
	assert.match(code, /Log\.Error\("ProbeLine", "fixture refused: the Target pointer is empty/u);
	assert.doesNotMatch(code, /"\/Objects\//u);
	// Every failure returns a reason rather than throwing, because the reason is the answer.
	for (const reason of ["missing Target pointer", "the Target pointer is not a NodeId", "the Target pointer is empty", "does not resolve to a variable"]) {
		assert.ok(code.includes(reason), `no fixture branch for ${reason}`);
	}
});

test("a fixture is a design-time helper, so a runtime kind refuses it", () => {
	assert.throws(() => templateCode({ name: "Probe", kind: "runtime", template: "fixture" }), /design-time helper/u);
});

test("OPTIX-NL-15 catches an export method that writes a tag and leaves it changed", () => {
	const careless = [
		"public class Nudge : BaseNetLogic",
		"{",
		"    [ExportMethod]",
		"    public string NudgeLine()",
		"    {",
		"        IUAVariable value = LogicObject.GetVariable(\"Target\");",
		"        value.Value = 12;",
		"        Log.Info(\"Nudge\", \"wrote 12\");",
		"        return \"{\\\"ok\\\":true}\";",
		"    }",
		"}"
	].join("\n");
	const flagged = reviewNetLogic(careless, { name: "Nudge", kind: "design" });
	const finding = flagged.findings.find((entry) => entry.rule === "OPTIX-NL-15");
	assert.notEqual(finding, void 0);
	assert.match(finding.message, /value\.Value is written once in an \[ExportMethod\] and never put back/u);
	assert.equal(flagged.verdict, "review");
	// Restoring it is enough, and so is naming the restore - the rule is about the tag the
	// operator is left looking at, not about a stylistic preference.
	const restored = careless.replace("value.Value = 12;", "dynamic before = value.Value;\n        value.Value = before;");
	assert.ok(!reviewNetLogic(restored, { name: "Nudge", kind: "design" }).findings.some((entry) => entry.rule === "OPTIX-NL-15"));
	const named = careless.replace("value.Value = 12;", "value.Value = 12; // the original is restored by the line logic's own tick");
	assert.ok(!reviewNetLogic(named, { name: "Nudge", kind: "design" }).findings.some((entry) => entry.rule === "OPTIX-NL-15"));
	// A runtime class writing its target every tick is the normal case, not a fixture: the
	// census is scoped to [ExportMethod]s, which is what run() executes against a live model.
	const runtime = templateCode({ name: "LineClock", kind: "runtime", template: "periodic" });
	assert.match(runtime, /value\.Value = current \+ 1;/u);
	assert.ok(!reviewNetLogic(runtime, { name: "LineClock", kind: "runtime" }).findings.some((entry) => entry.rule === "OPTIX-NL-15"));
});

test("a template has to be one this tool knows, and a design class cannot start background work", () => {
	assert.deepEqual(TEMPLATES, ["blank", "periodic", "observer", "nav", "login", "fixture"]);
	assert.throws(() => templateCode({ name: "Probe", kind: "runtime", template: "timers" }), /template must be one of/u);
	assert.throws(() => templateCode({ name: "Probe", kind: "design", template: "periodic" }), /design-time NetLogic/u);
	assert.throws(() => templateCode({ name: "Probe", kind: "design", template: "observer" }), /design-time NetLogic/u);
	assert.throws(() => templateCode({ name: "Probe", kind: "design", template: "nav" }), /design-time NetLogic/u);
});

test("the safe periodic template passes the review and holds no node path in its source", () => {
	const code = templateCode({ name: "LineClock", kind: "runtime", template: "periodic" });
	const review = reviewNetLogic(code, { name: "LineClock", kind: "runtime" });
	assert.equal(review.verdict, "clean");
	assert.deepEqual(review.counts, { critical: 0, warning: 0, info: 0 });
	assert.deepEqual(review.findings, []);
	// The convention the demo is built on: the path lives in the project as a pointer,
	// not in the class, so a move in the project tree cannot break the class silently.
	assert.match(code, /IUAVariable target = LogicObject\.GetVariable\("Target"\);/u);
	// The conversion is the read: IUAVariable.Value is a UAValue wrapper, so a `raw is
	// NodeId` test is always false and the cast is what throws when the variable is not
	// DataType NodeId. Measured live 2026-11-17 on AryaSMTLineDemo: a pointer kept as
	// BaseDataType holds a String and the runtime reports it only as a failed Start().
	assert.match(code, /NodeId targetId;\n\s*try\n\s*\{\n\s*targetId = \(NodeId\)target\.Value;/u);
	assert.match(code, /catch \(Exception error\)/u);
	assert.match(code, /create it with DataType NodeId/u);
	assert.match(code, /targetId == null \|\| targetId == NodeId\.Empty/u);
	assert.match(code, /value = InformationModel\.GetVariable\(targetId\);/u);
	// IUAVariable.Value is dynamic: Convert.ToInt32(value.Value) is ambiguous between its
	// bool and DateTime overloads and does not compile (CS0121, Studio 1.8.1.27). The
	// assertion names the statement, not the comment that explains it.
	assert.match(code, /int current = value\.Value;\n\s*value\.Value = current \+ 1;/u);
	assert.doesNotMatch(code, /value\.Value = Convert\.ToInt32/u);
	assert.doesNotMatch(code, /Project\.Current/u);
	assert.equal(review.findings.filter((finding) => finding.rule === "OPTIX-NL-12").length, 0);
});

test("the observer template reads its target through a pointer too", () => {
	const code = templateCode({ name: "LineWatch", kind: "runtime", template: "observer" });
	assert.match(code, /watched = InformationModel\.GetVariable\(targetId\);/u);
	assert.doesNotMatch(code, /Project\.Current/u);
	assert.equal(reviewNetLogic(code, { name: "LineWatch", kind: "runtime" }).counts.warning, 0);
});

test("a pointer read with no empty check is named, and a clean read is not", () => {
	const unchecked = `using UAManagedCore;
using FTOptix.NetLogic;
public class Writes : BaseNetLogic
{
    public override void Start()
    {
        Log.Info("Writes", "starting");
        var pointer = LogicObject.GetVariable("Target");
        var targetId = (NodeId)pointer.Value;
        var value = InformationModel.GetVariable(targetId);
        value.Value = 42;
    }
}
`;
	const flagged = reviewNetLogic(unchecked, { name: "Writes", kind: "runtime" });
	const finding = flagged.findings.find((entry) => entry.rule === "OPTIX-NL-14");
	assert.ok(finding !== undefined, "OPTIX-NL-14 should fire on a cast with no empty check");
	assert.equal(finding.severity, "warning");
	assert.match(finding.fix, /NodeId\.Empty/u);

	const checked = `using UAManagedCore;
using FTOptix.NetLogic;
public class Writes : BaseNetLogic
{
    public override void Start()
    {
        Log.Info("Writes", "starting");
        var pointer = LogicObject.GetVariable("Target");
        var targetId = (NodeId)pointer.Value;
        if (targetId == null || targetId == NodeId.Empty)
        {
            Log.Error("Writes", "the Target pointer is empty");
            return;
        }
        var value = InformationModel.GetVariable(targetId);
        value.Value = 42;
    }
}
`;
	assert.ok(!reviewNetLogic(checked, { name: "Writes", kind: "runtime" }).findings.some((entry) => entry.rule === "OPTIX-NL-14"));
});

test("a path quoted in a comment is not a path in the code", () => {
	const commented = `using UAManagedCore;
using FTOptix.NetLogic;
public class Quiet : BaseNetLogic
{
    // deliberately NOT written this way: Project.Current.GetVariable("Model/Smt/Line")
    public override void Start()
    {
        Log.Info("Quiet", "ready");
    }
}
`;
	assert.ok(!reviewNetLogic(commented, { name: "Quiet", kind: "runtime" }).findings.some((entry) => entry.rule === "OPTIX-NL-12"));
});

test("the review names every practice the runtime punishes", () => {
	const code = `using System;
using FTOptix.NetLogic;
using UAManagedCore;
public class BadLogic : BaseNetLogic
{
    private PeriodicTask task;
    public override void Start()
    {
        task = new PeriodicTask(Tick, 500, LogicObject);
        task.Start();
    }
    private void Tick()
    {
        Thread.Sleep(100);
        var v = Project.Current.GetVariable("Model/x");
        v.Value = 1;
    }
    private void OnChange(object s, VariableChangeEventArgs e) { try { } catch { } }
    public void Subscribe() { Project.Current.GetVariable("Model/x").VariableChange += OnChange; }
}
`;
	const review = reviewNetLogic(code, { name: "WrongName", kind: "runtime" });
	assert.equal(review.verdict, "block");
	assert.equal(review.counts.critical, 3);
	assert.equal(review.counts.warning, 5);
	const rules = review.findings.map((finding) => finding.rule);
	for (const rule of ["OPTIX-NL-03", "OPTIX-NL-04", "OPTIX-NL-05", "OPTIX-NL-06", "OPTIX-NL-07", "OPTIX-NL-08", "OPTIX-NL-10", "OPTIX-NL-11", "OPTIX-NL-12"]) {
		assert.ok(rules.includes(rule), `${rule} should fire`);
	}
	for (const finding of review.findings) {
		assert.equal(typeof finding.line, "number");
		assert.ok(finding.line >= 1);
		assert.match(finding.fix, /\w/u);
		assert.match(finding.source, /^[a-z-]+$/u);
	}
});

test("a warning alone is review, not block, and a design class is judged by its own rules", () => {
	const code = `using System;
using UAManagedCore;
using FTOptix.NetLogic;
public class Ticker : BaseNetLogic
{
    private PeriodicTask task;
    public override void Start()
    {
        Log.Info("Ticker", "starting");
        task = new PeriodicTask(Tick, 1000, LogicObject);
        task.Start();
    }
    public override void Stop()
    {
        if (task != null) { task.Dispose(); task = null; }
    }
    private void Tick()
    {
        Log.Info("Ticker", "tick");
    }
}
`;
	const review = reviewNetLogic(code, { name: "Ticker", kind: "runtime" });
	assert.equal(review.verdict, "review");
	assert.deepEqual(review.findings.map((finding) => finding.rule), ["OPTIX-NL-04"]);
	const design = reviewNetLogic(
		`using System;
using UAManagedCore;
using FTOptix.NetLogic;
public class Helper : BaseNetLogic
{
    [ExportMethod]
    public void Run()
    {
        var task = new System.Threading.Tasks.Task(() => Log.Info("Helper", "ran"));
        task.Start();
    }
}
`,
		{ name: "Helper", kind: "design" }
	);
	assert.ok(design.findings.some((finding) => finding.rule === "OPTIX-NL-09"));
});

test("every review rule names its severity, fix and cheat-sheet page", () => {
	const ids = Object.keys(NETLOGIC_RULES);
	assert.equal(ids.length, 13);
	for (const id of ids) {
		assert.match(id, /^OPTIX-NL-\d{2}$/u);
		const rule = NETLOGIC_RULES[id];
		assert.ok(["critical", "warning", "info"].includes(rule.severity), `${id} severity`);
		assert.match(rule.title, /\w/u);
		assert.match(rule.fix, /\w/u);
		assert.match(rule.source, /^[a-z][a-z-]+$/u);
	}
});

test("SetImageContent is flagged where the cheat sheet says it cannot work", () => {
	const design = `using FTOptix.UI;
public class Painter : BaseNetLogic
{
    [ExportMethod]
    public void Paint()
    {
        Owner.Get<AdvancedSVGImage>("AdvancedSVGImage1").SetImageContent("<svg/>");
    }
}
`;
	const designReview = reviewNetLogic(design, { name: "Painter", kind: "design" });
	const designFinding = designReview.findings.find((finding) => finding.rule === "OPTIX-NL-13");
	assert.ok(designFinding !== undefined, "a design-time SetImageContent should be flagged");
	assert.match(designFinding.message, /design time/u);
	assert.equal(designFinding.source, "advanced-svg");
	assert.match(designFinding.fix, /advanced-svg\.md|element-access\.md/u);

	const start = `using FTOptix.UI;
public class Painter : BaseNetLogic
{
    private AdvancedSVGImage image;
    public override void Start()
    {
        image = Owner.Get<AdvancedSVGImage>("AdvancedSVGImage1");
        image.SetImageContent("<svg/>");
    }
    public override void Stop() { }
}
`;
	const startReview = reviewNetLogic(start, { name: "Painter", kind: "runtime" });
	const startFinding = startReview.findings.find((finding) => finding.rule === "OPTIX-NL-13");
	assert.ok(startFinding !== undefined, "SetImageContent in Start() should be flagged");
	assert.match(startFinding.message, /Start\(\)/u);

	const observer = `using FTOptix.UI;
public class Painter : BaseNetLogic
{
    private AdvancedSVGImage image;
    public override void Start()
    {
        Log.Info("Painter", "ready");
        image = Owner.Get<AdvancedSVGImage>("AdvancedSVGImage1");
    }
    private void OnLoad(object sender, System.EventArgs args)
    {
        image.SetImageContent("<svg/>");
    }
    public override void Stop() { }
}
`;
	const observerReview = reviewNetLogic(observer, { name: "Painter", kind: "runtime" });
	assert.ok(!observerReview.findings.some((finding) => finding.rule === "OPTIX-NL-13"), "a call outside Start() is the documented place for it");
});

test("the tool reviews code on the write path, and refuses a block unless forced", () => {
	assert.match(plugin, /"list", "read", "review", "add", "edit", "delete", "build", "run"/u);
	assert.match(plugin, /reviewNetLogic\(/u);
	assert.match(plugin, /refusing \$\{wanted\} - the review rates this code block/u);
	assert.match(plugin, /pass force:true to write it anyway/u);
	assert.match(plugin, /args\.lint === false \? void 0 : reviewNetLogic/u);
	assert.match(plugin, /if \(action === "review"\)/u);
	assert.match(plugin, /TEMPLATES\.includes\(template\)/u);
});
