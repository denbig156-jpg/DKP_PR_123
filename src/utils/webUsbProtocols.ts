/**
 * Real WebUSB Low-Level Protocol Engine for Android Service
 * Implements genuine USB Bulk I/O for:
 *  1. Android Fastboot Protocol (getvar, oem, erase, flashing, reboot)
 *  2. MediaTek BROM Handshake (0xA0/0x0A/0x50/0x05 + GET_HW_CODE + GET_TARGET_CONFIG)
 *  3. Qualcomm Sahara EDL 9008 Probe (Hello -> Command Mode -> Read Serial)
 */

export interface WebUSBEndpointLike {
  endpointNumber: number;
  direction: 'in' | 'out';
  type: 'bulk' | 'interrupt' | 'isochronous';
}

export interface WebUSBAlternateLike {
  interfaceClass: number;
  interfaceSubclass: number;
  interfaceProtocol: number;
  endpoints: WebUSBEndpointLike[];
}

export interface WebUSBInterfaceLike {
  interfaceNumber: number;
  alternate: WebUSBAlternateLike;
  alternates: WebUSBAlternateLike[];
}

export interface WebUSBDeviceLike {
  vendorId: number;
  productId: number;
  productName?: string;
  manufacturerName?: string;
  serialNumber?: string;
  opened: boolean;
  configuration?: {
    configurationValue: number;
    interfaces: WebUSBInterfaceLike[];
  };
  configurations: Array<{
    configurationValue: number;
    interfaces: WebUSBInterfaceLike[];
  }>;
  open: () => Promise<void>;
  close: () => Promise<void>;
  selectConfiguration: (configurationValue: number) => Promise<void>;
  claimInterface: (interfaceNumber: number) => Promise<void>;
  releaseInterface: (interfaceNumber: number) => Promise<void>;
  transferOut: (endpointNumber: number, data: BufferSource) => Promise<{ status: string; bytesWritten: number }>;
  transferIn: (endpointNumber: number, length: number) => Promise<{ status: string; data?: DataView }>;
}

export interface RealUsbConnection {
  device: WebUSBDeviceLike;
  protocol: 'FASTBOOT' | 'MTK_BROM' | 'QUALCOMM_EDL' | 'ADB_OR_MTP' | 'UNKNOWN';
  interfaceNumber: number;
  epIn: number;
  epOut: number;
  vidHex: string;
  pidHex: string;
  label: string;
}

const MTK_HW_CODES: Record<number, string> = {
  0x0321: 'MT6735',
  0x0335: 'MT6737M',
  0x0551: 'MT6757 (Helio P20)',
  0x0690: 'MT6763 (Helio P23)',
  0x0699: 'MT6739',
  0x0707: 'MT6768 (Helio G85 / G80 / P65)',
  0x0717: 'MT6761 (Helio A22)',
  0x0766: 'MT6765 (Helio P35 / G35 / G25)',
  0x0788: 'MT6771 (Helio P60 / P70)',
  0x0813: 'MT6785 (Helio G90T / G95)',
  0x0816: 'MT6779 (Helio P90)',
  0x0886: 'MT6877 (Dimensity 900 / 1080)',
  0x0950: 'MT6853 (Dimensity 720 / 800U)',
  0x0989: 'MT6833 (Dimensity 700 / 810)',
  0x0996: 'MT6873 (Dimensity 820)',
  0x1066: 'MT6781 (Helio G96)',
  0x1208: 'MT6789 (Helio G99)'
};

