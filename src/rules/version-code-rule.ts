import { Rule, Context, Finding } from '../core/types';

export class VersionCodeRule implements Rule {
  id = 'ART-004';
  title = 'Version Code Validation';
  severity = 'error';
  source = {
    url: 'https://developer.android.com/studio/publish/versioning',
    title: 'Android App Versioning Guide',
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
    
    // Check versionCode exists and is valid
    if (context.manifest.versionCode === undefined || context.manifest.versionCode === null) {
      findings.push({
        ruleId: this.id,
        severity: 'error',
        status: 'open',
        title: 'Missing Version Code',
        message: 'The application manifest must specify a versionCode.',
        source: this.source
      });
      return findings;
    }
    
    // Check if versionCode is an integer
    if (!Number.isInteger(context.manifest.versionCode)) {
      findings.push({
        ruleId: this.id,
        severity: 'error',
        status: 'open',
        title: 'Invalid Version Code Type',
        message: 'The versionCode must be an integer.',
        source: this.source
      });
      return findings;
    }
    
    // Check if versionCode is within limits (at most 2100000000)
    if (context.manifest.versionCode > 2100000000) {
      findings.push({
        ruleId: this.id,
        severity: 'error',
        status: 'open',
        title: 'Version Code Exceeds Limit',
        message: 'The versionCode exceeds the maximum allowed value of 2100000000.',
        source: this.source
      });
      return findings;
    }
    
    // If --previous-version-code is provided and it's not a valid integer, we'd check that here
    // (This would be handled in CLI logic, not rule logic)
    
    return findings;
  }
}