import { Rule, Context, Finding } from '../core/types';

const SECRET_PATTERNS: Array<{ name: string; regex: RegExp }> = [
  { name: 'Private Key Block', regex: /-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/ },
  { name: 'AWS Access Key ID', regex: /AKIA[0-9A-Z]{16}/ },
  { name: 'Service Account JSON', regex: /"type"\s*:\s*"service_account"/ },
  { name: 'Bearer Token', regex: /Bearer\s+[A-Za-z0-9\-._~+/]+=*/ },
];

export function maskSecret(value: string): string {
  if (value.length <= 8) return '***';
  return `${value.slice(0, 4)}***${value.slice(-4)}`;
}

export class SecretPatternRule implements Rule {
  id = 'SEC-001';
  title = 'Secret Patterns in Artifact';
  severity = 'error' as const;
  source = {
    url: 'https://developer.android.com/privacy-and-security/security-best-practices',
    title: 'Android Security Best Practices',
    verifiedOn: '2026-12-12',
  };

  applicability(context: Context): boolean {
    return Array.isArray(context.artifact?.assets) || Array.isArray(context.artifact?.strings);
  }

  check(context: Context): Finding[] {
    const findings: Finding[] = [];
    const entries: Array<{ file: string; content: string }> = [];

    if (Array.isArray(context.artifact?.assets)) {
      for (const asset of context.artifact.assets) {
        if (typeof asset?.content === 'string') {
          entries.push({ file: asset.path ?? 'asset', content: asset.content });
        }
      }
    }

    for (const entry of entries) {
      for (const pattern of SECRET_PATTERNS) {
        const match = entry.content.match(pattern.regex);
        if (match) {
          findings.push({
            ruleId: this.id,
            severity: 'error',
            status: 'open',
            title: `Potential ${pattern.name} Found`,
            message: `Detected ${pattern.name} (${maskSecret(match[0])}) in ${entry.file}. Never ship secrets in client artifacts.`,
            evidence: [{ file: entry.file, detail: maskSecret(match[0]) }],
            fix: 'Remove the secret from the app bundle and move it to a secure backend.',
            source: this.source,
          });
        }
      }
    }

    return findings;
  }
}

export class CredentialFilesRule implements Rule {
  id = 'SEC-002';
  title = 'Credential or Keystore Files in Artifact';
  severity = 'error' as const;
  source = {
    url: 'https://developer.android.com/studio/publish/app-signing',
    title: 'Android App Signing - Keep Your Keystore Secure',
    verifiedOn: '2026-12-12',
  };

  applicability(context: Context): boolean {
    return Array.isArray(context.artifact?.files);
  }

  check(context: Context): Finding[] {
    const findings: Finding[] = [];
    const files: string[] = context.artifact?.files ?? [];
    const dangerousExtensions = ['.jks', '.keystore', '.p12', '.pfx', 'key.properties'];

    for (const file of files) {
      const lower = file.toLowerCase();
      if (dangerousExtensions.some((ext) => lower.endsWith(ext))) {
        findings.push({
          ruleId: this.id,
          severity: 'error',
          status: 'open',
          title: 'Keystore or Credential File Inside Artifact',
          message: `Sensitive file "${file}" is packaged inside the artifact.`,
          evidence: [{ file, detail: 'Credential/keystore file' }],
          fix: 'Exclude keystore and credential files from your Android build.',
          source: this.source,
        });
      }
    }

    return findings;
  }
}