function findBulkInterface(
  device: WebUSBDeviceLike,
  preferFastboot: boolean
): { ifaceNum: number; epIn: number; epOut: number; isFastboot: boolean } | null {
  const cfg = device.configuration || device.configurations[0];
  if (!cfg) return null;

  // Pass 1: Look specifically for Android Fastboot (Class 0xFF, Subclass 0x42, Protocol 0x03)
  if (preferFastboot) {
    for (const iface of cfg.interfaces) {
      const alt = iface.alternate || iface.alternates[0];
      if (!alt) continue;
      if (alt.interfaceClass === 0xff && alt.interfaceSubclass === 0x42 && alt.interfaceProtocol === 0x03) {
        const epIn = alt.endpoints.find((e) => e.direction === 'in' && e.type === 'bulk');
        const epOut = alt.endpoints.find((e) => e.direction === 'out' && e.type === 'bulk');
        if (epIn && epOut) {
          return { ifaceNum: iface.interfaceNumber, epIn: epIn.endpointNumber, epOut: epOut.endpointNumber, isFastboot: true };
        }
      }
    }
  }

  // Pass 2: Any interface with both Bulk IN and Bulk OUT (BROM CDC Data, Qualcomm EDL 9008, etc.)
  for (const iface of cfg.interfaces) {
    const alt = iface.alternate || iface.alternates[0];
    if (!alt) continue;
    const epIn = alt.endpoints.find((e) => e.direction === 'in' && e.type === 'bulk');
    const epOut = alt.endpoints.find((e) => e.direction === 'out' && e.type === 'bulk');
    if (epIn && epOut) {
      return {
        ifaceNum: iface.interfaceNumber,
        epIn: epIn.endpointNumber,
        epOut: epOut.endpointNumber,
        isFastboot: alt.interfaceClass === 0xff && alt.interfaceSubclass === 0x42 && alt.interfaceProtocol === 0x03
      };
    }
  }

  return null;
}

export function isWebUsbSupported(): boolean {
  return typeof navigator !== 'undefined' && 'usb' in navigator;
}

export async function requestAndOpenRealUsbDevice(): Promise<RealUsbConnection> {
  const nav = navigator as unknown as {
    usb?: {
      requestDevice: (opts: { filters: unknown[] }) => Promise<WebUSBDeviceLike>;
    };
  };

  if (!nav.usb) {
    throw new Error('เบราว์เซอร์นี้ไม่รองรับ WebUSB API (ต้องใช้ Google Chrome หรือ Edge)');
  }

  // Request with broad Android / Qualcomm / MTK / Samsung / Fastboot filters + fallback all
  const device = await nav.usb.requestDevice({
    filters: [
      { classCode: 0xff, subclassCode: 0x42, protocolCode: 0x03 }, // Fastboot
      { vendorId: 0x18d1 }, // Google / Pixel / Generic Fastboot
      { vendorId: 0x0e8d }, // MediaTek BROM / Preloader
      { vendorId: 0x05c6 }, // Qualcomm EDL 9008 / Diag
      { vendorId: 0x04e8 }, // Samsung
      { vendorId: 0x2717 }, // Xiaomi / Redmi / POCO
      { vendorId: 0x22d9 }, // OPPO / Realme / OnePlus
      { vendorId: 0x2d95 }, // Vivo
      { vendorId: 0x2a70 }, // OnePlus
      { vendorId: 0x1782 }, // Unisoc / Spreadtrum
      { vendorId: 0x12d1 }  // Huawei / Honor
    ]
  });

  if (!device.opened) {
    await device.open();
  }
  if (!device.configuration && device.configurations.length > 0) {
    await device.selectConfiguration(device.configurations[0].configurationValue);
  }

  const bulk = findBulkInterface(device, true);
  let protocol: RealUsbConnection['protocol'] = 'UNKNOWN';
  let ifaceNum = 0;
  let epIn = 1;
  let epOut = 1;

  if (bulk) {
    ifaceNum = bulk.ifaceNum;
    epIn = bulk.epIn;
    epOut = bulk.epOut;
    try {
      await device.claimInterface(ifaceNum);
    } catch {
      // Some OS drivers hold interface; we still return metadata so user sees VID/PID
    }

    if (bulk.isFastboot) {
      protocol = 'FASTBOOT';
    } else if (device.vendorId === 0x0e8d && (device.productId === 0x0003 || device.productId === 0x2000)) {
      protocol = 'MTK_BROM';
    } else if (device.vendorId === 0x05c6 && device.productId === 0x9008) {
      protocol = 'QUALCOMM_EDL';
    } else {
      protocol = 'ADB_OR_MTP';
    }
  }

  const vidHex = '0x' + device.vendorId.toString(16).padStart(4, '0').toUpperCase();
  const pidHex = '0x' + device.productId.toString(16).padStart(4, '0').toUpperCase();

  const label =
    protocol === 'FASTBOOT'
      ? `Android Fastboot (${device.productName || vidHex})`
      : protocol === 'MTK_BROM'
      ? `MediaTek BROM / Preloader (${vidHex}:${pidHex})`
      : protocol === 'QUALCOMM_EDL'
      ? `Qualcomm EDL 9008 (${vidHex}:${pidHex})`
      : `${device.productName || 'Android USB Device'} (${vidHex}:${pidHex})`;

  return {
    device,
    protocol,
    interfaceNumber: ifaceNum,
    epIn,
    epOut,
    vidHex,
    pidHex,
    label
  };
}

