# Import AryaMachine-Build2

In FactoryTalk View Studio open **AryaMachine-Build2**, then right-click **Displays > Import and Export**.

1. Select "Import graphic information into displays" -> Next.
2. Choose Yes to back up the displays that will be modified -> Next (accept the backup folder).
3. Choose "Multiple displays batch import file" -> Next.
4. Select `Displays/BatchImport_AryaMachine-Build2.xml` -> Finish.
5. The wizard opens an import error log text file when the import ends: read it before opening any display — a refused file is named there.

The manifest holds 6 display(s): 0 to create, 6 to update (ALARMS, CONTROL, LOGIN, MAIN, OEE, TREND).
A "create" entry fails when the display already exists, and an "update" entry fails when it does not.

Then:
1. Verify each display opens without warnings.
2. Create the runtime application (`.mer`).
3. Run `ftview_verify_import` to prove the import matches this draft.
