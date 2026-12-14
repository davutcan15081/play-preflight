import { Rule, Context, Finding } from '../core/types';

export class CleartextTrafficRule implements Rule {
  id = 'MAN-002';
  title = 'Cleartext Traffic Usage';
  severity = 'warn';
  source = {
    url: 'https://developer.android.com/training/articles/security-config',
    title: 'Android Security Configuration',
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
    
    // Check for usesCleartextTraffic set to true
    if (context.manifest.application?.usesCleartextTraffic === true) {
      findings.push({
        ruleId: this.id,
        severity: 'warn',
        status: 'open',
        title: 'Cleartext Traffic Enabled',
        message: 'The application allows cleartext HTTP traffic, which is discouraged for security reasons.',
        evidence: [
          {
            file: 'AndroidManifest.xml',
            detail: 'usesCleartextTraffic="true"'
          }
        ],
        fix: 'Disable cleartext traffic in AndroidManifest.xml or configure network security properly',
        source: this.source
      });
    }
    
    // Check for networkSecurityConfig (if present, it's informational)
    if (context.manifest.application?.networkSecurityConfig) {
      findings.push({
        ruleId: this.id,
        severity: 'info',
        status: 'open',
        title: 'Network Security Configuration Present',
        message: 'Network security configuration is defined in the manifest.',
        evidence: [
          {
            file: 'AndroidManifest.xml',
            detail: `networkSecurityConfig="@xml/${context.manifest.application.networkSecurityConfig}"`
          }
        ],
        source: this.source
      });
    }
    
    return findings;
  }
}