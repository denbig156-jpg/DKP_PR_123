import React, { useState } from 'react';
import {
  Layers,
  Terminal,
  Copy,
  CheckCircle2,
  Cpu,
  Shield,
  BookOpen
} from 'lucide-react';

interface AndroidSystemInspectorViewProps {
  onLog: (module: 'SYSTEM', level: 'info' | 'success' | 'warn' | 'error', message: string) => void;
}

const ARCH_LAYERS = [
  {
    id: 'bootrom',
    level: 'Layer 1 · Hardware BootROM & Preloader / EDL 9008',
    title: 'กระบวนการบูตขั้นแรก (BROM / PBL / SBL1 / LK)',
    summary: 'ทำงานทันทีที่จ่ายไฟเข้าซีพียู ก่อนที่ระบบ Android จะเริ่มทำงาน ใช้สำหรับแฟลชรอมแก้เครื่องดับ (Dead Boot) หรือเชื่อมต่อผ่าน ESP32 ISP/UART',
    keyPaths: ['/dev/block/mmcblk0boot0 (preloader_a)', '/dev/block/by-name/lk_a', '/proc/cmdline'],
    repairNotes: [
      'หากเครื่องเปิดไม่ติดและเสียบคอมขึ้น MediaTek USB Port (VID_0E8D&PID_0003) แปลว่าซีพียูค้างอยู่ในโหมด BROM (เม็ด eMMC อาจเสียหรือพาร์ติชัน preloader ล่ม)',
      'สำหรับชิป Qualcomm หากเข้าโหมด 9008 ต้องใช้ไฟล์ prog_firehose_ddr.elf ที่ตรงกับรุ่นซีพียูเพื่อส่งคำสั่งอ่าน/เขียนพาร์ติชัน',
      'หากพอร์ต USB เสียจนเข้าโหมดไม่ได้ สามารถจัมพ์สาย ESP32 เข้าขา CLK/CMD/DAT0 เพื่อเขียนไฟล์ preloader กลับเข้าไปได้โดยตรง'
    ]
  },
  {
    id: 'kernel',
    level: 'Layer 2 · Linux Kernel, SELinux & Init Ramdisk',
    title: 'เคอร์เนล, ไดรเวอร์ฮาร์ดแวร์ และตารางพาร์ติชัน (fstab / AVB 2.0)',
    summary: 'ควบคุมการเมานต์พาร์ติชันทั้งหมด การตรวจสอบลายเซ็น Digital Signature (vbmeta) และระบบรักษาความปลอดภัย SELinux Enforcing',
    keyPaths: ['/system/etc/init/hw/init.rc', '/vendor/etc/fstab.mt6893', '/sys/fs/selinux/enforce'],
    repairNotes: [
      'เมื่อแก้ไขไฟล์ในพาร์ติชัน system หรือ boot_a เครื่องจะบูตวน (Bootloop) หากรอมเปิดใช้งาน Android Verified Boot (AVB 2.0)',
      'วิธีแก้: ต้องแฟลชหรือแพตช์พาร์ติชัน vbmeta ด้วยแฟล็ก 0x03 (DISABLE_VERITY | DISABLE_VERIFICATION)',
      'พาร์ติชัน /mnt/vendor/nvdata และ /persist หากโครงสร้าง EXT4 เสียหาย เครื่องจะเด้งเข้าหน้า Recovery พร้อมข้อความ NV Data is Corrupted'
    ]
  },
  {
    id: 'art',
    level: 'Layer 3 · Zygote, ART Runtime & Dalvik DEX / Smali',
    title: 'กลไกการรันโค้ดแอปพลิเคชัน (classes.dex, OAT, VDEX และ JNI .so)',
    summary: 'แปลงโค้ด Dalvik Bytecode (Smali) ในไฟล์ APK ให้กลายเป็นคำสั่งเครื่อง (ARM64 Native) พร้อมเชื่อมต่อไลบรารีภาษา C/C++ (.so)',
    keyPaths: ['/data/dalvik-cache/arm64/', '/system/framework/framework.jar', '/system/build.prop'],
    repairNotes: [
      'ไฟล์ APK ทุกตัวเมื่อถอดรหัสออกมาจะมีไฟล์ classes.dex ซึ่งสามารถแปลงเป็นโค้ด Smali เพื่อตรวจสอบตรรกะการทำงานหรือแก้เงื่อนไขการบล็อกได้',
      'คำสั่งสำคัญใน Smali สำหรับงานช่าง: if-eqz / if-nez (เงื่อนไขกระโดด), const/4 v0, 0x1 (บังคับคืนค่า True), และ nop (ข้ามคำสั่งตรวจสอบ)',
      'แอปของระบบที่ระบุ android:sharedUserId="android.uid.system" หรือ "android.uid.phone" จะสามารถสั่งเขียนค่าลง NVRAM และพอร์ตฮาร์ดแวร์ได้โดยตรง'
    ]
  },
  {
    id: 'framework',
    level: 'Layer 4 · System Server, Binder IPC & Settings Provider',
    title: 'บริการหลักของระบบ (PackageManager, ActivityManager, FRP & DevicePolicy)',
    summary: 'จัดการสิทธิ์ของแอปพลิเคชัน สถานะการตั้งค่าเครื่องครั้งแรก (SetupWizard) และฐานข้อมูล Settings (Global / Secure / System)',
    keyPaths: ['/data/system/users/0/settings_secure.xml', '/data/system/device_policies.xml', '/dev/block/by-name/frp'],
    repairNotes: [
      'กลไก FRP Lock ทำงานร่วมกันระหว่างพาร์ติชันฮาร์ดแวร์ (/dev/block/by-name/frp) กับค่า Settings.Secure (user_setup_complete และ device_provisioned)',
      'หากเครื่องเข้าโหมด ADB ได้ ช่างสามารถสั่งปลดหน้าล็อก SetupWizard ได้ทันทีด้วยคำสั่ง settings put secure user_setup_complete 1'
    ]
  }
];

