# play-preflight

A command-line tool that inspects Android artifacts (.aab or .apk) and reports on Google Play's technical requirements.

## Overview

play-preflight is an open-source, MIT-licensed command-line tool designed to help indie developers and small teams ensure their Android apps meet Google Play's technical requirements before upload. It analyzes built Android artifacts and optionally project folders (Flutter, Capacitor, Unity, native Android) to identify potential issues that could break or put at risk Google Play's requirements.

## Features

- Analyzes Android App Bundles (.aab) and APK files
- Inspects manifest, native libraries, signing, permissions, SDK levels, and secret hygiene
- Supports Flutter, Capacitor, Unity, and native Android project inspection
- Generates reports in text, JSON, Markdown, and SARIF formats
- Offline by default - no telemetry or uploads
- Deterministic output with stable finding IDs for CI integration

## Quick Start

```bash
# Install globally
npm install -g play-preflight

# Or use npx
npx play-preflight check app.aab

# Analyze with project folder
npx play-preflight check app.aab --project ./my-project

# Generate JSON report
npx play-preflight check app.aab --format json > report.json
```

## Supported Frameworks

- Flutter
- Capacitor
- Unity (C#)
- Native Android

## Documentation

- [Installation](docs/INSTALLATION.md)
- [Usage Guide](docs/USAGE.md)
- [Rules Reference](docs/RULES.md)
- [Contributing](CONTRIBUTING.md)

## License

MIT License - see [LICENSE](LICENSE) file for details.