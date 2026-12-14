import * as fs from 'fs';
import * as path from 'path';

export interface ChecklistItem {
  id: string;
  category: 'account' | 'app-content' | 'permissions' | 'store-listing' | 'release';
  text: string;
  checked: boolean;
  sourceUrl: string;
}

export const DEFAULT_CHECKLIST: Omit<ChecklistItem, 'checked'>[] = [
  {
    id: 'CHK-ACC-001',
    category: 'account',
    text: 'Personal accounts created after Nov 13, 2023: 12 testers opted in for 14 continuous days of closed testing.',
    sourceUrl: 'https://support.google.com/googleplay/android-developer/answer/14151465',
  },
  {
    id: 'CHK-CNT-001',
    category: 'app-content',
    text: 'Public privacy policy URL added and Data safety form matches included SDKs.',
    sourceUrl: 'https://support.google.com/googleplay/android-developer/answer/10787469',
  },
  {
    id: 'CHK-CNT-002',
    category: 'app-content',
    text: 'Content rating questionnaire, target audience, and ads declaration completed.',
    sourceUrl: 'https://support.google.com/googleplay/android-developer/answer/9859655',
  },
  {
    id: 'CHK-REL-001',
    category: 'release',
    text: 'Play App Signing enrolled and upload key backed up securely.',
    sourceUrl: 'https://support.google.com/googleplay/android-developer/answer/9842756',
  },
];

export function loadChecklistState(projectDir: string = '.'): ChecklistItem[] {
  const filePath = path.join(projectDir, '.play-preflight', 'checklist.json');
  let saved: Record<string, boolean> = {};
  if (fs.existsSync(filePath)) {
    try {
      saved = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    } catch {
      saved = {};
    }
  }
  return DEFAULT_CHECKLIST.map((item) => ({
    ...item,
    checked: Boolean(saved[item.id]),
  }));
}

export function saveChecklistState(items: ChecklistItem[], projectDir: string = '.'): void {
  const dir = path.join(projectDir, '.play-preflight');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const state: Record<string, boolean> = {};
  for (const item of items) {
    state[item.id] = item.checked;
  }
  fs.writeFileSync(path.join(dir, 'checklist.json'), JSON.stringify(state, null, 2));
}
