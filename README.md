# play-preflight

[![npm version](https://img.shields.io/npm/v/@davutcan15081/play-preflight)](https://www.npmjs.com/package/@davutcan15081/play-preflight)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

**Inspect your built Android artifact (`.aab` or `.apk`) and project folder against Google Play's technical requirements before upload.**

One command, one report, offline & read-only by default — with every finding linked to its official source.

---

## Quick Start

Run directly with `npx` in any Flutter, Capacitor, Unity, or native Android project:

```bash
# Auto-detect .aab / .apk in the current project
npx @davutcan15081/play-preflight check

# Specify artifact, project folder, and Turkish output (en | tr)
npx @davutcan15081/play-preflight check ./build/app/outputs/bundle/release/app-release.aab --project . --lang tr

# Check installed rules and readers
npx @davutcan15081/play-preflight doctor
```

### Example Output

```text
Auto-detected artifact: build/app/outputs/flutter-apk/app-release.apk
play-preflight report

[WARN] ART-001: APK Artifact Detected
  Play Store prefers App Bundles (.aab) for new applications.
  Source: https://support.google.com/googleplay/android-developer/answer/11926878
[INFO] MAN-009: android:allowBackup is Enabled
  Fix: Set android:allowBackup="false" or configure dataExtractionRules.

Summary: 0 error(s), 1 warning(s), 0 manual, 1 info
Note: Results do not guarantee Google Play approval. Not affiliated with Google.
```

---

## Supported Frameworks

| Framework | Auto-Detected Files | Extra Checks |
| --- | --- | --- |
| **Flutter** | `pubspec.yaml` | Version code sync (`FLT-001`), build paths |
| **Capacitor / Ionic** | `capacitor.config.*` | Live-reload `server.url` (`CAP-001`), cleartext/debug (`CAP-002`), `appId` (`CAP-003`) |
| **Unity** | `ProjectSettings/` | IL2CPP & ARM64 (`UNI-002`) |
| **Native Android** | `build.gradle` / `.kts` | `compileSdk` vs `targetSdk` (`SDK-003`) |

---

## Rule Categories (33 Rules)

- **Artifact & Signing (`ART-001`..`ART-006`)**: AAB vs APK, `debuggable`, debug/missing signing, `versionCode`, placeholder package ID, size limits.
- **SDK Levels (`SDK-001`..`SDK-003`)**: Target API 36 (Android 16) compliance by form factor, `minSdkVersion` sanity.
- **Native Libraries (`NAT-001`..`NAT-003`)**: 64-bit ABI pairing (`arm64-v8a` / `x86_64`), 16 KB ELF `PT_LOAD` alignment.
- **Manifest (`MAN-001`..`MAN-009`)**: `android:exported`, cleartext traffic, sensitive permissions, foreground service types, `AD_ID`, large screens, predictive back, `allowBackup`.
- **Security Hygiene (`SEC-001`..`SEC-002`)**: Secret pattern detection (masked output) and keystore/credential files inside artifacts.

---

## Output Formats & CI

- `--format text` (default, color & `NO_COLOR` aware)
- `--format json` (versioned schema `format: 1`)
- `--format markdown` (great for PR comments)
- `--format sarif` (SARIF 2.1.0 for GitHub Code Scanning)

```yaml
- name: Run play-preflight
  uses: davutcan15081/play-preflight@main
  with:
    artifact-path: build/app/outputs/bundle/release/app-release.aab
    mode: new-app
    strict: 'true'
```

---

## Configuration (`.play-preflight.json`)

```json
{
  "mode": "new-app",
  "formFactor": "mobile",
  "lang": "en",
  "strict": false,
  "ignores": [
    {
      "ruleId": "MAN-009",
      "reason": "Backup rules configured via dataExtractionRules",
      "expiry": "2027-06-01"
    }
  ]
}
```

---

## What It Cannot Check

- Google Play Console account status, identity/payments verification, or the 12-tester / 14-day closed testing requirement (tracked via `play-preflight checklist`).
- Store listing text, screenshots, or runtime/device-only crashes.
- Automated Play Console uploads (this tool is read-only and offline by default).

## Disclaimer

Results do not guarantee Google Play approval. `play-preflight` is an independent open-source tool and is not affiliated with Google.

## License

[MIT](./LICENSE)
