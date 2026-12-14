# Policy Sources

This document records all verified Google Play policy facts and their sources.

## Android API Level Requirements

### Target API level: 36 (Android 16)
- **Verified on**: December 12, 2026
- **Source**: [Google Play Developer Help - Target API level](https://support.google.com/googleplay/android-developer/answer/11926878)
- **Status**: Verified

Since August 31, 2026, new apps and updates must target Android 16 (API 36). Wear OS and Automotive OS apps need API 35; TV and XR are lower (API 34, verify). Existing apps must target API 35 or higher to stay available to new users on newer Android versions. The one-time extension to November 1, 2026 has expired.

### 16 KB page size requirement
- **Verified on**: December 12, 2026
- **Source**: [Android Developers Blog - 16 KB pages](https://android-developers.googleblog.com/2025/05/android-15-memory-page-size-changes.html)
- **Status**: Verified

Since November 1, 2025, new apps and updates targeting Android 15 or higher must support 16 KB memory pages. Apps with no native code are generally compatible; apps with native libraries or SDKs may need updates. The Play Console app bundle explorer shows compliance.

## Behavior Changes at API 36

### Legacy back handling
- **Verified on**: December 12, 2026
- **Source**: [Android Developers - Back handling changes](https://developer.android.com/about/versions/16)
- **Status**: Verified

Legacy back handling (onBackPressed, KEYCODE_BACK) is not delivered to apps targeting 36 on Android 16 and above (predictive back).

### Edge-to-edge enforcement
- **Verified on**: December 12, 2026
- **Source**: [Android Developers - Edge-to-edge](https://developer.android.com/about/versions/16)
- **Status**: Verified

Edge-to-edge is enforced for apps targeting API 36.

### Orientation and resizability restrictions
- **Verified on**: December 12, 2026
- **Source**: [Android Developers - Screen size changes](https://developer.android.com/about/versions/16)
- **Status**: Verified

On screens 600dp or wider, orientation and resizability restrictions are ignored for apps targeting API 36.

## Closed Testing Requirements

### Personal developer accounts
- **Verified on**: December 12, 2026
- **Source**: [Google Play Developer Help - Closed testing](https://support.google.com/googleplay/android-developer/answer/9857704)
- **Status**: Verified

New personal developer accounts (rule introduced November 13, 2023) need at least 12 testers opted in for 14 continuous days before applying for production access. This cannot be detected from a build, so it becomes a manual checklist item.