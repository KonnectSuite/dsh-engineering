# Packaging and release

What the tarball contains, how it is built, and how it is released from `main`. The distribution model
itself (one package, one row per product, vendored components) is explained in
[architecture.md](../architecture.md).

## What ships

`package.json` `files` is the whole answer:

| Path | Why it ships |
|---|---|
| `cordis.patch.yml` | The bundle patch a profile mounts: nine rows, each naming an export of this package |
| `entries/**/*` | One entry module per row — the plugin the row mounts |
| `lib/**/*` | The package root (`index.js`, `typert.host.js`) and the one `client.js` browser bundle |
| `src/remote/**/*` | The drawing Remote service the viewer calls |
| `vendor/**/*` | The eight assembled component trees, including each component's `SKILL.md`, plus the drawing viewer payload |
| `locale/*.json` | The English and Chinese UI strings |
| `presets/**/*` | The billion-context compaction gate adapter |
| `README.md`, `LICENSE`, `NOTICE.md` | The public face and the third-party notices |

Nothing else: `test/`, `scripts/`, `docs/`, `tmp/` and `artifacts/` are repository state, not payload.
`pnpm check:package` proves it — every path a mount needs at run time is matched by `files` and exists on
disk, every row's export target is present, and the unpacked size is reported against the market's
64 MiB cap (24.4 MiB today in 1,284 files, dominated by `vendor/ecad/assets/acadrust.wasm`).

It also reads every bare import the node-side payload makes — `entries/`, `lib/`, `presets/` and
`vendor/`, minus the browser faces — and reports one the manifest does not declare. A copy that happens to
resolve because the host hoisted it is not a declared dependency: the vendored Optix build output needed
`@deepseek-ai/dsh-tools` and `@deepseek-ai/dsh-subprocess` that way. Both are now peer dependencies (the
host provides them) plus a dev dependency at the version this repository resolves.

## Build order

```sh
pnpm install
pnpm -r build          # each workspace package's lib/ (gitignored build output)
pnpm build:client      # lib/client.js from the four faces (committed; the suite fails when stale)
pnpm assemble          # vendor/ from the eight components' build output, plus the drawing viewer payload
pnpm test              # patch, docs agreement, packaging, tool reference, dependencies, client face
pnpm check:package     # what npm would receive, and how big it is
```

`pnpm build:release` runs the component build, the client bundle and the assemble step. There is no
`prepack` or `prepare` lifecycle: pnpm would execute it while fetching a `github:` dependency and refuse
the install until the package is allowlisted, so the release script and this command are the only paths
that rebuild. `scripts/assemble.mjs` refuses a component whose `lib/` is older than its `src/` and names
a copy that fails instead of skipping it silently.

`vendor/` and the root `lib/` are committed, because `main` is what a `github:` install mounts. CI
assembles and then fails unless `git diff --exit-code -- vendor lib` is clean, so a source change that
was never rebuilt cannot ship the previous payload.

`packages/optix` is the exception: it has no source in this repository, so its `lib/` is tracked and is
the source of truth (`.gitignore` keeps `!packages/optix/lib/`).

## Release

Release in batches, only on request. `pnpm release <x.y.z>` runs the build, `docs:check`,
`check:package` and the suite, commits the payload, tags `vX.Y.Z`, pushes `main` and the tag, and
attaches the tarball and its sha256 to the GitHub Release. There is no npm publish and no market write;
the central card is frozen at the last npm version, 0.109.0. The full rules are in
[AGENTS.md](../../AGENTS.md).

A release is done when `gh release view v<version>` shows the tarball and `.sha256`, and
`git ls-remote --tags origin v<version>` answers.

## Updating a profile

The profile dependency is the bare spec `github:KonnectSuite/dsh-engineering`, which follows `main`;
the lockfile pins the commit it resolved. To move to the newer `main`:

```sh
dsh plugin --profile <name> remove @aryacode/dsh-engineering
dsh plugin --profile <name> add github:KonnectSuite/dsh-engineering
```

Then check the profile lockfile's commit equals `git ls-remote origin main`. The in-app generic
**Update** reads npm and refuses a git install, and `pnpm update` does not move a bare GitHub spec
either; the remove/add pair is the supported path.

## Verifying a release on this machine

```sh
gh release view v<version>
git ls-remote --tags origin v<version>
pnpm check:package                                  # the local tarball contract
```

The pre-registry packing history — the multi-tarball layout the installer used before 0.4.0 — is kept as
[packaging-record.md](../port/packaging-record.md).
