import { describe, it, expect } from 'vitest';
import { formatReport, computeExitCode } from '../src/reporters';
import { applyIgnores, ConfigSchema } from '../src/core/config';
import { t } from '../src/i18n';
import { Finding } from '../src/core/types';

const sampleFindings: Finding[] = [
  {
    ruleId: 'ART-002',
    severity: 'error',
    status: 'open',
    title: 'Debuggable Enabled',
    message: 'android:debuggable is true.',
    fix: 'Set android:debuggable="false".',
    source: { url: 'https://developer.android.com', title: 'Android Docs', verifiedOn: '2026-12-12' },
    evidence: [{ file: 'AndroidManifest.xml', detail: 'debuggable=true' }],
  },
  {
    ruleId: 'ART-001',
    severity: 'warn',
    status: 'open',
    title: 'APK Input',
    message: 'Play expects AAB for new apps.',
    source: { url: 'https://support.google.com', title: 'Play Policy', verifiedOn: '2026-12-12' },
  },
];

describe('Phase 3 - Reporters, Config, i18n, Exit Codes', () => {
  it('formats text, json, markdown, and sarif reports', () => {
    const text = formatReport(sampleFindings, { format: 'text', lang: 'en' });
    expect(text).toContain('ART-002');
    expect(text).toContain('Not affiliated with Google');

    const json = JSON.parse(formatReport(sampleFindings, { format: 'json', toolVersion: '0.1.0' }));
    expect(json.format).toBe(1);
    expect(json.summary.error).toBe(1);
    expect(json.summary.warn).toBe(1);

    const md = formatReport(sampleFindings, { format: 'markdown', lang: 'en' });
    expect(md).toContain('| ERROR | ART-002 |');

    const sarif = JSON.parse(formatReport(sampleFindings, { format: 'sarif', toolVersion: '0.1.0' }));
    expect(sarif.version).toBe('2.1.0');
    expect(sarif.runs[0].results).toHaveLength(2);
  });

  it('computes exit codes correctly with and without --strict', () => {
    expect(computeExitCode([], false)).toBe(0);
    expect(computeExitCode([sampleFindings[1]], false)).toBe(0);
    expect(computeExitCode([sampleFindings[1]], true)).toBe(1);
    expect(computeExitCode([sampleFindings[0]], false)).toBe(1);
  });

  it('validates config schema and respects ignore expiry dates', () => {
    const cfg = ConfigSchema.parse({
      mode: 'new-app',
      ignores: [
        { ruleId: 'ART-001', reason: 'Testing', expiry: '2099-01-01' },
        { ruleId: 'ART-002', reason: 'Old ignore', expiry: '2020-01-01' },
      ],
    });

    const { active, ignored, expiredIgnores } = applyIgnores(sampleFindings, cfg.ignores, new Date('2026-12-14'));
    expect(ignored.map((f) => f.ruleId)).toEqual(['ART-001']);
    expect(active.map((f) => f.ruleId)).toEqual(['ART-002']);
    expect(expiredIgnores.map((e) => e.ruleId)).toEqual(['ART-002']);
  });

  it('supports English and Turkish i18n messages', () => {
    expect(t('summary.no_findings', 'en')).toBe('No issues found.');
    expect(t('summary.no_findings', 'tr')).toBe('Sorun bulunamadı.');
  });
});
