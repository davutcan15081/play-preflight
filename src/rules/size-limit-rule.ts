import { Rule, Context, Finding } from '../core/types';

export class SizeLimitRule implements Rule {
  id = 'ART-006';
  title = 'Size Near Play Limits Check';
  severity = 'warn';
  source = {
    url: 'https://support.google.com/googleplay/android-developer/answer/11926878',
    title: 'Google Play Policy - App Size Limits',
    verifiedOn: '2026-12-12'
  };

  applicability(context: Context): boolean {
    return !!context.artifact;
  }

  check(context: Context): Finding[] {
    const findings: Finding[] = [];
    
    if (!context.artifact) {
      return findings;
    }
    
    // Check if artifact size is near Play limits (90% of limit)
    const maxSizeMB = 150; // Maximum app bundle size in MB
    const warningThreshold = maxSizeMB * 0.9; // 90% threshold
    
    if (context.artifact.size && context.artifact.size > warningThreshold) {
      findings.push({
        ruleId: this.id,
        severity: 'warn',
        status: 'open',
        title: 'Artifact Size Near Play Limit',
        message: `The artifact size (${(context.artifact.size / 1024 / 1024).toFixed(2)} MB) is near the Play Store limit of ${maxSizeMB} MB. Consider optimizing to stay under the limit.`,
        source: this.source
      });
    }
    
    return findings;
  }
}