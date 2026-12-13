import React, { useState, useEffect } from 'react';
import {
  Smartphone,
  Scan,
  Battery,
  Cable,
  Cpu,
  MoreVertical,
  Search,
  Plus,
  Trash2,
  Zap,
  RotateCcw
} from 'lucide-react';
import { ParsedApkData } from '../types/apk';
import { DkpLogoBadge } from './DkpLogoBadge';
import {
  RealUsbConnection,
  requestAndOpenRealUsbDevice,
  sendFastbootCommand,
  executeRealMtkBromHandshake,
  executeRealQualcommSaharaProbe
} from '../utils/webUsbProtocols';

interface DkpDashboardViewProps {
  apkData: ParsedApkData;
  onNavigateModule: (mod: 'dashboard' | 'unlock' | 'apk' | 'esp32' | 'linux' | 'system') => void;
  onLog: (module: 'SYSTEM', level: 'info' | 'success' | 'warn' | 'error', message: string) => void;
}

interface ErrorCodeItem {
  code: string;
  platform: 'Android / MTK / Qualcomm' | 'Samsung Odin' | 'System / Hardware';
  causeThai: string;
  fixThai: string;
}

const OFFLINE_ERROR_CODES: ErrorCodeItem[] = [
  {
    code: 'STATUS_BROM_CMD_SEND_DA_FAIL (0xC0060003)',
    platform: 'Android / MTK / Qualcomm',
    causeThai: 'ซีพียู MediaTek เปิดระบบป้องกัน SLA / DAA Auth หรือไฟล์ DA ไม่ตรงรุ่น',
    fixThai: 'ติ๊กถูก Auto Auth / Skip PBL ในแท็บกู้บัญชี หรือยิงพัลส์ผ่านบอร์ด ESP32'
  },
  {
    code: 'STATUS_SEC_AUTH_FILE_NEEDED (0xC0030012)',
    platform: 'Android / MTK / Qualcomm',
    causeThai: 'เครื่องต้องการไฟล์ Auth ก่อนส่ง Preloader/DA',
    fixThai: 'ใช้ฟีเจอร์ MTK Bypass Auth หรือเลือกโหมด Preloader V6 ในแท็บกู้บัญชี'
  },
  {
    code: 'SAHARA_FAIL / FIREHOSE_NAK (EDL 9008)',
    platform: 'Android / MTK / Qualcomm',
    causeThai: 'สาย USB หลวม หรือส่งไฟล์ prog_firehose_ddr.elf ไม่ตรงรหัส SoC (หรือต้องใช้สาย Skip PBL)',
    fixThai: 'รีบูตเครื่องเข้าโหมด 9008 ใหม่ แล้วกดเลือกไฟล์ Loader ให้ตรงรุ่นในแท็บกู้บัญชี'
  },
  {
    code: 'NV DATA IS CORRUPTED (Recovery Loop)',
    platform: 'Android / MTK / Qualcomm',
    causeThai: 'พาร์ติชัน /mnt/vendor/nvdata หรือค่า CRC32 ของโมเด็มเสียหายหลังแฟลชรอม',
    fixThai: 'กดปุ่ม Fix NV Data Corrupted หรือ Restore NVRAM ในแท็บกู้บัญชี'
  },
  {
    code: 'DM-VERITY CORRUPTION (Red/Orange State)',
    platform: 'Android / MTK / Qualcomm',
    causeThai: 'ระบบ Android Verified Boot (AVB 2.0) ตรวจพบการดัดแปลงพาร์ติชัน boot หรือ system',
    fixThai: 'กดปุ่ม Fix DM-Verity (แพตช์ vbmeta แฟล็ก 0x03) เพื่อข้ามการตรวจสอบลายเซ็น'
  },
  {
    code: 'SW REV CHECK FAIL : [BOOTLOADER] Fused 4 > Binary 3',
    platform: 'Samsung Odin',
    causeThai: 'พยายามแฟลชรอม Samsung ที่มีเลข Bit (Binary) ต่ำกว่าเวอร์ชันในเครื่อง (ติด Anti-Rollback)',
    fixThai: 'ดาวน์โหลดรอมศูนย์ที่มีเลข Bit เท่ากันหรือสูงกว่าเลข Fused ที่แสดงบนหน้าจอ Download Mode'
  },
  {
    code: 'Error 4013 / 9 / -1 / 56 (NAND / UFS Bus)',
    platform: 'System / Hardware',
    causeThai: 'ระบบไฟเลี้ยงเม็ดหน่วยความจำ (VCC / VCCQ 1.8V) ตก หรือลายวงจร I2C/SPI ขาด',
    fixThai: 'วัดค่าไดโอดรอบเม็ดหน่วยความจำและตรวจสอบไฟเลี้ยง PMIC ด้วยสมุดไดโอดด้านล่าง'
  }
];

