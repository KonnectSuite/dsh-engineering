/**
 * Prepare and verify FactoryTalk View asset exports.
 *
 * Rockwell ships desktop wizards for the assets the normal export cannot carry:
 * `DatabaseConverter.exe` (the "Tag Import and Export Wizard") writes the tag
 * database to CSV, and the Alarm Import Export Wizard writes the alarm
 * configuration to XML. Both are dialogs; the reliable actuator is the
 * harness's own computer use.
 *
 * This module does the parts a tool can do deterministically: resolve the
 * application's `.med`, name the wizard and the exact file that must appear, and
 * on the way back validate that the file is a real export before copying it.
 *
 * @module dsh-engineering-ftview/studio-assets
 */
/** Kinds of asset the wizards produce. */
export type AssetKind = 'tags' | 'alarms';
/** What preparing an export tells the caller to do. */
export interface AssetPlan {
    /** Application name. */
    readonly application: string;
    /** Asset kind. */
    readonly kind: AssetKind;
    /** Application database handed to the wizard. */
    readonly med: string;
    /** File the wizard must write. */
    readonly destination: string;
    /** Wizard executable, when one is known. */
    readonly wizard?: string;
    /** Steps for the computer-use agent. */
    readonly steps: readonly string[];
}
/** What accepting an export found. */
export interface AcceptedAsset {
    /** Asset kind. */
    readonly kind: AssetKind;
    /** Verified source file. */
    readonly source: string;
    /** Size in bytes. */
    readonly bytes: number;
    /** Modification time, ISO. */
    readonly modified: string;
    /** Rows (CSV) or alarm elements (XML). */
    readonly entries: number;
    /** Where the file was copied, when a destination was given. */
    readonly copiedTo?: string;
}
/** The installed tag wizard. */
export declare function tagWizardPath(): string;
/**
 * Build the instruction plan for one application's tag export.
 *
 * @param application - Application name as `ftview_apps` lists it.
 * @param documentsRoot - Public Documents folder, injectable for tests.
 * @param wizard - Wizard path, injectable for tests.
 * @returns Paths and the steps the actuator must perform.
 */
export declare function prepareTagExport(application: string, documentsRoot?: string, wizard?: string, exportRoot?: string): AssetPlan;
/**
 * Validate an asset file the wizard produced and optionally copy it.
 *
 * Tags: a FactoryTalk CSV whose header names `Tag Name`, with at least one data
 * row. Alarms: XML whose root element is `<alarms>`. Empty or wrong-shaped files
 * are refused instead of copied.
 *
 * @param kind - Asset kind.
 * @param source - File to verify.
 * @param destination - Optional folder or file to copy into.
 * @returns What was verified and where it went.
 */
export declare function acceptAsset(kind: AssetKind, source: string, destination?: string): AcceptedAsset;
/**
 * Build the instruction plan for one application's alarm export.
 *
 * The Alarm Import Export Wizard is a dialog hosted by FactoryTalk View Studio
 * (it runs inside `VStudio.exe`), so there is no executable to start: the
 * application must be open, and the wizard is reached from Studio's menu. The
 * wizard defaults to the store folder and the file name `Alarms`, which is the
 * expected file below.
 *
 * @param application - Application name as `ftview_apps` lists it.
 * @param documentsRoot - Public Documents folder, injectable for tests.
 * @returns Paths and the steps the actuator must perform.
 */
export declare function prepareAlarmExport(application: string, documentsRoot?: string, exportRoot?: string): AssetPlan;
/** A prepared import package for the Graphics Import Export Wizard. */
export interface DisplayImportPlan {
    /** Folder holding the display XML files and the batch import file. */
    readonly folder: string;
    /** Batch import file the wizard consumes. */
    readonly manifest: string;
    /** Display names copied into the folder. */
    readonly displays: readonly string[];
    /** Steps for the computer-use agent. */
    readonly steps: readonly string[];
    /** Per-display import action written into the manifest. */
    readonly decisions: readonly {
        readonly display: string;
        readonly action: 'create' | 'update';
    }[];
    /** Displays the application does not have yet. */
    readonly created: number;
    /** Displays the application already has. */
    readonly updated: number;
}
/**
 * Build a batch import folder from an applied export.
 *
 * `ftview_apply` writes display XML beside a manifest; the Graphics Import
 * Export Wizard needs the files and a `gfxImport` file together, and the app
 * name in the manifest is not what the plugin knows, so the manifest is written
 * from the selected display names. Each source file must be a `<gfx>` document:
 * anything else is refused rather than handed to Studio.
 *
 * @param exportRoot - Applied export folder containing `Displays/`.
 * @param displays - Display names to import, without `.xml`.
 * @param outputRoot - New folder for the package.
 * @returns The package paths and the wizard steps.
 */
