import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { detectProjectType, inspectProject } from '../src/inspectors';
import {
  CompileSdkRule,
  FlutterVersionSyncRule,
  CapacitorServerUrlRule,
  CapacitorSecurityConfigRule,
  CapacitorAppIdRule,
  UnityIl2cppArm64Rule,
} from '../src/rules/project-rules';

describe('Phase 4 - Project Inspectors and Rules', () => {
  it('detects Flutter and Capacitor project folders', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-p4-'));
    const fltDir = path.join(tmp, 'flt');
    fs.mkdirSync(fltDir);
    fs.writeFileSync(path.join(fltDir, 'pubspec.yaml'), 'name: demo\nversion: 1.2.3+45\n');
    expect(detectProjectType(fltDir)).toBe('flutter');
    const fltInfo = inspectProject(fltDir);
    expect(fltInfo.flutter?.pubspecVersionCode).toBe(45);

    const capDir = path.join(tmp, 'cap');
    fs.mkdirSync(capDir);
    fs.writeFileSync(path.join(capDir, 'capacitor.config.json'), JSON.stringify({ appId: 'com.demo.app', server: { url: 'http://localhost:3000' } }));
    expect(detectProjectType(capDir)).toBe('capacitor');
    const capInfo = inspectProject(capDir);
    expect(capInfo.capacitor?.serverUrl).toBe('http://localhost:3000');

    fs.rmSync(tmp, { recursive: true, force: true });
  });

  it('evaluates SDK-003, FLT-001, CAP-001..003, UNI-002', () => {
    expect(new CompileSdkRule().check({ project: { android: { compileSdk: 34, targetSdk: 36 } } } as any)).toHaveLength(1);
    expect(new FlutterVersionSyncRule().check({ project: { type: 'flutter', flutter: { pubspecVersionCode: 10 } }, manifest: { versionCode: 9 } } as any)).toHaveLength(1);
    expect(new CapacitorServerUrlRule().check({ project: { type: 'capacitor', capacitor: { serverUrl: 'http://10.0.2.2:5173' } } } as any)).toHaveLength(1);
    expect(new CapacitorSecurityConfigRule().check({ project: { type: 'capacitor', capacitor: { serverCleartext: true } } } as any)).toHaveLength(1);
    expect(new CapacitorAppIdRule().check({ project: { type: 'capacitor', capacitor: { appId: 'com.a' } }, manifest: { package: 'com.b' } } as any)).toHaveLength(1);
    expect(new UnityIl2cppArm64Rule().check({ project: { type: 'unity', unity: { il2cppEnabled: false, arm64Enabled: false } } } as any)).toHaveLength(1);
  });
});
