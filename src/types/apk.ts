export interface ApkPermission {
  name: string;
  protectionLevel: 'normal' | 'dangerous' | 'signature' | 'system';
  descriptionThai: string;
}

export interface ApkComponent {
  name: string;
  type: 'activity' | 'service' | 'receiver' | 'provider';
  exported: boolean;
  intentFilters: string[];
}

export interface ApkResourceEntry {
  id: string;
  type: 'string' | 'color' | 'dimen' | 'drawable' | 'layout' | 'xml';
  key: string;
  value: string;
  config: string;
}

export interface SmaliClass {
  className: string;
  superClass: string;
  sourceFile: string;
  accessFlags: string[];
  methodsCount: number;
  fieldsCount: number;
  smaliCode: string;
  javaPseudoCode: string;
  securityNotes?: string;
}

export interface ApkFileNode {
  path: string;
  name: string;
  size: number;
  compressedSize: number;
  isDir: boolean;
  category: 'dex' | 'manifest' | 'resources' | 'native' | 'assets' | 'cert' | 'other';
  hexPreview?: string;
}

export interface ParsedApkData {
  fileName: string;
  fileSize: number;
  packageName: string;
  versionName: string;
  versionCode: number;
  minSdk: number;
  targetSdk: number;
  compileSdk: number;
  signatureAlgo: string;
  certSha256: string;
  manifestXml: string;
  permissions: ApkPermission[];
  components: ApkComponent[];
  resources: ApkResourceEntry[];
  smaliClasses: SmaliClass[];
  files: ApkFileNode[];
  nativeLibs: string[];
  isRealUpload: boolean;
}

export interface PartitionInfo {
  id: string;
  name: string;
  startAddr: string;
  sizeStr: string;
  sizeBytes: number;
  fsType: string;
  region: 'BOOT1' | 'BOOT2' | 'USERAREA';
  critical: boolean;
  descriptionThai: string;
  status: 'intact' | 'Backed Up' | 'Modified' | 'Erased';
}

export interface ServiceLogEntry {
  id: string;
  timestamp: string;
  module: 'APK' | 'ESP32' | 'UNLOCK' | 'SYSTEM' | 'LINUX';
  level: 'info' | 'success' | 'warn' | 'error';
  message: string;
}
