import { Rule, Context, Finding } from '../core/types';

export class ComponentExportedRule implements Rule {
  id = 'MAN-001';
  title = 'Component Exported Flag Check';
  severity = 'error';
  source = {
    url: 'https://developer.android.com/guide/topics/manifest/activity-element#exported',
    title: 'Android Component Exported Documentation',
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
    
    // Check each component for proper exported flag usage
    for (const component of context.manifest.application.components) {
      // Skip components without intent filters
      if (!component.intentFilters || component.intentFilters.length === 0) {
        continue;
      }
      
      // For Android 12 (API 31) and above, every component with an intent filter must declare exported
      if (context.manifest.usesSdk?.targetSdkVersion && 
          context.manifest.usesSdk.targetSdkVersion >= 31) {
        
        // If exported is not set or is false, it's an error
        if (component.exported === undefined || component.exported === false) {
          findings.push({
            ruleId: this.id,
            severity: 'error',
            status: 'open',
            title: 'Component Missing Exported Flag',
            message: `Component ${component.name} with intent filter must declare android:exported="true" or "false".`,
            evidence: [
              {
                file: 'AndroidManifest.xml',
                detail: `Component: ${component.name}`
              }
            ],
            fix: 'Add android:exported="true" or "false" to the component declaration in AndroidManifest.xml',
            source: this.source
          });
        }
      }
    }
    
    return findings;
  }
}