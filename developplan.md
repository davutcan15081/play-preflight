play-preflight: Development Prompt (English)

Prepared December 12, 2026. A phased development prompt for an AI coding agent such as Claude Code. The Turkish version is a separate document.

0. How to use this prompt

Give sections 1 to 10 to your coding agent as the project brief and work one phase at a time. At the end of every phase the agent must: (1) summarize what was built, (2) list which facts were verified against official sources and which were only assumed, (3) run the full test suite, and (4) stop and wait for explicit approval before starting the next phase.

Before Phase 0 the agent asks the owner four questions: the final project name, the GitHub account or organization, the npm package scope, and whether a Java-free design is mandatory. Until they are answered, use the working name play-preflight, an unscoped npm name, and a Java-free default.

1. Role and mission

You are a senior TypeScript/Node.js engineer with Android release-engineering experience. Build play-preflight (working name): an open-source, MIT-licensed command-line tool that inspects a built Android artifact (.aab or .apk) and, optionally, the project folder (Flutter, Capacitor, Unity, native Android). Before upload, it reports what would break or put at risk Google Play's technical requirements. One command, one report, and every finding links to its official source.

Target users are indie developers and small teams shipping with Flutter, React/TypeScript with Capacitor, Unity (C#), or native Android. One tool serves all of them because all of them end in the same artifact.

2. Context and facts to re-verify

Why this tool: in Flutter's Q2 2026 developer survey, the largest theme among dissatisfied developers was platform and ecosystem maturity (44%), centered on upgrade pain. The existing tool plumb checks the native setup of Flutter plugins, not Google Play policy. Many services already exist for the 12-tester requirement, so that problem is out of scope for automation.

Facts gathered on December 12, 2026. The agent must re-verify every one against the official page and record the source URL and verification date in docs/POLICY-SOURCES.md. If a fact cannot be verified, mark it unverified and never invent it.

- Target API level: since August 31, 2026, new apps and updates must target Android 16 (API 36). Wear OS and Automotive OS apps need API 35; TV and XR are lower (API 34, verify). Existing apps must target API 35 or higher to stay available to new users on newer Android versions. The one-time extension to November 1, 2026 has expired. Source: support.google.com/googleplay/android-developer/answer/11926878
- 16 KB page size: since November 1, 2025, new apps and updates targeting Android 15 or higher must support 16 KB memory pages. Apps with no native code are generally compatible; apps with native libraries or SDKs may need updates. The Play Console app bundle explorer shows compliance. Source: Android Developers Blog, May 8, 2025.
- Closed testing: new personal developer accounts (rule introduced November 13, 2023) need at least 12 testers opted in for 14 continuous days before applying for production access. This cannot be detected from a build, so it becomes a manual checklist item.
- Behavior changes at API 36 (verify on developer.android.com): legacy back handling (onBackPressed, KEYCODE_BACK) is not delivered to apps targeting 36 on Android 16 and above (predictive back); edge-to-edge is enforced; on screens 600dp or wider, orientation and resizability restrictions are ignored.

3. Non-negotiable principles

- Rules are data plus a small check function. Every rule has: id, title, severity, applicability, source URL, verifiedOn date, and fix text.
- Honest results: each finding is error, warn, info, or manual. If the tool cannot decide, it reports unknown, never pass.
- Read-only and offline by default. Never upload an artifact, no telemetry. Network access only through explicit opt-in commands.
- Never print secrets. Mask every match.
- Deterministic output with stable finding ids, so CI can match them.
- No false authority: state that results do not guarantee Play approval and that the tool is not affiliated with Google.
- Fail loudly on unreadable input (exit code 2) instead of crashing with a stack trace.

4. Scope

In scope: artifact analysis (manifest, native libraries, signing, permissions, SDK levels, secret hygiene), project-folder inspectors for Flutter, Capacitor, Unity and native Android, a manual checklist, and CI integration.

Out of scope for v1: uploading to Play, Play Console API automation, tester-swap features, store listing text generation, iOS, runtime or device testing, malware or deep security scanning, and anything that needs the person's Play account.

5. Architecture

Repository layout:

- src/cli: commands
- src/core: engine, finding model, config
- src/readers: zip, manifest, elf, signature, optional dex strings
- src/rules: one file per rule plus data files
- src/inspectors: flutter, capacitor, unity, android
- src/reporters: text, json, markdown, sarif
- src/i18n: en, tr
- test/fixtures, docs/rules (generated), docs/adr

Data model: Finding {ruleId, severity, status, title, message, evidence[{file, detail}], fix, source{url, title, verifiedOn}, appliesTo}. Context {artifact, manifest, nativeLibs, signatures, project?, config, mode, formFactor}.

CLI:

- play-preflight check <artifact> [--project dir] [--mode new-app|update] [--form-factor mobile|wear|tv|auto|xr] [--format text|json|markdown|sarif] [--strict] [--config file] [--only ids] [--skip ids] [--offline] [--lang en|tr]
- play-preflight checklist [--project dir]
- play-preflight rules list, rules explain <id>, doctor, init

Exit codes: 0 means no errors (with --strict: no errors and no warnings); 1 means findings at a failing level; 2 means input unreadable or check incomplete; 64 means invalid usage.

Config file .play-preflight.json: mode, formFactor, thresholds, and ignore entries. Each ignore requires ruleId, reason, and an expiry date; an expired ignore stops suppressing the rule.

Tech choices: current Node LTS (verify), TypeScript in strict mode, zod for schemas, a streaming zip library, vitest, tsup, eslint and prettier, changesets. Zero native dependencies by default.

6. Phases

Phase 0: Foundations and verification spike

Tasks:

1. Re-verify the section 2 facts and write docs/POLICY-SOURCES.md.
2. Search prior art on GitHub and npm (play store preflight, aab lint, android release checklist, plumb) and write docs/PRIOR-ART.md explaining the differences. If a close match exists, report it before continuing.
3. Check name availability on npm and GitHub.
4. Initialize the repo: MIT license, tooling, CI on Ubuntu, macOS and Windows, pre-commit hooks, conventional commits.
5. Run a manifest-parsing spike and write ADR-001. Options: (a) bundletool dump manifest (needs Java); (b) aapt2 or apkanalyzer (needs the Android SDK); (c) pure TypeScript decoding, where the AAB manifest is protobuf (vendor aapt2's Resources.proto, Apache-2.0, add a NOTICE) and the APK manifest is binary XML. Default to (c), and use (a) or (b) only as cross-checks in tests.

Gate: facts document, prior-art document, ADR-001, the CLI prints --version, and CI is green on all three operating systems.

Phase 1: Core engine and readers

Tasks:

- Streaming zip reader (zip64, size limits, path-traversal safe, no full extraction).
- Artifact model (aab or apk, modules, ABI lists, assets).
- Normalized manifest model: package, versionCode and versionName, uses-sdk, permissions, application attributes, and components with exported, intent-filters, foregroundServiceType and meta-data.
- ELF reader: 32 and 64 bit, little-endian, program headers, PT_LOAD alignment, machine type. Malformed input becomes unknown.
- Signature reader: APK v2/v3 signing block, AAB jar signature certificate, detection of the Android debug certificate.
- Rule engine: registry, schema validation, applicability, error isolation (a crashing rule yields an unknown finding).
- doctor command.

Gate: at least 90 percent unit-test coverage on readers; fuzz tests with truncated and corrupt zip, ELF and manifest data never crash; a 200 MB artifact is analyzed in under 15 seconds and under 300 MB of RAM.

Phase 2: v0.1 artifact rules

Implement every rule in section 7 marked v0.1. For each: metadata, check, fix text, source, one passing and one failing fixture, and a generated docs/rules page.

Gate: rules list works; every rule has at least two tests; documentation is generated from metadata.

Phase 3: Reporters, CLI experience, config

Tasks: text reporter (grouped by severity, color, NO_COLOR and TTY aware, one-line summary); JSON reporter with a versioned schema (format: 1) and a published JSON Schema; Markdown reporter for PR comments; SARIF 2.1.0 reporter; exit codes; config and ignores with mandatory reason and expiry; --only and --skip; rules explain; i18n scaffolding with English and Turkish messages.

Gate: snapshot tests for every reporter; sample output validates against the schema.

Phase 4: Project-folder inspectors

Detect the project type automatically and run extra rules, then cross-check the project against the artifact (for example, pubspec version versus manifest versionCode). See section 7 for the rules. If plumb is installed, optionally run plumb doctor --json and merge its findings.

Gate: sample projects for each framework pass; deliberately broken copies fail with the expected findings.

Phase 5: Manual checklist mode

Items that need a human (section 8) are shown with applicability logic, for example a declaration form is listed only when the related permission was found. State is stored in .play-preflight/checklist.json (local and git-friendly). Rule-triggered items appear in the check report as manual findings.

Gate: the checklist command works offline, state persists, and the report lists unchecked items.

Phase 6: CI integration

Tasks: a composite GitHub Action with inputs for artifact path, mode, strict and format; SARIF upload for code scanning; Markdown PR comment; example workflows for Flutter, Capacitor/Android and Unity builds; a short GitLab CI snippet.

Gate: a demo repository runs the Action, and a failing rule blocks the workflow.

Phase 7: Testing and quality

Tasks: deterministic fixture builders that create tiny AAB and APK files (no third-party binaries committed); local integration tests against real apps through an environment variable (the apps stay out of the repo); cross-validation of manifests against bundletool or aapt2 output on real artifacts; OS matrix; performance budget; coverage gate.

Gate: all green on three operating systems; cross-validation shows no manifest differences.

Phase 8: Open-source readiness

This is the first public repository, so audit it carefully. Run gitleaks on the full history, prefer publishing from a fresh repository with clean history, and make sure no keystore, key.properties, google-services.json, API key, service account file or personal path is included.

Add: LICENSE (MIT); NOTICE for vendored third-party files; README (three-line pitch, GIF, npx quick start, sample output, supported frameworks, rules table, and a clear section called What it cannot check); CONTRIBUTING (how to add a rule: source link, verifiedOn, tests); CODE_OF_CONDUCT; SECURITY.md; issue and PR templates; good first issue labels; disclaimers (not affiliated with Google, no approval guarantee, trademarks belong to their owners).

Gate: secret scan clean; docs reviewed; a new contributor can add a rule by following CONTRIBUTING alone.

Phase 9: Release and announcement

Tasks: semantic versioning starting at 0.1.0; changesets; npm publish with provenance and two-factor authentication; GitHub Release notes; list the Action in the Marketplace.

Announce with a problem-first story (what you hit while shipping, what the tool checks, a 20-second demo) on dev.to, r/androiddev, r/FlutterDev (read each community's self-promotion rules first), the Ionic/Capacitor forums, the Unity forum, LinkedIn and X, and Turkish developer communities. Enable GitHub Discussions and reply to issues within 48 hours.

Gate: the published package installs and runs with npx on a clean machine.

Phase 10: Maintenance

- Monthly policy review against the Play policy and Android developer pages.
- Annual target-API cycle: check each spring and summer for the next deadline.
- The CLI warns when a rule's verifiedOn date is older than 120 days.
- Rule deprecation policy and a triage routine.
- Recruit a co-maintainer. If the project is ever abandoned, say so clearly in the README instead of leaving it silently stale.

Gate: a maintenance calendar documented in docs/MAINTAINING.md.

7. Rule catalogue

Legend: v0.1 means implemented in Phase 2; P4 means Phase 4.

Artifact and signing

- ART-001 (v0.1) Artifact type: Play expects AAB for new apps (verify); an .apk input gives a warning.
- ART-002 (v0.1) android:debuggable true: error.
- ART-003 (v0.1) Signing: debug certificate detected is an error; unsigned is a warning for AAB and an error for APK.
- ART-004 (v0.1) versionCode present, integer, at most 2100000000; with --previous-version-code it must be higher.
- ART-005 (v0.1) Placeholder package name (com.example., com.company.): warn or error (verify).
- ART-006 (v0.1) Size near Play limits (verify current limits): warn at 90 percent.

SDK

- SDK-001 (v0.1) targetSdkVersion at least the required level for the chosen mode and form factor.
- SDK-002 (v0.1) minSdkVersion greater than targetSdkVersion is an error; a very low minSdk is info.
- SDK-003 (P4) compileSdk below targetSdk in project files: error.

Native libraries

- NAT-001 (v0.1) 64-bit: any 32-bit ABI library needs a 64-bit counterpart (armeabi-v7a needs arm64-v8a, x86 needs x86_64).
- NAT-002 (v0.1) 16 KB ELF alignment: every PT_LOAD segment of arm64-v8a and x86_64 libraries must be aligned to at least 16384; list offending libraries (for example libunity.so, libflutter.so, libil2cpp.so, third-party) with an update hint.
- NAT-003 (v0.1) APK input: uncompressed native libraries stored at 16 KB-aligned offsets (verify the exact requirement).
- NAT-004 (P4) Engine version hints: compare Unity and Flutter versions with a data file of versions known to support 16 KB (verify).

Manifest

- MAN-001 (v0.1) Every component with an intent-filter declares android:exported: error (target 12 and above).
- MAN-002 (v0.1) usesCleartextTraffic true: warn; a networkSecurityConfig present: info.
- MAN-003 (v0.1) Sensitive permission list, each producing a manual finding about declaration forms: SMS and call log, background location, all-files access, query all packages, install packages, overlay, full-screen intent, exact alarms, photo and video media access, accessibility service (verify the current list).
- MAN-004 (v0.1) Foreground services: foregroundServiceType declared and the matching permission present (target 14 and above).
- MAN-005 (v0.1) Ad SDK present but advertising ID permission missing (target 13 and above): warn.
- MAN-006 (v0.1) Template leftovers (default app label, default icon, placeholder text): warn.
- MAN-007 (v0.1) Large screens: locked orientation or resizeableActivity false at target 36: warn (ignored on 600dp or wider).
- MAN-008 (v0.1) Back handling: report the enableOnBackInvokedCallback state with guidance; optional heuristic string scan of dex for legacy back APIs, reported as info.
- MAN-009 (v0.1) allowBackup true: info.

Security hygiene

- SEC-001 (v0.1) Secret patterns in assets, resources and strings (private key blocks, cloud access keys, service account JSON, bearer tokens); values masked; allowlist supported. Note that Google API keys in client apps are normal and should be restricted in the console.
- SEC-002 (v0.1) Keystore or credential files inside the artifact: error. (P4) Keystore, key.properties or google-services.json tracked by git: warn; this matters most when open sourcing.

Flutter (P4)

- FLT-001 pubspec version (x.y.z+build) is consistent with the artifact.
- FLT-002 Gradle targetSdk and compileSdk (explicit or from the Flutter SDK values); AGP, Gradle and Kotlin compatibility with the installed Flutter version (verify).
- FLT-003 Release build uses release signing, not debug signing; report R8 and resource shrinking state.
- FLT-004 Optional plumb doctor merge.

Capacitor (P4)

- CAP-001 server.url set in the config used for the build: error (development live-reload left in production).
- CAP-002 server.cleartext, allowMixedContent or web contents debugging enabled: warn.
- CAP-003 appId matches the manifest package.
- CAP-004 Mismatched @capacitor package major versions: warn.
- CAP-005 Web build older than the synced Android assets (forgot cap sync): warn.
- CAP-006 Android variables targetSdkVersion and compileSdkVersion.

Unity (P4)

- UNI-001 ProjectSettings: Android target API (0 means highest installed), minimum API, bundle version code.
- UNI-002 Scripting backend IL2CPP and ARM64 enabled (needed for 64-bit); bit values to be verified against a real ProjectSettings.asset.
- UNI-003 Unity version in ProjectVersion.txt versus versions that support 16 KB and API 36 (data file, verify).
- UNI-004 App Bundle build enabled; development build disabled; split application binary (OBB) usage flagged.

Native Android (P4)

- AND-001 Gradle targetSdk, compileSdk, minify and shrink for release, and the release signing config.

8. Manual checklist items

Each item has an id, text, applicability and source. Verify every item against current Play Console and policy pages.

- Account: personal or organization account; for personal accounts created after November 13, 2023, a closed test with 12 testers for 14 continuous days; identity and payments profile verification.
- App content: public privacy policy URL; Data safety form matches the SDKs actually included; content rating questionnaire; target audience and content (extra rules if children are a target); ads declaration; app access instructions when login is needed; category-specific declarations (news, government, financial, health) when relevant.
- Permission and feature declarations: one item per sensitive permission found by MAN-003; foreground service declarations; exact alarm declaration.
- Store listing: title, short and full description limits, icon, feature graphic, phone screenshots, tablet screenshots when large screens are supported, and no misleading or restricted content in metadata (verify current limits).
- Release: Play App Signing enrollment and upload key backup, release notes, countries, pre-launch report review, staged rollout, testing track choice.

9. Risks and mitigations

- Policies change: rules as data, verifiedOn dates, staleness warning, monthly review.
- False positives: strict severity discipline, explicit unknown state, ignores with reason and expiry.
- Manifest parsing complexity: Phase 0 spike and cross-validation against bundletool or aapt2.
- Trust and liability: disclaimers, a source link on every finding, no approval claims.
- Secrets leaking in reports: masking, plus tests asserting that secrets never appear in output.
- Maintainer burnout: narrow scope, contributor guide, co-maintainer, honest status in the README.
- Crowded space: stay focused on policy and build checks; do not build tester-swap features.

10. Definition of done for v1.0 and agent conduct

v1.0 is done when: all v0.1 and Phase 4 rules ship with tests and docs; the CLI runs on Windows, macOS and Linux; reports exist in text, JSON, Markdown and SARIF; the GitHub Action works; the secret audit is clean; the npm package is published with provenance; the README states what the tool cannot check; and a maintenance calendar exists.

Agent conduct:

- Never skip a gate.
- Never present an assumption as a verified fact. When a policy detail cannot be verified, write unverified in the rule and in the phase summary.
- Keep commits small and conventional.
- Ask before adding dependencies with native code or network access.
- Write all user-facing messages through the i18n layer.