interface DiodePinEntry {
  id: string;
  boardName: string;
  pinName: string;
  expectedValue: string;
  measuredValue: string;
  status: 'ปกติ' | 'ช็อตลงกราวด์' | 'ลายขาด (OL)';
}

const DEFAULT_DIODE_PINS: DiodePinEntry[] = [
  { id: 'd-1', boardName: 'Sub-Board USB Type-C / MTK', pinName: 'VBUS (5V Charge)', expectedValue: '0.450 V', measuredValue: '0.448 V', status: 'ปกติ' },
  { id: 'd-2', boardName: 'Sub-Board USB Type-C / MTK', pinName: 'USB_DP (Data +)', expectedValue: '0.620 V', measuredValue: '0.618 V', status: 'ปกติ' },
  { id: 'd-3', boardName: 'Sub-Board USB Type-C / MTK', pinName: 'USB_DM (Data -)', expectedValue: '0.620 V', measuredValue: '0.621 V', status: 'ปกติ' },
  { id: 'd-4', boardName: 'eMMC / UFS ISP Pad', pinName: 'VCCQ_1V8_LDO', expectedValue: '0.380 V', measuredValue: '0.379 V', status: 'ปกติ' },
  { id: 'd-5', boardName: 'eMMC / UFS ISP Pad', pinName: 'EMMC_DAT0', expectedValue: '0.510 V', measuredValue: '0.512 V', status: 'ปกติ' }
];

const DIODE_STORAGE_KEY = 'dkp_droidmaster_diode_pins_v1';

