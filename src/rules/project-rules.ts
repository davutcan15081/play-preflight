import { Rule, Context, Finding } from '../core/types';

const PROJECT_SOURCE = {
  url: 'https://developer.android.com/studio/build',
  title: 'Android Build Configuration',
  verifiedOn: '2026-12-12',
};

export class CompileSdkRule implements Rule {
  id = 'SDK-003';
  title = 'compileSdk Below targetSdk';
  severity = 'error' as const;
  source = PROJECT_SOURCE;

  applicability(context: Context): boolean {
    return !!context.project?.android?.compileSdk && !!context.project?.android?.targetSdk;
  }

  check(context: Context): Finding[] {
    const compileSdk = context.project?.android?.compileSdk ?? 0;
    const targetSdk = context.project?.android?.targetSdk ?? 0;
    if (compileSdk < targetSdk) {
      return [{
        ruleId: this.id,
        severity: 'error',
        status: 'open',
        title: 'compileSdk Below targetSdk',
        message: `compileSdk (${compileSdk}) is lower than targetSdk (${targetSdk}).`,
        fix: `Set compileSdk to at least ${targetSdk}.`,
        source: this.source,
      }];
    }
    return [];
  }
}

export class FlutterVersionSyncRule implements Rule {
  id = 'FLT-001';
  title = 'Flutter pubspec.yaml Version Consistency';
  severity = 'warn' as const;
  source = {
    url: 'https://docs.flutter.dev/deployment/android',
    title: 'Flutter Android Deployment',
    verifiedOn: '2026-12-12',
  };

  applicability(context: Context): boolean {
    return context.project?.type === 'flutter' && !!context.project?.flutter?.pubspecVersionCode && !!context.manifest?.versionCode;
  }

  check(context: Context): Finding[] {
    const pubCode = context.project?.flutter?.pubspecVersionCode;
    const manCode = context.manifest?.versionCode;
    if (pubCode !== manCode) {
      return [{
        ruleId: this.id,
        severity: 'warn',
        status: 'open',
        title: 'pubspec.yaml versionCode Mismatch',
        message: `pubspec.yaml build number (${pubCode}) does not match artifact versionCode (${manCode}).`,
        fix: 'Rebuild the Flutter app after updating pubspec.yaml.',
        source: this.source,
      }];
    }
    return [];
  }
}

export class CapacitorServerUrlRule implements Rule {
  id = 'CAP-001';
  title = 'Capacitor Live-Reload server.url in Production';
  severity = 'error' as const;
  source = {
    url: 'https://capacitorjs.com/docs/config',
    title: 'Capacitor Configuration',
    verifiedOn: '2026-12-12',
  };

  applicability(context: Context): boolean {
    return context.project?.type === 'capacitor';
  }

  check(context: Context): Finding[] {
    if (context.project?.capacitor?.serverUrl) {
      return [{
        ruleId: this.id,
        severity: 'error',
        status: 'open',
        title: 'Capacitor server.url Set in Config',
        message: `server.url ("${context.project.capacitor.serverUrl}") is set, which points the app to a dev server instead of bundled assets.`,
        fix: 'Remove server.url from capacitor.config before building for release.',
        source: this.source,
      }];
    }
    return [];
  }
}

export class CapacitorSecurityConfigRule implements Rule {
  id = 'CAP-002';
  title = 'Capacitor Cleartext / Mixed Content / Debugging';
  severity = 'warn' as const;
  source = {
    url: 'https://capacitorjs.com/docs/config',
    title: 'Capacitor Configuration',
    verifiedOn: '2026-12-12',
  };

  applicability(context: Context): boolean {
    return context.project?.type === 'capacitor';
  }

  check(context: Context): Finding[] {
    const cap = context.project?.capacitor;
    if (cap?.serverCleartext || cap?.allowMixedContent || cap?.webContentsDebuggingEnabled) {
      return [{
        ruleId: this.id,
        severity: 'warn',
        status: 'open',
        title: 'Capacitor Insecure Debug/Cleartext Setting',
        message: 'server.cleartext, allowMixedContent, or webContentsDebuggingEnabled is enabled in Capacitor config.',
        fix: 'Disable cleartext, mixed content, and webContentsDebuggingEnabled for production.',
        source: this.source,
      }];
    }
    return [];
  }
}

export class CapacitorAppIdRule implements Rule {
  id = 'CAP-003';
  title = 'Capacitor appId Matches Manifest Package';
  severity = 'error' as const;
  source = {
    url: 'https://capacitorjs.com/docs/config',
    title: 'Capacitor Configuration',
    verifiedOn: '2026-12-12',
  };

  applicability(context: Context): boolean {
    return context.project?.type === 'capacitor' && !!context.project?.capacitor?.appId && !!context.manifest?.package;
  }

  check(context: Context): Finding[] {
    const appId = context.project?.capacitor?.appId;
    const pkg = context.manifest?.package;
    if (appId !== pkg) {
      return [{
        ruleId: this.id,
        severity: 'error',
        status: 'open',
        title: 'Capacitor appId Mismatch',
        message: `Capacitor appId (${appId}) does not match AndroidManifest package (${pkg}).`,
        fix: 'Run npx cap sync android or align appId with applicationId.',
        source: this.source,
      }];
    }
    return [];
  }
}

export class UnityIl2cppArm64Rule implements Rule {
  id = 'UNI-002';
  title = 'Unity IL2CPP and ARM64 Enabled';
  severity = 'error' as const;
  source = {
    url: 'https://docs.unity3d.com/Manual/android-BuildProcess.html',
    title: 'Unity Android Build Process',
    verifiedOn: '2026-12-12',
  };

  applicability(context: Context): boolean {
    return context.project?.type === 'unity' && context.project?.unity?.il2cppEnabled !== undefined;
  }

  check(context: Context): Finding[] {
    const u = context.project?.unity;
    if (u && (!u.il2cppEnabled || !u.arm64Enabled)) {
      return [{
        ruleId: this.id,
        severity: 'error',
        status: 'open',
        title: 'Unity IL2CPP or ARM64 Disabled',
        message: 'Google Play requires 64-bit (ARM64) support, which in Unity requires the IL2CPP scripting backend.',
        fix: 'Enable IL2CPP and ARM64 in Unity Player Settings > Android.',
        source: this.source,
      }];
    }
    return [];
  }
}
