import { Rule, Context, Finding } from '../core/types';

export class SigningRule implements Rule {
  id = 'ART-003';
  title = 'Signing Certificate Check';
  severity = 'error';
  source = {
    url: 'https://developer.android.com/studio/publish/app-signing',
    title: 'Android App Signing Documentation',
    verifiedOn: '2026-12-12'
  };

  applicability(context: Context): boolean {
    return !!context.signatures;
  }

  check(context: Context): Finding[] {
    const findings: Finding[] = [];
    
    if (!context.signatures) {
      return findings;
    }
    
    // Check for debug certificate
    if (context.signatures.isDebugCertificate) {
      findings.push({
        ruleId: this.id,
        severity: 'error',
        status: 'open',
        title: 'Debug Certificate Detected',
        message: 'The application is signed with a debug certificate, which is not allowed for production releases.',
        source: this.source
      });
    }
    
    // Check if APK is unsigned (for APKs)
    if (context.artifact?.type === 'apk' && !context.signatures.isSigned) {
      findings.push({
        ruleId: this.id,
        severity: 'error',
        status: 'open',
        title: 'Unsigned APK',
        message: 'APK files must be signed for production releases.',
        source: this.source
      });
    }
    
    // Check if AAB is unsigned (for AABs)
    if (context.artifact?.type === 'aab' && !context.signatures.isSigned) {
      findings.push({
        ruleId: this.id,
        severity: 'warn',
        status: 'open',
        title: 'Unsigned AAB',
        message: 'AAB files should be signed. Unsigned AABs may not be accepted by Play Store.',
        source: this.source
      });
    }
    
    return findings;
  }
}