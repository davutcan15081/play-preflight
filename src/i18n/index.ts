export type Lang = 'en' | 'tr';

const MESSAGES: Record<Lang, Record<string, string>> = {
  en: {
    'summary.header': 'play-preflight report',
    'summary.no_findings': 'No issues found.',
    'summary.disclaimer': 'Note: Results do not guarantee Google Play approval. Not affiliated with Google.',
    'error.unreadable': 'Input file is unreadable or invalid.',
    'config.expired_ignore': 'Ignore entry for {ruleId} expired on {expiry}; rule is active again.',
    'stale.warning': 'Rule {ruleId} was last verified on {verifiedOn} (>120 days ago).',
  },
  tr: {
    'summary.header': 'play-preflight raporu',
    'summary.no_findings': 'Sorun bulunamadı.',
    'summary.disclaimer': 'Not: Sonuçlar Google Play onayını garanti etmez. Google ile bağlantılı değildir.',
    'error.unreadable': 'Girdi dosyası okunamıyor veya geçersiz.',
    'config.expired_ignore': '{ruleId} kuralı için yoksayma süresi {expiry} tarihinde doldu; kural yeniden aktif.',
    'stale.warning': '{ruleId} kuralı en son {verifiedOn} tarihinde doğrulandı (>120 gün önce).',
  },
};

export function t(key: string, lang: Lang = 'en', params?: Record<string, string>): string {
  const table = MESSAGES[lang] ?? MESSAGES.en;
  let msg = table[key] ?? MESSAGES.en[key] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      msg = msg.replace(new RegExp(`\\{${k}\\}`, 'g'), v);
    }
  }
  return msg;
}
