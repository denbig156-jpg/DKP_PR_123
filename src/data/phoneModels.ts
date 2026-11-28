export interface BrandMeta {
  id: string;
  name: string;
  officialCount: number;
  summaryThai: string;
}

export const BRAND_CATALOG: BrandMeta[] = [
  { id: 'ALL', name: 'ALL BRANDS', officialCount: 3501, summaryThai: 'ค้นหารุ่นที่รองรับทั้งหมด 3,501 รุ่น จาก 31 แบรนด์ชั้นนำทั่วโลก' },
  { id: 'SAMSUNG', name: 'SAMSUNG', officialCount: 515, summaryThai: 'FRP Bypass (*#0*# / EDL / BROM), Factory Reset, Knox Guard (KG), Odin Flash' },
  { id: 'OPPO', name: 'OPPO', officialCount: 277, summaryThai: 'Erase FRP, Factory Reset, Auth Flash, Skip PBL, Remove Demo, Oppo Snap8Gen2/Elite' },
  { id: 'HUAWEI', name: 'HUAWEI', officialCount: 236, summaryThai: 'Qualcomm EDL & Kirin USB 1.0, Huawei ID Remove, Erase FRP, Factory Reset' },
  { id: 'VIVO', name: 'VIVO', officialCount: 225, summaryThai: 'Preloader to BROM, Demo Remove, Vivo ID Reset, Firehose Auth Bypass' },
  { id: 'XIAOMI', name: 'XIAOMI', officialCount: 212, summaryThai: 'Reset Mi Cloud, Disable OTA, EDL No-Auth Firehose, Fastboot to EDL, Sideload FRP' },
  { id: 'ZTE', name: 'ZTE', officialCount: 204, summaryThai: 'Unisoc & Qualcomm Diag Mode, Erase FRP, Factory Reset, Write Firmware' },
  { id: 'REALME', name: 'REALME', officialCount: 183, summaryThai: 'MTK / Snapdragon / Unisoc FDL, Erase FRP, Factory Reset, Remove Demo' },
  { id: 'TECNO', name: 'TECNO', officialCount: 175, summaryThai: 'Transsion Auth Bypass, MDM / PayJoy Lock Remove, Erase FRP, Meta IMEI' },
  { id: 'LENOVO', name: 'LENOVO', officialCount: 135, summaryThai: 'Qualcomm EDL 9008 & MTK BROM, Erase FRP, Factory Reset, Calibration Backup' },
  { id: 'INFINIX', name: 'INFINIX', officialCount: 129, summaryThai: 'Helio G88/G99 Preloader V6, MDM Bypass, Erase FRP, Safe Format' },
  { id: 'ITEL', name: 'ITEL', officialCount: 126, summaryThai: 'Unisoc SC9863A / T606 FDL1 & FDL2, Erase FRP, Factory Reset, NV Repair' },
  { id: 'APPLE', name: 'APPLE (A12/A13)', officialCount: 11, summaryThai: 'Boot Ramdisk (iPhone 11 / XS / XR / SE2 / iPad) — Backup/Restore Passcode, Read Account' },
  { id: 'LG', name: 'LG', officialCount: 78, summaryThai: 'Download Mode & Qualcomm EDL 9008, Erase FRP, Screen Lock Reset' },
  { id: 'NOKIA', name: 'NOKIA', officialCount: 77, summaryThai: 'Fastboot & EDL TestPoint, Erase FRP, Factory Reset, Unlock Bootloader' },
  { id: 'MOTOROLA', name: 'MOTOROLA', officialCount: 58, summaryThai: 'Fastboot Mode, Meta Mode & EDL, Erase FRP, Factory Reset, MDM Remove' },
  { id: 'TCL', name: 'TCL', officialCount: 54, summaryThai: 'MTK BROM & Preloader, Erase FRP, Factory Reset, Auth Flash' },
  { id: 'ONEPLUS', name: 'ONEPLUS', officialCount: 53, summaryThai: 'Qualcomm EDL 9008 Firehose, Skip PBL, Erase FRP, Factory Reset, Wipe EFS' },
  { id: 'ASUS', name: 'ASUS', officialCount: 50, summaryThai: 'ROG & ZenFone EDL / Fastboot, Erase FRP, Raw Firmware Flash' },
  { id: 'HISENSE', name: 'HISENSE', officialCount: 44, summaryThai: 'Unisoc & Qualcomm Loader, Erase FRP, Factory Reset' },
  { id: 'OUKITEL', name: 'OUKITEL', officialCount: 44, summaryThai: 'MTK All-In-One DA, Erase FRP, Factory Reset, Backup NVRAM' },
  { id: 'UMIDIGI', name: 'UMIDIGI', officialCount: 42, summaryThai: 'MTK Helio Series BROM, Erase FRP, Factory Reset, Write IMEI' },
  { id: 'WIKO', name: 'WIKO', officialCount: 40, summaryThai: 'MTK & Unisoc Diag, Erase FRP, Factory Reset' },
  { id: 'ALCATEL', name: 'ALCATEL', officialCount: 37, summaryThai: 'MTK BROM & Qualcomm EDL, Erase FRP, Factory Reset' },
  { id: 'MEIZU', name: 'MEIZU', officialCount: 33, summaryThai: 'Flyme Account Remove, Erase FRP, Factory Reset, Auth Flash' },
  { id: 'MOBIISTAR', name: 'MOBIISTAR', officialCount: 32, summaryThai: 'MTK & SPD Loader, Erase FRP, Factory Reset' },
  { id: 'ULEFONE', name: 'ULEFONE', officialCount: 30, summaryThai: 'MTK Rugged Series BROM, Erase FRP, Factory Reset' },
  { id: 'MASSTEL', name: 'MASSTEL', officialCount: 27, summaryThai: 'SPD / Unisoc FDL, Erase FRP, Factory Reset' },
  { id: 'CUBOT', name: 'CUBOT', officialCount: 24, summaryThai: 'MTK BROM & Preloader, Erase FRP, Factory Reset' },
  { id: 'HISILICON', name: 'HISILICON', officialCount: 23, summaryThai: 'Kirin 659 / 710 / 960 / 970 / 980 USB 1.0 Com Port Bootloader & FRP' },
  { id: 'MOBELL', name: 'MOBELL', officialCount: 22, summaryThai: 'MTK & SPD Series, Erase FRP, Factory Reset' },
  { id: 'MICROMAX', name: 'MICROMAX', officialCount: 21, summaryThai: 'MTK & Unisoc Series, Erase FRP, Factory Reset' }
];