const TECHNICIAN_COMMANDS = [
  {
    category: 'ตรวจสอบข้อมูลเครื่องและสถานะล็อกระดับลึก',
    cmd: 'adb shell getprop | grep -E "ro.product.model|ro.build.version.release|ro.boot.flash.locked|ro.boot.vbmeta.device_state|gsm.version.baseband"',
    desc: 'ดึงชื่อรุ่น เวอร์ชัน Android สถานะ Bootloader (Locked/Unlocked) และสถานะชิป Baseband ทันที'
  },
  {
    category: 'ดูตำแหน่งพาร์ติชันทั้งหมดในเครื่อง (By-Name Mapping)',
    cmd: 'adb shell ls -l /dev/block/by-name/',
    desc: 'แสดงรายชื่อพาร์ติชันทั้งหมด (frp, nvram, nvdata, persist, boot, super) ว่าชี้ไปยังบล็อก mmcblk0p ที่เท่าไร'
  },
  {
    category: 'ข้ามหน้าตั้งค่าเริ่มต้น (SetupWizard / FRP Bypass via ADB)',
    cmd: 'adb shell settings put global device_provisioned 1 && adb shell settings put secure user_setup_complete 1 && adb shell am start -c android.intent.category.HOME -a android.intent.action.MAIN',
    desc: 'เขียนค่าสถานะตั้งค่าเครื่องเสร็จสมบูรณ์และบังคับเข้าหน้าโฮมหลักทันที'
  },
  {
    category: 'ดึงไฟล์ APK ของแอประบบออกมาวิเคราะห์ข้างนอก',
    cmd: 'adb shell pm path com.android.settings && adb pull /system/priv-app/Settings/Settings.apk ./',
    desc: 'ค้นหาที่อยู่ไฟล์ APK ในระบบแล้วดึงออกมาเปิดในแท็บวิเคราะห์ APK & Smali'
  },
  {
    category: 'ปิดใช้งานแอปที่ล็อกเครื่องจากผู้ให้บริการ (KG / MDM / PayJoy)',
    cmd: 'adb shell pm disable-user --user 0 com.sec.enterprise.knox.cloudmdm.smdms && adb shell pm uninstall -k --user 0 com.knox.LockAgent',
    desc: 'ระงับการทำงานของแพ็กเกจผู้ดูแลระบบสำหรับเครื่องที่เปิดโหมด ADB ได้แล้ว'
  },
  {
    category: 'แฟลชปิด DM-Verity ผ่าน Fastboot',
    cmd: 'fastboot --disable-verity --disable-verification flash vbmeta vbmeta.img',
    desc: 'แก้อาการเครื่องบูตวนหรือค้างโลโก้หลังจากการรูทหรือแก้ไขไฟล์ระบบ'
  }
];