export const DkpDashboardView: React.FC<DkpDashboardViewProps> = ({
  apkData,
  onNavigateModule,
  onLog
}) => {
  // Real WebUSB Connection & Direct Protocol State
  const [usbConn, setUsbConn] = useState<RealUsbConnection | null>(null);
  const [usbStatusText, setUsbStatusText] = useState<string>('รอเชื่อมต่อ');
  const [vendorIdHex, setVendorIdHex] = useState<string>('0x18D1');
  const [productIdHex, setProductIdHex] = useState<string>('- - - -');
  const [commModeText, setCommModeText] = useState<string>('พร้อมสแกน');
  const [cableTypeText, setCableTypeText] = useState<string>('Type-C OTG');
  const [detectedDeviceName, setDetectedDeviceName] = useState<string>('ยังไม่ระบุรุ่น');
  const [batteryLevel, setBatteryLevel] = useState<string>('--%');
  const [realUsbOutput, setRealUsbOutput] = useState<string[]>([]);

  // Interactive Expanded Section State
  const [activeToolSheet, setActiveToolSheet] = useState<'none' | 'error_codes' | 'diode_jobs'>('none');
  const [errorSearch, setErrorSearch] = useState<string>('');

  // Persisted Diode & Repair Job Notebook State
  const [diodePins, setDiodePins] = useState<DiodePinEntry[]>(() => {
    try {
      const saved = localStorage.getItem(DIODE_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as DiodePinEntry[];
    } catch {
      // ignore storage errors
    }
    return DEFAULT_DIODE_PINS;
  });
  const [newPinName, setNewPinName] = useState<string>('');
  const [newPinValue, setNewPinValue] = useState<string>('');

  useEffect(() => {
    try {
      localStorage.setItem(DIODE_STORAGE_KEY, JSON.stringify(diodePins));
    } catch {
      // ignore storage quota errors
    }
  }, [diodePins]);

  // Trigger real WebUSB scan + auto protocol probe (Fastboot / MTK BROM / Qualcomm EDL 9008)
  const handleQuickUsbScan = async () => {
    const nav = navigator as unknown as {
      getBattery?: () => Promise<{ level: number; charging: boolean }>;
    };

    if (nav.getBattery) {
      try {
        const bat = await nav.getBattery();
        setBatteryLevel(`${Math.round(bat.level * 100)}%`);
      } catch {
        setBatteryLevel('--%');
      }
    }

    try {
      setUsbStatusText('กำลังสแกนพอร์ต USB จริง...');
      const conn = await requestAndOpenRealUsbDevice();
      setUsbConn(conn);
      setVendorIdHex(conn.vidHex);
      setProductIdHex(conn.pidHex);
      setUsbStatusText('เชื่อมต่อสายตรงสำเร็จ (WebUSB Active)');
      setDetectedDeviceName(conn.device.productName || conn.label);
      setCommModeText(conn.protocol);
      setCableTypeText('Type-C OTG (Real Bulk I/O)');

      const logs: string[] = [
        `[REAL USB] เชื่อมต่อ ${conn.label} | Interface #${conn.interfaceNumber} (IN:${conn.epIn} / OUT:${conn.epOut})`
      ];

      // Auto-query real hardware info based on detected USB protocol
      if (conn.protocol === 'FASTBOOT') {
        const prod = await sendFastbootCommand(conn, 'getvar:product');
        const ser = await sendFastbootCommand(conn, 'getvar:serialno');
        const unl = await sendFastbootCommand(conn, 'getvar:unlocked');
        const batt = await sendFastbootCommand(conn, 'getvar:battery-voltage');
        if (prod.ok && prod.responseText) setDetectedDeviceName(`Fastboot: ${prod.responseText}`);
        if (batt.ok && batt.responseText) setBatteryLevel(batt.responseText);
        logs.push(
          `[FASTBOOT] Product: ${prod.responseText || '-'} | Serial: ${ser.responseText || '-'} | Unlocked: ${unl.responseText || '-'}`
        );
      } else if (conn.protocol === 'MTK_BROM') {
        const brom = await executeRealMtkBromHandshake(conn);
        logs.push(...brom.logs);
        if (brom.chipName) setDetectedDeviceName(brom.chipName);
      } else if (conn.protocol === 'QUALCOMM_EDL') {
        const sahara = await executeRealQualcommSaharaProbe(conn);
        logs.push(...sahara.logs);
        if (sahara.chipSerialHex) setDetectedDeviceName(`EDL 9008 (${sahara.chipSerialHex})`);
      }

      setRealUsbOutput(logs);
      onLog('SYSTEM', 'success', `เชื่อมต่อ WebUSB จริง: ${conn.label}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ยกเลิกการเลือกอุปกรณ์ USB';
      setUsbStatusText('รอเชื่อมต่อ (พร้อมสแกน)');
      setRealUsbOutput([`[INFO] ${msg}`]);
    }
  };

  const handleRunDirectFastbootCmd = async (cmd: string, label: string) => {
    if (!usbConn) return;
    try {
      setRealUsbOutput((prev) => [...prev, `[TX] fastboot ${cmd}...`]);
      const res = await sendFastbootCommand(usbConn, cmd);
      const summary = [
        ...res.infoLines.map((l) => `  INFO: ${l}`),
        `[RX] ${res.status}: ${res.responseText || '(Done)'}`
      ];
      setRealUsbOutput((prev) => [...prev, ...summary]);
      onLog('SYSTEM', res.ok ? 'success' : 'warn', `Real Fastboot [${label}]: ${res.status} ${res.responseText}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'USB transfer error';
      setRealUsbOutput((prev) => [...prev, `[ERROR] ${msg}`]);
    }
  };

  const filteredErrors = OFFLINE_ERROR_CODES.filter(
    (e) =>
      e.code.toLowerCase().includes(errorSearch.toLowerCase()) ||
      e.causeThai.toLowerCase().includes(errorSearch.toLowerCase()) ||
      e.fixThai.toLowerCase().includes(errorSearch.toLowerCase())
  );

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      {/* HERO CARD: สถานะสายตรง USB พร้อมโลโก้ DKP ANDROID สีทอง */}
      <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/80 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <DkpLogoBadge size="md" className="mt-0.5 hidden sm:block" />
            <div className="space-y-1">
              <div className="text-lg font-bold text-slate-600">
                สถานะสายตรง USB: <span className="text-slate-900">{usbStatusText}</span>
              </div>
              <p className="text-sm text-slate-500">
                เสียบสาย Type-C OTG (Fastboot / MTK BROM / EDL 9008) แล้วกดสแกนเพื่ออ่านและสั่งงานจริง
              </p>
            </div>
          </div>

          <button
            onClick={handleQuickUsbScan}
            className="dkp-btn-gold inline-flex items-center justify-center gap-2.5 px-5 py-3 bg-[#1f242b] hover:bg-[#2d333d] text-[#f3d474] border border-[#d4af37]/60 text-sm font-bold rounded-2xl transition-colors shadow-xs shrink-0 cursor-pointer"
          >
            <Scan className="w-4 h-4" />
            <span>สแกนด่วน (WebUSB จริง)</span>
          </button>
        </div>

        {/* 2x2 VID / PID / Mode / Connection Grid */}
        <div className="grid grid-cols-2 gap-y-5 gap-x-8 mt-6 pb-3">
          <div>
            <div className="text-xs font-medium text-slate-500">Vendor ID</div>
            <div className="text-2xl font-mono font-bold text-slate-900 mt-1 tabular-nums">
              {vendorIdHex}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500">Product ID</div>
            <div className="text-2xl font-mono font-bold text-slate-900 mt-1 tabular-nums">
              {productIdHex}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500">โหมดการสื่อสาร</div>
            <div className="text-xl font-bold text-slate-900 mt-1">
              {commModeText}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500">การเชื่อมต่อสาย</div>
            <div className="text-xl font-bold text-slate-500 mt-1 font-display">
              {cableTypeText}
            </div>
          </div>
        </div>

        {/* Real WebUSB Direct Action Bar (Visible immediately when a real USB device is connected or scanned) */}
        {realUsbOutput.length > 0 && (
          <div className="mt-3 p-3.5 bg-slate-100 border border-slate-200 rounded-2xl space-y-2.5">
            {usbConn && usbConn.protocol === 'FASTBOOT' && (
              <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-slate-200">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-amber-600" />
                  คำสั่ง Fastboot จริงผ่านสาย OTG:
                </span>
                <button
                  onClick={() => handleRunDirectFastbootCmd('oem device-info', 'Device Info')}
                  className="px-2.5 py-1 text-xs font-semibold bg-white hover:bg-slate-50 border border-slate-300 rounded-lg text-slate-800 cursor-pointer"
                >
                  เช็ก Bootloader Info
                </button>
                <button
                  onClick={() => handleRunDirectFastbootCmd('erase:frp', 'Erase FRP')}
                  className="px-2.5 py-1 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg cursor-pointer"
                >
                  สั่ง Erase FRP จริง
                </button>
                <button
                  onClick={() => handleRunDirectFastbootCmd('flashing unlock', 'Unlock BL')}
                  className="px-2.5 py-1 text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white rounded-lg cursor-pointer"
                >
                  Unlock Bootloader
                </button>
                <button
                  onClick={() => handleRunDirectFastbootCmd('reboot', 'Reboot')}
                  className="px-2.5 py-1 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white rounded-lg inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>รีบูตเครื่อง</span>
                </button>
              </div>
            )}
            <div className="font-mono text-[11px] text-slate-700 space-y-1 max-h-36 overflow-y-auto">
              {realUsbOutput.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
          </div>
        )}

        {/* Subtle Wave Accent at bottom of card */}
        <div className="pt-2">
          <svg
            viewBox="0 0 600 24"
            className="w-full h-5 text-[#c5a036]"
            preserveAspectRatio="none"
          >
            <path
              d="M0,18 Q130,3 280,14 T600,10 L600,24 L0,24 Z"
              fill="#e2e8f0"
              opacity="0.65"
            />
            <path
              d="M0,18 Q130,3 280,14 T600,10"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            />
          </svg>
        </div>
      </div>

      {/* 2-COLUMN ROUNDED BENTO GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Card 1: แบตเตอรี่ / พลังงาน */}
        <div
          onClick={handleQuickUsbScan}
          className="bg-white rounded-3xl p-5 shadow-xs border border-slate-200/80 hover:border-[#d4af37]/70 transition-all cursor-pointer space-y-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-base font-bold text-slate-600">แบตเตอรี่</span>
            <MoreVertical className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#1f242b] border border-[#d4af37]/50 flex items-center justify-center text-[#e6c45c] shrink-0">
              <Battery className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <div className="text-2xl font-bold text-slate-900 tabular-nums">{batteryLevel}</div>
              <div className="text-xs text-slate-500 truncate mt-0.5">
                {usbConn ? 'เชื่อมต่อแล้ว' : 'รอเชื่อมต่อ'}
              </div>
              <div className="text-xs text-slate-400 truncate">แตะเพื่ออ่านค่าไฟเลี้ยงจริง</div>
            </div>
          </div>
        </div>

        {/* Card 2: เชื่อมต่อ USB & ESP32 */}
        <div
          onClick={() => onNavigateModule('esp32')}
          className="bg-white rounded-3xl p-5 shadow-xs border border-slate-200/80 hover:border-[#d4af37]/70 transition-all cursor-pointer space-y-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-base font-bold text-slate-600">เชื่อมต่อ USB / ESP32</span>
            <MoreVertical className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#1f242b] border border-[#d4af37]/50 flex items-center justify-center text-[#e6c45c] shrink-0">
              <Cable className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <div className="text-lg font-bold text-slate-900 truncate">WebUSB + WebSerial</div>
              <div className="text-xs text-slate-500 truncate mt-0.5">โหมด: {commModeText}</div>
              <div className="text-xs text-slate-400 truncate">Chrome Android / ESP32 1.8V</div>
            </div>
          </div>
        </div>

        {/* Card 3: วิเคราะห์ APK & Smali */}
        <div
          onClick={() => onNavigateModule('apk')}
          className="bg-white rounded-3xl p-5 shadow-xs border border-slate-200/80 hover:border-[#d4af37]/70 transition-all cursor-pointer space-y-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-base font-bold text-slate-600">วิเคราะห์ APK & Smali</span>
            <MoreVertical className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#1f242b] border border-[#d4af37]/50 flex items-center justify-center text-[#e6c45c] shrink-0">
              <Cpu className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <div className="text-lg font-bold text-slate-900 truncate">
                {apkData.smaliClasses.length} คลาส Smali
              </div>
              <div className="text-xs text-slate-500 truncate mt-0.5">
                {apkData.packageName}
              </div>
              <div className="text-xs text-slate-400 truncate">แตะเพื่อถอดรหัสไฟล์ APK จริง</div>
            </div>
          </div>
        </div>

        {/* Card 4: ข้อมูลรุ่นเครื่อง & กู้บัญชี */}
        <div
          onClick={() => onNavigateModule('unlock')}
          className="bg-white rounded-3xl p-5 shadow-xs border border-slate-200/80 hover:border-[#d4af37]/70 transition-all cursor-pointer space-y-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-base font-bold text-slate-600">กู้บัญชี & โปรโตคอลจริง</span>
            <MoreVertical className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#1f242b] border border-[#d4af37]/50 flex items-center justify-center text-[#e6c45c] shrink-0">
              <Smartphone className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <div className="text-lg font-bold text-slate-900 truncate">{detectedDeviceName}</div>
              <div className="text-xs text-slate-500 truncate mt-0.5">Fastboot · BROM · EDL 9008</div>
              <div className="text-xs text-slate-400 truncate">31 แบรนด์ / 139 โปรไฟล์หลัก</div>
            </div>
          </div>
        </div>

        {/* Card 5: คลัง Error Code */}
        <div
          onClick={() =>
            setActiveToolSheet(activeToolSheet === 'error_codes' ? 'none' : 'error_codes')
          }
          className={`bg-white rounded-3xl p-5 shadow-xs border transition-all cursor-pointer space-y-4 ${
            activeToolSheet === 'error_codes'
              ? 'border-[#d4af37] ring-2 ring-[#d4af37]/25'
              : 'border-slate-200/80 hover:border-[#d4af37]/70'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-base font-bold text-slate-600">คลัง Error Code</span>
            <MoreVertical className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full border-[5px] border-[#c5a036] bg-[#1f242b] flex items-center justify-center text-sm font-bold text-[#f3d474] shrink-0 tabular-nums">
              {OFFLINE_ERROR_CODES.length}
            </div>
            <div className="min-w-0">
              <div className="text-xl font-bold text-slate-900 tabular-nums">
                {OFFLINE_ERROR_CODES.length} รหัส
              </div>
              <div className="text-xs text-slate-500 truncate mt-0.5">
                BROM, 9008, 4013, NV
              </div>
              <div className="text-xs text-slate-400 truncate">ค้นหาออฟไลน์ (แตะเพื่อเปิด)</div>
            </div>
          </div>
        </div>

        {/* Card 6: สมุดไดโอด & งาน (Persisted in localStorage) */}
        <div
          onClick={() =>
            setActiveToolSheet(activeToolSheet === 'diode_jobs' ? 'none' : 'diode_jobs')
          }
          className={`bg-white rounded-3xl p-5 shadow-xs border transition-all cursor-pointer space-y-4 ${
            activeToolSheet === 'diode_jobs'
              ? 'border-[#d4af37] ring-2 ring-[#d4af37]/25'
              : 'border-slate-200/80 hover:border-[#d4af37]/70'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-base font-bold text-slate-600">สมุดไดโอด & งาน</span>
            <MoreVertical className="w-4 h-4 text-slate-400" />
          </div>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full border-[5px] border-slate-200 border-t-[#c5a036] border-r-[#c5a036] bg-[#1f242b] flex items-center justify-center text-sm font-bold text-[#f3d474] shrink-0 tabular-nums">
              {diodePins.length}
            </div>
            <div className="min-w-0">
              <div className="text-lg font-bold text-slate-900 leading-snug">
                บันทึกถาวร · {diodePins.length} หมุด
              </div>
              <div className="text-xs text-slate-500 truncate mt-0.5">
                เก็บข้อมูลลงเครื่องอัตโนมัติ
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* EXPANDABLE SHEET 1: OFFLINE ERROR CODE LOOKUP */}
      {activeToolSheet === 'error_codes' && (
        <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                คลังรหัสข้อผิดพลาดสำหรับช่าง (Offline Error Code Database)
              </h3>
              <p className="text-xs text-slate-500">
                ค้นหาสาเหตุและวิธีแก้ปัญหา BROM, EDL 9008, Odin, DM-Verity และรหัสฮาร์ดแวร์
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={errorSearch}
                onChange={(e) => setErrorSearch(e.target.value)}
                placeholder="ค้นหารหัส เช่น 4013, BROM, NV..."
                className="w-full pl-9 pr-3 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-[#5a6675]"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-200">
            {filteredErrors.map((err) => (
              <div key={err.code} className="py-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold text-slate-900">{err.code}</span>
                  <span className="text-[11px] font-medium text-slate-500">{err.platform}</span>
                </div>
                <div className="text-xs text-slate-600">
                  <strong>สาเหตุ:</strong> {err.causeThai}
                </div>
                <div className="text-xs text-emerald-700 font-medium">
                  <strong>วิธีแก้:</strong> {err.fixThai}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* EXPANDABLE SHEET 2: DIODE VALUE & BOARD PIN RECORDER */}
      {activeToolSheet === 'diode_jobs' && (
        <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                สมุดบันทึกค่าไดโอดและจุดวัดไฟบนเมนบอร์ด (บันทึกถาวรบนเครื่อง)
              </h3>
              <p className="text-xs text-slate-500">
                ใช้เทียบค่าความต้านทาน/แรงดันตกคร่อม (Diode Drop) บนขั้วพอร์ต USB Type-C และจุด ISP
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newPinName.trim() || !newPinValue.trim()) return;
              setDiodePins((prev) => [
                ...prev,
                {
                  id: `d-${Date.now()}`,
                  boardName: 'Custom Board Probe',
                  pinName: newPinName.trim(),
                  expectedValue: '0.450 V',
                  measuredValue: newPinValue.trim(),
                  status: 'ปกติ'
                }
              ]);
              setNewPinName('');
              setNewPinValue('');
              onLog('SYSTEM', 'info', `บันทึกจุดวัดไดโอดใหม่: ${newPinName}`);
            }}
            className="flex flex-col sm:flex-row gap-2"
          >
            <input
              type="text"
              value={newPinName}
              onChange={(e) => setNewPinName(e.target.value)}
              placeholder="ชื่อจุดวัด เช่น VBAT_MAIN, EMMC_CLK..."
              className="flex-1 bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800"
            />
            <input
              type="text"
              value={newPinValue}
              onChange={(e) => setNewPinValue(e.target.value)}
              placeholder="ค่าวัดจริง เช่น 0.412 V หรือ OL"
              className="w-full sm:w-44 bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-800"
            />
            <button
              type="submit"
              className="dkp-btn-gold inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#1f242b] hover:bg-[#2d333d] text-[#f3d474] border border-[#d4af37]/60 text-xs font-bold rounded-xl cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>เพิ่มหมุดวัดไฟ</span>
            </button>
          </form>

          <div className="divide-y divide-slate-200 text-xs">
            {diodePins.map((pin) => (
              <div key={pin.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <span className="font-mono font-bold text-slate-900">{pin.pinName}</span>
                  <span className="text-slate-400 ml-2">({pin.boardName})</span>
                </div>
                <div className="flex items-center gap-4 font-mono">
                  <span className="text-slate-500">ค่ามาตรฐาน: {pin.expectedValue}</span>
                  <span className="font-bold text-emerald-700">วัดได้: {pin.measuredValue}</span>
                  <button
                    onClick={() => setDiodePins((prev) => prev.filter((p) => p.id !== pin.id))}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
