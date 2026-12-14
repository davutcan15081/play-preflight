import { Finding } from '../core/types';
import { Lang, t } from '../i18n';

export type ReportFormat = 'text' | 'json' | 'markdown' | 'sarif';

export interface ReportOptions {
  format: ReportFormat;
  lang?: Lang;
  strict?: boolean;
  toolVersion?: string;
}

export function computeExitCode(findings: Finding[], strict: boolean = false): number {
  const hasError = findings.some((f) => f.severity === 'error');
  const hasWarn = findings.some((f) => f.severity === 'warn');
  if (hasError) return 1;
  if (strict && hasWarn) return 1;
  return 0;
}

export function formatTextReport(findings: Finding[], lang: Lang = 'en'): string {
  const useColor = !process.env.NO_COLOR && process.stdout.isTTY;
  const color = (code: string, text: string) => (useColor ? `\x1b[${code}m${text}\x1b[0m` : text);

  const lines: string[] = [color('1', t('summary.header', lang)), ''];
  if (findings.length === 0) {
    lines.push(color('32', t('summary.no_findings', lang)));
  } else {
    const order: Array<Finding['severity']> = ['error', 'warn', 'manual', 'info', 'unknown'];
    for (const sev of order) {
      const group = findings.filter((f) => f.severity === sev);
      if (group.length === 0) continue;
      const badge =
        sev === 'error' ? color('31', `[${sev.toUpperCase()}]`) :
        sev === 'warn' ? color('33', `[${sev.toUpperCase()}]`) :
        color('36', `[${sev.toUpperCase()}]`);
      for (const f of group) {
        lines.push(`${badge} ${f.ruleId}: ${f.title}`);
        lines.push(`  ${f.message}`);
        if (f.fix) lines.push(`  Fix: ${f.fix}`);
        lines.push(`  Source: ${f.source.url} (verified ${f.source.verifiedOn})`);
      }
    }
  }

  const counts = {
    error: findings.filter((f) => f.severity === 'error').length,
    warn: findings.filter((f) => f.severity === 'warn').length,
    manual: findings.filter((f) => f.severity === 'manual').length,
    info: findings.filter((f) => f.severity === 'info').length,
  };
  lines.push('');
  lines.push(`Summary: ${counts.error} error(s), ${counts.warn} warning(s), ${counts.manual} manual, ${counts.info} info`);
  lines.push(t('summary.disclaimer', lang));
  return lines.join('\n');
}

export function formatJsonReport(findings: Finding[], toolVersion: string = '0.1.0'): string {
  return JSON.stringify(
    {
      format: 1,
      tool: 'play-preflight',
      version: toolVersion,
      disclaimer: 'Results do not guarantee Google Play approval. Not affiliated with Google.',
      summary: {
        total: findings.length,
        error: findings.filter((f) => f.severity === 'error').length,
        warn: findings.filter((f) => f.severity === 'warn').length,
        manual: findings.filter((f) => f.severity === 'manual').length,
        info: findings.filter((f) => f.severity === 'info').length,
        unknown: findings.filter((f) => f.severity === 'unknown').length,
      },
      findings,
    },
    null,
    2
  );
}

export function formatMarkdownReport(findings: Finding[], lang: Lang = 'en'): string {
  const lines: string[] = [`## ${t('summary.header', lang)}`, ''];
  if (findings.length === 0) {
    lines.push(t('summary.no_findings', lang));
  } else {
    lines.push('| Severity | Rule | Title | Message |');
    lines.push('| --- | --- | --- | --- |');
    for (const f of findings) {
      lines.push(`| ${f.severity.toUpperCase()} | ${f.ruleId} | ${f.title} | ${f.message.replace(/\|/g, '\\|')} |`);
    }
  }
  lines.push('', `> ${t('summary.disclaimer', lang)}`);
  return lines.join('\n');
}

export function formatSarifReport(findings: Finding[], toolVersion: string = '0.1.0'): string {
  const sarif = {
    $schema: 'https://raw.githubusercontent.com/oasis-tcs/sarif-spec/master/Schemata/sarif-schema-2.1.0.json',
    version: '2.1.0',
    runs: [
      {
        tool: {
          driver: {
            name: 'play-preflight',
            version: toolVersion,
            informationUri: 'https://github.com/play-preflight/play-preflight',
          },
        },
        results: findings.map((f) => ({
          ruleId: f.ruleId,
          level: f.severity === 'error' ? 'error' : f.severity === 'warn' ? 'warning' : 'note',
          message: { text: `${f.title}: ${f.message}` },
          locations: f.evidence?.length
            ? f.evidence.map((e) => ({
                physicalLocation: {
                  artifactLocation: { uri: e.file },
                },
              }))
            : undefined,
        })),
      },
    ],
  };
  return JSON.stringify(sarif, null, 2);
}

export function formatReport(findings: Finding[], options: ReportOptions): string {
  switch (options.format) {
    case 'json':
      return formatJsonReport(findings, options.toolVersion);
    case 'markdown':
      return formatMarkdownReport(findings, options.lang);
    case 'sarif':
      return formatSarifReport(findings, options.toolVersion);
    case 'text':
    default:
      return formatTextReport(findings, options.lang);
  }
}
