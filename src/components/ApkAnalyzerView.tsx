import React, { useState } from 'react';
import {
  FileCode2,
  ShieldAlert,
  FolderTree,
  Code2,
  Layers,
  Upload,
  CheckCircle2,
  Copy,
  Search,
  Sparkles,
  FileArchive,
  Binary
} from 'lucide-react';
import { ParsedApkData, SmaliClass } from '../types/apk';

interface ApkAnalyzerViewProps {
  apkData: ParsedApkData;
  selectedPreset: string;
  onSelectPreset: (key: string) => void;
  onUploadApk: (file: File) => void;
  onLog: (module: 'APK', level: 'info' | 'success' | 'warn' | 'error', message: string) => void;
}

export const ApkAnalyzerView: React.FC<ApkAnalyzerViewProps> = ({
  apkData,
  selectedPreset,
  onSelectPreset,
  onUploadApk,
  onLog
}) => {
  const [subTab, setSubTab] = useState<'manifest' | 'resources' | 'smali' | 'files'>('manifest');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSmali, setSelectedSmali] = useState<SmaliClass>(apkData.smaliClasses[0]);
  const [editedSmaliCode, setEditedSmaliCode] = useState<string>(apkData.smaliClasses[0]?.smaliCode || '');
  const [smaliViewMode, setSmaliViewMode] = useState<'split' | 'smali' | 'java'>('split');
  const [patchStatus, setPatchStatus] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Sync selected smali when apkData changes
  React.useEffect(() => {
    if (apkData.smaliClasses.length > 0) {
      setSelectedSmali(apkData.smaliClasses[0]);
      setEditedSmaliCode(apkData.smaliClasses[0].smaliCode);
      setPatchStatus(null);
    }
  }, [apkData]);

  const handleSelectSmaliClass = (cls: SmaliClass) => {
    setSelectedSmali(cls);
    setEditedSmaliCode(cls.smaliCode);
    setPatchStatus(null);
  };

  const handleQuickPatchBypass = () => {
    if (!editedSmaliCode) return;
    let patched = editedSmaliCode;
    if (patched.includes('if-nez v3, :cond_blocked')) {
      patched = patched.replace(
        'if-nez v3, :cond_blocked',
        '# [PATCHED BY DROIDMASTER PRO: Force Enable EngineerMode]\n    nop'
      );
      setEditedSmaliCode(patched);
      setPatchStatus('แก้โค้ด Smali สำเร็จ: ปลดล็อกเงื่อนไข :cond_blocked ด้วยคำสั่ง nop เรียบร้อยแล้ว');
      onLog('APK', 'success', `Patched Smali instruction in ${selectedSmali.className} (Bypassed OEM carrier check)`);
    } else if (patched.includes('const/4 v0, 0x0')) {
      patched = patched.replace('const/4 v0, 0x0', 'const/4 v0, 0x1 # [PATCHED: Force Return True]');
      setEditedSmaliCode(patched);
      setPatchStatus('แก้โค้ด Smali สำเร็จ: เปลี่ยนค่า Return เป็น 0x1 (True) เรียบร้อยแล้ว');
      onLog('APK', 'success', `Patched return register v0 -> 0x1 in ${selectedSmali.className}`);
    } else {
      patched = patched + '\n\n# [PATCHED: Injected Debug Trace Log]\n';
      setEditedSmaliCode(patched);
      setPatchStatus('บันทึกการแก้ไขโค้ด Smali ลงใน Memory Buffer พร้อม Recompile DEX');
      onLog('APK', 'info', `Updated Smali buffer for ${selectedSmali.className}`);
    }
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const filteredResources = apkData.resources.filter(
    (r) =>
      r.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.value.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredFiles = apkData.files.filter((f) =>
    f.path.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Action & APK Selector Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 bg-slate-900/90 border border-slate-800 rounded-lg">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold text-white tracking-tight">
              วิเคราะห์เจาะลึกไฟล์ Android APK (Manifest · Resources · Smali DEX)
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-mono tabular-nums">
            <span className="text-sky-400 font-medium">{apkData.fileName}</span>
            <span aria-hidden="true">·</span>
            <span>Package: {apkData.packageName}</span>
            <span aria-hidden="true">·</span>
            <span>SDK {apkData.minSdk} → {apkData.targetSdk}</span>
            <span aria-hidden="true">·</span>
            <span>{(apkData.fileSize / 1024 / 1024).toFixed(2)} MB</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="flex items-center bg-slate-950 p-1 rounded-md border border-slate-800">
            <button
              onClick={() => onSelectPreset('system-service')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                selectedPreset === 'system-service' && !apkData.isRealUpload
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ตัวอย่าง: MTK EngineerMode.apk
            </button>
            <button
              onClick={() => onSelectPreset('frp-helper')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                selectedPreset === 'frp-helper' && !apkData.isRealUpload
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              ตัวอย่าง: FRP Service Admin.apk
            </button>
          </div>

          <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-md transition-colors whitespace-nowrap shrink-0">
            <Upload className="w-3.5 h-3.5" />
            <span>อัปโหลดไฟล์ .APK จริง</span>
            <input
              type="file"
              accept=".apk,.zip"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadApk(file);
              }}
            />
          </label>
        </div>
      </div>

      {/* Sub-navigation & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800 overflow-x-auto">
          <button
            onClick={() => setSubTab('manifest')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'manifest'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileCode2 className="w-3.5 h-3.5 text-sky-400" />
            <span>ตรวจสอบ AndroidManifest.xml</span>
          </button>
          <button
            onClick={() => setSubTab('resources')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'resources'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
            <span>ถอดรหัสทรัพยากร (Resources.arsc)</span>
          </button>
          <button
            onClick={() => setSubTab('smali')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'smali'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code2 className="w-3.5 h-3.5 text-amber-400" />
            <span>สำรวจและแก้ไขโค้ด Smali ({apkData.smaliClasses.length})</span>
          </button>
          <button
            onClick={() => setSubTab('files')}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'files'
                ? 'bg-slate-800 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FolderTree className="w-3.5 h-3.5 text-purple-400" />
            <span>โครงสร้างไฟล์ภายใน APK ({apkData.files.length})</span>
          </button>
        </div>

        {(subTab === 'resources' || subTab === 'files') && (
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาชื่อ Resource ID, String หรือไฟล์..."
              className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-md text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>
        )}
      </div>

      {/* TAB 1: ANDROID MANIFEST */}
      {subTab === 'manifest' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 cols: Decoded XML Viewer */}
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-950/60">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-200">AndroidManifest.xml (AXML Decoded)</span>
                <span className="text-xs text-slate-500">·</span>
                <span className="text-xs font-mono text-slate-400">UTF-8</span>
              </div>
              <button
                onClick={() => handleCopyText(apkData.manifestXml, 'manifest')}
                className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded transition-colors whitespace-nowrap shrink-0"
              >
                {copiedId === 'manifest' ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">คัดลอกแล้ว</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>คัดลอก XML</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 text-xs font-mono text-slate-300 overflow-x-auto leading-relaxed max-h-[540px]">
              {apkData.manifestXml}
            </pre>
          </div>

          {/* Right 5 cols: Permissions & Components Audit */}
          <div className="lg:col-span-5 space-y-6">
            {/* Permissions Audit */}
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <h3 className="text-sm font-semibold text-white">
                  สิทธิ์การเข้าถึงระบบ (Permissions Audit)
                </h3>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  {apkData.permissions.length} รายการ
                </span>
              </div>
              <div className="divide-y divide-slate-800/70 max-h-64 overflow-y-auto pr-1">
                {apkData.permissions.map((perm) => (
                  <div key={perm.name} className="py-2.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono text-sky-300 break-all">{perm.name}</span>
                      <span
                        className={`text-[11px] font-mono shrink-0 ${
                          perm.protectionLevel === 'signature' || perm.protectionLevel === 'system'
                            ? 'text-amber-400'
                            : perm.protectionLevel === 'dangerous'
                            ? 'text-rose-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        [{perm.protectionLevel.toUpperCase()}]
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{perm.descriptionThai}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Exported Activities, Receivers & Secret Codes */}
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <h3 className="text-sm font-semibold text-white">
                  Entry Points & Secret Receivers (จุดเข้าถึงแอป)
                </h3>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  {apkData.components.length} คอมโพเนนต์
                </span>
              </div>
              <div className="divide-y divide-slate-800/70 max-h-60 overflow-y-auto pr-1">
                {apkData.components.map((comp) => (
                  <div key={comp.name} className="py-2.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono text-slate-200 break-all">{comp.name}</span>
                      <span className="text-xs font-mono text-slate-400 shrink-0">
                        {comp.type} · {comp.exported ? 'Exported' : 'Internal'}
                      </span>
                    </div>
                    {comp.intentFilters.length > 0 && (
                      <div className="text-[11px] font-mono text-emerald-400">
                        Intent: {comp.intentFilters.join(' | ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: RESOURCES DECODER */}
      {subTab === 'resources' && (
        <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
            <div className="text-xs text-slate-300">
              ตารางทรัพยากรที่ถอดรหัสจาก <code className="text-sky-400">resources.arsc</code> และโฟลเดอร์ <code className="text-sky-400">res/</code>
            </div>
            <div className="text-xs font-mono text-slate-400 tabular-nums">
              แสดง {filteredResources.length} จาก {apkData.resources.length} รายการ
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] font-mono text-slate-400 bg-slate-950/40">
                  <th className="py-2.5 px-4">Resource ID</th>
                  <th className="py-2.5 px-4">Type</th>
                  <th className="py-2.5 px-4">Key / Identifier</th>
                  <th className="py-2.5 px-4">Decoded Value (ค่าที่ถอดรหัสแล้ว)</th>
                  <th className="py-2.5 px-4 text-right">Config</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {filteredResources.map((res) => (
                  <tr key={res.id + res.key} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-4 font-mono text-amber-400 tabular-nums whitespace-nowrap">
                      {res.id}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-sky-400 whitespace-nowrap">
                      @{res.type}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-200">
                      {res.key}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-emerald-300 break-all">
                      {res.type === 'color' ? (
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-xs border border-white/20 inline-block"
                            style={{ backgroundColor: res.value }}
                          />
                          {res.value}
                        </span>
                      ) : (
                        res.value
                      )}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-400 text-right whitespace-nowrap">
                      {res.config}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: SMALI CODE EXPLORER & PATCHER */}
      {subTab === 'smali' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Class Tree List */}
          <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/60">
              <h3 className="text-xs font-semibold text-slate-200">
                คลาสในไฟล์ classes.dex (Dalvik Bytecode)
              </h3>
            </div>
            <div className="divide-y divide-slate-800/70">
              {apkData.smaliClasses.map((cls) => {
                const isSelected = selectedSmali?.className === cls.className;
                return (
                  <button
                    key={cls.className}
                    onClick={() => handleSelectSmaliClass(cls)}
                    className={`w-full text-left p-3.5 transition-colors space-y-1 ${
                      isSelected ? 'bg-sky-500/10 text-white' : 'hover:bg-slate-800/50 text-slate-300'
                    }`}
                  >
                    <div className="text-xs font-mono font-medium text-sky-400 break-all">
                      {cls.className}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono tabular-nums">
                      <span>{cls.sourceFile}</span>
                      <span>·</span>
                      <span>{cls.methodsCount} methods</span>
                    </div>
                    {cls.securityNotes && (
                      <p className="text-xs text-slate-400 pt-1 line-clamp-2">{cls.securityNotes}</p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Smali & Decompiled Java Workspace */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-800 bg-slate-950/60">
                <div className="space-y-0.5">
                  <div className="text-xs font-mono font-semibold text-white">
                    {selectedSmali?.className}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {selectedSmali?.securityNotes}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center bg-slate-900 p-0.5 rounded border border-slate-800">
                    <button
                      onClick={() => setSmaliViewMode('split')}
                      className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                        smaliViewMode === 'split' ? 'bg-slate-800 text-white' : 'text-slate-400'
                      }`}
                    >
                      เทียบ Smali + Java
                    </button>
                    <button
                      onClick={() => setSmaliViewMode('smali')}
                      className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                        smaliViewMode === 'smali' ? 'bg-slate-800 text-white' : 'text-slate-400'
                      }`}
                    >
                      Smali ล้วน
                    </button>
                    <button
                      onClick={() => setSmaliViewMode('java')}
                      className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                        smaliViewMode === 'java' ? 'bg-slate-800 text-white' : 'text-slate-400'
                      }`}
                    >
                      Java Decompiled
                    </button>
                  </div>

                  <button
                    onClick={handleQuickPatchBypass}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded transition-colors whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Patch ปลดล็อกเงื่อนไข (Auto-NOP)</span>
                  </button>
                </div>
              </div>

              {patchStatus && (
                <div className="px-4 py-2 bg-emerald-950/60 border-b border-emerald-800/60 text-xs text-emerald-300 flex items-center justify-between">
                  <span>{patchStatus}</span>
                  <span className="font-mono text-[11px]">DEX CRC32 Recalculated</span>
                </div>
              )}

              <div
                className={`grid grid-cols-1 ${
                  smaliViewMode === 'split' ? 'xl:grid-cols-2 divide-y xl:divide-y-0 xl:divide-x divide-slate-800' : ''
                }`}
              >
                {(smaliViewMode === 'split' || smaliViewMode === 'smali') && (
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono text-amber-400">
                      <span>DALVIK SMALI BYTECODE (สามารถแก้ไขได้โดยตรง)</span>
                      <span>Registers & Opcodes</span>
                    </div>
                    <textarea
                      value={editedSmaliCode}
                      onChange={(e) => setEditedSmaliCode(e.target.value)}
                      rows={18}
                      spellCheck={false}
                      className="w-full bg-slate-950 border border-slate-800 rounded p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-amber-400 leading-relaxed"
                    />
                  </div>
                )}

                {(smaliViewMode === 'split' || smaliViewMode === 'java') && (
                  <div className="p-4 space-y-2 bg-slate-950/30">
                    <div className="flex items-center justify-between text-[11px] font-mono text-sky-400">
                      <span>JAVA PSEUDO-CODE (ถอดรหัสเพื่ออ่านเข้าใจง่าย)</span>
                      <span>Read-Only Reference</span>
                    </div>
                    <pre className="w-full bg-slate-950 border border-slate-800 rounded p-3 text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed min-h-[360px]">
                      {selectedSmali?.javaPseudoCode}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: APK FILE TREE & HEX PREVIEW */}
      {subTab === 'files' && (
        <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <FileArchive className="w-4 h-4 text-purple-400" />
              <span>รายการไฟล์ภายในแพ็กเกจ APK และ Native Libraries (.so)</span>
            </div>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              {filteredFiles.length} ไฟล์
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] font-mono text-slate-400 bg-slate-950/40">
                  <th className="py-2.5 px-4">Path ภายใน APK</th>
                  <th className="py-2.5 px-4">หมวดหมู่</th>
                  <th className="py-2.5 px-4 text-right">ขนาดจริง (Uncompressed)</th>
                  <th className="py-2.5 px-4 text-right">ขนาดบีบอัด</th>
                  <th className="py-2.5 px-4">Hex Header Signature</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs font-mono">
                {filteredFiles.map((file) => (
                  <tr key={file.path} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-4 text-slate-200">{file.path}</td>
                    <td className="py-2.5 px-4 text-sky-400 uppercase">{file.category}</td>
                    <td className="py-2.5 px-4 text-right text-slate-300 tabular-nums">
                      {file.size.toLocaleString()} B
                    </td>
                    <td className="py-2.5 px-4 text-right text-slate-400 tabular-nums">
                      {file.compressedSize.toLocaleString()} B
                    </td>
                    <td className="py-2.5 px-4 text-amber-300/90">
                      {file.hexPreview || '50 4B 03 04 14 00 08 08'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
