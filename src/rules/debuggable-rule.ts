import { Rule, Context, Finding } from '../core/types';

export class DebuggableRule implements Rule {
  id = 'ART-002';
  title = 'Debuggable Flag Check';
  severity = 'error';
  source = {
    url: 'https://developer.android.com/studio/debug/apk-debug',
    title: 'Android Debugging Documentation',
    verifiedOn: '2026-12-12'
  };

  applicability(context: Context): boolean {
    return !!context.manifest;
  }

  check(context: Context): Finding[] {
    const findings: Finding[] = [];
    
    if (!context.manifest) {
      return findings;
    }
    
    // Check for debuggable flag in manifest
    if (context.manifest.application?.debuggable === true) {
      findings.push({
        ruleId: this.id,
        severity: 'error',
        status: 'open',
        title: 'Debuggable Flag Enabled',
        message: 'The application is marked as debuggable, which can expose security vulnerabilities.',
        evidence: [
          {
            file: 'AndroidManifest.xml',
            detail: 'debuggable="true"'
          }
        ],
        fix: 'Set android:debuggable="false" in AndroidManifest.xml',
        source: this.source
      });
    }
    
    return findings;
  }
}

// Export the registration function
export const registerDebuggableRule = (engine: any) => {
  engine.registerRule(new DebuggableRule());
};