export const AndroidSystemInspectorView: React.FC<AndroidSystemInspectorViewProps> = ({
  onLog
}) => {
  const [selectedLayerId, setSelectedLayerId] = useState<string>('bootrom');
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const selectedLayer = ARCH_LAYERS.find((l) => l.id === selectedLayerId) || ARCH_LAYERS[0];

  const handleCopyCommand = (cmd: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedCmd(cmd);
    onLog('SYSTEM', 'info', `Copied Android technician command: ${cmd.slice(0, 48)}...`);
    setTimeout(() => setCopiedCmd(null), 1500);
  };

  return (
    <div className="space-y-6">
      {/* Architecture Interactive Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <h3 className="text-sm font-semibold text-white">
              โครงสร้างสถาปัตยกรรมระบบ Android (เจาะลึกสำหรับช่างซ่อม)
            </h3>
            <Layers className="w-4 h-4 text-sky-400" />
          </div>

          <div className="space-y-2">
            {ARCH_LAYERS.map((layer) => {
              const active = layer.id === selectedLayerId;
              return (
                <button
                  key={layer.id}
                  onClick={() => setSelectedLayerId(layer.id)}
                  className={`w-full text-left p-3.5 rounded-lg border transition-colors ${
                    active
                      ? 'bg-sky-500/15 border-sky-500/50 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="text-[11px] font-mono text-sky-400">{layer.level}</div>
                  <div className="text-xs font-semibold mt-0.5">{layer.title}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-lg p-5 space-y-4">
          <div className="border-b border-slate-800 pb-3">
            <div className="text-xs font-mono text-sky-400">{selectedLayer.level}</div>
            <h3 className="text-base font-semibold text-white mt-0.5">{selectedLayer.title}</h3>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{selectedLayer.summary}</p>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-200">
              ไฟล์และพาร์ติชันสำคัญที่เกี่ยวข้อง:
            </div>
            <div className="flex flex-wrap gap-2">
              {selectedLayer.keyPaths.map((path) => (
                <code
                  key={path}
                  className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded text-xs font-mono text-amber-300"
                >
                  {path}
                </code>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
              <span>เทคนิคการวิเคราะห์อาการเสียและแนวทางซ่อมแซม:</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
              {selectedLayer.repairNotes.map((note, idx) => (
                <li key={idx} className="p-3 bg-slate-950/70 border border-slate-800 rounded-md">
                  {note}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Command Reference Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-white">
              คลังคำสั่ง ADB / Fastboot / Shell สำหรับเข้าถึงระบบมือถือระดับลึก
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-400">คลิกเพื่อคัดลอกไปรันในเทอร์มินัล</span>
        </div>

        <div className="divide-y divide-slate-800/70">
          {TECHNICIAN_COMMANDS.map((item) => (
            <div
              key={item.cmd}
              className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-800/30 transition-colors"
            >
              <div className="space-y-1 max-w-3xl">
                <div className="text-xs font-semibold text-white">{item.category}</div>
                <p className="text-xs text-slate-400">{item.desc}</p>
                <pre className="mt-1.5 p-2.5 bg-slate-950 border border-slate-800 rounded text-xs font-mono text-emerald-300 overflow-x-auto">
                  {item.cmd}
                </pre>
              </div>

              <button
                onClick={() => handleCopyCommand(item.cmd)}
                className="self-start lg:self-center flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded transition-colors whitespace-nowrap shrink-0"
              >
                {copiedCmd === item.cmd ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">คัดลอกแล้ว</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>คัดลอกคำสั่ง</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
