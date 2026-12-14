export interface Finding {
  ruleId: string;
  severity: 'error' | 'warn' | 'info' | 'manual' | 'unknown';
  status: 'open' | 'resolved' | 'ignored';
  title: string;
  message: string;
  evidence?: Array<{
    file?: string;
    detail?: string;
  }>;
  fix?: string;
  source: {
    url: string;
    title: string;
    verifiedOn: string;
  };
  appliesTo?: string[];
}

export interface Context {
  artifact: {
    type: 'aab' | 'apk';
    path: string;
    size: number;
  };
  manifest?: Manifest;
  nativeLibs?: NativeLibrary[];
  signatures?: Signature[];
  project?: {
    type: 'flutter' | 'capacitor' | 'unity' | 'android';
    path: string;
  };
  config?: any;
  mode: 'new-app' | 'update';
  formFactor: 'mobile' | 'wear' | 'tv' | 'auto' | 'xr';
}

export interface Manifest {
  package: string;
  versionCode: number;
  versionName: string;
  usesSdk: {
    minSdkVersion?: number;
    targetSdkVersion?: number;
    maxSdkVersion?: number;
  };
  permissions: string[];
  application: {
    debuggable?: boolean;
    allowBackup?: boolean;
    exported?: boolean;
    foregroundServiceType?: string;
    metaDatas?: Array<{
      name: string;
      value?: string;
      resource?: string;
    }>;
  };
  components: Array<{
    name: string;
    type: 'activity' | 'service' | 'receiver' | 'provider';
    exported?: boolean;
    intentFilters?: Array<{
      action: string;
      category?: string;
      data?: string;
    }>;
  }>;
}

export interface NativeLibrary {
  name: string;
  architecture: 'arm64-v8a' | 'armeabi-v7a' | 'x86_64' | 'x86';
  size: number;
  alignment: number; // in bytes
  machineType?: string;
}

export interface Signature {
  type: 'v2' | 'v3' | 'jar';
  certificate: {
    issuer: string;
    subject: string;
    serialNumber: string;
    notBefore: Date;
    notAfter: Date;
  };
  isDebugCertificate?: boolean;
}