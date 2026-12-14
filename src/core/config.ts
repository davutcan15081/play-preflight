import * as fs from 'fs';
import { z } from 'zod';
import { Finding } from './types';

export const IgnoreEntrySchema = z.object({
  ruleId: z.string().min(1),
  reason: z.string().min(1),
  expiry: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expiry must be YYYY-MM-DD'),
});

export const ConfigSchema = z.object({
  mode: z.enum(['new-app', 'update']).optional(),
  formFactor: z.enum(['mobile', 'wear', 'tv', 'auto', 'xr']).optional(),
  strict: z.boolean().optional(),
  lang: z.enum(['en', 'tr']).optional(),
  ignores: z.array(IgnoreEntrySchema).optional(),
});

export type PlayPreflightConfig = z.infer<typeof ConfigSchema>;
export type IgnoreEntry = z.infer<typeof IgnoreEntrySchema>;

export function loadConfig(configPath?: string): PlayPreflightConfig {
  const target = configPath ?? '.play-preflight.json';
  if (!fs.existsSync(target)) {
    return {};
  }
  const raw = fs.readFileSync(target, 'utf-8');
  const parsed = JSON.parse(raw);
  return ConfigSchema.parse(parsed);
}

export function applyIgnores(
  findings: Finding[],
  ignores: IgnoreEntry[] = [],
  now: Date = new Date()
): { active: Finding[]; ignored: Finding[]; expiredIgnores: IgnoreEntry[] } {
  const expiredIgnores: IgnoreEntry[] = [];
  const activeIgnoreIds = new Set<string>();

  for (const entry of ignores) {
    const expiryDate = new Date(entry.expiry + 'T23:59:59Z');
    if (expiryDate < now) {
      expiredIgnores.push(entry);
    } else {
      activeIgnoreIds.add(entry.ruleId);
    }
  }

  const active: Finding[] = [];
  const ignored: Finding[] = [];
  for (const f of findings) {
    if (activeIgnoreIds.has(f.ruleId)) {
      ignored.push(f);
    } else {
      active.push(f);
    }
  }

  return { active, ignored, expiredIgnores };
}