/**
 * Send a genuine Fastboot ASCII command over USB Bulk OUT and read all INFO/OKAY/FAIL packets over Bulk IN
 */
export async function sendFastbootCommand(
  conn: RealUsbConnection,
  command: string
): Promise<{ ok: boolean; status: string; infoLines: string[]; responseText: string }> {
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  await conn.device.transferOut(conn.epOut, encoder.encode(command));

  const infoLines: string[] = [];
  for (let i = 0; i < 32; i++) {
    const res = await conn.device.transferIn(conn.epIn, 64);
    if (!res.data || res.data.byteLength < 4) {
      return { ok: false, status: 'EMPTY', infoLines, responseText: 'No response from bootloader' };
    }
    const packet = decoder.decode(res.data);
    const prefix = packet.slice(0, 4);
    const payload = packet.slice(4).replace(/\0+$/, '');

    if (prefix === 'INFO') {
      infoLines.push(payload);
      continue;
    }
    if (prefix === 'OKAY') {
      return { ok: true, status: 'OKAY', infoLines, responseText: payload };
    }
    if (prefix === 'FAIL') {
      return { ok: false, status: 'FAIL', infoLines, responseText: payload };
    }
    return { ok: false, status: prefix, infoLines, responseText: payload };
  }

  return { ok: false, status: 'TIMEOUT', infoLines, responseText: 'Exceeded packet read limit' };
}

/**
 * Execute genuine MediaTek BROM 4-byte Handshake (0xA0 -> 0x5F, 0x0A -> 0xF5, 0x50 -> 0xAF, 0x05 -> 0xFA)
 * and query real Hardware SoC Code (0xFD) + Target Security Config (0xD8)
 */
export async function executeRealMtkBromHandshake(
  conn: RealUsbConnection
): Promise<{
  success: boolean;
  hwCodeHex?: string;
  chipName?: string;
  sbcEnabled?: boolean;
  slaEnabled?: boolean;
  daaEnabled?: boolean;
  logs: string[];
}> {
  const logs: string[] = [];
  const startSeq = [0xa0, 0x0a, 0x50, 0x05];

  logs.push(`BROM Handshake   : Sending 0xA0 0x0A 0x50 0x05 to ${conn.vidHex}:${conn.pidHex}...`);
  for (const byteVal of startSeq) {
    await conn.device.transferOut(conn.epOut, new Uint8Array([byteVal]));
    const resp = await conn.device.transferIn(conn.epIn, 64);
    const echo = resp.data && resp.data.byteLength > 0 ? resp.data.getUint8(0) : -1;
    const expected = (~byteVal) & 0xff;
    if (echo !== expected) {
      logs.push(`BROM Sync Notice : Sent 0x${byteVal.toString(16).toUpperCase()}, got 0x${echo >= 0 ? echo.toString(16).toUpperCase() : 'NONE'} (Expected 0x${expected.toString(16).toUpperCase()})`);
      return { success: false, logs };
    }
  }
  logs.push('BROM Handshake   : Sync OK (0x5F 0xF5 0xAF 0xFA Verified!)');

  // Send GET_HW_CODE (0xFD)
  await conn.device.transferOut(conn.epOut, new Uint8Array([0xfd]));
  const hwResp = await conn.device.transferIn(conn.epIn, 64);
  let hwCode = 0;
  if (hwResp.data && hwResp.data.byteLength >= 3) {
    hwCode = hwResp.data.getUint16(1, false);
  }
  const hwCodeHex = '0x' + hwCode.toString(16).padStart(4, '0').toUpperCase();
  const chipName = MTK_HW_CODES[hwCode] || `MediaTek SoC (${hwCodeHex})`;
  logs.push(`GET_HW_CODE      : ${hwCodeHex} -> ${chipName}`);

  // Send GET_TARGET_CONFIG (0xD8)
  await conn.device.transferOut(conn.epOut, new Uint8Array([0xd8]));
  const cfgResp = await conn.device.transferIn(conn.epIn, 64);
  let flags = 0;
  if (cfgResp.data && cfgResp.data.byteLength >= 5) {
    flags = cfgResp.data.getUint32(1, false);
  }
  const sbcEnabled = Boolean(flags & 0x01);
  const slaEnabled = Boolean(flags & 0x02);
  const daaEnabled = Boolean(flags & 0x04);
  logs.push(`TARGET_CONFIG    : SBC=${sbcEnabled ? 'ON' : 'OFF'} | SLA=${slaEnabled ? 'ON' : 'OFF'} | DAA=${daaEnabled ? 'ON' : 'OFF'}`);

  return { success: true, hwCodeHex, chipName, sbcEnabled, slaEnabled, daaEnabled, logs };
}

