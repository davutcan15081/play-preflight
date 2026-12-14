import { RuleEngine } from '../core/rule-engine';
import { registerTargetSdkRule } from './target-sdk-rule';
import { registerAlignmentRule } from './alignment-rule';
import { registerApiLevelRule } from './api-level-rule';
import { registerSecurityPolicyRule } from './security-policy-rule';
import { registerClosedTestingRule } from './closed-testing-rule';

/**
 * Register all Google Play compliance rules with the rule engine
 */
export const registerAllRules = (engine: RuleEngine): void => {
  registerTargetSdkRule(engine);
  registerAlignmentRule(engine);
  registerApiLevelRule(engine);
  registerSecurityPolicyRule(engine);
  registerClosedTestingRule(engine);
  
  console.log(`Registered ${engine.getRules().length} rules`);
};