export declare function prepareDisplayImport(exportRoot: string, displays: readonly string[], outputRoot: string, mode?: 'create' | 'update', existing?: readonly string[]): DisplayImportPlan;
/** A prepared component list file for the Add Component Tool. */
export interface ComponentPackagePlan {
    /** Folder holding the component XML files and the list file. */
    readonly folder: string;
    /** Component list file SEAddComponent consumes. */
    readonly listFile: string;
    /** Install log SEAddComponent writes beside the list file. */
    readonly logFile: string;
    /** Command line that runs the install. */
    readonly command: string;
    /** Packaged components with their category and target folder. */
    readonly components: readonly {
        readonly file: string;
        readonly category: string;
        readonly folder: string;
    }[];
    /** Steps for the computer-use agent. */
    readonly steps: readonly string[];
}
/** Category types the Add Component Tool installs into. */
export declare const COMPONENT_CATEGORIES: readonly ["Graphics;Displays", "Graphics;Global Objects", "Graphics;Images", "Graphics;DisplayFolders", "Graphics;GlobalObjectsFolders"];
/** Characters the Add Component Tool refuses inside a component name. */
export declare const COMPONENT_FORBIDDEN: RegExp;
/**
 * Build a component list file for the Add Component Tool.
 *
 * `SEAddComponent <application> ME / "<list file>" [overwrite]` installs XML
 * components into an application from a list file naming each file, its
 * category and the folder inside the application it lands in. The tool writes
 * `$AddComponent.txt` beside the list file as the install log, and exits 0 on
 * success, 1 on refusal. Each packaged display must be a `<gfx>` document that
 * parses: a file Studio would refuse is refused here, where the reason is legible.
 *
 * @param application - Application name as `ftview_apps` lists it.
 * @param exportRoot - Applied export folder containing `Displays/`.
 * @param components - Component (display) names, without `.xml`.
 * @param outputRoot - New folder for the package.
 * @param category - Category to install into, one of `COMPONENT_CATEGORIES`.
 * @param targetFolder - Folder inside the application; empty installs at the root of
 *   the category, and a leading separator is dropped rather than passed on. Measured
 *   on Studio 15.0: a component with no `folder` attribute lands at the root,
 *   `folder="\"` makes a folder with an empty name in the tree, and `folder="/"`
 *   makes the tool import the file and then fail the move ("Program completed with
 *   ERRORS." with no "Moving component" line).
 * @param overwrite - Append `overwrite` to the command, replacing existing components.
 * @returns The package paths, the command and the steps.
 */
export declare function prepareComponentPackage(application: string, exportRoot: string, components: readonly string[], outputRoot: string, category?: string, targetFolder?: string, overwrite?: boolean): ComponentPackagePlan;
/**
 * Display names an export folder holds.
 *
 * This is how the plugin learns whether a display already exists in the
 * application: export the application as it stands, then pass the folder.
 *
 * @param exportRoot - Export folder containing `Displays/`.
 * @returns Display names without the `.xml` suffix.
 */
export interface PackageComparison {
    /** Displays the application already holds with the same objects. */
    readonly unchanged: readonly string[];
    /** Displays that exist but differ. */
    readonly changed: readonly string[];
    /** Displays the application does not have. */
    readonly added: readonly string[];
}
/**
 * Compare packaged displays with the application export they will replace.
 *
 * An import rewrites the display, so one whose objects already match costs an
 * update and changes nothing; saying so lets a package drop it before asking.
 *
 * @param exportRoot - Package folder containing the display XML.
 * @param currentRoot - Export of the application as it stands.
 * @param displays - Display names to compare.
 * @param layout - `package` reads `<root>/<name>.xml`; `export` reads `<root>/Displays/<name>.xml`.
 * @returns Which displays are unchanged, changed or new.
 */
export declare function comparePackage(exportRoot: string, currentRoot: string, displays: readonly string[], layout?: 'package' | 'export'): PackageComparison;
export declare function displayNamesIn(exportRoot: string): string[];
