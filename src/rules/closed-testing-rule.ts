import { Rule, Context, Finding } from '../core/types';
import { RuleEngine } from '../core/rule-engine';

export class ClosedTestingRule implements Rule {
  id = 'closed-testing-requirements';
  title = 'Closed Testing Requirements';
  severity = 'warn';
  source = {
    url: 'https://support.google.com/googleplay/android-developer/answer/9859013',
    title: 'Google Play Closed Testing Policy',
    verifiedOn: '2024-08-31'
  };

  applicability(context: Context): boolean {
    // This rule applies to personal developer accounts
    // In practice, this would be determined by account type
    return true; // Apply to all for now
  }

  check(context: Context): Finding[] {
    const findings: Finding[] = [];
    
    // Check if we're dealing with a personal developer account scenario
    // This would typically be determined by the account information passed in context
    
    // For new applications, personal accounts have closed testing requirements
    if (context.mode === 'new-app') {
      findings.push({
        ruleId: this.id,
        severity: 'warn',
        status: 'open',
        title: 'Personal Developer Account Requirements',
        message: 'Applications from personal developer accounts require closed testing before public release.',
        evidence: [
          {
            detail: `Mode: ${context.mode}`
          }
        ],
        fix: 'Create a closed test track in Google Play Console for personal developer account apps',
        source: this.source
      });
    }
    
    // Check if the application has proper release tracks configured
    // This would be more detailed with real account information
    
    return findings;
  }
}

// Register the rule with the engine
export const registerClosedTestingRule = (engine: RuleEngine) => {
  engine.registerRule(new ClosedTestingRule());
};