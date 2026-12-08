<!-- source: OpenCadElectrical v0.11.0 @ 3f96e34 -->

# Drawing templates

<!-- source: OpenCadElectrical v0.11.0 @ 3f96e34 -->

The plugin ships a template pack: ANSI and ISO sheet borders with a title block. The pack is data, installed into the editor's template store by a script, not by a command.

## The eight sheets

| Template | Sheet |
|---|---|
| `FC-ANSI-A` / `FC-ANSI-A-portrait` | ANSI A, landscape / portrait |
| `FC-ANSI-B` / `FC-ANSI-B-portrait` | ANSI B, landscape / portrait |
| `FC-ANSI-C` | ANSI C |
| `FC-ANSI-D` | ANSI D |
| `FC-ISO-A3` | ISO A3 |
| `FC-ISO-A4` | ISO A4 |

The repository keeps `content/templates/index.json`, `FC-template-manifest.txt` (each file with `bytes=` and `sha256=`) and the install/uninstall scripts.

## Installing

`content\templates\install-templates.ps1` copies the `.dwt` files into `%APPDATA%\OpenCADStudio\templates`. It is additive and it does not touch an existing template with the same name. The uninstall script removes only the files the manifest names.

**Managed mode cannot do this.** Managed mode maps the drawing work folder and refuses writes outside it; the template store is under `%APPDATA%`, outside the map. A managed task therefore uses a template that is already installed, or asks the operator to run the installer. `ecad_profile` reports whether the pack is present and prints the manual step; it never writes the store itself.

## Using a template

Start a drawing from the template in the editor (`ocs_new` with a template path, or the editor's own New dialog), then bind the drawing as a project sheet with `ecad_project`. The template supplies paper, border and title block; the project manifest supplies sheet identity, numbering and the book's table of contents. One does not replace the other:

- the template is the sheet's appearance;
- the project sheet is the sheet's identity and place in the book.

A drawing made from a template but never bound is an unnumbered sheet: it plots, but it has no row in the TOC, BOM or cross-reference.

## Verifying

- The title block text is what the template contains; the plugin does not rewrite it.
- Paper size and orientation come from the `.dwt`; a plot whose page setup overrides them is a different artifact than the sheet.
- The manifest's `sha256` is how a changed template is detected. If the installed file's hash differs, the pack was edited locally; treat the sheet's appearance as local, not the released one.

## Limits

The pack is installed per user, not per project, and the bundle does not redistribute it. A machine without the pack still opens and edits drawings; it just cannot start from these borders. Name the missing pack in the hand-off rather than drawing a border by hand.