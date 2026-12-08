---
name: cad-sheet-set
description: Build a plotted set: layouts and page setup per ANSI sheet, title block and revision table, plot styles, single and multi-sheet output, and the verified save.
whenToUse: The user asks for a printable sheet or a set, a PDF or SVG deliverable, a title block, a revision, or a plot that came out wrong (blank, cropped, tiny text, wrong scale).
---

# Sheet Set and Plot

A new build starts from the brief, our packaged templates and `engineering_reference` — not from what is installed, open or on disk; the host is read only when the operator points at it, or when the work is inside an existing project (`CRAFT-ORD-01`).

A plot is a claim about paper. Make the claim small enough to be true: one sheet, one page setup, one plot style, then the set.

## Sheet setup

1. `ecad_layout` action list to see the layouts and the active one.
2. Action create for a new sheet, then action setup with the paper (`ANSI A` through `ANSI D`), orientation, scale, area and plot style. Choose the scale first: it fixes the text height, the dimension size and the viewport scale. A 1:2 sheet at ANSI B is 22 x 17 inches; a 1:1 sheet is 11 x 8.5.
3. Action titleBlock inserts the title-block block at the lower-right corner. The block's attributes carry the fields the project knows: title, drawn, checked, date, sheet, revision, project, client. Fill them from the project manifest, not from memory, and leave a field blank rather than inventing it.
4. **Prefer the bundled sheet.** Electrical plugin 0.10.0 ships `FC-ANSI-A`, `-B`, `-C`, `-D` (landscape), the A and B portrait variants, and `FC-ISO-A3`/`A4`, installed by `content\templates\install-templates.ps1` into `%APPDATA%\OpenCADStudio\templates`. Open the matching one instead of rebuilding the frame and title block by hand, and say which template the set started from. Managed mode cannot write into `%APPDATA%`: ask the operator to run the installer once, then open the template read-only.
5. A viewport still needs the editor's own viewport command. Set its scale to the sheet scale; two different scales on one sheet is a defect unless the sheet says so.

## The plot

`ecad_plot` writes PDF or SVG by extension. One sheet: layout by name. The whole set: layout all, and per page when each sheet should be its own file. Give paper, orientation, scale, area and plot style every time; a default that happens to match is not a decision.

- The path must be absolute and inside the work folder in managed mode. The tool refuses a path outside it rather than widening the folder.
- `fit` and `center` are for a check print, not for a controlled drawing: a fitted plot has no scale.
- The plugin's 0.8.2 fixes are the floor for a trustworthy plot: extents included the identity marker before that, text heights were wrong, and sheet drift was silent. `ecad_status` reports the feature state; on an older build, say the plot is unverified.

## What a plot proves

The file exists, the pages are the ones asked for, and the paths are inside the work folder. It does not prove ink coverage, line weight, or that the text is legible. `ecad_capture` shows the viewport; a person still signs the sheet. Say which of the three you have.

## The set

1. `ecad_project` action toc to list the sheets and their index numbers.
2. `ecad_verify` on each drawing before plotting the set: tags and counts first, plot second. A sheet that fails verify does not go into the book.
3. Plot with layout all; name the file after the job and the revision, not after the folder.
4. Save through the verified path (`ecad_drawings` action save) so the file on disk is the file that was checked, with its SHA-256 recorded.

## Common failures

- Blank page: the plot area is a window outside the drawing, or the layout has no viewport. Check the area and the layout before re-plotting.
- Cropped border: the plot area is extents and the identity marker sits outside the border; use the layout area, or the border window.
- Tiny or huge text: the sheet scale and the text height disagree. Fix the scale, not each text object.
- Wrong sheet in the set: the layout name and the project row disagree. Fix the project row, then re-plot.

Stop when the paper, the scale or the revision is unknown. A plotted guess is worse than an unplotted fact.
