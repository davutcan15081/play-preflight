import { describe, it, expect } from 'vitest';
import { TargetSdkComplianceRule, MinSdkRule } from '../src/rules/sdk-rules';
import {
  AdvertisingIdRule,
  TemplateLeftoversRule,
  LargeScreensRule,
  BackHandlingRule,
  AllowBackupRule,
} from '../src/rules/manifest-extra-rules';
import { SecretPatternRule, CredentialFilesRule, maskSecret } from '../src/rules/security-hygiene-rules';

describe('v0.1 SDK, Manifest, and Security Rules', () => {
  it('SDK-001 flags targetSdkVersion below 36 for mobile', () => {
    const rule = new TargetSdkComplianceRule();
    const fail = rule.check({ manifest: { usesSdk: { minSdkVersion: 24, targetSdkVersion: 34 } }, formFactor: 'mobile' } as any);
    expect(fail).toHaveLength(1);
    expect(fail[0].ruleId).toBe('SDK-001');

    const pass = rule.check({ manifest: { usesSdk: { minSdkVersion: 24, targetSdkVersion: 36 } }, formFactor: 'mobile' } as any);
    expect(pass).toHaveLength(0);
  });

  it('SDK-002 flags minSdkVersion > targetSdkVersion', () => {
    const rule = new MinSdkRule();
    const fail = rule.check({ manifest: { usesSdk: { minSdkVersion: 35, targetSdkVersion: 34 } } } as any);
    expect(fail).toHaveLength(1);
    expect(fail[0].severity).toBe('error');

    const pass = rule.check({ manifest: { usesSdk: { minSdkVersion: 24, targetSdkVersion: 36 } } } as any);
    expect(pass).toHaveLength(0);
  });

  it('MAN-005 flags Ad SDK without AD_ID permission at target >= 33', () => {
    const rule = new AdvertisingIdRule();
    const fail = rule.check({
      manifest: {
        usesSdk: { targetSdkVersion: 36 },
        permissions: [],
        application: { metaData: [{ name: 'com.google.android.gms.ads.APPLICATION_ID' }] },
      },
    } as any);
    expect(fail).toHaveLength(1);

    const pass = rule.check({
      manifest: {
        usesSdk: { targetSdkVersion: 36 },
        permissions: ['com.google.android.gms.permission.AD_ID'],
        application: { metaData: [{ name: 'com.google.android.gms.ads.APPLICATION_ID' }] },
      },
    } as any);
    expect(pass).toHaveLength(0);
  });

  it('MAN-006 flags template default application labels', () => {
    const rule = new TemplateLeftoversRule();
    expect(rule.check({ manifest: { application: { label: 'My Application' } } } as any)).toHaveLength(1);
    expect(rule.check({ manifest: { application: { label: 'Awesome App' } } } as any)).toHaveLength(0);
  });

  it('MAN-007 flags locked orientation or non-resizeable activity at target 36', () => {
    const rule = new LargeScreensRule();
    const fail = rule.check({
      manifest: {
        usesSdk: { targetSdkVersion: 36 },
        application: { components: [{ name: 'MainActivity', screenOrientation: 'portrait', resizeableActivity: false }] },
      },
    } as any);
    expect(fail).toHaveLength(2);
    expect(rule.check({ manifest: { usesSdk: { targetSdkVersion: 36 }, application: { components: [{ name: 'MainActivity' }] } } } as any)).toHaveLength(0);
  });

  it('MAN-008 reports enableOnBackInvokedCallback=false at target 36', () => {
    const rule = new BackHandlingRule();
    expect(rule.check({ manifest: { usesSdk: { targetSdkVersion: 36 }, application: { enableOnBackInvokedCallback: false } } } as any)).toHaveLength(1);
    expect(rule.check({ manifest: { usesSdk: { targetSdkVersion: 36 }, application: { enableOnBackInvokedCallback: true } } } as any)).toHaveLength(0);
  });

  it('MAN-009 reports allowBackup=true as info', () => {
    const rule = new AllowBackupRule();
    const res = rule.check({ manifest: { application: { allowBackup: true } } } as any);
    expect(res).toHaveLength(1);
    expect(res[0].severity).toBe('info');
    expect(rule.check({ manifest: { application: { allowBackup: false } } } as any)).toHaveLength(0);
  });

  it('SEC-001 detects and masks secrets in assets', () => {
    const rule = new SecretPatternRule();
    const fakeKey = 'AKIAIOSFODNN7EXAMPLE';
    const fail = rule.check({ artifact: { assets: [{ path: 'assets/config.json', content: `key=${fakeKey}` }] } } as any);
    expect(fail).toHaveLength(1);
    expect(fail[0].message).not.toContain(fakeKey);
    expect(fail[0].message).toContain(maskSecret(fakeKey));
  });

  it('SEC-002 detects keystore files inside artifact', () => {
    const rule = new CredentialFilesRule();
    expect(rule.check({ artifact: { files: ['assets/release.keystore'] } } as any)).toHaveLength(1);
    expect(rule.check({ artifact: { files: ['assets/data.json'] } } as any)).toHaveLength(0);
  });
});
