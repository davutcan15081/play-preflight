import { Rule, Context, Finding } from '../core/types';

export class ArtifactTypeRule implements Rule {
  id = 'ART-001';
  title = 'Artifact Type Compliance';
  severity = 'warn';
  source = {
    url: 'https://support.google.com/googleplay/android-developer/answer/11926878',
    title: 'Google Play Policy - Target API Level Requirements',
    verifiedOn: '2026-12-12'
  };

  applicability(context: Context): boolean {
    return true;
  }

  check(context: Context): Finding[] {
    const findings: Finding[] = [];
    
    // This rule checks that the artifact type is appropriate for new apps
    if (!context.artifact) {
      return findings;
    }
    
    // If it's an APK, warn that AAB is preferred for new apps
    if (context.artifact.type === 'apk') {
      findings.push({
        ruleId: this.id,
        severity: 'warn',
        status: 'open',
        title: 'APK Artifact Detected',
        message: 'Play Store prefers App Bundles (.aab) for new applications. APKs are still accepted but not recommended.',
        source: this.source
      });
    }
    
    return findings;
  }
}

// Export the registration function
export const registerArtifactTypeRule = (engine: any) => {
  engine.registerRule(new ArtifactTypeRule());
};