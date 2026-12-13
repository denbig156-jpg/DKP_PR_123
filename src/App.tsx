/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ShieldAlert,
  FlaskConical,
  Upload
} from 'lucide-react';
import { SAMPLE_APKS } from './data/sampleApk';
import { ParsedApkData, ServiceLogEntry } from './types/apk';
import { parseUploadedApkFile } from './utils/apkParser';
import { DkpLogoBadge } from './components/DkpLogoBadge';
import { DkpDashboardView } from './components/DkpDashboardView';
import { ApkAnalyzerView } from './components/ApkAnalyzerView';
import { Esp32BridgeView } from './components/Esp32BridgeView';
import { UnlockToolSuiteView } from './components/UnlockToolSuiteView';
import { AndroidSystemInspectorView } from './components/AndroidSystemInspectorView';
import { RealHardwareLabView } from './components/LinuxContainerView';

type ActiveModule = 'dashboard' | 'esp32' | 'unlock' | 'apk' | 'linux' | 'system';

export default function App() {
  const [activeModule, setActiveModule] = useState<ActiveModule>('dashboard');
  const [selectedPreset, setSelectedPreset] = useState<string>('system-service');
  const [apkData, setApkData] = useState<ParsedApkData>(SAMPLE_APKS['system-service']);
  const [hardwareConnected, setHardwareConnected] = useState<boolean>(true);
  const [hardwareMode, setHardwareMode] = useState<string>('Type-C OTG / ESP32-S3 ISP (1.8V)');
  const [serviceLogs, setServiceLogs] = useState<ServiceLogEntry[]>([
    {
      id: 'log-0',
      timestamp: '08:10:00',
      module: 'SYSTEM',
      level: 'success',
      message: 'DKP DroidMaster Pro พร้อมทำงาน — รองรับสายตรง WebUSB (Fastboot/BROM/EDL 9008), กู้บัญชี และวิเคราะห์ APK'
    }
  ]);

  const addServiceLog = (
    module: ServiceLogEntry['module'],
    level: ServiceLogEntry['level'],
    message: string
  ) => {
    const now = new Date().toLocaleTimeString('th-TH', { hour12: false });
    setServiceLogs((prev) => [
      {
        id: `${Date.now()}-${Math.random()}`,
        timestamp: now,
        module,
        level,
        message
      },
      ...prev.slice(0, 29)
    ]);
  };

  const handleSelectPreset = (key: string) => {
    setSelectedPreset(key);
    const sample = SAMPLE_APKS[key];
    if (sample) {
      setApkData(sample);
      addServiceLog('APK', 'info', `สลับโปรไฟล์ตัวอย่าง APK: ${sample.fileName}`);
    }
  };

  const handleUploadRealApk = async (file: File) => {
    try {
      addServiceLog('APK', 'info', `กำลังแยกไฟล์และถอดรหัส ${file.name} (${(file.size / 1024).toFixed(1)} KB)...`);
      const parsed = await parseUploadedApkFile(file);
      setApkData(parsed);
      setActiveModule('apk');
      addServiceLog(
        'APK',
        'success',
        `ถอดรหัสไฟล์จริง ${file.name} สำเร็จ! พบ ${parsed.files.length} ไฟล์ภายในแพ็กเกจ`
      );
    } catch (err) {
      addServiceLog(
        'APK',
        'error',
        `ไม่สามารถอ่านโครงสร้าง ZIP/APK จากไฟล์ ${file.name} ได้ (${err instanceof Error ? err.message : 'Invalid format'})`
      );
    }
  };

  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<unknown>(null);
  const [showInstallGuideModal, setShowInstallGuideModal] = useState<boolean>(false);

  React.useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallOnPhone = async () => {
    if (deferredInstallPrompt) {
      const promptEvent = deferredInstallPrompt as {
        prompt: () => Promise<void>;
        userChoice: Promise<{ outcome: string }>;
      };
      await promptEvent.prompt();
      setDeferredInstallPrompt(null);
    } else {
      setShowInstallGuideModal(true);
    }
  };

  const MAIN_TABS: Array<{ id: ActiveModule; label: string }> = [
    { id: 'dashboard', label: 'แผงควบคุม' },
    { id: 'esp32', label: 'สายตรง USB' },
    { id: 'unlock', label: 'กู้บัญชี' },
    { id: 'apk', label: 'วิเคราะห์ APK' },
    { id: 'linux', label: 'DNS & พอร์ตจริง' },
    { id: 'system', label: 'ระบบ Android' }
  ];

  return (
    <div className="dkp-light-theme min-h-screen flex flex-col bg-[#f1f4f7] text-slate-800">
      {/* DKP Style Top Header + Underline Tab Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-5xl mx-auto px-4 pt-3.5 pb-2 flex items-center justify-between gap-4">
          {/* Left Brand Lockup with DKP ANDROID Gold Dragon Emblem */}
          <button
            onClick={() => setActiveModule('dashboard')}
            className="flex items-center gap-3 text-left cursor-pointer shrink-0"
          >
            <DkpLogoBadge size="md" />
            <span className="text-lg sm:text-xl font-extrabold tracking-wide text-[#1f242b] font-display uppercase whitespace-nowrap">
              DKP DroidMaster Pro
            </span>
          </button>

          {/* Right Quick Action Icons matching screenshot (Shield, Lab Flask, Install App, Upload APK) */}
          <div className="flex items-center gap-1 sm:gap-2 text-[#5a6675]">
            <button
              onClick={() => setActiveModule('linux')}
              title="DNS Sinkhole & ความปลอดภัยเครือข่าย"
              className={`p-2.5 rounded-full hover:bg-slate-100 transition-colors cursor-pointer ${
                activeModule === 'linux' ? 'bg-slate-100 text-slate-900' : ''
              }`}
            >
              <ShieldAlert className="w-5 h-5" />
            </button>

            <button
              onClick={() => setActiveModule('system')}
              title="ห้องแล็บวิเคราะห์โครงสร้าง Android & ADB"
              className={`p-2.5 rounded-full hover:bg-slate-100 transition-colors cursor-pointer ${
                activeModule === 'system' ? 'bg-slate-100 text-slate-900' : ''
              }`}
            >
              <FlaskConical className="w-5 h-5" />
            </button>

            <button
              onClick={handleInstallOnPhone}
              title="ติดตั้งแอปลงหน้าจอมือถือ Android ทันที"
              className="dkp-btn-solid inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-colors whitespace-nowrap shrink-0 ml-1 cursor-pointer"
            >
              <span>ติดตั้งลงมือถือ</span>
            </button>

            <label
              title="อัปโหลดไฟล์ .APK จริงเพื่อถอดรหัส"
              className="dkp-btn-solid cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-[#5a6675] hover:bg-[#495462] rounded-xl transition-colors whitespace-nowrap shrink-0 ml-1"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">เปิดไฟล์ .APK</span>
              <input
                type="file"
                accept=".apk,.zip"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUploadRealApk(file);
                }}
              />
            </label>
          </div>
        </div>

        {/* Clean Horizontal Navigation Tabs matching screenshot ("แผงควบคุม | สายตรง USB | กู้บัญชี | วิเคราะห์ APK") */}
        <nav className="max-w-5xl mx-auto px-4 flex items-center gap-6 overflow-x-auto no-scrollbar">
          {MAIN_TABS.map((tab) => {
            const isActive = activeModule === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveModule(tab.id)}
                className={`py-3 text-sm font-bold whitespace-nowrap shrink-0 border-b-[3px] transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#495462] border-[#5a6675]'
                    : 'text-slate-500 border-transparent hover:text-slate-800'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6">
        {activeModule === 'dashboard' && (
          <DkpDashboardView
            apkData={apkData}
            onNavigateModule={(mod) => setActiveModule(mod)}
            onLog={addServiceLog}
          />
        )}

        {activeModule === 'esp32' && (
          <Esp32BridgeView
            onLog={addServiceLog}
            onHardwareConnectedChange={(connected, mode) => {
              setHardwareConnected(connected);
              setHardwareMode(mode);
            }}
          />
        )}

        {activeModule === 'unlock' && (
          <UnlockToolSuiteView
            hardwareMode={hardwareMode}
            onLog={addServiceLog}
            onSwitchToEsp32={() => setActiveModule('esp32')}
          />
        )}

        {activeModule === 'apk' && (
          <ApkAnalyzerView
            apkData={apkData}
            selectedPreset={selectedPreset}
            onSelectPreset={handleSelectPreset}
            onUploadApk={handleUploadRealApk}
            onLog={addServiceLog}
          />
        )}

        {activeModule === 'linux' && (
          <RealHardwareLabView onLog={addServiceLog} />
        )}

        {activeModule === 'system' && (
          <AndroidSystemInspectorView onLog={addServiceLog} />
        )}
      </main>

      {/* Modal Guide for Direct Phone Installation & Signed APK Compilation */}
      {showInstallGuideModal && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-3">
                <DkpLogoBadge size="sm" />
                <h3 className="text-base font-bold text-slate-900">
                  ติดตั้งแอป DKP DroidMaster Pro ลงมือถือ Android
                </h3>
              </div>
              <button
                onClick={() => setShowInstallGuideModal(false)}
                className="text-slate-400 hover:text-slate-700 font-bold text-lg"
              >
                ×
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-1.5">
                <div className="font-bold text-emerald-900 text-sm">
                  วิธีที่ 1: ติดตั้งลงหน้าจอมือถือทันที (PWA Standalone — แนะนำและเร็วที่สุด)
                </div>
                <p className="text-emerald-800">
                  สามารถติดตั้งเป็นแอปเต็มจอและสแกนสายตรง <strong>USB Type-C OTG (WebUSB)</strong> บนมือถือ Android ได้ทันทีโดยไม่ติดบล็อก Play Protect:
                </p>
                <ol className="list-decimal list-inside space-y-1 text-emerald-900 font-medium pt-1">
                  <li>
                    เปิดลิงก์แอปนี้บนเบราว์เซอร์ <strong>Google Chrome</strong> ในมือถือ Android:{' '}
                    <a
                      href="https://ais-pre-2i6p7x5lt5y2w3rkwaabwj-696829511508.asia-southeast1.run.app"
                      target="_blank"
                      rel="noreferrer"
                      className="underline font-mono break-all"
                    >
                      เปิดแอปในแท็บเต็มจอ
                    </a>
                  </li>
                  <li>แตะปุ่มเมนู <strong>จุด 3 จุด (⋮)</strong> มุมขวาบนของ Chrome</li>
                  <li>เลือก <strong>&ldquo;ติดตั้งแอป&rdquo; (Install app)</strong> หรือ <strong>&ldquo;เพิ่มลงในหน้าจอหลัก&rdquo;</strong></li>
                </ol>
              </div>

              <div className="p-3.5 bg-slate-100 border border-slate-200 rounded-2xl space-y-1.5">
                <div className="font-bold text-slate-900 text-sm">
                  ทำไมไฟล์ .APK ที่ห่อจาก Node.js ถึงขึ้น &ldquo;แอปไม่ได้รับการติดตั้ง / แพ็กเกจไม่ถูกต้อง&rdquo;?
                </div>
                <p>
                  ระบบ Android บังคับว่าไฟล์ <code>.apk</code> ที่จะกดติดตั้งผ่าน Package Installer ได้ ต้องคอมไพล์ <code>AndroidManifest.xml</code> เป็นไบนารี <strong>AXML</strong> ด้วยเครื่องมือ <code>aapt2</code> ของ Android SDK และเซ็นชื่อด้วย <strong>APK Signature Scheme v2/v3</strong> (ซึ่งบนเซิร์ฟเวอร์ Web Sandbox ไม่มี Java JDK และ Android SDK ติดตั้งอยู่)
                </p>
                <p className="font-medium text-slate-800 pt-1">
                  เราจึงสร้างไฟล์โครงสร้าง Capacitor และ <strong>GitHub Actions (<code>.github/workflows/build-android-apk.yml</code>)</strong> ไว้ในโปรเจกต์ให้แล้ว เมื่อคุณ Sync โปรเจกต์ไปที่ GitHub ระบบจะดึง Java 17 + Android SDK มาคอมไพล์และ Sign ไฟล์ <code>app-debug.apk</code> แท้ให้ดาวน์โหลดอัตโนมัติครับ
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowInstallGuideModal(false)}
                className="dkp-btn-solid px-5 py-2.5 bg-[#5a6675] hover:bg-[#495462] text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                เข้าใจแล้ว
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quiet Operation Status Bar at Bottom */}
      <footer className="max-w-5xl w-full mx-auto px-4 py-3 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80">
        <div>
          <strong>DKP DroidMaster Pro</strong> · สถานะล่าสุด: {serviceLogs[0]?.message}
        </div>
        <div className="font-mono text-[11px] tabular-nums">
          {hardwareConnected ? `พอร์ต: ${hardwareMode}` : 'พอร์ต: รอเชื่อมต่อ'}
        </div>
      </footer>
    </div>
  );
}