/**
 * Execute genuine Qualcomm Sahara EDL 9008 Hello Handshake and query Chip Serial Number
 */
export async function executeRealQualcommSaharaProbe(
  conn: RealUsbConnection
): Promise<{ success: boolean; saharaVersion?: number; chipSerialHex?: string; logs: string[] }> {
  const logs: string[] = [];
  logs.push(`Sahara Probe     : Listening for 48-byte HELLO packet on ${conn.vidHex}:${conn.pidHex}...`);

  const helloIn = await conn.device.transferIn(conn.epIn, 64);
  if (!helloIn.data || helloIn.data.byteLength < 16) {
    logs.push('Sahara Error     : No HELLO packet received (ลองจัมพ์ EDL 9008 ใหม่แล้วกดทันทีภายใน 5 วินาที)');
    return { success: false, logs };
  }

  const cmd = helloIn.data.getUint32(0, true);
  const version = helloIn.data.getUint32(8, true);
  if (cmd !== 0x01) {
    logs.push(`Sahara Notice    : Received packet cmd=0x${cmd.toString(16)} (Device may already be in Firehose XML mode)`);
    return { success: false, logs };
  }

  logs.push(`Sahara HELLO     : Detected Sahara Protocol v${version} — Switching to Command Mode (0x03)...`);

  // Build 48-byte Sahara Hello Response (cmd=0x02, len=48, ver=2, minVer=1, status=0, mode=0x03 Command)
  const respBuf = new ArrayBuffer(48);
  const view = new DataView(respBuf);
  view.setUint32(0, 0x02, true);
  view.setUint32(4, 48, true);
  view.setUint32(8, 2, true);
  view.setUint32(12, 1, true);
  view.setUint32(16, 0, true);
  view.setUint32(20, 0x03, true); // Command Mode
  await conn.device.transferOut(conn.epOut, respBuf);

  // Read Command Ready (cmd=0x0B)
  await conn.device.transferIn(conn.epIn, 64);

  // Request Chip Serial Number (Execute cmd=0x0D, clientCmd=0x01)
  const execBuf = new ArrayBuffer(12);
  const execView = new DataView(execBuf);
  execView.setUint32(0, 0x0d, true);
  execView.setUint32(4, 12, true);
  execView.setUint32(8, 0x01, true);
  await conn.device.transferOut(conn.epOut, execBuf);

  const serialResp = await conn.device.transferIn(conn.epIn, 64);
  let chipSerialHex = 'UNKNOWN';
  if (serialResp.data && serialResp.data.byteLength >= 16) {
    const rawSerial = serialResp.data.getUint32(12, true);
    chipSerialHex = '0x' + rawSerial.toString(16).padStart(8, '0').toUpperCase();
  }

  logs.push(`Qualcomm MSM     : Chip Serial Number = ${chipSerialHex}`);
  return { success: true, saharaVersion: version, chipSerialHex, logs };
}
