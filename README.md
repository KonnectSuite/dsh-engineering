# AryaCode Engineering

[![Version](https://img.shields.io/badge/version-0.112.1-informational.svg)](CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![DSH 0.3.0-rc.2](https://img.shields.io/badge/DSH-0.3.0--rc.2-6b4fbb.svg)

**Automation-engineering tools, skills and file viewers for DeepSeek Harness / AryaCode.** One
install gives an agent the surfaces an automation engineer works in: Studio 5000, FactoryTalk
View ME, FactoryTalk Optix, MotionWorks IEC 3, OpenCAD Studio with the OpenCadElectrical plugin,
RSLogix 5 and RSLogix 500 reads, SLC 500 / PLC-5 to Logix migration, and a read-only DXF/DWG
drawing preview.

**One bundle: 10 component rows · 230 tools · 7 products · every component is beta**

## What it does

| Component | Tools | Default | Stability | Docs | What it adds |
|---|---|---|---|---|---|
| **Studio 5000 L5X** | 60 | on | beta | [L5X](docs/products/l5x.md) | Read, check, compare and document an L5X/ACD; stage ladder edits as a new file; edit module and channel descriptions through the SDK; optional Logix Designer SDK work; live EtherNet/IP reads and two approval-gated writes; `l5x_docs` over the authored corpus and the installed Studio help index, with revision guards |
| **FactoryTalk View ME** | 53 | on | beta | [FactoryTalk View](docs/products/ftview/README.md) · [Cross-referencing HMI to PLC](docs/products/ftview/cross-reference.md) | Read an ME export, run structural checks, edit displays, tags and objects, validate against the vendor schema, stage a Studio import handoff, and search `ftview_docs` |
| **FactoryTalk Optix** | 35 | on | beta | [Optix](docs/products/optix/README.md) · [NetLogic](docs/products/optix/netlogic.md) · [Screens](docs/products/optix/screens.md) · [Project model](docs/products/optix/project.md) · [Artwork](docs/products/optix/artwork.md) · [Production readiness](docs/products/optix/production.md) · [Design-loop contract](docs/products/optix/design-loop-contract.md) | Read and author a loaded Optix Studio project through a bridge, draw operator screens, write and compile NetLogic C#, drive the emulator preview |
| **Electrical Designer** | 22 | on | beta | [Electrical Designer](docs/products/electrical-designer.md) · [Electrical reference](docs/reference/electrical.md) · [Surface decision](docs/decisions/electrical-skill-surface.md) | Drive OpenCAD Studio over its MCP server: probe the editor and plugin, read and write parts, terminals, wires and ratings, harvest circuits, report and verify the drawing records, and draft the CAD layer (draw, edit, annotate, layers, blocks, layout, plot, measure) |
| **MotionWorks IEC** | 24 | on | beta | [MotionWorks IEC](docs/products/mwi.md) | Operate a running MotionWorks IEC 3 Pro IDE on the real project files: read, edit, compile, diagnose, verify - and report honestly when the IDE is absent |
| **SLC 500 and PLC-5 to Logix migration** | 8 | on | beta | [Migration](docs/products/migration.md) | Assess a legacy program, lint the `.L5K` the migration wizard writes, resolve its conversion markers, write the report a person signs off from, and search `migration_docs` |
| **RSLogix 5 (PLC-5) program reads** | 15 | off | beta | [PLC-5](docs/products/plc5.md) | Open a `.RSP` hidden and read program files, ladder, symbols, I/O footprint, chassis configuration and processor identity; six read-only text-export readers and `plc5_docs` |
| **RSLogix 500 (SLC 500 and MicroLogix) program reads** | 10 | off | beta | [SLC 500](docs/products/slc.md) | Read a text export or `.SLC` export - ladder, data files, I/O footprint, chassis configuration, processor identity and documentation; `slc500_docs`; the `.RSS` automation path answers honestly when it cannot read |
| **Engineering resources** | 3 | on | beta | [Resources](docs/products/resources.md) | A local standards corpus (IEC 61131-3, Rockwell, Yaskawa, HMI, Optix, craft rules), a house-style profile of the open project, and the dependency board that reports what this machine needs and installs the pieces the bundle can |
| **Ladder, display and drawing previews** | 0 | on | beta | [Architecture](docs/architecture.md) · [Drawing preview](docs/products/ecad/README.md) | Three file viewers: `.l5x`/`.acd` ladder, ME display `.xml`, and DXF/DWG drawings |

Every component is beta until the bundle is declared 1.0: the tool sets and result contracts may
still change. [Why each is beta](docs/reference/components.md#maturity) and the full
[component contract](docs/reference/components.md) record what is proved and what has not.

The generated tool reference covers the tools built from this repository; the 35 vendored Optix tools are not in the generated reference and are documented on
[the Optix pages](docs/products/optix/README.md).

Also included: engineering **skills** the model can load, a **knowledge and documentation**
toolchain, one **switch per component** (turn off what a machine does not use), and a **safety**
model where operations that could change a controller ask first.

## Switches

The bundle inserts one row per product or surface. Every row is a switch on the Plugins page;
all ship on except the two marked off by default.

| Row id | What it mounts | Default |
| --- | --- | --- |
| `l5x` | Studio 5000 L5X and ACD reads, diagrams and the L5X viewer | on |
| `ftview` | FactoryTalk View ME reads, edits and the Studio handoff | on |
| `mwi` | MotionWorks IEC 3 session, reads, verify and guidance | on |
| `viewers` | the three preview faces: L5X ladder, FactoryTalk View ME display, DXF/DWG drawing preview | on |
| `engineering-resources` | local standards corpus, house-style profile and the engineering-standards skill | on |
| `migration` | SLC 500 / PLC-5 to Logix migration support | on |
| `plc5` | RSLogix 5 (PLC-5) read-only product row | **off by default** |
| `slc` | RSLogix 500 (SLC 500 / MicroLogix) read-only product row | **off by default** |
| `optix` | FactoryTalk Optix project and NetLogic surfaces | on |
| `ecad` | OpenCAD Studio drafting surface and the OpenCadElectrical plugin | on |

Turn any row off from its Configure page when the profile is read-only or the request budget is
tight. PLC-5 and SLC 500 are read-only surfaces on a legacy platform, so they ship listed and
disabled until a person enables them.

## Screenshots

![The engineering viewer showing a ladder-logic routine](docs/figures/viewer-ladder.png)

![A structured-text routine in the engineering viewer](docs/figures/viewer-st.png)

![The Development components page listing the bundle rows](docs/images/dev-components.png)

More figures and diagrams live in `docs/figures/` and `docs/diagrams/`; the printable handbook is
[docs/handbook/engineering-handbook.pdf](docs/handbook/engineering-handbook.pdf).

## Requirements

| Component | Requirement |
| --- | --- |
| Host | DSH / AryaCode `^0.2.2-alpha.2 \|\| ^0.3.0-rc.2` (verified on AryaCode 0.3.0-rc.2) |
| Node.js | `^22.19.0 \|\| >=24.0.0` |
| Host-provided peers | `@deepseek-ai/cordis` `>=4.0.4 <5.0.0`; `@deepseek-ai/dsh-compaction-basic`, `dsh-llm`, `dsh-subprocess`, `dsh-typert-protocol`, `dsh-util-values` at `^0.2.1-rc.3 \|\| ^0.2.2-alpha.2 \|\| ^0.3.0-rc.2`; `dsh-tool-skill` `^0.2.0-rc.2 \|\| ^0.3.0-rc.2`; `dsh-tools` `^0.2.2-alpha.2 \|\| ^0.3.0-rc.2` |
| Product tools | Each component row states its own prerequisites (for example Studio 5000, FactoryTalk View ME, Office/Office Open XML readers, a browser for print figures). See [docs/getting-started.md](docs/getting-started.md). |

## Install into DSH / AryaCode

### From the Arya plugin index (Discover)

1. Open **Plugins -> Discover**.
2. Choose **Add index source** (or the index menu -> **Manage index sources...**) and add:

   ```text
   https://cdn.jsdelivr.net/gh/KonnectSuite/arya-plugin-index@main/index.json
   ```

3. Find **AryaCode Engineering**, open its page and press **Install**.

### From Plugin Manager (Git)

1. Open **Plugins -> Installed** and install a plugin from a Git spec.
2. Enter `github:KonnectSuite/dsh-engineering` (default branch) or pin the release tag:
   `github:KonnectSuite/dsh-engineering#v0.112.1`.
3. Confirm the install and restart AryaCode if the Plugins page asks.

### Not from npm

AryaCode Engineering is released from GitHub (the GitHub release carries the tarball). It is
**no longer installed from npm**: the registry's newest copy is 0.109.0 and is older than the
current GitHub release 0.112.1. Use the index or the Git spec above.

## Usage

1. After install, open the **Engineering** row in AryaCode. It lists one switch per component.
2. Turn on the components this machine uses; each adds its tools and viewer to the agent.
3. Start a session: the bundle's skills and tools are available to the model. Start with
   [docs/getting-started.md](docs/getting-started.md) and the
   [handbook](docs/handbook/engineering-handbook.pdf).
4. Operations that could change a controller ask for approval first; read
   [docs/handbook/src/130-safety-and-approvals.md](docs/handbook/src/130-safety-and-approvals.md).

## Configuration

- Switches for every component live on the plugin's settings page.
- Product-specific settings (paths, viewer options) are documented in `docs/products/` and the
  handbook.
- No environment variable is required for the normal path. Component rows report what is missing.

## Development

```powershell
pnpm install
node scripts/test.mjs   # 93 test files, all pass
pnpm docs:check
pnpm check:package
```

Other scripts in `package.json` cover docs figures, resource builds, face builds and the e2e
harness (`e2e:ladder`, `e2e:diagrams`, `e2e:routines`, ...).

## Changelog

See [CHANGELOG.md](CHANGELOG.md). 0.112.1 is the current release. It carries the
AryaCode 0.3.0-rc.2 ranges in `engines.dsh`, `dsh.engines.dsh` and the peer ranges, and the
Cordis root fix below. No tool or viewer code changed for 0.3.0-rc.2.

## License

[MIT](LICENSE). Third-party notices: [NOTICE.md](NOTICE.md).

## Credits

AryaCode / KonnectSuite. Rockwell Automation, Studio 5000, FactoryTalk, RSLogix and related names
are trademarks of Rockwell Automation, Inc.; this bundle is not affiliated with or endorsed by
Rockwell Automation.
