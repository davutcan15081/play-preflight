import { Rule, Context, Finding } from '../core/types';

export class SensitivePermissionRule implements Rule {
  id = 'MAN-003';
  title = 'Sensitive Permission Usage';
  severity = 'manual';
  source = {
    url: 'https://developer.android.com/guide/topics/permissions/overview#permission_groups',
    title: 'Android Permission Groups',
    verifiedOn: '2026-12-12'
  };

  applicability(context: Context): boolean {
    return !!context.manifest && 
           !!context.manifest.permissions;
  }

  check(context: Context): Finding[] {
    const findings: Finding[] = [];
    
    if (!context.manifest || !context.manifest.permissions) {
      return findings;
    }
    
    // List of sensitive permissions that require manual review
    const sensitivePermissions = [
      'android.permission.READ_SMS',
      'android.permission.RECEIVE_SMS', 
      'android.permission.SEND_SMS',
      'android.permission.READ_CALL_LOG',
      'android.permission.WRITE_CALL_LOG',
      'android.permission.PROCESS_OUTGOING_CALLS',
      'android.permission.ACCESS_FINE_LOCATION',
      'android.permission.ACCESS_COARSE_LOCATION',
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
      'android.permission.MANAGE_EXTERNAL_STORAGE',
      'android.permission.REQUEST_INSTALL_PACKAGES',
      'android.permission.SYSTEM_ALERT_WINDOW',
      'android.permission.FOREGROUND_SERVICE',
      'android.permission.USE_BIOMETRIC',
      'android.permission.USE_FINGERPRINT',
      'android.permission.ACCESS_MEDIA_LOCATION',
      'android.permission.READ_MEDIA_IMAGES',
      'android.permission.READ_MEDIA_VIDEO',
      'android.permission.READ_MEDIA_AUDIO'
    ];
    
    // Check which sensitive permissions are declared
    for (const permission of context.manifest.permissions) {
      if (sensitivePermissions.includes(permission)) {
        findings.push({
          ruleId: this.id,
          severity: 'manual',
          status: 'open',
          title: `Sensitive Permission Declared: ${permission}`,
          message: `The application declares the sensitive permission ${permission}. This requires manual review and appropriate declaration forms.`,
          evidence: [
            {
              file: 'AndroidManifest.xml',
              detail: `Permission: ${permission}`
            }
          ],
          source: this.source
        });
      }
    }
    
    return findings;
  }
}