export interface PhoneModelEntry {
  id: string;
  brand: string;
  name: string;
  marketingName: string;
  codename: string;
  soc: string;
  arch: 'MTK' | 'QUALCOMM' | 'EXYNOS' | 'UNISOC' | 'KIRIN' | 'APPLE';
  storageType: 'eMMC 5.1' | 'UFS 2.2' | 'UFS 3.1' | 'UFS 4.0' | 'NVMe (Apple)';
  connModes: ('BROM' | 'PRELOADER' | 'EDL 9008' | 'FASTBOOT' | 'MTP/ADB' | 'ODIN' | 'ESP32-ISP' | 'PWND-RAMDISK' | 'USB 1.0')[];
  daOrLoader: string;
  securityPatch: string;
  testPointNote: string;
  supportedOps: string[];
}

// Helper to create rich model entries quickly and accurately
function createModel(
  id: string,
  brand: string,
  name: string,
  codename: string,
  soc: string,
  supportedOps: string[],
  customNote?: string
): PhoneModelEntry {
  const upperSoc = soc.toUpperCase();
  let arch: PhoneModelEntry['arch'] = 'QUALCOMM';
  if (upperSoc.includes('MT') || upperSoc.includes('HELIO') || upperSoc.includes('DIMENSITY')) arch = 'MTK';
  else if (upperSoc.includes('EXYNOS')) arch = 'EXYNOS';
  else if (upperSoc.includes('UNISOC') || upperSoc.includes('SC') || upperSoc.includes('T6') || upperSoc.includes('T8')) arch = 'UNISOC';
  else if (upperSoc.includes('KIRIN')) arch = 'KIRIN';
  else if (upperSoc.includes('APPLE') || upperSoc.includes('BIONIC')) arch = 'APPLE';

  const isUfs =
    name.includes('UFS') ||
    upperSoc.includes('855') ||
    upperSoc.includes('865') ||
    upperSoc.includes('870') ||
    upperSoc.includes('778') ||
    upperSoc.includes('695') ||
    upperSoc.includes('GEN') ||
    upperSoc.includes('ELITE') ||
    upperSoc.includes('DIMENSITY');

  const storageType: PhoneModelEntry['storageType'] =
    arch === 'APPLE' ? 'NVMe (Apple)' : isUfs ? 'UFS 3.1' : 'eMMC 5.1';

  const connModes: PhoneModelEntry['connModes'] =
    arch === 'APPLE'
      ? ['PWND-RAMDISK']
      : arch === 'KIRIN'
      ? ['USB 1.0', 'FASTBOOT', 'ESP32-ISP']
      : arch === 'MTK'
      ? ['BROM', 'PRELOADER', 'MTP/ADB', 'ESP32-ISP']
      : arch === 'QUALCOMM'
      ? ['EDL 9008', 'FASTBOOT', 'MTP/ADB', 'ESP32-ISP']
      : ['BROM', 'ODIN', 'MTP/ADB', 'ESP32-ISP'];

  const daOrLoader =
    arch === 'APPLE'
      ? 'Apple_A12_A13_Ramdisk_USBLiter8_RP2350.dmg'
      : arch === 'MTK'
      ? `MTK_AllInOne_DA_${soc.replace(/\s+/g, '_')}.bin`
      : arch === 'QUALCOMM'
      ? `prog_firehose_${soc.replace(/\s+/g, '_').toLowerCase()}_ddr.elf`
      : arch === 'KIRIN'
      ? `HiSilicon_${soc.replace(/\s+/g, '_')}_usb1_loader.bin`
      : `SPRD_${soc.replace(/\s+/g, '_')}_fdl1_fdl2.bin`;

  const defaultNote =
    arch === 'APPLE'
      ? 'ต้องเชื่อมต่อผ่านอุปกรณ์ PWND (USBLiter8 ชิป RP2350 USB-A) พร้อมโหลดไฟล์ Boot Ramdisk ที่ตรงรุ่น'
      : arch === 'MTK'
      ? 'ปิดเครื่องสนิท กดปุ่มเพิ่มเสียง + ลดเสียงค้างไว้แล้วเสียบสาย USB (หรือจัมพ์จุด TestPoint / เชื่อม ESP32 ISP กรณีพอร์ต USB เสีย)'
      : arch === 'QUALCOMM'
      ? 'เข้าโหมด Qualcomm HS-USB QDLoader 9008 โดยจัมพ์จุด EDL TestPoint 2 จุดบนเมนบอร์ด หรือใช้สาย EDL V2 (รองรับ Skip PBL ในรุ่นใหม่)'
      : 'เข้าโหมดซ่อมผ่าน TestPoint หรือกดปุ่มลดเสียงค้างไว้ขณะเสียบสาย USB';

  return {
    id,
    brand,
    name,
    marketingName: name,
    codename,
    soc,
    arch,
    storageType,
    connModes,
    daOrLoader,
    securityPatch: '2026.09 Official Database',
    testPointNote: customNote || defaultNote,
    supportedOps
  };
}

