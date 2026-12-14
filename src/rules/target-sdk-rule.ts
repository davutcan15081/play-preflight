import { Rule, Context, Finding } from '../core/types';
import { RuleEngine } from '../core/rule-engine';

export class TargetSdkRule implements Rule {
  id = 'target-sdk-version';
  title = 'Target SDK Version Compliance';
  severity = 'error';
  source = {
    url: 'https://developer.android.com/about/versions/13',
    title: 'Android 13 (API level 33) and Higher',
    verifiedOn: '2024-08-31'
  };

  applicability(context: Context): boolean {
    return !!context.manifest;
  }

  check(context: Context): Finding[] {
    const findings: Finding[] = [];
    
    if (!context.manifest) {
      return findings;
    }
    
    const { usesSdk } = context.manifest;
    
    // Check for Android 13 (API 33) or higher requirement
    if (usesSdk.targetSdkVersion && usesSdk.targetSdkVersion < 33) {
      findings.push({
        ruleId: this.id,
        severity: 'error',
        status: 'open',
        title: 'Target SDK Version Too Low',
        message: `Target SDK version ${usesSdk.targetSdkVersion} is below the minimum required API level 33 (Android 13).`,
        evidence: [
          {
            file: 'AndroidManifest.xml',
            detail: `targetSdkVersion="${usesSdk.targetSdkVersion}"`
          }
        ],
        fix: 'Update targetSdkVersion to at least 33 in AndroidManifest.xml',
        source: this.source
      });
    }
    
    // Check for Android 16 (API 36) requirement as of August 2026
    if (usesSdk.targetSdkVersion && usesSdk.targetSdkVersion < 36) {
      findings.push({
        ruleId: this.id,
        severity: 'error',
        status: 'open',
        title: 'Target SDK Version Below Required Level',
        message: `Target SDK version ${usesSdk.targetSdkVersion} is below the required API level 36 (Android 16).`,
        evidence: [
          {
            file: 'AndroidManifest.xml',
            detail: `targetSdkVersion="${usesSdk.targetSdkVersion}"`
          }
        ],
        fix: 'Update targetSdkVersion to at least 36 in AndroidManifest.xml',
        source: this.source
      });
    }
    
    // Check for minimum SDK requirement
    if (usesSdk.minSdkVersion && usesSdk.minSdkVersion < 21) {
      findings.push({
        ruleId: this.id,
        severity: 'warn',
        status: 'open',
        title: 'Minimum SDK Version Too Low',
        message: `Minimum SDK version ${usesSdk.minSdkVersion} is below the recommended minimum of 21 (Android 5.0).`,
        evidence: [
          {
            file: 'AndroidManifest.xml',
            detail: `minSdkVersion="${usesSdk.minSdkVersion}"`
          }
        ],
        fix: 'Update minSdkVersion to at least 21 in AndroidManifest.xml',
        source: this.source
      });
    }
    
    return findings;
  }
}

// Register the rule with the engine
export const registerTargetSdkRule = (engine: RuleEngine) => {
  engine.registerRule(new TargetSdkRule());
};