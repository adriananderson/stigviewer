# STIG Viewer

Open-source, cross-platform Security Technical Implementation Guide (STIG) viewer and checklist tool — a drop-in replacement for DISA's official STIG Viewer, built with Electron + React + TypeScript.

## Features

- **Open STIG files** — XCCDF XML files and STIG ZIP archives from DISA's website
- **Open/Save CKL checklists** — fully compatible with DISA STIG Viewer's `.ckl` format
- **Assess findings** — mark each rule as Open, Not a Finding, Not Applicable, or Not Reviewed
- **Finding details & comments** — add notes per rule
- **Severity override** — override severity with justification
- **Asset information** — record host details (name, IP, FQDN, MAC, role)
- **Filter & search** — filter by severity (CAT I/II/III), status, or full-text search
- **Progress tracking** — completion summary with per-status counts
- **Multiple checklists** — load and switch between multiple STIGs simultaneously

## Supported Platforms

| Platform | Architecture |
|----------|-------------|
| Linux    | x86\_64, ARM64 |
| macOS    | x86\_64 (Intel), ARM64 (Apple Silicon) |
| Windows  | x86\_64, ARM64 |

## Quick Start

### Development

```bash
npm install
npm run dev
```

### Build

```bash
# Build for current platform
npm run build

# Package for specific platforms
npm run build:linux    # AppImage + deb + rpm (x64 + arm64)
npm run build:mac      # DMG (x64 + arm64)
npm run build:win      # NSIS installer (x64 + arm64)
npm run build:all      # All platforms
```

## Usage

1. **Open a STIG**: File → Open STIG File(s)… or click **+ STIG** in the sidebar
   - Accepts `.zip` archives from [DISA's STIG library](https://dl.dod.cyber.mil/wp-content/uploads/stigs/zip/)
   - Accepts raw XCCDF `.xml` files

2. **Open an existing checklist**: File → Open Checklist (CKL)… or click **+ CKL**

3. **Assess a rule**: Click a rule in the list → click the **Assess** tab → set status, add details, comments

4. **Save**: File → Save Checklist… or the **Save CKL** button

## CKL Compatibility

Generated `.ckl` files are compatible with DISA STIG Viewer 2.x and 3.x. You can exchange files between this viewer and the official tool.

## Architecture

```
src/
├── main/          # Electron main process (file dialogs, IPC)
├── preload/       # Context bridge (secure IPC surface)
└── renderer/src/
    ├── types/     # TypeScript types for STIG/Checklist data
    ├── lib/       # XCCDF parser, CKL parser/generator, ZIP handler
    ├── store/     # Zustand state store
    └── components/ # React UI components
```

## Tech Stack

- [Electron](https://electronjs.org) — cross-platform desktop shell
- [React](https://react.dev) + [TypeScript](https://typescriptlang.org) — UI
- [electron-vite](https://electron-vite.org) — fast builds with HMR
- [Tailwind CSS](https://tailwindcss.com) — styling
- [fast-xml-parser](https://github.com/NaturalIntelligence/fast-xml-parser) — XCCDF/CKL XML parsing
- [JSZip](https://stuk.github.io/jszip/) — ZIP archive handling
- [Zustand](https://github.com/pmndrs/zustand) — state management
- [electron-builder](https://electron.build) — cross-platform packaging

## License

MIT — see [LICENSE](LICENSE)
