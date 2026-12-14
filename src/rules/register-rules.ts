import { RuleEngine } from '../core/rule-engine';
import { registerTargetSdkRule } from './target-sdk-rule';
import { registerAlignmentRule } from './alignment-rule';
import { registerApiLevelRule } from './api-level-rule';
import { registerSecurityPolicyRule } from './security-policy-rule';
import { registerClosedTestingRule } from './closed-testing-rule';
import { registerArtifactTypeRule } from './artifact-type-rule';
import { registerDebuggableRule } from './debuggable-rule';
import { SigningRule } from './signing-rule';
import { VersionCodeRule } from './version-code-rule';
import { PlaceholderPackageRule } from './placeholder-package-rule';
import { SizeLimitRule } from './size-limit-rule';
import { Bit64Rule } from './64bit-rule';
import { NativeAlignmentRule } from './native-alignment-rule';
import { ApkNativeAlignmentRule } from './apk-native-alignment-rule';
import { ComponentExportedRule } from './component-exported-rule';
import { CleartextTrafficRule } from './cleartext-traffic-rule';
import { SensitivePermissionRule } from './sensitive-permission-rule';
import { ForegroundServiceRule } from './foreground-service-rule';
import { TargetSdkComplianceRule, MinSdkRule } from './sdk-rules';
import {
  AdvertisingIdRule,
  TemplateLeftoversRule,
  LargeScreensRule,
  BackHandlingRule,
  AllowBackupRule,
} from './manifest-extra-rules';
import { SecretPatternRule, CredentialFilesRule } from './security-hygiene-rules';
import {
  CompileSdkRule,
  FlutterVersionSyncRule,
  CapacitorServerUrlRule,
  CapacitorSecurityConfigRule,
  CapacitorAppIdRule,
  UnityIl2cppArm64Rule,
} from './project-rules';

/**
 * Register all Google Play compliance rules with the rule engine
 */
export const registerAllRules = (engine: RuleEngine): void => {
  registerTargetSdkRule(engine);
  registerAlignmentRule(engine);
  registerApiLevelRule(engine);
  registerSecurityPolicyRule(engine);
  registerClosedTestingRule(engine);
  registerArtifactTypeRule(engine);
  registerDebuggableRule(engine);
  engine.registerRule(new SigningRule());
  engine.registerRule(new VersionCodeRule());
  engine.registerRule(new PlaceholderPackageRule());
  engine.registerRule(new SizeLimitRule());
  engine.registerRule(new Bit64Rule());
  engine.registerRule(new NativeAlignmentRule());
  engine.registerRule(new ApkNativeAlignmentRule());
  engine.registerRule(new ComponentExportedRule());
  engine.registerRule(new CleartextTrafficRule());
  engine.registerRule(new SensitivePermissionRule());
  engine.registerRule(new ForegroundServiceRule());
  engine.registerRule(new TargetSdkComplianceRule());
  engine.registerRule(new MinSdkRule());
  engine.registerRule(new AdvertisingIdRule());
  engine.registerRule(new TemplateLeftoversRule());
  engine.registerRule(new LargeScreensRule());
  engine.registerRule(new BackHandlingRule());
  engine.registerRule(new AllowBackupRule());
  engine.registerRule(new SecretPatternRule());
  engine.registerRule(new CredentialFilesRule());
  engine.registerRule(new CompileSdkRule());
  engine.registerRule(new FlutterVersionSyncRule());
  engine.registerRule(new CapacitorServerUrlRule());
  engine.registerRule(new CapacitorSecurityConfigRule());
  engine.registerRule(new CapacitorAppIdRule());
  engine.registerRule(new UnityIl2cppArm64Rule());
  
  console.log(`Registered ${engine.getRules().length} rules`);
};