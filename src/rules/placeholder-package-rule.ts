import { Rule, Context, Finding } from '../core/types';

export class PlaceholderPackageRule implements Rule {
  id = 'ART-005';
  title = 'Placeholder Package Name Check';
  severity = 'warn';
  source = {
    url: 'https://developer.android.com/studio/build/application-id',
    title: 'Android Application ID Guide',
    verifiedOn: '2026-12-12'
  };

  applicability(context: Context): boolean {
    return !!context.manifest;
  }

  check(context: Context): Finding[] {
    const findings: Finding[] = [];
    
    if (!context.manifest || !context.manifest.package) {
      return findings;
    }
    
    // Check for common placeholder package names
    const placeholderPackages = [
      'com.example',
      'com.company',
      'org.example'
    ];
    
    const packageName = context.manifest.package;
    
    if (placeholderPackages.some(placeholder => packageName.startsWith(placeholder))) {
      findings.push({
        ruleId: this.id,
        severity: 'warn',
        status: 'open',
        title: 'Placeholder Package Name Detected',
        message: `The application uses a placeholder package name (${packageName}). This should be replaced with a proper unique package name.`,
        source: this.source
      });
    }
    
    return findings;
  }
}