import { Rule, Context, Finding } from '../core/types';
import { RuleEngine } from '../core/rule-engine';

export class SecurityPolicyRule implements Rule {
  id = 'security-policy-compliance';
  title = 'Security Policy Compliance';
  severity = 'error';
  source = {
    url: 'https://play.google.com/about/developer-content-policy/',
    title: 'Google Play Developer Content Policy',
    verifiedOn: '2024-08-31'
  };

  applicability(context: Context): boolean {
    return true; // This rule applies to all artifacts
  }

  check(context: Context): Finding[] {
    const findings: Finding[] = [];
    
    // Check for debug certificate usage (if signatures are available)
    if (context.signatures && context.signatures.length > 0) {
      const hasDebugCert = context.signatures.some(sig => sig.isDebugCertificate);
      
      if (hasDebugCert) {
        findings.push({
          ruleId: this.id,
          severity: 'error',
          status: 'open',
          title: 'Debug Certificate Detected',
          message: 'Application is signed with a debug certificate, which is not allowed for publishing to Google Play.',
          evidence: [
            {
              detail: 'Debug certificate found in APK signature'
            }
          ],
          fix: 'Sign the application with a release certificate before publishing to Google Play',
          source: this.source
        });
      }
    }
    
    // Check manifest configuration for security requirements
    if (context.manifest) {
      const { application } = context.manifest;
      
      // Check for debuggable applications
      if (application.debuggable === true) {
        findings.push({
          ruleId: this.id,
          severity: 'error',
          status: 'open',
          title: 'Debuggable Application',
          message: 'Application is marked as debuggable, which is not allowed for publishing to Google Play.',
          evidence: [
            {
              file: 'AndroidManifest.xml',
              detail: 'android:debuggable="true"'
            }
          ],
          fix: 'Set android:debuggable="false" in AndroidManifest.xml',
          source: this.source
        });
      }
      
      // Check for allowBackup (security risk)
      if (application.allowBackup === true) {
        findings.push({
          ruleId: this.id,
          severity: 'warn',
          status: 'open',
          title: 'Allow Backup Enabled',
          message: 'Application allows backup, which may expose sensitive data.',
          evidence: [
            {
              file: 'AndroidManifest.xml',
              detail: 'android:allowBackup="true"'
            }
          ],
          fix: 'Set android:allowBackup="false" in AndroidManifest.xml to prevent data backup',
          source: this.source
        });
      }
    }
    
    // Check for dangerous permissions (placeholder - would be more comprehensive)
    if (context.manifest && context.manifest.permissions) {
      const dangerousPermissions = [
        'android.permission.ACCESS_COARSE_LOCATION',
        'android.permission.ACCESS_FINE_LOCATION', 
        'android.permission.READ_CONTACTS',
        'android.permission.WRITE_CONTACTS',
        'android.permission.READ_SMS',
        'android.permission.RECEIVE_SMS'
      ];
      
      const usedDangerousPermissions = context.manifest.permissions.filter(
        perm => dangerousPermissions.includes(perm)
      );
      
      if (usedDangerousPermissions.length > 0) {
        findings.push({
          ruleId: this.id,
          severity: 'warn',
          status: 'open',
          title: 'Dangerous Permissions Used',
          message: `Application uses ${usedDangerousPermissions.length} dangerous permissions that require user consent.`,
          evidence: [
            {
              detail: `Used dangerous permissions: ${usedDangerousPermissions.join(', ')}`
            }
          ],
          fix: 'Review and justify usage of dangerous permissions in Google Play Console',
          source: this.source
        });
      }
    }
    
    return findings;
  }
}

// Register the rule with the engine
export const registerSecurityPolicyRule = (engine: RuleEngine) => {
  engine.registerRule(new SecurityPolicyRule());
};