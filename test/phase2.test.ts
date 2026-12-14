import { describe, it, expect } from 'vitest';
import { RuleEngine } from '../src/core/rule-engine';
import { registerAllRules } from '../src/rules/register-rules';

describe('Phase 2 Implementation - Google Play Rules', () => {
  it('should have all rules registered', () => {
    const engine = new RuleEngine();
    registerAllRules(engine);
    
    const rules = engine.getRules();
    expect(rules).toHaveLength(5); // Should have 5 rules registered
    
    // Check specific rule IDs
    const ruleIds = rules.map(rule => rule.id);
    expect(ruleIds).toContain('target-sdk-version');
    expect(ruleIds).toContain('16kb-alignment');
    expect(ruleIds).toContain('api-level-compliance');
    expect(ruleIds).toContain('security-policy-compliance');
    expect(ruleIds).toContain('closed-testing-requirements');
  });

  it('should have rules with proper structure', () => {
    const engine = new RuleEngine();
    registerAllRules(engine);
    
    const rules = engine.getRules();
    
    rules.forEach(rule => {
      expect(rule.id).toBeDefined();
      expect(rule.title).toBeDefined();
      expect(rule.severity).toBeDefined();
      expect(rule.source).toBeDefined();
      expect(rule.applicability).toBeDefined();
      expect(rule.check).toBeDefined();
    });
  });
});