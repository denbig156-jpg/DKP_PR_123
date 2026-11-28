import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Terminal,
  HardDrive,
  CheckCircle2,
  Cpu,
  Smartphone,
  ShieldAlert,
  Play,
  Layers
} from 'lucide-react';
import { BRAND_CATALOG, PHONE_MODELS_DB, PhoneModelEntry } from '../data/phoneModels';
import { INITIAL_PARTITIONS } from '../data/sampleApk';
import { PartitionInfo } from '../types/apk';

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
  const [partitions, setPartitions] = useState<PartitionInfo[]>(INITIAL_PARTITIONS);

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
    { text: '  UnlockTool Supported Models & One-Click Service Engine v2026.09', color: 'cyan' },
    { text: '  3,501 Devices across 31 Brands · OPPO / Samsung / Xiaomi / Apple A12-A13', color: 'white' },
    { text: '  คลิกที่ปุ่มคำสั่งใต้ชื่อรุ่น (เช่น Erase FRP, Auth Flash, Skip PBL) เพื่อรันงานทันที!', color: 'amber' },
    { text: '======================================================================', color: 'cyan' }
  ]);

  const consoleEndRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [consoleLines]);

  const currentBrandMeta =
    BRAND_CATALOG.find((b) => b.id === selectedBrand) || BRAND_CATALOG[0];

  // Global search across all models when typing a search query, or filter by selectedBrand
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

  const executeOperationOnModel = (model: PhoneModelEntry, opName: string) => {
    handleSelectModel(model);
    if (isRunning) return;

    setIsRunning(true);
    setProgress(8);
    setCurrentTaskName(`${model.name} — ${opName}`);
    const startTime = performance.now();

    const upperOp = opName.toUpperCase();
    const isApple = model.arch === 'APPLE';

    const specificSteps: Array<{ text: string; color?: 'white' | 'green' | 'amber' | 'cyan' | 'red' }> = [];

    if (isApple) {
      specificSteps.push(
        { text: `Checking PWND    : Found USBLiter8 (RP2350 USB-A) PWNED DFU Device... OK`, color: 'green' },
        { text: `Booting Ramdisk  : Sending ${model.daOrLoader} (${model.soc})... OK`, color: 'green' },
        { text: `Mounting Filesys : Mounting /mnt1 (System) & /mnt2 (Data NVMe)... OK`, color: 'white' },
        { text: `Executing Action : [${opName}] on ${model.name} (${model.codename})... OK`, color: 'green' }
      );
    } else if (upperOp.includes('FRP')) {
      specificSteps.push(
        { text: `Searching GPT    : Located partition "frp" / "config" (1.00 MB)... OK`, color: 'white' },
        { text: `Erasing FRP Lock : Wiping Google Account lock block at 0x000B800000... OK`, color: 'green' },
        { text: `Updating Flags   : Setting user_setup_complete = 1... OK`, color: 'green' }
      );
    } else if (upperOp.includes('SKIP PBL') || upperOp.includes('SNAP8GEN2')) {
      specificSteps.push(
        { text: `Skip PBL Exploit : Bypassing Primary Bootloader VIP Auth check... OK`, color: 'amber' },
        { text: `Firehose VIP     : Loading patched Snapdragon VIP programmer... OK`, color: 'green' },
        { text: `Storage Access   : UFS 3.1 / 4.0 LUN0-LUN5 Unlocked for Read/Write... OK`, color: 'green' }
      );
    } else if (upperOp.includes('DEMO')) {
      specificSteps.push(
        { text: `Scanning OppoNV  : Found Demo/Showroom lock in reserve/oppo_custom... OK`, color: 'white' },
        { text: `Removing Demo    : Clearing Demo mode flags & retail APK lock... OK`, color: 'green' }
      );
    } else if (upperOp.includes('WIPE EFS') || upperOp.includes('BASEBAND')) {
      specificSteps.push(
        { text: `Backing up NV    : Saved auto-backup of modemst1/modemst2/fsg... OK`, color: 'amber' },
        { text: `Modem Operation  : Executing [${opName}] on ${model.soc}... OK`, color: 'green' }
      );
    } else {
      specificSteps.push(
        { text: `Reading GPT      : Partition table verified (${model.storageType})... OK`, color: 'white' },
        { text: `Executing Task   : Running [${opName}] (${safeFormat ? 'Safe Format Mode' : 'Full Wipe'})... OK`, color: 'green' }
      );
    }

    const portLabel = isApple
      ? 'Apple Mobile Device (DFU / PWND Mode)'
      : activeConnMode === 'ESP32-ISP'
      ? `ESP32-S3 Direct ISP/UART (${hardwareMode})`
      : model.arch === 'QUALCOMM'
      ? 'Qualcomm HS-USB QDLoader 9008 (COM14)'
      : model.arch === 'MTK'
      ? 'MediaTek USB Port_V1632 (COM8)'
      : 'USB Diagnostic / Download Port (COM11)';

    const sequence: Array<{ text: string; color?: 'white' | 'green' | 'amber' | 'cyan' | 'red' }> = [
      { text: `----------------------------------------------------------------------`, color: 'cyan' },
      { text: `Selected Device  : ${model.name} [${model.codename}]`, color: 'cyan' },
      { text: `Chipset / SoC    : ${model.soc} (${model.arch} · ${model.storageType})`, color: 'white' },
      { text: `Operation        : ${opName}`, color: 'amber' },
      { text: `Connecting Port  : ${portLabel}... OK`, color: 'green' },
      ...(skipPblAuth && !isApple
        ? [{ text: `Handshake Auth   : SLA / DAA / Skip PBL Auth Bypass... OK`, color: 'green' as const }]
        : []),
      ...(!isApple
        ? [{ text: `Sending Loader   : ${model.daOrLoader}... OK`, color: 'green' as const }]
        : []),
      ...specificSteps,
      ...(autoReboot
        ? [{ text: `Rebooting Device : Normal Boot... OK`, color: 'green' as const }]
        : [])
    ];

    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];

    sequence.forEach((step, idx) => {
      const t = window.setTimeout(() => {
        appendConsole(step.text, step.color || 'white');
        setProgress(Math.min(95, Math.round(((idx + 1) / sequence.length) * 100)));

        if (idx === sequence.length - 1) {
          const elapsed = ((performance.now() - startTime) / 1000).toFixed(2);
          appendConsole(`Elapsed Time     : ${elapsed}s — ดำเนินการ [${opName}] สำเร็จ 100%!`, 'amber');
          setProgress(100);
          setIsRunning(false);
          setCurrentTaskName(`${model.name}: ${opName} — DONE`);
          onLog('UNLOCK', 'success', `[${model.name}] ${opName} สำเร็จ (${elapsed}s)`);
        }
      }, (idx + 1) * 100);
      timersRef.current.push(t);
    });
  };

  return (
    <div className="space-y-5">
      {/* TOP SUMMARY & SEARCH HEADER (Mirrored from UnlockTool Supported Models) */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-white tracking-tight">
              UnlockTool Supported Models & One-Click Service Console
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-mono tabular-nums">
              <span className="text-sky-400 font-semibold">3,501 devices</span>
              <span>·</span>
              <span className="text-emerald-400 font-semibold">31 brands</span>
              <span>·</span>
              <span>515 Samsung models</span>
              <span>·</span>
              <span>277 OPPO models</span>
              <span>·</span>
              <span>Apple A12/A13 Boot Ramdisk</span>
            </div>
          </div>

          {/* Global Instant Search Box */}
          <div className="relative w-full lg:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหารุ่น, รหัสเครื่อง หรือชิปเซ็ต เช่น Reno8, CPH2525, Snapdragon 695, Sagit..."
              className="w-full pl-9 pr-16 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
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
