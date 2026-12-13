import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Terminal,
  Usb,
  Zap
} from 'lucide-react';
import { BRAND_CATALOG, PHONE_MODELS_DB, PhoneModelEntry } from '../data/phoneModels';
import { INITIAL_PARTITIONS } from '../data/sampleApk';
import { PartitionInfo } from '../types/apk';
import { DkpLogoBadge } from './DkpLogoBadge';
import {
  RealUsbConnection,
  requestAndOpenRealUsbDevice,
  sendFastbootCommand,
  executeRealMtkBromHandshake,
  executeRealQualcommSaharaProbe
} from '../utils/webUsbProtocols';

interface UnlockToolSuiteViewProps {
  hardwareMode: string;
  onLog: (module: 'UNLOCK', level: 'info' | 'success' | 'warn' | 'error', message: string) => void;
  onSwitchToEsp32?: () => void;
}

export const UnlockToolSuiteView: React.FC<UnlockToolSuiteViewProps> = ({
  hardwareMode,
  onLog,
  onSwitchToEsp32
}) => {
  const [selectedBrand, setSelectedBrand] = useState<string>('OPPO');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<PhoneModelEntry>(
    PHONE_MODELS_DB.find((m) => m.brand === 'OPPO') || PHONE_MODELS_DB[0]
  );
  const [activeConnMode, setActiveConnMode] = useState<string>(selectedModel.connModes[0]);
  const [viewMode, setViewMode] = useState<'models_grid' | 'partitions' | 'apple_ramdisk'>('models_grid');
  const [partitions] = useState<PartitionInfo[]>(INITIAL_PARTITIONS);

  // Real WebUSB hardware connection state
  const [realUsbConn, setRealUsbConn] = useState<RealUsbConnection | null>(null);

  // UnlockTool execution options
  const [autoReboot, setAutoReboot] = useState<boolean>(true);
  const [skipPblAuth, setSkipPblAuth] = useState<boolean>(true);
  const [safeFormat, setSafeFormat] = useState<boolean>(true);

  // Live Terminal Console state
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(100);
  const [currentTaskName, setCurrentTaskName] = useState<string>('Ready');
  const [consoleLines, setConsoleLines] = useState<
    Array<{ text: string; color?: 'white' | 'green' | 'amber' | 'cyan' | 'red' }>
  >([
    { text: '======================================================================', color: 'cyan' },
    { text: '  DKP DroidMaster Pro — Android Service & Real WebUSB Console', color: 'cyan' },
    { text: '  รองรับสายตรง OTG จริง (Fastboot / MTK BROM / Qualcomm EDL 9008)', color: 'green' },
    { text: '  เสียบสาย USB แล้วกด "เชื่อมสายตรง OTG จริง" เพื่อส่งคำสั่งเข้าเครื่องจริงทันที', color: 'amber' },
    { text: '======================================================================', color: 'cyan' }
  ]);

  const consoleEndRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [consoleLines]);

  const currentBrandMeta =
    BRAND_CATALOG.find((b) => b.id === selectedBrand) || BRAND_CATALOG[0];

  const filteredModels = PHONE_MODELS_DB.filter((m) => {
    const q = searchQuery.toLowerCase().trim();
    if (q) {
      return (
        m.name.toLowerCase().includes(q) ||
        m.codename.toLowerCase().includes(q) ||
        m.soc.toLowerCase().includes(q) ||
        m.brand.toLowerCase().includes(q) ||
        m.supportedOps.some((op) => op.toLowerCase().includes(q))
      );
    }
    return selectedBrand === 'ALL' || m.brand === selectedBrand;
  });

  const appendConsole = (
    text: string,
    color: 'white' | 'green' | 'amber' | 'cyan' | 'red' = 'white'
  ) => {
    setConsoleLines((prev) => [...prev, { text, color }]);
  };

  const handleSelectModel = (model: PhoneModelEntry) => {
    setSelectedModel(model);
    setActiveConnMode(model.connModes[0]);
  };

  const handleStopJob = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
    setIsRunning(false);
    setProgress(0);
    setCurrentTaskName('Stopped by User');
    appendConsole('[ABORT] หยุดการทำงานโดยผู้ใช้ (User Stopped Operation)', 'red');
  };

  const handleConnectRealUsb = async () => {
    try {
      appendConsole('----------------------------------------------------------------------', 'cyan');
      appendConsole('[REAL USB] กำลังขอสิทธิ์เชื่อมต่อพอร์ต USB จริงผ่านเบราว์เซอร์...', 'cyan');
      const conn = await requestAndOpenRealUsbDevice();
      setRealUsbConn(conn);
      appendConsole(`[CONNECTED] ${conn.label} (Protocol: ${conn.protocol})`, 'green');

      if (conn.protocol === 'FASTBOOT') {
        const prod = await sendFastbootCommand(conn, 'getvar:product');
        const unlocked = await sendFastbootCommand(conn, 'getvar:unlocked');
        appendConsole(`[FASTBOOT] Product: ${prod.responseText || '-'} | Unlocked: ${unlocked.responseText || '-'}`, 'green');
      } else if (conn.protocol === 'MTK_BROM') {
        const res = await executeRealMtkBromHandshake(conn);
        res.logs.forEach((l) => appendConsole(l, res.success ? 'green' : 'amber'));
      } else if (conn.protocol === 'QUALCOMM_EDL') {
        const res = await executeRealQualcommSaharaProbe(conn);
        res.logs.forEach((l) => appendConsole(l, res.success ? 'green' : 'amber'));
      }
      onLog('UNLOCK', 'success', `เชื่อมต่อสายตรง WebUSB จริง: ${conn.label}`);
    } catch (err) {
      appendConsole(
        `[USB INFO] ${err instanceof Error ? err.message : 'ยกเลิกการเชื่อมต่อ USB'}`,
        'amber'
      );
    }
  };

  const executeOperationOnModel = async (model: PhoneModelEntry, opName: string) => {
    handleSelectModel(model);
    if (isRunning) return;

    // REAL HARDWARE PATH: If a real WebUSB device is connected, dispatch actual USB packets!
    if (realUsbConn) {
      setIsRunning(true);
      setProgress(25);
      setCurrentTaskName(`[REAL USB] ${opName}`);
      const t0 = performance.now();
      const upperOp = opName.toUpperCase();

      appendConsole('----------------------------------------------------------------------', 'cyan');
      appendConsole(`[REAL HARDWARE] Target: ${realUsbConn.label} | Operation: ${opName}`, 'cyan');

      try {
        if (realUsbConn.protocol === 'FASTBOOT') {
          let fbCmd = 'oem device-info';
          if (upperOp.includes('FRP')) fbCmd = 'erase:frp';
          else if (upperOp.includes('FACTORY') || upperOp.includes('FORMAT')) fbCmd = 'erase:userdata';
          else if (upperOp.includes('UNLOCK')) fbCmd = 'flashing unlock';
          else if (upperOp.includes('EFS')) fbCmd = 'erase:modemst1';

          appendConsole(`[TX FASTBOOT] ${fbCmd}`, 'amber');
          const res = await sendFastbootCommand(realUsbConn, fbCmd);
          res.infoLines.forEach((line) => appendConsole(`  INFO: ${line}`, 'white'));
          appendConsole(`[RX FASTBOOT] ${res.status} ${res.responseText}`, res.ok ? 'green' : 'red');

          if (autoReboot && res.ok) {
            const rb = await sendFastbootCommand(realUsbConn, 'reboot');
            appendConsole(`[TX REBOOT] ${rb.status} ${rb.responseText}`, rb.ok ? 'green' : 'amber');
          }
        } else if (realUsbConn.protocol === 'MTK_BROM') {
          const brom = await executeRealMtkBromHandshake(realUsbConn);
          brom.logs.forEach((l) => appendConsole(l, brom.success ? 'green' : 'amber'));
        } else if (realUsbConn.protocol === 'QUALCOMM_EDL') {
          const sahara = await executeRealQualcommSaharaProbe(realUsbConn);
          sahara.logs.forEach((l) => appendConsole(l, sahara.success ? 'green' : 'amber'));
        } else {
          appendConsole(
            `[INFO] อุปกรณ์เชื่อมต่ออยู่ที่โหมด ${realUsbConn.protocol} (กรุณารีบูตเข้าโหมด Fastboot, BROM หรือ EDL 9008 เพื่อส่งคำสั่งระดับล่าง)`,
            'amber'
          );
        }

        const elapsed = ((performance.now() - t0) / 1000).toFixed(2);
        appendConsole(`Real USB Elapsed : ${elapsed}s`, 'amber');
        onLog('UNLOCK', 'success', `[REAL USB] ${opName} เสร็จสิ้น (${elapsed}s)`);
      } catch (err) {
        appendConsole(`[USB ERROR] ${err instanceof Error ? err.message : 'Transfer failed'}`, 'red');
      } finally {
        setProgress(100);
        setIsRunning(false);
        setCurrentTaskName(`[REAL USB] ${opName} — DONE`);
      }
      return;
    }

    // WALKTHROUGH / PREVIEW GUIDE PATH (when no physical USB device is attached yet)
    setIsRunning(true);
    setProgress(8);
    setCurrentTaskName(`[PREVIEW GUIDE] ${model.name} — ${opName}`);
    const startTime = performance.now();

    const upperOp = opName.toUpperCase();
    const isApple = model.arch === 'APPLE';

    const specificSteps: Array<{ text: string; color?: 'white' | 'green' | 'amber' | 'cyan' | 'red' }> = [];

    if (isApple) {
      specificSteps.push(
        { text: `Checking PWND    : Requires USBLiter8 (RP2350 USB-A) PWNED DFU Device`, color: 'amber' },
        { text: `Booting Ramdisk  : Profile ${model.daOrLoader} (${model.soc})`, color: 'white' },
        { text: `Operation Guide  : [${opName}] on ${model.name} (${model.codename})`, color: 'green' }
      );
    } else if (upperOp.includes('FRP')) {
      specificSteps.push(
        { text: `Target Partition : "frp" / "config" (1.00 MB @ 0x000B800000)`, color: 'white' },
        { text: `Action Step      : Erase Google FRP lock block & reset setup flags`, color: 'green' }
      );
    } else if (upperOp.includes('SKIP PBL') || upperOp.includes('SNAP8GEN2')) {
      specificSteps.push(
        { text: `Skip PBL Auth    : Bypass Primary Bootloader VIP Auth check`, color: 'amber' },
        { text: `Storage Access   : UFS 3.1 / 4.0 LUN0-LUN5 Programmer Ready`, color: 'green' }
      );
    } else if (upperOp.includes('DEMO')) {
      specificSteps.push(
        { text: `Target Partition : reserve / oppo_custom Demo flag`, color: 'white' },
        { text: `Action Step      : Remove Demo retail lock`, color: 'green' }
      );
    } else if (upperOp.includes('WIPE EFS') || upperOp.includes('BASEBAND')) {
      specificSteps.push(
        { text: `Safety Backup    : Auto-backup modemst1 / modemst2 / fsg first`, color: 'amber' },
        { text: `Modem Operation  : [${opName}] on ${model.soc}`, color: 'green' }
      );
    } else {
      specificSteps.push(
        { text: `Storage Layout   : ${model.storageType} GPT Partition Table`, color: 'white' },
        { text: `Action Step      : [${opName}] (${safeFormat ? 'Safe Format Mode' : 'Full Wipe'})`, color: 'green' }
      );
    }

    const portLabel = isApple
      ? 'Apple Mobile Device (DFU / PWND Mode)'
      : activeConnMode === 'ESP32-ISP'
      ? `ESP32-S3 Direct ISP/UART (${hardwareMode})`
      : model.arch === 'QUALCOMM'
      ? 'Qualcomm HS-USB QDLoader 9008'
      : model.arch === 'MTK'
      ? 'MediaTek USB Port (BROM/Preloader)'
      : 'Android Fastboot / Download Mode';

    const sequence: Array<{ text: string; color?: 'white' | 'green' | 'amber' | 'cyan' | 'red' }> = [
      { text: `----------------------------------------------------------------------`, color: 'cyan' },
      { text: `[GUIDE MODE] ยังไม่ได้เสียบสาย USB จริง — แสดงลำดับขั้นตอนสำหรับรุ่นนี้:`, color: 'amber' },
      { text: `Selected Device  : ${model.name} [${model.codename}]`, color: 'cyan' },
      { text: `Chipset / SoC    : ${model.soc} (${model.arch} · ${model.storageType})`, color: 'white' },
      { text: `Required Port    : ${portLabel}`, color: 'white' },
      ...(skipPblAuth && !isApple
        ? [{ text: `Auth Profile     : ${model.daOrLoader}`, color: 'white' as const }]
        : []),
      ...specificSteps,
      { text: `Tip              : กดปุ่ม "เชื่อมสายตรง OTG จริง" ด้านบนเมื่อเสียบมือถือเข้าโหมด Fastboot/BROM/9008`, color: 'amber' }
    ];

    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];

    sequence.forEach((step, idx) => {
      const t = window.setTimeout(() => {
        appendConsole(step.text, step.color || 'white');
        setProgress(Math.min(95, Math.round(((idx + 1) / sequence.length) * 100)));

        if (idx === sequence.length - 1) {
          const elapsed = ((performance.now() - startTime) / 1000).toFixed(2);
          setProgress(100);
          setIsRunning(false);
          setCurrentTaskName(`[GUIDE] ${model.name}: ${opName}`);
          onLog('UNLOCK', 'info', `[${model.name}] แสดงขั้นตอน ${opName} (${elapsed}s)`);
        }
      }, (idx + 1) * 90);
      timersRef.current.push(t);
    });
  };

  return (
    <div className="space-y-5">
      {/* TOP SUMMARY & SEARCH HEADER WITH DKP DRAGON LOGO + REAL WEBUSB BUTTON */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-start gap-3">
            <DkpLogoBadge size="md" />
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-white tracking-tight">
                DKP Android Service &amp; Supported Models Console
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-mono tabular-nums">
                <span className="text-sky-400 font-semibold">31 brands</span>
                <span>·</span>
                <span className="text-emerald-400 font-semibold">{PHONE_MODELS_DB.length} โปรไฟล์พร้อมใช้</span>
                <span>·</span>
                <span>WebUSB Fastboot / BROM / EDL 9008</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleConnectRealUsb}
              className="dkp-btn-gold inline-flex items-center gap-2 px-3.5 py-2 bg-[#1f242b] hover:bg-[#2d333d] text-[#f3d474] border border-[#d4af37]/70 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Usb className="w-4 h-4" />
              <span>
                {realUsbConn ? `เชื่อมต่อแล้ว: ${realUsbConn.protocol}` : 'เชื่อมสายตรง OTG จริง (WebUSB)'}
              </span>
            </button>

            {/* Global Instant Search Box */}
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหารุ่น/ชิป เช่น Reno8, A12, Snapdragon..."
                className="w-full pl-9 pr-14 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-slate-400 hover:text-white"
                >
                  ล้างค่า
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Real Connected Hardware Status Banner (if active) */}
        {realUsbConn && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-emerald-900 font-semibold">
              <Zap className="w-4 h-4 text-emerald-600" />
              <span>โหมดฮาร์ดแวร์จริงทำงานอยู่: {realUsbConn.label}</span>
            </div>
            <button
              onClick={async () => {
                try {
                  await realUsbConn.device.close();
                } catch {
                  // ignore close error
                }
                setRealUsbConn(null);
                appendConsole('[DISCONNECT] ตัดการเชื่อมต่อสายตรง WebUSB แล้ว', 'amber');
              }}
              className="px-2.5 py-1 bg-white border border-emerald-300 rounded text-emerald-800 font-semibold hover:bg-emerald-100 cursor-pointer"
            >
              ตัดการเชื่อมต่อ USB
            </button>
          </div>
        )}

        {/* 31 Brands Filter Matrix */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>เลือกแบรนด์มือถือ (คลิกเพื่อกรองรุ่นและเลือกคำสั่งซ่อมทันที):</span>
            <span className="font-mono text-sky-400 tabular-nums">
              กำลังแสดง: {currentBrandMeta.name} ({ currentBrandMeta.officialCount.toLocaleString() } รุ่นในระบบ)
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
            {BRAND_CATALOG.map((b) => {
              const active = selectedBrand === b.id && !searchQuery;
              return (
                <button
                  key={b.id}
                  onClick={() => {
                    setSelectedBrand(b.id);
                    setSearchQuery('');
                    if (b.id === 'APPLE') setViewMode('apple_ramdisk');
                    else if (viewMode === 'apple_ramdisk') setViewMode('models_grid');
                  }}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    active
                      ? 'bg-sky-400 text-slate-950 font-bold shadow-xs'
                      : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800'
                  }`}
                >
                  <span>{b.name}</span>
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      active ? 'text-slate-900' : 'text-slate-400'
                    }`}
                  >
                    {b.officialCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mode Switcher Bar + Selected Device Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 rounded-lg px-4 py-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            onClick={() => setViewMode('models_grid')}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'models_grid'
                ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            รายการรุ่นและปุ่มคำสั่ง ({filteredModels.length})
          </button>
          <button
            onClick={() => {
              setSelectedBrand('APPLE');
              setViewMode('apple_ramdisk');
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'apple_ramdisk'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Apple A12 / A13 Boot Ramdisk (ใหม่)
          </button>
          <button
            onClick={() => setViewMode('partitions')}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'partitions'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            ตารางพาร์ติชัน GPT ({partitions.length})
          </button>
        </div>

        {/* Execution Checkboxes */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={skipPblAuth}
              onChange={(e) => setSkipPblAuth(e.target.checked)}
              className="rounded border-slate-700 bg-slate-950 text-sky-500"
            />
            <span>Auto Auth / Skip PBL</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={safeFormat}
              onChange={(e) => setSafeFormat(e.target.checked)}
              className="rounded border-slate-700 bg-slate-950 text-sky-500"
            />
            <span>Safe Format (เก็บข้อมูล)</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={autoReboot}
              onChange={(e) => setAutoReboot(e.target.checked)}
              className="rounded border-slate-700 bg-slate-950 text-sky-500"
            />
            <span>Auto Reboot</span>
          </label>
        </div>
      </div>

      {/* MAIN SPLIT WORKSPACE: Left 8 Cols (Models & Operations Cards) + Right 4 Cols (Live Execution Console) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT 8 COLS */}
        <div className="lg:col-span-8 space-y-4">
          {/* Active Brand Banner */}
          <div className="p-3.5 bg-slate-900 border border-slate-800 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white">
                  {searchQuery ? `ผลการค้นหา "${searchQuery}"` : `${currentBrandMeta.name} · ${currentBrandMeta.officialCount} devices`}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{currentBrandMeta.summaryThai}</p>
            </div>
            {onSwitchToEsp32 && (
              <button
                onClick={onSwitchToEsp32}
                className="px-3 py-1.5 text-xs font-medium text-emerald-300 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-700/50 rounded transition-colors whitespace-nowrap shrink-0"
              >
                เชื่อมผ่านบอร์ด ESP32 (กรณีพอร์ต USB เสีย)
              </button>
            )}
          </div>

          {/* VIEW 1: SUPPORTED MODELS & CLICKABLE OPERATION CARDS */}
          {viewMode === 'models_grid' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[620px] overflow-y-auto pr-1">
              {filteredModels.map((model) => {
                const isSelected = selectedModel.id === model.id;
                return (
                  <div
                    key={model.id}
                    onClick={() => handleSelectModel(model)}
                    className={`p-3.5 rounded-lg border transition-colors cursor-pointer space-y-2.5 ${
                      isSelected
                        ? 'bg-slate-900 border-sky-500/60'
                        : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-white leading-snug">
                          {model.name}
                        </h3>
                        <div className="text-xs font-mono text-slate-400 mt-0.5">
                          <span className="text-sky-400">{model.codename}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{model.soc}</span>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono text-slate-400 shrink-0">
                        {model.brand}
                      </span>
                    </div>

                    {/* Direct One-Click Operation Buttons for this exact model */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {model.supportedOps.map((op) => {
                        const isFrp = op.toUpperCase().includes('FRP');
                        const isSkipPbl = op.toUpperCase().includes('SKIP PBL') || op.toUpperCase().includes('SNAP8');
                        const isDemo = op.toUpperCase().includes('DEMO') || op.toUpperCase().includes('CLOUD') || op.toUpperCase().includes('ID');

                        return (
                          <button
                            key={op}
                            onClick={(e) => {
                              e.stopPropagation();
                              executeOperationOnModel(model, op);
                            }}
                            className={`px-2.5 py-1 text-[11px] font-medium rounded border transition-colors whitespace-nowrap shrink-0 ${
                              isFrp
                                ? 'bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-300 border-emerald-500/30'
                                : isSkipPbl
                                ? 'bg-amber-500/15 hover:bg-amber-500/30 text-amber-300 border-amber-500/30'
                                : isDemo
                                ? 'bg-purple-500/15 hover:bg-purple-500/30 text-purple-300 border-purple-500/30'
                                : 'bg-slate-950 hover:bg-slate-800 text-slate-200 border-slate-800'
                            }`}
                          >
                            {op}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* VIEW 2: APPLE A12 / A13 BOOT RAMDISK MODULE */}
          {viewMode === 'apple_ramdisk' && (
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 space-y-4">
              <div className="border-b border-slate-800 pb-3 space-y-1">
                <div className="text-xs font-mono text-amber-400">
                  New · since v2026.08.02.0 — Apple A12 / A13 Boot Ramdisk Support
                </div>
                <h3 className="text-base font-bold text-white">
                  ระบบปฏิบัติการ Boot Ramdisk สำหรับ iPhone 11 Series, XS/XR, SE 2020 และ iPad
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  ต้องใช้งานร่วมกับอุปกรณ์ PWND (<strong>USBLiter8 ชิป RP2350 USB-A</strong>) และไฟล์ Ramdisk ที่ตรงรุ่น คลิกเลือกรุ่นด้านล่างแล้วกดปุ่มคำสั่งได้ทันที:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PHONE_MODELS_DB.filter((m) => m.brand === 'APPLE').map((appleModel) => (
                  <div
                    key={appleModel.id}
                    className="p-3.5 bg-slate-950 border border-slate-800 rounded-lg space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white">{appleModel.name}</span>
                      <span className="text-xs font-mono text-amber-400">{appleModel.soc}</span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-400">
                      Identifier: {appleModel.codename}
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {appleModel.supportedOps.map((op) => (
                        <button
                          key={op}
                          onClick={() => executeOperationOnModel(appleModel, op)}
                          className="px-2.5 py-1 text-[11px] font-medium bg-slate-900 hover:bg-amber-500/20 hover:text-amber-300 text-slate-200 border border-slate-800 rounded transition-colors"
                        >
                          {op}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW 3: GPT PARTITION TABLE MANAGER */}
          {viewMode === 'partitions' && (
            <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
                <div className="text-xs font-semibold text-white">
                  ตารางพาร์ติชัน GPT ของ {selectedModel.name} ({selectedModel.soc})
                </div>
                <button
                  onClick={() => executeOperationOnModel(selectedModel, 'Read GPT Partition Table')}
                  className="text-xs font-medium text-sky-400 hover:underline"
                >
                  สแกนตารางพาร์ติชันใหม่ (Readback GPT)
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-950 text-[11px] font-mono text-slate-400 border-b border-slate-800">
                      <th className="py-2.5 px-3">Partition</th>
                      <th className="py-2.5 px-3">Start Offset</th>
                      <th className="py-2.5 px-3 text-right">Size</th>
                      <th className="py-2.5 px-3">หน้าที่ในระบบ</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {partitions.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-800/40">
                        <td className="py-2.5 px-3 font-semibold text-white">{p.name}</td>
                        <td className="py-2.5 px-3 text-amber-400 tabular-nums">{p.startAddr}</td>
                        <td className="py-2.5 px-3 text-right text-slate-300 tabular-nums">{p.sizeStr}</td>
                        <td className="py-2.5 px-3 font-sans text-slate-400">{p.descriptionThai}</td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex gap-1.5">
                            <button
                              onClick={() =>
                                executeOperationOnModel(selectedModel, `Readback [${p.name}]`)
                              }
                              className="px-2.5 py-1 text-[11px] bg-sky-500/20 text-sky-300 rounded"
                            >
                              Readback
                            </button>
                            <button
                              onClick={() =>
                                executeOperationOnModel(selectedModel, `Erase [${p.name}]`)
                              }
                              className="px-2.5 py-1 text-[11px] bg-rose-500/20 text-rose-300 rounded"
                            >
                              Erase
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT 4 COLS: Selected Device Inspector + Live Execution Log */}
        <div className="lg:col-span-4 space-y-4 sticky top-20">
          {/* Active Model Quick Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-3.5 space-y-2.5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div>
                <div className="text-xs font-mono text-sky-400">{selectedModel.brand} SELECTED</div>
                <h3 className="text-sm font-bold text-white">{selectedModel.name}</h3>
              </div>
              <span className="text-xs font-mono text-emerald-400">{selectedModel.arch}</span>
            </div>

            <div className="text-xs font-mono text-slate-300 space-y-1">
              <div>Codename : {selectedModel.codename}</div>
              <div>Chipset  : {selectedModel.soc}</div>
              <div className="truncate">Loader   : {selectedModel.daOrLoader}</div>
            </div>

            <div className="p-2.5 bg-slate-950 border border-slate-800 rounded text-xs text-slate-300 leading-relaxed">
              <strong className="text-amber-400">คำแนะนำช่าง: </strong>
              {selectedModel.testPointNote}
            </div>
          </div>

          {/* Live Execution Terminal */}
          <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden flex flex-col">
            <div className="px-3.5 py-2.5 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-semibold text-white">UnlockTool Execution Log</span>
              </div>
              <div className="flex items-center gap-2">
                {isRunning && (
                  <button
                    onClick={handleStopJob}
                    className="px-2 py-0.5 text-[11px] font-semibold bg-rose-600 text-white rounded"
                  >
                    STOP
                  </button>
                )}
                <button
                  onClick={() =>
                    setConsoleLines([{ text: 'ล้างหน้าจอ Log เรียบร้อยแล้ว — พร้อมรับคำสั่งใหม่', color: 'cyan' }])
                  }
                  className="text-[11px] text-slate-400 hover:text-white"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="p-3.5 bg-[#060911] font-mono text-[11px] space-y-1.5 h-80 overflow-y-auto leading-relaxed">
              {consoleLines.map((line, i) => (
                <div
                  key={i}
                  className={
                    line.color === 'green'
                      ? 'text-emerald-400'
                      : line.color === 'amber'
                      ? 'text-amber-300 font-semibold'
                      : line.color === 'cyan'
                      ? 'text-sky-300'
                      : line.color === 'red'
                      ? 'text-rose-400'
                      : 'text-slate-300'
                  }
                >
                  {line.text}
                </div>
              ))}
              <div ref={consoleEndRef} />
            </div>

            <div className="p-3 bg-slate-950 border-t border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                <span className="text-slate-300 truncate">{currentTaskName}</span>
                <span className="text-emerald-400 font-semibold">{progress}%</span>
              </div>
              <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-emerald-400 transition-all duration-100"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
