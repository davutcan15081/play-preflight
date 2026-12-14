import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { loadChecklistState, saveChecklistState } from '../src/core/checklist';

describe('Phase 5 - Manual Checklist Mode', () => {
  it('persists checklist state in .play-preflight/checklist.json', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-p5-'));
    const items = loadChecklistState(tmp);
    expect(items.length).toBeGreaterThanOrEqual(4);
    expect(items.every((i) => !i.checked)).toBe(true);

    items[0].checked = true;
    saveChecklistState(items, tmp);

    const reloaded = loadChecklistState(tmp);
    expect(reloaded[0].checked).toBe(true);

    fs.rmSync(tmp, { recursive: true, force: true });
  });
});
