# play-preflight

Inspect your built Android artifact (`.aab` or `.apk`) and project folder against Google Play's technical requirements before upload. One command, one report, offline by default, with every finding linked to its official source.

## Quick Start

```bash
# Auto-detect .aab / .apk in the current project
npx play-preflight check

# Or specify an artifact and language (en | tr)
npx play-preflight check ./build/app/outputs/bundle/release/app-release.aab --project . --lang tr

# Check tool & registered rules
npx play-preflight doctor
```

## Supported Frameworks

- **Flutter** (`pubspec.yaml`, `build/app/outputs/...`)
- **Capacitor / Ionic** (`capacitor.config.*`)
- **Unity** (`ProjectSettings/`)
- **Native Android** (`build.gradle`, `build.gradle.kts`)

## Output Formats

- `--format text` (default, color & `NO_COLOR` aware)
- `--format json` (versioned schema `format: 1`)
- `--format markdown` (for PR comments)
- `--format sarif` (SARIF 2.1.0 for GitHub Code Scanning)

## What It Cannot Check

- Google Play Console account status, identity/payments verification, or 12-tester / 14-day closed testing progress (tracked as manual checklist items via `play-preflight checklist`).
- Store listing metadata, screenshots, or runtime/device-only crashes.
- Automated Play Console uploads (read-only & offline by default).

## GitHub Action

```yaml
- name: Run play-preflight
  uses: davutcan15081/play-preflight@main
  with:
    artifact-path: build/app/outputs/bundle/release/app-release.aab
    mode: new-app
    strict: 'true'
```

## Disclaimer

Results do not guarantee Google Play approval. `play-preflight` is an independent open-source tool and is not affiliated with Google.

## License

MIT
