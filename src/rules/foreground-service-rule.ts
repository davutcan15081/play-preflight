import { Rule, Context, Finding } from '../core/types';

export class ForegroundServiceRule implements Rule {
  id = 'MAN-004';
  title = 'Foreground Service Declaration';
  severity = 'error';
  source = {
    url: 'https://developer.android.com/guide/components/foreground-services',
    title: 'Android Foreground Services',
    verifiedOn: '2026-12-12'
  };

  applicability(context: Context): boolean {
    return !!context.manifest && 
           !!context.manifest.application?.components;
  }

  check(context: Context): Finding[] {
    const findings: Finding[] = [];
    
    if (!context.manifest || !context.manifest.application?.components) {
      return findings;
    }
    
    // Check for foreground services (Android 14+ requires foregroundServiceType)
    const targetSdk = context.manifest.usesSdk?.targetSdkVersion;
    
    if (targetSdk && targetSdk >= 14) {
      // Look for components that might be foreground services
      for (const component of context.manifest.application.components) {
        if (component.foregroundServiceType !== undefined) {
          // Check if the required permission is present
          const hasPermission = context.manifest.permissions?.includes('android.permission.FOREGROUND_SERVICE');
          
          if (!hasPermission) {
            findings.push({
              ruleId: this.id,
              severity: 'error',
              status: 'open',
              title: 'Missing Foreground Service Permission',
              message: 'Foreground service declared but required permission is missing.',
              evidence: [
                {
                  file: 'AndroidManifest.xml',
                  detail: `Component ${component.name} has foregroundServiceType but missing permission`
                }
              ],
              fix: 'Add android.permission.FOREGROUND_SERVICE to AndroidManifest.xml',
              source: this.source
            });
          }
        }
      }
    }
    
    return findings;
  }
}