import { Finding, Context } from './types';

export interface Rule {
  id: string;
  title: string;
  severity: 'error' | 'warn' | 'info' | 'manual' | 'unknown';
  applicability: (context: Context) => boolean;
  source: {
    url: string;
    title: string;
    verifiedOn: string;
  };
  check: (context: Context) => Finding[] | Promise<Finding[]>;
  fix?: string;
}

export class RuleEngine {
  private rules: Map<string, Rule> = new Map();

  /**
   * Register a rule with the engine
   * @param rule The rule to register
   */
  registerRule(rule: Rule): void {
    this.rules.set(rule.id, rule);
  }

  /**
   * Get all registered rules
   * @returns Array of all registered rules
   */
  getRules(): Rule[] {
    return Array.from(this.rules.values());
  }

  /**
   * Get a specific rule by ID
   * @param id The rule ID
   * @returns The rule or undefined if not found
   */
  getRule(id: string): Rule | undefined {
    return this.rules.get(id);
  }

  /**
   * Run all applicable rules against the context
   * @param context The analysis context
   * @returns Array of findings
   */
  async runRules(context: Context): Promise<Finding[]> {
    const findings: Finding[] = [];
    
    // For each registered rule, check if it's applicable and run it
    for (const [id, rule] of this.rules.entries()) {
      try {
        if (rule.applicability(context)) {
          const ruleFindings = await Promise.resolve(rule.check(context));
          findings.push(...ruleFindings);
        }
      } catch (error) {
        // If a rule crashes, produce an unknown finding instead of failing the entire process
        console.error(`Rule ${id} failed:`, error);
        findings.push({
          ruleId: id,
          severity: 'unknown',
          status: 'open',
          title: `Rule ${id} crashed`,
          message: `The rule ${id} encountered an error during execution`,
          source: {
            url: '',
            title: 'Internal Error',
            verifiedOn: new Date().toISOString().split('T')[0]
          }
        });
      }
    }
    
    return findings;
  }

  /**
   * Run specific rules against the context
   * @param ruleIds Array of rule IDs to run
   * @param context The analysis context
   * @returns Array of findings from specified rules
   */
  async runSpecificRules(ruleIds: string[], context: Context): Promise<Finding[]> {
    const findings: Finding[] = [];
    
    for (const id of ruleIds) {
      const rule = this.getRule(id);
      if (rule && rule.applicability(context)) {
        try {
          const ruleFindings = await Promise.resolve(rule.check(context));
          findings.push(...ruleFindings);
        } catch (error) {
          console.error(`Rule ${id} failed:`, error);
          findings.push({
            ruleId: id,
            severity: 'unknown',
            status: 'open',
            title: `Rule ${id} crashed`,
            message: `The rule ${id} encountered an error during execution`,
            source: {
              url: '',
              title: 'Internal Error',
              verifiedOn: new Date().toISOString().split('T')[0]
            }
          });
        }
      }
    }
    
    return findings;
  }

  /**
   * Run rules with filtering options
   * @param context The analysis context
   * @param onlyRules Array of rule IDs to run (null for all)
   * @param skipRules Array of rule IDs to skip (null for none)
   * @returns Array of findings
   */
  async runFilteredRules(
    context: Context, 
    onlyRules: string[] | null = null,
    skipRules: string[] | null = null
  ): Promise<Finding[]> {
    let rulesToRun = this.getRules();
    
    if (onlyRules && onlyRules.length > 0) {
      rulesToRun = rulesToRun.filter(rule => onlyRules.includes(rule.id));
    }
    
    if (skipRules && skipRules.length > 0) {
      rulesToRun = rulesToRun.filter(rule => !skipRules.includes(rule.id));
    }
    
    const findings: Finding[] = [];
    
    for (const rule of rulesToRun) {
      try {
        if (rule.applicability(context)) {
          const ruleFindings = await Promise.resolve(rule.check(context));
          findings.push(...ruleFindings);
        }
      } catch (error) {
        console.error(`Rule ${rule.id} failed:`, error);
        findings.push({
          ruleId: rule.id,
          severity: 'unknown',
          status: 'open',
          title: `Rule ${rule.id} crashed`,
          message: `The rule ${rule.id} encountered an error during execution`,
          source: {
            url: '',
            title: 'Internal Error',
            verifiedOn: new Date().toISOString().split('T')[0]
          }
        });
      }
    }
    
    return findings;
  }
}