import { Rule, Context, Finding } from '../core/types';

export class TargetSdkComplianceRule implements Rule {
  id = 'SDK-001';
  title = 'Target SDK Version Compliance';
  severity = 'error' as const;
  source = {
    url: 'https://support.google.com/googleplay/android-developer/answer/11926878',
    title: 'Google Play Target API Level Requirements',
    verifiedOn: '2026-12-12',
  };

  applicability(context: Context): boolean {
    return !!context.manifest?.usesSdk;
  }

  check(context: Context): Finding[] {
    const findings: Finding[] = [];
    const targetSdk = context.manifest?.usesSdk?.targetSdkVersion;
    if (targetSdk === undefined) {
      findings.push({
        ruleId: this.id,
        severity: 'error',
        status: 'open',
        title: 'Missing targetSdkVersion',
        message: 'targetSdkVersion is not declared in AndroidManifest.xml.',
        fix: 'Set targetSdkVersion to at least 36 (Android 16) for mobile apps.',
        source: this.source,
      });
      return findings;
    }

    const formFactor = context.formFactor ?? 'mobile';
    const requiredSdk = formFactor === 'wear' || formFactor === 'auto' ? 35 : formFactor === 'tv' || formFactor === 'xr' ? 34 : 36;

    if (targetSdk < requiredSdk) {
      findings.push({
        ruleId: this.id,
        severity: 'error',
        status: 'open',
        title: 'Target SDK Version Below Required Level',
        message: `targetSdkVersion is ${targetSdk}, but ${formFactor} apps require at least API ${requiredSdk}.`,
        fix: `Update targetSdkVersion to ${requiredSdk} or higher in build.gradle.`,
        source: this.source,
      });
    }

    return findings;
  }
}

export class MinSdkRule implements Rule {
  id = 'SDK-002';
  title = 'Minimum SDK Version Check';
  severity = 'error' as const;
  source = {
    url: 'https://developer.android.com/guide/topics/manifest/uses-sdk-element',
    title: 'Android uses-sdk Manifest Element',
    verifiedOn: '2026-12-12',
  };

  applicability(context: Context): boolean {
    return !!context.manifest?.usesSdk;
  }

  check(context: Context): Finding[] {
    const findings: Finding[] = [];
    const minSdk = context.manifest?.usesSdk?.minSdkVersion;
    const targetSdk = context.manifest?.usesSdk?.targetSdkVersion;

    if (minSdk !== undefined && targetSdk !== undefined && minSdk > targetSdk) {
      findings.push({
        ruleId: this.id,
        severity: 'error',
        status: 'open',
        title: 'minSdkVersion Greater Than targetSdkVersion',
        message: `minSdkVersion (${minSdk}) cannot be greater than targetSdkVersion (${targetSdk}).`,
        fix: 'Ensure minSdkVersion is less than or equal to targetSdkVersion.',
        source: this.source,
      });
    } else if (minSdk !== undefined && minSdk < 21) {
      findings.push({
        ruleId: this.id,
        severity: 'info',
        status: 'open',
        title: 'Very Low minSdkVersion',
        message: `minSdkVersion is ${minSdk} (below Android 5.0 / API 21). Consider raising it to reduce maintenance burden.`,
        source: this.source,
      });
    }

    return findings;
  }
}
