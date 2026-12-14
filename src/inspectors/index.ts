import * as fs from 'fs';
import * as path from 'path';

export type ProjectType = 'flutter' | 'capacitor' | 'unity' | 'android' | 'unknown';

export interface ProjectInfo {
  type: ProjectType;
  rootDir: string;
  flutter?: {
    pubspecVersion?: string;
    pubspecVersionCode?: number;
  };
  capacitor?: {
    appId?: string;
    serverUrl?: string;
    serverCleartext?: boolean;
    allowMixedContent?: boolean;
    webContentsDebuggingEnabled?: boolean;
  };
  unity?: {
    unityVersion?: string;
    targetSdkVersion?: number;
    minSdkVersion?: number;
    bundleVersionCode?: number;
    il2cppEnabled?: boolean;
    arm64Enabled?: boolean;
    appBundleEnabled?: boolean;
    developmentBuild?: boolean;
  };
  android?: {
    compileSdk?: number;
    targetSdk?: number;
    minSdk?: number;
    minifyEnabled?: boolean;
    shrinkResources?: boolean;
  };
}

export function detectProjectType(rootDir: string): ProjectType {
  if (!fs.existsSync(rootDir)) return 'unknown';
  if (fs.existsSync(path.join(rootDir, 'pubspec.yaml'))) return 'flutter';
  if (
    fs.existsSync(path.join(rootDir, 'capacitor.config.json')) ||
    fs.existsSync(path.join(rootDir, 'capacitor.config.ts')) ||
    fs.existsSync(path.join(rootDir, 'capacitor.config.js'))
  ) {
    return 'capacitor';
  }
  if (fs.existsSync(path.join(rootDir, 'ProjectSettings', 'ProjectSettings.asset'))) return 'unity';
  if (
    fs.existsSync(path.join(rootDir, 'build.gradle')) ||
    fs.existsSync(path.join(rootDir, 'build.gradle.kts')) ||
    fs.existsSync(path.join(rootDir, 'app', 'build.gradle')) ||
    fs.existsSync(path.join(rootDir, 'app', 'build.gradle.kts'))
  ) {
    return 'android';
  }
  return 'unknown';
}

export function inspectProject(rootDir: string): ProjectInfo {
  const type = detectProjectType(rootDir);
  const info: ProjectInfo = { type, rootDir };

  if (type === 'flutter') {
    const pubspecPath = path.join(rootDir, 'pubspec.yaml');
    if (fs.existsSync(pubspecPath)) {
      const content = fs.readFileSync(pubspecPath, 'utf-8');
      const match = content.match(/^version:\s*([^\s+#]+)(?:\+(\d+))?/m);
      if (match) {
        info.flutter = {
          pubspecVersion: match[1],
          pubspecVersionCode: match[2] ? parseInt(match[2], 10) : undefined,
        };
      }
    }
  } else if (type === 'capacitor') {
    const jsonPath = path.join(rootDir, 'capacitor.config.json');
    if (fs.existsSync(jsonPath)) {
      try {
        const cfg = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
        info.capacitor = {
          appId: cfg.appId,
          serverUrl: cfg.server?.url,
          serverCleartext: cfg.server?.cleartext,
          allowMixedContent: cfg.android?.allowMixedContent,
          webContentsDebuggingEnabled: cfg.android?.webContentsDebuggingEnabled,
        };
      } catch {
        info.capacitor = {};
      }
    }
  } else if (type === 'unity') {
    const versionPath = path.join(rootDir, 'ProjectSettings', 'ProjectVersion.txt');
    let unityVersion: string | undefined;
    if (fs.existsSync(versionPath)) {
      const vContent = fs.readFileSync(versionPath, 'utf-8');
      const vMatch = vContent.match(/m_EditorVersion:\s*(\S+)/);
      if (vMatch) unityVersion = vMatch[1];
    }
    info.unity = { unityVersion };
  }

  return info;
}

const DEFAULT_ARTIFACT_CANDIDATES = [
  'build/app/outputs/bundle/release/app-release.aab',
  'android/app/build/outputs/bundle/release/app-release.aab',
  'app/build/outputs/bundle/release/app-release.aab',
  'build/app/outputs/flutter-apk/app-release.apk',
  'build/app/outputs/apk/release/app-release.apk',
  'android/app/build/outputs/apk/release/app-release.apk',
  'app/build/outputs/apk/release/app-release.apk',
];

export function findArtifactInProject(projectDir: string = '.'): string | null {
  for (const rel of DEFAULT_ARTIFACT_CANDIDATES) {
    const full = path.join(projectDir, rel);
    if (fs.existsSync(full)) {
      return full;
    }
  }
  return null;
}
