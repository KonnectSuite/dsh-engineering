# Snapshotting tags and alarms from a live application

<!-- section: Authoring; identifiers: MDF, EBUSY, MachineAlarms.mal, stream version, DatabaseConverter -->

When authoring against an installed ME application, the tag and alarm snapshots come from the
application's databases, and two behaviors are worth knowing before you hit them:

- **The tag database is locked while the application is open in Studio.** `ftview_tag_snapshot` copies
  `TAG/<application>.MDF` and decodes it through a local SQL attachment; if the app is open the copy
  fails with `EBUSY`. Close the application in Studio first, or export tags with the
  Tag Import/Export Wizard (DatabaseConverter) instead.
- **The alarm decoder matches the wizard's stream version.** The Alarm Import/Export Wizard and the
  decoder both emit the same `<alarms>` document, but a `.mal` file carries an internal stream version,
  and Studio 15 writes applications at version 14 while some tool paths assume 16. If `ftview_alarm_snapshot`
  refuses a file, that version mismatch is the first thing to suspect; the Graphics Import/Export and
  Alarm Wizard remain the fallback for older or unusual databases.

Neither snapshot touches the application database and neither needs Studio running. Verify a snapshot
with `ftview_studio_export_accept`, which validates the CSV or XML shape and can copy it into an export
folder. Treat an alarm or tag file that did not come from the wizard or these decoders as unverified:
the export can only prove what it parses, not what the runtime will load.
