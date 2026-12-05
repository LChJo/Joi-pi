# joi 1.7.0-local.2

Private, offline local edition, packaged as `@joi-pi/joi` with the single command `joi`. It uses the unmodified Pi v1.7.0 `Text` component and its text-layout dependency for a line-oriented terminal menu. It is not the Pi coding agent and does not load any agent, extension, model, skill, external tool or remote service.

This source revision requires its own build, package, installation and Windows terminal validation before release. The layer-32/33 results apply to `joi-pi-local 1.7.0-local.1` only. Current identity test records and remaining delivery work are in `.artifacts/layer-34-joi/identity-migration.md` and `gaps.md`.

## Installation on Windows

Requires Node.js 24+ and npm. Use a new, empty installation prefix. From the repository root in PowerShell (the release file must already exist):

```powershell
$release = (Resolve-Path '.artifacts/layer-34-joi/joi-pi-joi-1.7.0-local.2.tgz').Path
Get-FileHash -Algorithm SHA256 $release
# Compare with the independently obtained SHA-256 in the release record before installing.
$prefix = Join-Path $PWD 'joi-local-install'
New-Item -ItemType Directory -Path $prefix
npm install --prefix $prefix --offline --ignore-scripts --no-audit --no-fund $release
& "$prefix/node_modules/.bin/joi.cmd" --version
& "$prefix/node_modules/.bin/joi.cmd" --help
```

The package declares no runtime dependencies or lifecycle scripts. These commands describe an isolated prefix; they do not establish a normal terminal `joi` command. A later installation Work must verify the actual command resolution and Windows functionality. The source build entry is `node scripts/downstream/local-edition/build.mjs`; it writes a new stage under `.artifacts/layer-34-joi/` and refuses an existing stage. Do not install over the historical `harness-pi` package. Do not publish this private package.

## Usage

Select ordinary local directories that you control (absolute paths, no linked directories). For example, create empty directories for documents and application data parent, put your own `.md` or `.txt` files in the document folder, then use the installed executable:

```powershell
& "$prefix/node_modules/.bin/joi.cmd" --docs 'C:\LocalDocs' --data-parent 'C:\LocalData' --imports 'C:\LocalData\joi-pi-local-data' --releases 'C:\LocalReleases'
```

These paths are examples; replace them with your directories. Each option is optional until a corresponding menu action is selected. `--imports` may point to the app data directory after initialization, or to a separate folder of backups that you have manually copied there. No directory is scanned at startup.

- Use numbers and Enter to navigate. Lists are paginated (`n` / `p`), `q` or Enter cancels a selection. Long content is paginated (Enter advances; `q` returns to the menu). `q` at the main menu exits.
- **1 Browse documents**: lists non-hidden Markdown and text files in the explicit document folder, reads only the selected file, displays byte count, modification time, SHA-256, line count, a 200-character extract, and wrapped plain text. Markdown is not interpreted. The digest is of the original bytes, not the display.
- **2 Initialize**: creates `joi-pi-local-data` inside the selected existing data parent, with an application identity marker. An existing directory is never adopted automatically.
- **3 Create notebook**: enter a title, one-line body and new ID (1–40 lowercase letters/digits/hyphens). Each notebook is an immutable named snapshot. To revise content, create another notebook with a new ID; no overwrite or deletion is provided.
- **4 List and view notebooks**: validates the schema and content digest before displaying the notes.
- **5 Export backup**: select a notebook and a new backup ID. Writes `backup-ID.json` inside app data only. Copy exported backups elsewhere yourself for independent recovery.
- **6 Import backup**: select a `backup-ID.json` in the import folder; validates it and creates a new named notebook, never merges into or overwrites existing data.
- **7 Installed identity**: displays the local version, actual running entry path and its SHA-256.
- **8 Verify release**: select a file named `joi-pi-joi-1.7.0-local.N.tgz` or the legacy `joi-pi-local-1.7.0-local.N.tgz` and enter a trusted SHA-256 from an independent release record. Shows match/mismatch, byte count, digest, modification time, and filename revision relative to the installed version. Filename and digest are not authenticated package identity. Does not extract, install or update anything.

Every app-data write requires a terminal on both input and output and an explicit `YES` for the displayed destination. Empty input, other responses, EOF and non-terminal input do not authorize writes. This is an application confirmation, not OS access control.

## Data format and limits

The data root remains `joi-pi-local-data`, with the same schema-1 `identity.json` marker (`application: "joi-pi-local"`, `kind: "data-root"`). Existing valid notebooks and backups need no migration. The product name does not change these storage identifiers or authorize adopting unrelated directories.

Schema 1 notebook/backup JSON has exactly `schema`, `notes`, `sha256`. The notes array contains 1–100 objects with exactly `title` and `body`, both UTF-8 strings; title must be nonempty (max 512 UTF-8 bytes), body max 32768 bytes. `sha256` is the lowercase hex SHA-256 of the UTF-8 `JSON.stringify(notes)` encoding with `title` then `body` keys in each object. This detects accidental corruption, not malicious rewriting or authorship. Unknown schemas, invalid UTF-8, invalid fields and mismatched checksums are rejected. Whole notebook/backup max 1 MiB; text documents max 256 KiB; release files max 32 MiB. Lists are nonrecursive and limited to directories of at most 2000 entries.

Only regular, single-link files and canonical local paths are accepted. Directory symlinks/junctions, file symlinks/hardlinks, parent traversal, UNC/device paths and alternate data stream names are rejected. Mapped drives and filesystem behavior are still the operator's responsibility: use a local filesystem. Terminal control and format characters are replaced in displayed data. Original document bytes remain unchanged. Exclusive creation prevents normal concurrent saves of the same ID from overwriting one another. A failed or interrupted write can leave an invalid new file (or incomplete new data directory); existing data is not replaced. Move such a file aside manually after inspection rather than reusing its ID. Use directories controlled only by you; checks are not a sandbox and do not eliminate all races with a process that can replace ancestors concurrently. No guaranteed crash/volume durability, remote authenticity, multi-user access control or cross-platform qualification is claimed.

## Provenance

`UPSTREAM.json` in the built package records the real input closure, exact hashes, Pi source baseline and build tool version. The MIT license and third-party MIT notice accompany the bundled code. The local edition does not change Pi's source components or the upstream package. It is not a completion claim for the original Plan B tickets. Windows is the tested platform; Linux/macOS remain unverified.