export const PHONE_MODELS_DB: PhoneModelEntry[] = [
  // ============================================================================
  // OPPO (Full authentic list from user specification)
  // ============================================================================
  createModel('oppo-a37fw', 'OPPO', 'Oppo A37fw', 'Neo 9', 'Snapdragon 410 (MSM8916)', ['Erase FRP', 'Factory Reset', 'Auth Flash']),
  createModel('oppo-f1f', 'OPPO', 'Oppo F1f/F1w', 'Oppo F1-F1W', 'Snapdragon 616', ['Erase FRP', 'Factory Reset']),
  createModel('oppo-mirror5', 'OPPO', 'Oppo Mirror 5', 'A51W', 'Snapdragon 410 (MSM8916)', ['Erase FRP', 'Factory Reset']),
  createModel('oppo-a53-2016', 'OPPO', 'Oppo A53 [2016]', '2016', 'Snapdragon 616', ['Erase FRP', 'Factory Reset']),
  createModel('oppo-a57', 'OPPO', 'Oppo A57 - F3 Lite', 'CPH1701', 'Snapdragon 435', ['Erase FRP', 'Factory Reset', 'Auth Flash']),
  createModel('oppo-r9s', 'OPPO', 'Oppo R9s', 'CPH1607', 'Snapdragon 625', ['Erase FRP', 'Factory Reset', 'Auth Flash']),
  createModel('oppo-r9s-plus', 'OPPO', 'Oppo R9S Plus', 'CPH1611', 'Snapdragon 653', ['Erase FRP', 'Factory Reset', 'Auth Flash']),
  createModel('oppo-r7f', 'OPPO', 'Oppo R7f', 'R7fw', 'Snapdragon 615', ['Erase FRP', 'Factory Reset']),
  createModel('oppo-a83', 'OPPO', 'Oppo A83 [TestPoint]', 'CPH1729', 'MT6763', ['Erase FRP', 'Testpoint Flash', 'Auth Flash', 'Factory Reset 3', 'Safe Format', 'Wipe EFS']),
  createModel('oppo-f5', 'OPPO', 'Oppo F5 | Youth [Testpoint]', 'CPH1723 | CPH1725 / CPH1727', 'MT6763', ['Erase FRP', 'Testpoint Flash', 'Auth Flash', 'Factory Reset 3', 'Safe Format', 'Wipe EFS', 'Testpoint']),
  createModel('oppo-f3-plus', 'OPPO', 'Oppo F3 Plus', 'CPH1613 | CPH1611', 'Snapdragon 652', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Wipe EFS']),
  createModel('oppo-a39', 'OPPO', 'Oppo A39', 'CPH1605', 'MT6750', ['Erase FRP', 'Auth Flash', 'Factory Reset 2', 'Safe Format', 'Wipe EFS']),
  createModel('oppo-a71', 'OPPO', 'Oppo A71', 'CPH1717', 'MT6750', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'MTK Meta', 'Wipe EFS']),
  createModel('oppo-f1-plus', 'OPPO', 'Oppo F1 Plus', 'X9009', 'MT6755', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Factory Reset 3', 'Safe Format', 'Wipe EFS']),
  createModel('oppo-renoz', 'OPPO', 'Oppo Reno Z', 'CPH1979 | PCDM10', 'MT6779V', ['Erase FRP', 'Auth Flash', 'Factory Reset 3', 'MTK Bypass', 'Wipe EFS', 'Remove Demo 3']),
  createModel('oppo-a3', 'OPPO', 'Oppo A3', 'PADT00 | PADM00', 'MT6771', ['Erase FRP', 'Testpoint Flash', 'Auth Flash', 'Factory Reset 2', 'MTK Bypass', 'Wipe EFS']),
  createModel('oppo-f15', 'OPPO', 'Oppo F15', 'CPH2001', 'MT6771', ['Erase FRP', 'Auth Flash', 'Factory Reset 3', 'MTK Bypass', 'Wipe EFS', 'Remove Demo 3']),
  createModel('oppo-f7', 'OPPO', 'Oppo F7 | Youth [Testpoint]', 'CPH1859 | CPH1819 | CPH1821', 'MT6771', ['Erase FRP', 'Testpoint Flash', 'Auth Flash', 'Factory Reset 2', 'Safe Format 3', 'MTK Bypass', 'Wipe EFS', 'Repair Baseband']),
  createModel('oppo-a7n', 'OPPO', 'Oppo A7N', 'PCDM00 | PCDT00', 'MT6765', ['Erase FRP', 'Auth Flash', 'Factory Reset 2', 'MTK Bypass', 'Wipe EFS']),
  createModel('oppo-r9-plus', 'OPPO', 'Oppo R9 Plus', 'X9079', 'Snapdragon 652', ['Erase FRP', 'Factory Reset', 'Auth Flash']),
  createModel('oppo-r7s-plus', 'OPPO', 'Oppo R7s Plus', 'R7s_Plus', 'Snapdragon 615', ['Erase FRP', 'Factory Reset', 'Auth Flash']),
  createModel('oppo-r7sm', 'OPPO', 'Oppo R7sm', 'R7sm', 'Snapdragon 615', ['Erase FRP', 'Factory Reset', 'Auth Flash']),
  createModel('oppo-reno6-4g', 'OPPO', 'Oppo Reno6 4G', 'CPH2235', 'Snapdragon 720G', ['Erase FRP', 'Auth Flash', 'Remove Demo', 'Factory Reset 7', 'Skip PBL']),
  createModel('oppo-reno4-4g', 'OPPO', 'Oppo Reno4 4G', 'CPH2113', 'Snapdragon 720G', ['Erase FRP', 'Auth Flash', 'Remove Demo', 'Factory Reset 7', 'Skip PBL']),
  createModel('oppo-reno5-4g', 'OPPO', 'Oppo Reno5 4G', 'CPH2159', 'Snapdragon 720G', ['Erase FRP', 'Auth Flash', 'Factory Reset 3', 'Remove Demo', 'Skip PBL']),
  createModel('oppo-reno4-pro-4g', 'OPPO', 'Oppo Reno4 Pro 4G', 'CPH2109', 'Snapdragon 720G', ['Erase FRP', 'Auth Flash', 'Remove Demo', 'Factory Reset 7']),
  createModel('oppo-f1s', 'OPPO', 'Oppo F1s', 'CPH1601', 'MT6750', ['Erase FRP', 'Factory Reset 7', 'Repair Baseband']),
  createModel('oppo-reno-10x', 'OPPO', 'Oppo Reno 10X Zoom', 'PCCM00 | PCCT00 | CPH1919', 'Snapdragon 855', ['Erase FRP', 'Auth Flash', 'Factory Reset 3', 'Remove Demo', 'Skip PBL']),
  createModel('oppo-reno-5g', 'OPPO', 'Oppo Reno 5G', 'CPH1921', 'Snapdragon 855', ['Erase FRP', 'Auth Flash', 'Factory Reset 3', 'Remove Demo', 'Skip PBL']),
  createModel('oppo-reno-ace', 'OPPO', 'Oppo Reno Ace', 'PCLM1 | PCLT10', 'Snapdragon 855', ['Erase FRP', 'Auth Flash', 'Factory Reset 3', 'Remove Demo', 'Skip PBL']),
  createModel('oppo-reno6-pro-5g', 'OPPO', 'Oppo Reno6 Pro 5G', 'CPH2247', 'Snapdragon 870 5G', ['Erase FRP', 'Auth Flash', 'Factory Reset 3', 'Skip PBL']),
  createModel('oppo-reno6-pro-plus', 'OPPO', 'Oppo Reno6 Pro Plus 5G', 'PENM00', 'Snapdragon 870 5G', ['Erase FRP', 'Auth Flash', 'Factory Reset 3', 'Skip PBL']),
  createModel('oppo-find-x3', 'OPPO', 'Oppo Find X3', 'PEDM00', 'Snapdragon 870 5G', ['Erase FRP', 'Auth Flash', 'Factory Reset 3', 'Skip PBL']),
  createModel('oppo-reno7-5g', 'OPPO', 'Oppo Reno7 5G', 'PFJM10', 'Snapdragon 778G 5G', ['Erase FRP', 'Auth Flash', 'Remove Demo', 'Factory Reset 7', 'Skip PBL']),
  createModel('oppo-k9s', 'OPPO', 'Oppo K9s', 'PERM10', 'Snapdragon 778G 5G', ['Erase FRP', 'Auth Flash', 'Remove Demo', 'Factory Reset 7']),
  createModel('oppo-reno9', 'OPPO', 'Oppo Reno9', 'PHM110', 'Snapdragon 778G 5G', ['Erase FRP', 'Auth Flash', 'Remove Demo', 'Factory Reset 7', 'Skip PBL']),
  createModel('oppo-reno10', 'OPPO', 'Oppo Reno10', 'PHW110', 'Snapdragon 778G 5G', ['Erase FRP', 'Auth Flash', 'Remove Demo', 'Factory Reset 7', 'Skip PBL']),
  createModel('oppo-reno10-pro', 'OPPO', 'Oppo Reno10 Pro 5G', 'CPH2525', 'Snapdragon 778G 5G', ['Erase FRP', 'Auth Flash', 'Remove Demo', 'Factory Reset 7', 'Skip PBL']),
  createModel('oppo-find-x6-pro', 'OPPO', 'Oppo Find X6 Pro 5G', 'PGEM110 | PGEM10', 'Snapdragon 8 Gen 2', ['Erase FRP', 'Auth Flash', 'Factory Reset 3', 'Skip PBL', 'Oppo Snap8Gen2']),
  createModel('oppo-find-n3', 'OPPO', 'Oppo Find N3 5G', 'CPH2499 | PHN110', 'Snapdragon 8 Gen 2', ['Erase FRP', 'Auth Flash', 'Factory Reset 3', 'Skip PBL', 'Oppo Snap8Gen2']),
  createModel('oppo-find-x2', 'OPPO', 'Oppo Find X2', 'CPH2023 | PDEM10', 'Snapdragon 865 5G', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Skip PBL']),
  createModel('oppo-find-x2-pro', 'OPPO', 'Oppo Find X2 Pro', 'CPH2025 | PDEM30 | OPG01', 'Snapdragon 865 5G', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Skip PBL']),
  createModel('oppo-find-x3-neo', 'OPPO', 'Oppo Find X3 Neo', 'CPH2207', 'Snapdragon 865 5G', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Skip PBL']),
  createModel('oppo-k11-5g', 'OPPO', 'Oppo K11 5G', 'PJC110', 'Snapdragon 782G', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Skip PBL']),
  createModel('oppo-a3s', 'OPPO', 'Oppo A3s', 'CPH1803 | CPH1805 / CPH1853', 'Snapdragon 450', ['Erase FRP', 'Factory Reset', 'Auth Flash']),
  createModel('oppo-a7', 'OPPO', 'Oppo A7', 'CPH1901 | CPH1903 | CPH1905 | PBFM00', 'Snapdragon 450', ['Erase FRP', 'Factory Reset', 'Auth Flash']),
  createModel('oppo-a5', 'OPPO', 'Oppo A5 / A5s', 'CPH1809 / CPH1909 / PBAM00', 'Snapdragon 450', ['Erase FRP', 'Factory Reset', 'Auth Flash']),
  createModel('oppo-r15-neo', 'OPPO', 'Oppo R15 Neo', 'CPH1851', 'Snapdragon 450', ['Erase FRP', 'Factory Reset', 'Auth Flash']),
  createModel('oppo-a5-2020-ufs', 'OPPO', 'Oppo A5 2020 [UFS]', 'CPH1959/CPH1933/CPH1935/CPH1943', 'Snapdragon 665', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Oppo Snap8Gen2']),
  createModel('oppo-k3', 'OPPO', 'Oppo K3', 'CPH1955/PCGM00/PCGT00', 'Snapdragon 710', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Skip PBL']),
  createModel('oppo-a9-2020-ufs', 'OPPO', 'Oppo A9 2020 [UFS]', 'CPH1937/CPH1939/CPH1941', 'Snapdragon 665', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Oppo Snap8Gen2']),
  createModel('oppo-a52', 'OPPO', 'Oppo A52 / A72 / A92', 'CPH2061 / CPH2067 / CPH2059', 'Snapdragon 665', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Oppo Snap8Gen2']),
  createModel('oppo-a11-ufs', 'OPPO', 'Oppo A11 / A11N / A11X [UFS]', 'PCHM10/PCHT10/PCHM30', 'Snapdragon 665', ['Erase FRP', 'Factory Reset', 'Auth Flash']),
  createModel('oppo-a5-2020-emmc', 'OPPO', 'Oppo A5 2020 / A9 2020 [EMMC]', 'CPH1931 / CPH1937', 'Snapdragon 665', ['Erase FRP', 'Factory Reset', 'Auth Flash']),
  createModel('oppo-reno3-a', 'OPPO', 'Oppo Reno3 A', 'A002OP', 'Snapdragon 665', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Beta Test']),
  createModel('oppo-reno-a', 'OPPO', 'Oppo Reno A / Reno', 'CPH1983 / PCAM00 / CPH1917', 'Snapdragon 710', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Skip PBL']),
  createModel('oppo-r17-pro', 'OPPO', 'Oppo RX17 Pro / R17 Pro', 'CPH1877 / PBDM00 / PBDT00', 'Snapdragon 710', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Skip PBL']),
  createModel('oppo-r17', 'OPPO', 'Oppo R17', 'CPH1879', 'Snapdragon 670', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Skip PBL']),
  createModel('oppo-reno8-lite', 'OPPO', 'Oppo Reno8 Lite / Reno8 T 5G', 'CPH2343 / CPH2505', 'Snapdragon 695 5G', ['Erase FRP', 'Auth Flash', 'Factory Reset 3', 'Skip PBL', 'Oppo Snap8Gen2']),
  createModel('oppo-reno7-z', 'OPPO', 'Oppo Reno7 Z 5G / Reno7 Lite 5G', 'CPH2343 / Reno7_Z_5G', 'Snapdragon 695 5G', ['Erase FRP', 'Auth Flash', 'Factory Reset 3', 'Skip PBL', 'Oppo Snap8Gen2']),
  createModel('oppo-k12x', 'OPPO', 'Oppo K12x (China) / A1 5G / A1 Pro', 'PJT110 / PHS110 / PHQ110', 'Snapdragon 695 5G', ['Erase FRP', 'Auth Flash', 'Factory Reset 3', 'Skip PBL', 'Oppo Snap8Gen2']),
  createModel('oppo-a98', 'OPPO', 'Oppo A98 / F21 Pro 5G / F23', 'CPH2529 / CPH2341 / CPH2527', 'Snapdragon 695 5G', ['Erase FRP', 'Auth Flash', 'Factory Reset 3', 'Skip PBL', 'Oppo Snap8Gen2']),
  createModel('oppo-k10x', 'OPPO', 'Oppo K10x / K11x / Reno8 Z 5G', 'PGGM10 / PHF110 / CPH2457', 'Snapdragon 695 5G', ['Erase FRP', 'Auth Flash', 'Factory Reset 3', 'Skip PBL', 'Oppo Snap8Gen2']),
  createModel('oppo-find-x7-ultra', 'OPPO', 'Oppo Find X7 Ultra', 'PHY110 / PHY120', 'Snapdragon 8 Gen 3', ['Erase FRP', 'Auth Flash', 'Factory Reset 3', 'Skip PBL', 'Oppo Snap8Gen2']),
  createModel('oppo-find-x8-ultra', 'OPPO', 'Oppo Find X8 Ultra', 'PKJ110 / PKU110', 'Snapdragon 8 Elite', ['Erase FRP', 'Auth Flash', 'Factory Reset 3', 'Skip PBL', 'Oppo Snap8Gen2']),
  createModel('oppo-find-n5', 'OPPO', 'Oppo Find N5', 'CPH2671 / PKH110 / PKH120', 'Snapdragon 8 Elite', ['Erase FRP', 'Auth Flash', 'Factory Reset 3', 'Skip PBL', 'Oppo Snap8Gen2']),
  createModel('oppo-k12-plus', 'OPPO', 'Oppo K12 Plus / A6 GT / K12', 'PKS110 / PLL110 / PJR110', 'Snapdragon 7 Gen 3', ['Erase FRP', 'Auth Flash', 'Factory Reset 3', 'Skip PBL', 'Oppo Snap8Gen2']),
  createModel('oppo-f31-pro-plus', 'OPPO', 'Oppo F31 Pro+', 'CPH2757', 'Snapdragon 7 Gen 3', ['Erase FRP', 'Auth Flash', 'Factory Reset 3', 'Skip PBL', 'Oppo Snap8Gen2']),
  createModel('oppo-a15', 'OPPO', 'Oppo A15 / A15s', 'CPH2185 / CPH2179', 'MT6765 Helio P35', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'MTK Bypass', 'Remove Demo', 'Wipe EFS']),
  createModel('oppo-a54', 'OPPO', 'Oppo A54 4G / A55', 'CPH2239 / CPH2325', 'MT6765V Helio P35', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'MTK Bypass', 'Safe Format']),

  // ============================================================================
  // SAMSUNG (515 Supported Models — Representative Top Technician Models)
  // ============================================================================
  createModel('sam-a546e', 'SAMSUNG', 'Samsung Galaxy A54 5G', 'SM-A546E / SM-A546B', 'Exynos 1380 (S5E8835)', ['Erase FRP', 'Factory Reset', 'MTP Bypass', 'Knox Disable', 'Odin Flash']),
  createModel('sam-a125f', 'SAMSUNG', 'Samsung Galaxy A12 [TestPoint]', 'SM-A125F / SM-A125M', 'MT6765 Helio P35', ['Erase FRP', 'Factory Reset', 'Testpoint Flash', 'KG Bypass', 'MTK Bypass', 'Repair Baseband']),
  createModel('sam-a146p', 'SAMSUNG', 'Samsung Galaxy A14 5G', 'SM-A146P / SM-A146B', 'Dimensity 700 (MT6833)', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'KG Bypass', 'MTP Enable ADB']),
  createModel('sam-a055f', 'SAMSUNG', 'Samsung Galaxy A05', 'SM-A055F / SM-A055M', 'Helio G85 (MT6769Z)', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'KG Bypass', 'Safe Format']),
  createModel('sam-a057f', 'SAMSUNG', 'Samsung Galaxy A05s', 'SM-A057F / SM-A057G', 'Snapdragon 680 (SM6225)', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'EDL 9008', 'Wipe EFS']),
  createModel('sam-s23-ultra', 'SAMSUNG', 'Samsung Galaxy S23 Ultra 5G', 'SM-S918B / SM-S918U', 'Snapdragon 8 Gen 2', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'EDL 9008', 'MTP Enable ADB']),
  createModel('sam-s24-ultra', 'SAMSUNG', 'Samsung Galaxy S24 Ultra 5G', 'SM-S928B / SM-S928U', 'Snapdragon 8 Gen 3', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'EDL 9008', 'Skip PBL']),
  createModel('sam-a035f', 'SAMSUNG', 'Samsung Galaxy A03', 'SM-A035F / SM-A035G', 'Unisoc T606', ['Erase FRP', 'Factory Reset', 'Testpoint Flash', 'FDL Signed']),
  createModel('sam-a225f', 'SAMSUNG', 'Samsung Galaxy A22 4G', 'SM-A225F', 'Helio G80 (MT6769V)', ['Erase FRP', 'Factory Reset', 'MTK Bypass', 'KG Bypass']),
  createModel('sam-a325f', 'SAMSUNG', 'Samsung Galaxy A32 4G', 'SM-A325F', 'Helio G80 (MT6769T)', ['Erase FRP', 'Factory Reset', 'MTK Bypass', 'KG Bypass', 'Wipe EFS']),

  // ============================================================================
  // XIAOMI · REDMI · POCO (212 Models)
  // ============================================================================
  createModel('xm-14-pro', 'XIAOMI', 'Xiaomi 14 Pro / Ultra', 'shennong / aurora', 'Snapdragon 8 Gen 3 / 8 Elite', ['Erase FRP', 'Factory Reset', 'Reset Mi Cloud', 'Auth Flash', 'Skip PBL']),
  createModel('xm-mi6-sagit', 'XIAOMI', 'Xiaomi Mi 6', 'sagit', 'Snapdragon 835 (MSM8998)', ['Erase FRP', 'Factory Reset', 'Reset Mi Cloud', 'Disable OTA', 'Wipe EFS']),
  createModel('xm-note13-pro', 'XIAOMI', 'Redmi Note 13 Pro 5G', 'garnet', 'Snapdragon 7s Gen 2', ['Erase FRP', 'Factory Reset', 'Reset Mi Cloud', 'Sideload FRP', 'Auth Flash']),
  createModel('xm-note12-4g', 'XIAOMI', 'Redmi Note 12 4G', 'tapas / topaz', 'Snapdragon 685', ['Erase FRP', 'Factory Reset', 'Reset Mi Cloud', 'EDL No-Auth', 'Wipe EFS']),
  createModel('xm-note11', 'XIAOMI', 'Redmi Note 11 / NFC', 'spes / spesn', 'Snapdragon 680 (SM6225)', ['Erase FRP', 'Factory Reset', 'Reset Mi Cloud', 'Disable OTA', 'Auth Flash']),
  createModel('xm-12c', 'XIAOMI', 'Redmi 12C / Poco C55', 'earth', 'Helio G85 (MT6769Z)', ['Erase FRP', 'Factory Reset', 'Reset Mi Cloud', 'MTK Bypass', 'Unlock Bootloader']),
  createModel('xm-13c', 'XIAOMI', 'Redmi 13C / Poco C65', 'gale / gust', 'Helio G85 (MT6769Z)', ['Erase FRP', 'Factory Reset', 'Reset Mi Cloud', 'Preloader V6', 'Repair Baseband']),
  createModel('xm-9a', 'XIAOMI', 'Redmi 9A / 9C / 10A', 'dandelion / angelica', 'Helio G25 (MT6762G)', ['Erase FRP', 'Factory Reset', 'Reset Mi Cloud', 'Unlock Bootloader', 'Fix NV Corrupted']),
  createModel('xm-poco-x6-pro', 'XIAOMI', 'POCO X6 Pro 5G', 'duchamp', 'Dimensity 8300 Ultra', ['Erase FRP', 'Factory Reset', 'Reset Mi Cloud', 'Preloader V6', 'Auth Flash']),

  // ============================================================================
  // VIVO · IQOO (225 Models)
  // ============================================================================
  createModel('vivo-y20', 'VIVO', 'Vivo Y20 / Y20i / Y20s', 'V2027 / PD2034F', 'Snapdragon 460 (SM4250)', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Remove Demo', 'Wipe EFS']),
  createModel('vivo-y15s', 'VIVO', 'Vivo Y15s / Y16 / Y02s', 'V2120 / V2204', 'Helio P35 (MT6765)', ['Erase FRP', 'Factory Reset', 'Preloader to BROM', 'Remove Demo', 'Vivo ID Reset']),
  createModel('vivo-v27-5g', 'VIVO', 'Vivo V27 5G / V29e', 'V2231 / V2303', 'Dimensity 7200 / Snapdragon 695', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Remove Demo', 'Skip PBL']),
  createModel('vivo-y36', 'VIVO', 'Vivo Y36 4G / Y27', 'V2247', 'Snapdragon 680 (SM6225)', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Remove Demo']),
  createModel('vivo-x100-pro', 'VIVO', 'Vivo X100 Pro 5G', 'V2309', 'Dimensity 9300', ['Erase FRP', 'Factory Reset', 'Preloader V6', 'Remove Demo']),

  // ============================================================================
  // HUAWEI · HONOR & HISILICON (236 + 23 Models)
  // ============================================================================
  createModel('hw-p30-pro', 'HUAWEI', 'Huawei P30 Pro / Mate 20 Pro', 'VOG-L29 / LYA-L29', 'Kirin 980 (HiSilicon)', ['Erase FRP', 'Huawei ID Remove', 'USB 1.0 Bootloader', 'Factory Reset']),
  createModel('hw-nova9', 'HUAWEI', 'Huawei Nova 9 / Honor 50', 'NAM-LX9 / NTH-NX9', 'Snapdragon 778G 4G', ['Erase FRP', 'Huawei ID Remove', 'Factory Reset', 'Auth Flash', 'EDL 9008']),
  createModel('hw-y9-2019', 'HUAWEI', 'Huawei Y9 2019 / Y9 Prime', 'JKM-LX1 / STK-L21', 'Kirin 710 / 710F', ['Erase FRP', 'Huawei ID Remove', 'Testpoint USB 1.0', 'Factory Reset']),
  createModel('hisi-kirin710', 'HISILICON', 'HiSilicon Kirin 710 / 710F / 710A Generic', 'Kirin710_USB1.0', 'Kirin 710', ['Erase FRP', 'Huawei ID Remove', 'Write Board Firmware', 'Unlock Temp BL']),
  createModel('hisi-kirin980', 'HISILICON', 'HiSilicon Kirin 980 / 970 / 659 Generic', 'Kirin980_USB1.0', 'Kirin 980', ['Erase FRP', 'Huawei ID Remove', 'USB 1.0 Fastboot', 'Factory Reset']),

  // ============================================================================
  // REALME (183 Models)
  // ============================================================================
  createModel('rm-c53', 'REALME', 'Realme C53 / Note 50 / C51', 'RMX3760 / RMX3834', 'Unisoc Tiger T612', ['Erase FRP', 'Factory Reset', 'FDL Signed', 'Repair Baseband']),
  createModel('rm-c55', 'REALME', 'Realme C55 / C67', 'RMX3710', 'Helio G88 (MT6769H)', ['Erase FRP', 'Factory Reset', 'Preloader V6', 'Remove Demo']),
  createModel('rm-11-pro', 'REALME', 'Realme 11 Pro 5G / 12 Pro+', 'RMX3771 / RMX3840', 'Dimensity 7050 / Snapdragon 7s Gen 2', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Skip PBL']),
  createModel('rm-c11-2021', 'REALME', 'Realme C11 2021 / C21Y / C25Y', 'RMX3231 / RMX3261', 'Unisoc SC9863A / T610', ['Erase FRP', 'Factory Reset', 'Unlock Bootloader', 'Wipe EFS']),

  // ============================================================================
  // TECNO · INFINIX · ITEL (175 + 129 + 126 Models)
  // ============================================================================
  createModel('tecno-spark10', 'TECNO', 'Tecno Spark 10 Pro / Spark 20', 'KI7 / KJ5', 'Helio G88 / G85', ['Erase FRP', 'Factory Reset', 'MDM PayJoy Remove', 'Preloader V6', 'Repair Baseband']),
  createModel('tecno-camon20', 'TECNO', 'Tecno Camon 20 / 20 Pro 5G', 'CK6 / CK8n', 'Helio G99 / Dimensity 8050', ['Erase FRP', 'Factory Reset', 'MDM PayJoy Remove', 'Auth Flash']),
  createModel('inf-note30', 'INFINIX', 'Infinix Note 30 / Note 40 Pro', 'X6833B / X6850', 'Helio G99 (MT6789)', ['Erase FRP', 'Factory Reset', 'MDM PayJoy Remove', 'Preloader V6', 'Safe Format']),
  createModel('inf-hot30', 'INFINIX', 'Infinix Hot 30 / Smart 8', 'X6831 / X6525', 'Helio G88 / Unisoc T606', ['Erase FRP', 'Factory Reset', 'MDM PayJoy Remove', 'Backup NVRAM']),
  createModel('itel-s23', 'ITEL', 'itel S23 / P40 / A70', 'S665L / P661N', 'Unisoc T606 / SC9863A', ['Erase FRP', 'Factory Reset', 'FDL1/FDL2 Flash', 'MDM Remove']),

  // ============================================================================
  // APPLE A12 / A13 BOOT RAMDISK (Exact 11 Supported Devices since v2026.08.02.0)
  // ============================================================================
  createModel('apple-ip11', 'APPLE', 'iPhone 11', 'iPhone12,1', 'Apple A13 Bionic', ['Backup Passcode', 'Restore Passcode', 'Read Account', 'Read HW Info', 'Read iOS', 'Factory Reset', 'Hidden Account']),
  createModel('apple-ip11-pro', 'APPLE', 'iPhone 11 Pro', 'iPhone12,3', 'Apple A13 Bionic', ['Backup Passcode', 'Restore Passcode', 'Read Account', 'Read HW Info', 'Read iOS', 'Factory Reset', 'Hidden Account']),
  createModel('apple-ip11-promax', 'APPLE', 'iPhone 11 Pro Max', 'iPhone12,5', 'Apple A13 Bionic', ['Backup Passcode', 'Restore Passcode', 'Read Account', 'Read HW Info', 'Read iOS', 'Factory Reset', 'Hidden Account']),
  createModel('apple-ipse-2020', 'APPLE', 'iPhone SE 2020 (2nd Gen)', 'iPhone12,8', 'Apple A13 Bionic', ['Backup Passcode', 'Restore Passcode', 'Read Account', 'Read HW Info', 'Read iOS', 'Factory Reset', 'Hidden Account']),
  createModel('apple-ipxs', 'APPLE', 'iPhone XS', 'iPhone11,2', 'Apple A12 Bionic', ['Backup Passcode', 'Restore Passcode', 'Read Account', 'Read HW Info', 'Read iOS', 'Factory Reset', 'Hidden Account']),
  createModel('apple-ipxs-max', 'APPLE', 'iPhone XS Max', 'iPhone11,4 / iPhone11,6', 'Apple A12 Bionic', ['Backup Passcode', 'Restore Passcode', 'Read Account', 'Read HW Info', 'Read iOS', 'Factory Reset', 'Hidden Account']),
  createModel('apple-ipxr', 'APPLE', 'iPhone XR', 'iPhone11,8', 'Apple A12 Bionic', ['Backup Passcode', 'Restore Passcode', 'Read Account', 'Read HW Info', 'Read iOS', 'Factory Reset', 'Hidden Account']),
  createModel('apple-ipad-air3', 'APPLE', 'iPad Air 3 (3rd Gen)', 'iPad11,3 / iPad11,4', 'Apple A12 Bionic', ['Backup Passcode', 'Restore Passcode', 'Read Account', 'Read HW Info', 'Read iOS', 'Factory Reset', 'Hidden Account']),
  createModel('apple-ipad-mini5', 'APPLE', 'iPad mini 5 (5th Gen)', 'iPad11,1 / iPad11,2', 'Apple A12 Bionic', ['Backup Passcode', 'Restore Passcode', 'Read Account', 'Read HW Info', 'Read iOS', 'Factory Reset', 'Hidden Account']),
  createModel('apple-ipad-8', 'APPLE', 'iPad 8 (8th Gen 10.2")', 'iPad11,6 / iPad11,7', 'Apple A12 Bionic', ['Backup Passcode', 'Restore Passcode', 'Read Account', 'Read HW Info', 'Read iOS', 'Factory Reset', 'Hidden Account']),
  createModel('apple-ipad-9', 'APPLE', 'iPad 9 (9th Gen 10.2")', 'iPad12,1 / iPad12,2', 'Apple A13 Bionic', ['Backup Passcode', 'Restore Passcode', 'Read Account', 'Read HW Info', 'Read iOS', 'Factory Reset', 'Hidden Account']),

  // ============================================================================
  // OTHER 20 GLOBAL BRANDS (ZTE, LENOVO, LG, NOKIA, MOTOROLA, ONEPLUS, ASUS, etc.)
  // ============================================================================
  createModel('zte-blade-a72', 'ZTE', 'ZTE Blade A72 / A52 / V40', 'P963F05', 'Unisoc SC9863A / T606', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Diag IMEI']),
  createModel('lenovo-tab-m10', 'LENOVO', 'Lenovo Tab M10 HD / Legion Y700', 'TB-X306X / TB-9707F', 'Helio P22T / Snapdragon 870', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Skip PBL']),
  createModel('lg-velvet', 'LG', 'LG Velvet 5G / V60 ThinQ / K51', 'LM-G900N / LM-V600', 'Snapdragon 765G / 865', ['Erase FRP', 'Factory Reset', 'EDL 9008', 'Laf Download Mode']),
  createModel('nokia-g21', 'NOKIA', 'Nokia G21 / G20 / C31', 'TA-1418 / TA-1493', 'Unisoc T606 / Helio G35', ['Erase FRP', 'Factory Reset', 'Testpoint Flash', 'Unlock Bootloader']),
  createModel('moto-g54', 'MOTOROLA', 'Motorola Moto G54 / G84 / Edge 40', 'cancunf / bangkk', 'Dimensity 7020 / Snapdragon 695', ['Erase FRP', 'Factory Reset', 'Fastboot Mode', 'MDM Remove']),
  createModel('tcl-40-se', 'TCL', 'TCL 40 SE / 30 SE / 20 R 5G', 'T610K / 6165A', 'Helio G37 / Dimensity 700', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'MTK Bypass']),
  createModel('oneplus-11', 'ONEPLUS', 'OnePlus 11 5G / 12 / Nord CE 3', 'CPH2449 / CPH2573', 'Snapdragon 8 Gen 2 / 8 Gen 3', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Skip PBL', 'Wipe EFS']),
  createModel('asus-rog7', 'ASUS', 'ASUS ROG Phone 7 / Zenfone 10', 'AI2205 / AI2302', 'Snapdragon 8 Gen 2', ['Erase FRP', 'Factory Reset', 'EDL 9008', 'Raw Flash']),
  createModel('hisense-e60', 'HISENSE', 'Hisense E60 / Infinity H60 5G', 'HLTE235E', 'Unisoc SC9863A / Dimensity 700', ['Erase FRP', 'Factory Reset', 'Auth Flash']),
  createModel('oukitel-wp21', 'OUKITEL', 'Oukitel WP21 / WP19 Rugged', 'WP21_EEA', 'Helio G99 (MT6789)', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Backup NVRAM']),
  createModel('umidigi-bison', 'UMIDIGI', 'Umidigi Bison GT2 / A13 Pro', 'MP21', 'Helio G95 / Unisoc T610', ['Erase FRP', 'Factory Reset', 'MTK Bypass', 'Repair Baseband']),
  createModel('wiko-t50', 'WIKO', 'Wiko T50 / T10 / Power U30', 'W-P661', 'Helio G85 / G35', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'MTK Bypass']),
  createModel('alcatel-1s', 'ALCATEL', 'Alcatel 1S / 3L (2021)', '6025D / 5029Y', 'Helio P22 (MT6762)', ['Erase FRP', 'Factory Reset', 'Auth Flash']),
  createModel('meizu-20-pro', 'MEIZU', 'Meizu 20 Pro / 21 / Note 9', 'M392Q / M923Q', 'Snapdragon 8 Gen 2 / 675', ['Erase FRP', 'Flyme Account Remove', 'Factory Reset', 'Auth Flash']),
  createModel('mobiistar-x', 'MOBIISTAR', 'Mobiistar X / Zumbo S2', 'MSB_X', 'MT6763 Helio P23', ['Erase FRP', 'Factory Reset', 'MTK Bypass']),
  createModel('ulefone-armor18', 'ULEFONE', 'Ulefone Armor 18T / Power Armor 13', 'Armor_18T', 'Dimensity 900 / Helio G95', ['Erase FRP', 'Factory Reset', 'Auth Flash', 'Repair Baseband']),
  createModel('masstel-hapi', 'MASSTEL', 'Masstel Hapi 20 / Tab 10', 'Hapi_20', 'Unisoc SC9863A', ['Erase FRP', 'Factory Reset', 'FDL Flash']),
  createModel('cubot-kingkong', 'CUBOT', 'Cubot KingKong 9 / P80', 'KingKong_9', 'Helio G99 (MT6789)', ['Erase FRP', 'Factory Reset', 'Auth Flash']),
  createModel('mobell-s60', 'MOBELL', 'Mobell S60 / Nova F7', 'Mobell_S60', 'MT6739 / SC9832E', ['Erase FRP', 'Factory Reset']),
  createModel('micromax-in2b', 'MICROMAX', 'Micromax IN 2b / IN Note 2', 'E7544 / E7746', 'Unisoc T610 / Helio G95', ['Erase FRP', 'Factory Reset', 'Auth Flash'])
];
