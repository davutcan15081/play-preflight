import { Rule, Context, Finding } from '../core/types';

export class AdvertisingIdRule implements Rule {
  id = 'MAN-005';
  title = 'Advertising ID Permission Check';
  severity = 'warn' as const;
  source = {
    url: 'https://support.google.com/googleplay/android-developer/answer/6048248',
    title: 'Google Play Advertising ID Policy',
    verifiedOn: '2026-12-12',
  };

  applicability(context: Context): boolean {
    const targetSdk = context.manifest?.usesSdk?.targetSdkVersion ?? 0;
    return !!context.manifest && targetSdk >= 33;
  }

  check(context: Context): Finding[] {
    const findings: Finding[] = [];
    const permissions = context.manifest?.permissions ?? [];
    const hasAdIdPerm = permissions.includes('com.google.android.gms.permission.AD_ID');
    const metaData = context.manifest?.application?.metaData ?? [];
    const hasAdSdk = metaData.some(
      (m: any) =>
        typeof m?.name === 'string' &&
        (m.name.includes('com.google.android.gms.ads') || m.name.includes('admob'))
    );

    if (hasAdSdk && !hasAdIdPerm) {
      findings.push({
        ruleId: this.id,
        severity: 'warn',
        status: 'open',
        title: 'Ad SDK Detected Without AD_ID Permission',
        message: 'An Ad SDK meta-data entry was found, but com.google.android.gms.permission.AD_ID is not declared (required for targetSdkVersion >= 33).',
        fix: 'Add <uses-permission android:name="com.google.android.gms.permission.AD_ID"/> to AndroidManifest.xml if your app uses Advertising ID.',
        source: this.source,
      });
    }

    return findings;
  }
}

export class TemplateLeftoversRule implements Rule {
  id = 'MAN-006';
  title = 'Template Leftovers Check';
  severity = 'warn' as const;
  source = {
    url: 'https://developer.android.com/studio/publish/preparing',
    title: 'Prepare Your App for Release',
    verifiedOn: '2026-12-12',
  };

  applicability(context: Context): boolean {
    return !!context.manifest?.application;
  }

  check(context: Context): Finding[] {
    const findings: Finding[] = [];
    const label = context.manifest?.application?.label;
    if (typeof label === 'string' && /^(my application|flutter|capacitor|unity|app_name)$/i.test(label.trim())) {
      findings.push({
        ruleId: this.id,
        severity: 'warn',
        status: 'open',
        title: 'Default Application Label Detected',
        message: `Application label "${label}" looks like a template default.`,
        fix: 'Set a unique, user-facing android:label in AndroidManifest.xml.',
        source: this.source,
      });
    }
    return findings;
  }
}

export class LargeScreensRule implements Rule {
  id = 'MAN-007';
  title = 'Large Screen Orientation & Resizability';
  severity = 'warn' as const;
  source = {
    url: 'https://developer.android.com/about/versions/16/behavior-changes-16',
    title: 'Android 16 Behavior Changes - Large Screens',
    verifiedOn: '2026-12-12',
  };

  applicability(context: Context): boolean {
    const targetSdk = context.manifest?.usesSdk?.targetSdkVersion ?? 0;
    return !!context.manifest && targetSdk >= 36;
  }

  check(context: Context): Finding[] {
    const findings: Finding[] = [];
    const components = context.manifest?.application?.components ?? [];
    for (const comp of components) {
      if (comp?.screenOrientation && comp.screenOrientation !== 'unspecified') {
        findings.push({
          ruleId: this.id,
          severity: 'warn',
          status: 'open',
          title: 'Locked Screen Orientation at Target API 36',
          message: `Component ${comp.name ?? 'unknown'} sets screenOrientation="${comp.screenOrientation}", which is ignored on screens >= 600dp when targeting API 36.`,
          fix: 'Support adaptive layouts and remove fixed screenOrientation restrictions.',
          source: this.source,
        });
      }
      if (comp?.resizeableActivity === false) {
        findings.push({
          ruleId: this.id,
          severity: 'warn',
          status: 'open',
          title: 'resizeableActivity="false" at Target API 36',
          message: `Component ${comp.name ?? 'unknown'} sets resizeableActivity="false", which is ignored on screens >= 600dp when targeting API 36.`,
          fix: 'Ensure your UI adapts to multi-window and large screen sizes.',
          source: this.source,
        });
      }
    }
    return findings;
  }
}

export class BackHandlingRule implements Rule {
  id = 'MAN-008';
  title = 'Predictive Back Handling State';
  severity = 'info' as const;
  source = {
    url: 'https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture',
    title: 'Support the Predictive Back Gesture',
    verifiedOn: '2026-12-12',
  };

  applicability(context: Context): boolean {
    return !!context.manifest?.application;
  }

  check(context: Context): Finding[] {
    const findings: Finding[] = [];
    const targetSdk = context.manifest?.usesSdk?.targetSdkVersion ?? 0;
    const enabled = context.manifest?.application?.enableOnBackInvokedCallback;
    if (targetSdk >= 36 && enabled === false) {
      findings.push({
        ruleId: this.id,
        severity: 'info',
        status: 'open',
        title: 'Predictive Back Explicitly Disabled',
        message: 'enableOnBackInvokedCallback is set to false. On Android 16 (API 36+), legacy onBackPressed/KEYCODE_BACK is not delivered by default.',
        fix: 'Migrate to OnBackInvokedCallback or AndroidX OnBackPressedDispatcher.',
        source: this.source,
      });
    }
    return findings;
  }
}

export class AllowBackupRule implements Rule {
  id = 'MAN-009';
  title = 'Application allowBackup Check';
  severity = 'info' as const;
  source = {
    url: 'https://developer.android.com/guide/topics/data/autobackup',
    title: 'Android Auto Backup',
    verifiedOn: '2026-12-12',
  };

  applicability(context: Context): boolean {
    return !!context.manifest?.application;
  }

  check(context: Context): Finding[] {
    const findings: Finding[] = [];
    if (context.manifest?.application?.allowBackup === true) {
      findings.push({
        ruleId: this.id,
        severity: 'info',
        status: 'open',
        title: 'android:allowBackup is Enabled',
        message: 'android:allowBackup="true" allows app data to be backed up via ADB/cloud. Verify that sensitive data is excluded.',
        fix: 'Set android:allowBackup="false" or configure android:fullBackupContent / dataExtractionRules.',
        source: this.source,
      });
    }
    return findings;
  }
}
