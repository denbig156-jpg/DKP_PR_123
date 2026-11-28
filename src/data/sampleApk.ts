import { ParsedApkData, PartitionInfo } from '../types/apk';

export const SAMPLE_APKS: Record<string, ParsedApkData> = {
  'system-service': {
    fileName: 'com.MTK.engineermode_v14.2.0_signed.apk',
    fileSize: 8429568,
    packageName: 'com.mediatek.engineermode',
    versionName: '14.2.0-MT6893',
    versionCode: 140200,
    minSdk: 29,
    targetSdk: 34,
    compileSdk: 34,
    signatureAlgo: 'SHA256withRSA (APK Signature Scheme v2/v3)',
    certSha256: 'A8:4F:19:E2:7C:3B:09:44:81:5D:B2:90:AA:1C:6F:4E:32:9A:0B:51:F8:23:19:4C:7E:9D:12:3F:5A:8C:41:0E',
    isRealUpload: false,
    nativeLibs: ['lib/arm64-v8a/libem_support_jni.so', 'lib/arm64-v8a/libem_usb_jni.so', 'lib/arm64-v8a/libem_nvram_jni.so'],
    manifestXml: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.mediatek.engineermode"
    android:sharedUserId="android.uid.phone"
    android:versionCode="140200"
    android:versionName="14.2.0-MT6893">

    <uses-sdk
        android:minSdkVersion="29"
        android:targetSdkVersion="34" />

    <!-- สิทธิ์ระดับ System / Signature สำหรับเข้าถึงฮาร์ดแวร์ระดับลึก -->
    <uses-permission android:name="android.permission.WRITE_SECURE_SETTINGS" />
    <uses-permission android:name="android.permission.READ_PRIVILEGED_PHONE_STATE" />
    <uses-permission android:name="android.permission.MODIFY_PHONE_STATE" />
    <uses-permission android:name="android.permission.MOUNT_UNMOUNT_FILESYSTEMS" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.DIAGNOSTIC" />
    <uses-permission android:name="com.mediatek.permission.ENGINEER_MODE" />

    <application
        android:name="com.mediatek.engineermode.EngineerModeApplication"
        android:allowBackup="false"
        android:directBootAware="true"
        android:extractNativeLibs="true"
        android:icon="@drawable/ic_launcher_engineer"
        android:label="@string/app_name"
        android:persistent="true"
        android:process="com.android.phone">

        <activity
            android:name="com.mediatek.engineermode.EngineerMode"
            android:configChanges="orientation|screenSize|keyboardHidden"
            android:exported="true"
            android:label="@string/app_name">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <action android:name="com.mediatek.engineermode.ACTION_MAIN" />
                <category android:name="android.intent.category.DEFAULT" />
            </intent-filter>
        </activity>

        <activity
            android:name="com.mediatek.engineermode.usb.UsbPhyTuningActivity"
            android:exported="true"
            android:label="@string/usb_phy_tuning" />

        <activity
            android:name="com.mediatek.engineermode.nvram.NvramBackupActivity"
            android:exported="false"
            android:label="@string/nvram_calibration" />

        <receiver
            android:name="com.mediatek.engineermode.EngineerModeReceiver"
            android:exported="true"
            android:permission="android.permission.DUMP">
            <intent-filter>
                <action android:name="android.provider.Telephony.SECRET_CODE" />
                <data
                    android:host="3646633"
                    android:scheme="android_secret_code" />
            </intent-filter>
        </receiver>

        <service
            android:name="com.mediatek.engineermode.atci.AtCommandService"
            android:enabled="true"
            android:exported="false" />
    </application>
</manifest>`,
    permissions: [
      {
        name: 'android.permission.READ_PRIVILEGED_PHONE_STATE',
        protectionLevel: 'signature',
        descriptionThai: 'อ่านค่า IMEI, Serial Number และสถานะซิมการ์ดระดับเคอร์เนล (ใช้ตรวจสอบปัญหา Baseband / NVRAM)'
      },
      {
        name: 'android.permission.WRITE_SECURE_SETTINGS',
        protectionLevel: 'signature',
        descriptionThai: 'แก้ไขค่าตั้งค่าระบบความปลอดภัย เช่น การเปิด ADB Debugging ผ่านโค้ดโดยตรง'
      },
      {
        name: 'android.permission.MODIFY_PHONE_STATE',
        protectionLevel: 'signature',
        descriptionThai: 'ส่งคำสั่ง AT Command ควบคุมชิป Modem/Baseband และสลับย่านความถี่ 4G/5G'
      },
      {
        name: 'android.permission.DIAGNOSTIC',
        protectionLevel: 'system',
        descriptionThai: 'เข้าถึงพอร์ตวินิจฉัยฮาร์ดแวร์ (Diagnostic Port / UART / USB PHY)'
      },
      {
        name: 'android.permission.MOUNT_UNMOUNT_FILESYSTEMS',
        protectionLevel: 'system',
        descriptionThai: 'เมานต์พาร์ติชันระบบ เช่น /mnt/vendor/nvdata และ /persist เพื่อซ่อมค่า Calibration'
      },
      {
        name: 'android.permission.ACCESS_FINE_LOCATION',
        protectionLevel: 'dangerous',
        descriptionThai: 'เข้าถึงพิกัด GPS ความละเอียดสูงเพื่อทดสอบชิป GNSS และความแรงสัญญาณดาวเทียม'
      }
    ],
    components: [
      {
        name: 'com.mediatek.engineermode.EngineerMode',
        type: 'activity',
        exported: true,
        intentFilters: ['android.intent.action.MAIN', 'com.mediatek.engineermode.ACTION_MAIN']
      },
      {
        name: 'com.mediatek.engineermode.usb.UsbPhyTuningActivity',
        type: 'activity',
        exported: true,
        intentFilters: []
      },
      {
        name: 'com.mediatek.engineermode.nvram.NvramBackupActivity',
        type: 'activity',
        exported: false,
        intentFilters: []
      },
      {
        name: 'com.mediatek.engineermode.EngineerModeReceiver',
        type: 'receiver',
        exported: true,
        intentFilters: ['android.provider.Telephony.SECRET_CODE (*#*#3646633#*#*)']
      },
      {
        name: 'com.mediatek.engineermode.atci.AtCommandService',
        type: 'service',
        exported: false,
        intentFilters: []
      }
    ],
    resources: [
      { id: '0x7f0e0001', type: 'string', key: 'app_name', value: 'MTK EngineerMode Pro', config: 'default' },
      { id: '0x7f0e0002', type: 'string', key: 'secret_dial_code', value: '*#*#3646633#*#*', config: 'default' },
      { id: '0x7f0e0003', type: 'string', key: 'usb_phy_tuning', value: 'USB PHY Eye-Diagram & UART Switch', config: 'default' },
      { id: '0x7f0e0004', type: 'string', key: 'nvram_calibration', value: 'NVRAM / IMEI Calibration & Backup', config: 'default' },
      { id: '0x7f0e0005', type: 'string', key: 'at_cmd_imei_write', value: 'AT+EGMR=1,7,"%s"', config: 'default' },
      { id: '0x7f0e0006', type: 'string', key: 'frp_partition_path', value: '/dev/block/platform/bootdevice/by-name/frp', config: 'default' },
      { id: '0x7f0e0007', type: 'string', key: 'nvdata_mount_point', value: '/mnt/vendor/nvdata', config: 'default' },
      { id: '0x7f060012', type: 'color', key: 'status_ok_green', value: '#10B981', config: 'default' },
      { id: '0x7f060013', type: 'color', key: 'warning_amber', value: '#F59E0B', config: 'default' },
      { id: '0x7f0b0004', type: 'layout', key: 'activity_engineer_main.xml', value: 'res/layout/activity_engineer_main.xml (Binary XML Decoded)', config: 'layout-v31' },
      { id: '0x7f0b0009', type: 'layout', key: 'fragment_nvram_writer.xml', value: 'res/layout/fragment_nvram_writer.xml (Binary XML Decoded)', config: 'default' },
      { id: '0x7f110001', type: 'xml', key: 'network_security_config.xml', value: 'CleartextTrafficPermitted=true, TrustUserCerts=true', config: 'xml' }
    ],
    smaliClasses: [
      {
        className: 'Lcom/mediatek/engineermode/EngineerModeReceiver;',
        superClass: 'Landroid/content/BroadcastReceiver;',
        sourceFile: 'EngineerModeReceiver.java',
        accessFlags: ['public', 'final'],
        methodsCount: 4,
        fieldsCount: 2,
        securityNotes: 'ตรวจสอบรหัสลับ *#*#3646633#*#* และตรวจสอบสถานะ System Property ro.build.type ก่อนเปิดหน้าเมนูช่าง',
        smaliCode: `.class public final Lcom/mediatek/engineermode/EngineerModeReceiver;
.super Landroid/content/BroadcastReceiver;
.source "EngineerModeReceiver.java"

# static fields
.field private static final SECRET_HOST:Ljava/lang/String; = "3646633"
.field private static final TAG:Ljava/lang/String; = "EM/SecretReceiver"

# direct methods
.method public constructor <init>()V
    .locals 0
    invoke-direct {p0}, Landroid/content/BroadcastReceiver;-><init>()V
    return-void
.end method

# virtual methods
.method public onReceive(Landroid/content/Context;Landroid/content/Intent;)V
    .locals 5
    .param p1, "context"    # Landroid/content/Context;
    .param p2, "intent"     # Landroid/content/Intent;

    invoke-virtual {p2}, Landroid/content/Intent;->getAction()Ljava/lang/String;
    move-result-object v0

    const-string v1, "android.provider.Telephony.SECRET_CODE"
    invoke-virtual {v1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v2
    if-eqz v2, :cond_exit

    # Check Developer Lock property (can be patched to const/4 v3, 0x1)
    const-string v3, "persist.vendor.em.hidemenu"
    const/4 v4, 0x0
    invoke-static {v3, v4}, Landroid/os/SystemProperties;->getInt(Ljava/lang/String;I)I
    move-result v3

    if-nez v3, :cond_blocked

    new-instance v2, Landroid/content/Intent;
    const-class v3, Lcom/mediatek/engineermode/EngineerMode;
    invoke-direct {v2, p1, v3}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V
    const/high16 v3, 0x10000000
    invoke-virtual {v2, v3}, Landroid/content/Intent;->setFlags(I)Landroid/content/Intent;
    invoke-virtual {p1, v2}, Landroid/content/Context;->startActivity(Landroid/content/Intent;)V
    return-void

    :cond_blocked
    const-string v1, "EM/SecretReceiver"
    const-string v2, "EngineerMode blocked by OEM carrier policy!"
    invoke-static {v1, v2}, Landroid/util/Log;->w(Ljava/lang/String;Ljava/lang/String;)I

    :cond_exit
    return-void
.end method`,
        javaPseudoCode: `package com.mediatek.engineermode;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.SystemProperties;
import android.util.Log;

public final class EngineerModeReceiver extends BroadcastReceiver {
    private static final String SECRET_HOST = "3646633";
    private static final String TAG = "EM/SecretReceiver";

    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent.getAction();
        if ("android.provider.Telephony.SECRET_CODE".equals(action)) {
            // จุดสังเกตสำหรับช่าง: หากเครื่องล็อกเมนูช่าง สามารถแก้ if-nez v3 เป็น goto เพื่อข้ามการบล็อกได้
            int hideMenu = SystemProperties.getInt("persist.vendor.em.hidemenu", 0);
            if (hideMenu == 0) {
                Intent launch = new Intent(context, EngineerMode.class);
                launch.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                context.startActivity(launch);
                return;
            }
            Log.w(TAG, "EngineerMode blocked by OEM carrier policy!");
        }
    }
}`
      },
      {
        className: 'Lcom/mediatek/engineermode/nvram/NvramBackupActivity;',
        superClass: 'Landroid/app/Activity;',
        sourceFile: 'NvramBackupActivity.java',
        accessFlags: ['public'],
        methodsCount: 9,
        fieldsCount: 4,
        securityNotes: 'เชื่อมต่อ JNI Native Library (libem_nvram_jni.so) และส่งคำสั่ง AT+EGMR เพื่อซ่อมแซมค่า IMEI / Baseband',
        smaliCode: `.class public Lcom/mediatek/engineermode/nvram/NvramBackupActivity;
.super Landroid/app/Activity;
.source "NvramBackupActivity.java"

# static fields
.field private static final NVRAM_BLOCK_PATH:Ljava/lang/String; = "/dev/block/by-name/nvram"

# direct methods
.method static constructor <clinit>()V
    .locals 1
    const-string v0, "em_nvram_jni"
    invoke-static {v0}, Ljava/lang/System;->loadLibrary(Ljava/lang/String;)V
    return-void
.end method

# virtual methods
.method public writeImeiSlot(ILjava/lang/String;)Z
    .locals 4
    .param p1, "slotId"    # I
    .param p2, "imeiStr"   # Ljava/lang/String;

    new-instance v0, Ljava/lang/StringBuilder;
    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "AT+EGMR=1,"
    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    if-nez p1, :cond_slot2
    const/4 v2, 0x7
    goto :goto_cmd

    :cond_slot2
    const/16 v2, 0xa

    :goto_cmd
    invoke-virtual {v0, v2}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;
    const-string v1, ",\\""
    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v0, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    const-string v1, "\\""
    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    move-result-object v3

    invoke-direct {p0, v3}, Lcom/mediatek/engineermode/nvram/NvramBackupActivity;->sendAtCommandNative(Ljava/lang/String;)I
    move-result v1

    if-nez v1, :cond_fail
    const/4 v0, 0x1
    return v0

    :cond_fail
    const/4 v0, 0x0
    return v0
.end method

.method private native sendAtCommandNative(Ljava/lang/String;)I
.end method`,
        javaPseudoCode: `package com.mediatek.engineermode.nvram;

import android.app.Activity;

public class NvramBackupActivity extends Activity {
    private static final String NVRAM_BLOCK_PATH = "/dev/block/by-name/nvram";

    static {
        System.loadLibrary("em_nvram_jni");
    }

    public boolean writeImeiSlot(int slotId, String imeiStr) {
        int egmrIndex = (slotId == 0) ? 7 : 10;
        String cmd = "AT+EGMR=1," + egmrIndex + ",\\"" + imeiStr + "\\"";
        int res = sendAtCommandNative(cmd);
        return res == 0;
    }

    private native int sendAtCommandNative(String cmd);
}`
      },
      {
        className: 'Lcom/mediatek/engineermode/usb/UsbPhyTuningActivity;',
        superClass: 'Landroid/app/Activity;',
        sourceFile: 'UsbPhyTuningActivity.java',
        accessFlags: ['public'],
        methodsCount: 6,
        fieldsCount: 3,
        securityNotes: 'สลับโหมดพอร์ต USB ระหว่างโหมดชาร์จไฟ/MTP กับโหมด UART TX/RX สำหรับกล่องซ่อมหรือบอร์ด ESP32',
        smaliCode: `.class public Lcom/mediatek/engineermode/usb/UsbPhyTuningActivity;
.super Landroid/app/Activity;
.source "UsbPhyTuningActivity.java"

.method public switchUsbToUartMode(Z)Z
    .locals 3
    .param p1, "enableUart"    # Z

    const-string v0, "/sys/devices/platform/mt_usb/usb_mode"
    if-eqz p1, :cond_usb
    const-string v1, "uart_debug_rx_tx"
    goto :goto_write

    :cond_usb
    const-string v1, "usb_peripheral_adb"

    :goto_write
    invoke-static {v0, v1}, Lcom/mediatek/engineermode/ShellExe;->writeSysfsNode(Ljava/lang/String;Ljava/lang/String;)Z
    move-result v2
    return v2
.end method`,
        javaPseudoCode: `package com.mediatek.engineermode.usb;

import android.app.Activity;
import com.mediatek.engineermode.ShellExe;

public class UsbPhyTuningActivity extends Activity {
    public boolean switchUsbToUartMode(boolean enableUart) {
        String node = "/sys/devices/platform/mt_usb/usb_mode";
        String mode = enableUart ? "uart_debug_rx_tx" : "usb_peripheral_adb";
        return ShellExe.writeSysfsNode(node, mode);
    }
}`
      }
    ],
    files: [
      { path: 'AndroidManifest.xml', name: 'AndroidManifest.xml', size: 18420, compressedSize: 5120, isDir: false, category: 'manifest', hexPreview: '03 00 08 00 34 48 00 00 01 00 1C 00 24 12 00 00' },
      { path: 'classes.dex', name: 'classes.dex', size: 4612890, compressedSize: 1984120, isDir: false, category: 'dex', hexPreview: '64 65 78 0A 30 33 39 00 B8 7E 91 2C 4F 10 8A 31' },
      { path: 'resources.arsc', name: 'resources.arsc', size: 1249080, compressedSize: 1249080, isDir: false, category: 'resources', hexPreview: '02 00 0C 00 38 0F 13 00 01 00 00 00 1C 00 1C 00' },
      { path: 'lib/arm64-v8a/libem_nvram_jni.so', name: 'libem_nvram_jni.so', size: 148920, compressedSize: 64210, isDir: false, category: 'native', hexPreview: '7F 45 4C 46 02 01 01 00 00 00 00 00 00 00 00 00' },
      { path: 'lib/arm64-v8a/libem_usb_jni.so', name: 'libem_usb_jni.so', size: 96400, compressedSize: 41200, isDir: false, category: 'native', hexPreview: '7F 45 4C 46 02 01 01 00 00 00 00 00 00 00 00 00' },
      { path: 'META-INF/CERT.RSA', name: 'CERT.RSA', size: 4192, compressedSize: 3110, isDir: false, category: 'cert', hexPreview: '30 82 10 5C 06 09 2A 86 48 86 F7 0D 01 07 02 A0' },
      { path: 'assets/nvram_table_mt6893.bin', name: 'nvram_table_mt6893.bin', size: 32768, compressedSize: 12040, isDir: false, category: 'assets', hexPreview: '4D 54 4B 5F 4E 56 52 41 4D 5F 56 34 00 01 08 00' }
    ]
  },
  'frp-helper': {
    fileName: 'BypassGuard_Service_Admin_v5.1.apk',
    fileSize: 3912040,
    packageName: 'com.repairlab.frpservice.admin',
    versionName: '5.1.4-PRO',
    versionCode: 514,
    minSdk: 26,
    targetSdk: 33,
    compileSdk: 33,
    signatureAlgo: 'SHA256withRSA (TestKey Signed)',
    certSha256: 'E4:91:2B:77:0F:18:C3:65:12:4D:9A:8B:33:E1:7F:00:54:8A:29:1D:C6:4E:3B:88:11:2A:76:5C:99:0D:4E:12',
    isRealUpload: false,
    nativeLibs: ['lib/arm64-v8a/libsec_usb_bridge.so'],
    manifestXml: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.repairlab.frpservice.admin"
    android:versionCode="514"
    android:versionName="5.1.4-PRO">

    <uses-sdk android:minSdkVersion="26" android:targetSdkVersion="33" />

    <uses-permission android:name="android.permission.MANAGE_USERS" />
    <uses-permission android:name="android.permission.WRITE_SETTINGS" />
    <uses-permission android:name="android.permission.WRITE_SECURE_SETTINGS" />
    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />

    <application
        android:allowBackup="true"
        android:label="@string/app_name"
        android:testOnly="false">

        <activity
            android:name="com.repairlab.frpservice.admin.SetupWizardLauncher"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.HOME" />
                <category android:name="android.intent.category.DEFAULT" />
            </intent-filter>
        </activity>

        <receiver
            android:name="com.repairlab.frpservice.admin.DeviceOwnerReceiver"
            android:exported="true"
            android:permission="android.permission.BIND_DEVICE_ADMIN">
            <meta-data
                android:name="android.app.device_admin"
                android:resource="@xml/device_admin_policies" />
            <intent-filter>
                <action android:name="android.app.action.DEVICE_ADMIN_ENABLED" />
            </intent-filter>
        </receiver>
    </application>
</manifest>`,
    permissions: [
      {
        name: 'android.permission.MANAGE_USERS',
        protectionLevel: 'signature',
        descriptionThai: 'จัดการบัญชีผู้ใช้ในเครื่องและรีเซ็ตสถานะ SetupWizard (USER_SETUP_COMPLETE)'
      },
      {
        name: 'android.permission.WRITE_SECURE_SETTINGS',
        protectionLevel: 'signature',
        descriptionThai: 'เขียนค่า Settings.Secure.USER_SETUP_COMPLETE = 1 และเปิดโหมด ADB'
      },
      {
        name: 'android.permission.REQUEST_INSTALL_PACKAGES',
        protectionLevel: 'dangerous',
        descriptionThai: 'อนุญาตให้ติดตั้งไฟล์ APK เสริมระหว่างอยู่ในหน้าตั้งค่าเริ่มต้น'
      }
    ],
    components: [
      {
        name: 'com.repairlab.frpservice.admin.SetupWizardLauncher',
        type: 'activity',
        exported: true,
        intentFilters: ['android.intent.action.MAIN', 'android.intent.category.HOME']
      },
      {
        name: 'com.repairlab.frpservice.admin.DeviceOwnerReceiver',
        type: 'receiver',
        exported: true,
        intentFilters: ['android.app.action.DEVICE_ADMIN_ENABLED']
      }
    ],
    resources: [
      { id: '0x7f0a0001', type: 'string', key: 'app_name', value: 'SetupWizard Service Utility', config: 'default' },
      { id: '0x7f0a0002', type: 'string', key: 'adb_enable_cmd', value: 'settings put global adb_enabled 1', config: 'default' },
      { id: '0x7f0a0003', type: 'string', key: 'setup_complete_cmd', value: 'settings put secure user_setup_complete 1', config: 'default' },
      { id: '0x7f0f0001', type: 'xml', key: 'device_admin_policies.xml', value: '<device-admin><uses-policies><wipe-data/><reset-password/></uses-policies></device-admin>', config: 'xml' }
    ],
    smaliClasses: [
      {
        className: 'Lcom/repairlab/frpservice/admin/SetupWizardLauncher;',
        superClass: 'Landroid/app/Activity;',
        sourceFile: 'SetupWizardLauncher.java',
        accessFlags: ['public'],
        methodsCount: 3,
        fieldsCount: 1,
        securityNotes: 'ปลดสถานะหน้าล็อก SetupWizard โดยเขียนค่าลงตาราง Settings.Secure และ Settings.Global',
        smaliCode: `.class public Lcom/repairlab/frpservice/admin/SetupWizardLauncher;
.super Landroid/app/Activity;
.source "SetupWizardLauncher.java"

.method public completeDeviceProvisioning()V
    .locals 4

    invoke-virtual {p0}, Lcom/repairlab/frpservice/admin/SetupWizardLauncher;->getContentResolver()Landroid/content/ContentResolver;
    move-result-object v0

    const-string v1, "user_setup_complete"
    const/4 v2, 0x1
    invoke-static {v0, v1, v2}, Landroid/provider/Settings$Secure;->putInt(Landroid/content/ContentResolver;Ljava/lang/String;I)Z

    const-string v1, "device_provisioned"
    invoke-static {v0, v1, v2}, Landroid/provider/Settings$Global;->putInt(Landroid/content/ContentResolver;Ljava/lang/String;I)Z

    return-void
.end method`,
        javaPseudoCode: `package com.repairlab.frpservice.admin;

import android.app.Activity;
import android.content.ContentResolver;
import android.provider.Settings;

public class SetupWizardLauncher extends Activity {
    public void completeDeviceProvisioning() {
        ContentResolver cr = getContentResolver();
        Settings.Secure.putInt(cr, "user_setup_complete", 1);
        Settings.Global.putInt(cr, "device_provisioned", 1);
    }
}`
      }
    ],
    files: [
      { path: 'AndroidManifest.xml', name: 'AndroidManifest.xml', size: 9412, compressedSize: 3120, isDir: false, category: 'manifest' },
      { path: 'classes.dex', name: 'classes.dex', size: 2140900, compressedSize: 890120, isDir: false, category: 'dex' },
      { path: 'resources.arsc', name: 'resources.arsc', size: 420100, compressedSize: 420100, isDir: false, category: 'resources' }
    ]
  }
};

export const INITIAL_PARTITIONS: PartitionInfo[] = [
  {
    id: 'p-preloader',
    name: 'preloader_a',
    startAddr: '0x0000000000',
    sizeStr: '4.00 MB',
    sizeBytes: 4194304,
    fsType: 'RAW / BROM',
    region: 'BOOT1',
    critical: true,
    descriptionThai: 'บูตโหลดเดอร์ขั้นแรก (First-stage Loader) สำหรับเริ่มต้น DRAM และรับคำสั่ง BROM/Download',
    status: 'intact'
  },
  {
    id: 'p-nvram',
    name: 'nvram',
    startAddr: '0x0000800000',
    sizeStr: '64.00 MB',
    sizeBytes: 67108864,
    fsType: 'EXT4 / BIN',
    region: 'USERAREA',
    critical: true,
    descriptionThai: 'เก็บค่า IMEI 1/2, MAC Address Wi-Fi/Bluetooth และค่า Calibration คลื่นวิทยุ (ห้ามลบโดยไม่ Backup!)',
    status: 'Backed Up'
  },
  {
    id: 'p-nvdata',
    name: 'nvdata',
    startAddr: '0x0004800000',
    sizeStr: '64.00 MB',
    sizeBytes: 67108864,
    fsType: 'EXT4',
    region: 'USERAREA',
    critical: true,
    descriptionThai: 'พาร์ติชันแคชของ NVRAM ที่ระบบเมานต์ใช้งานจริงขณะเปิดเครื่อง (/mnt/vendor/nvdata)',
    status: 'Backed Up'
  },
  {
    id: 'p-persist',
    name: 'persist',
    startAddr: '0x0008800000',
    sizeStr: '48.00 MB',
    sizeBytes: 50331648,
    fsType: 'EXT4',
    region: 'USERAREA',
    critical: true,
    descriptionThai: 'เก็บข้อมูลเซนเซอร์สแกนลายนิ้วมือ, เซนเซอร์หมุนจอ และสถานะบัญชี Cloud บางรุ่น',
    status: 'intact'
  },
  {
    id: 'p-frp',
    name: 'frp',
    startAddr: '0x000B800000',
    sizeStr: '1.00 MB',
    sizeBytes: 1048576,
    fsType: 'RAW',
    region: 'USERAREA',
    critical: false,
    descriptionThai: 'พาร์ติชัน Factory Reset Protection (เก็บสถานะติดล็อกบัญชี Google หลังล้างเครื่อง)',
    status: 'intact'
  },
  {
    id: 'p-boot',
    name: 'boot_a',
    startAddr: '0x000C000000',
    sizeStr: '64.00 MB',
    sizeBytes: 67108864,
    fsType: 'ANDROID_BOOT',
    region: 'USERAREA',
    critical: false,
    descriptionThai: 'เก็บ Kernel และ Ramdisk (ใช้สำหรับ Patch Magisk หรือแก้เครื่องค้างโลโก้)',
    status: 'intact'
  },
  {
    id: 'p-vbmeta',
    name: 'vbmeta_a',
    startAddr: '0x0010000000',
    sizeStr: '8.00 MB',
    sizeBytes: 8388608,
    fsType: 'AVB 2.0',
    region: 'USERAREA',
    critical: false,
    descriptionThai: 'ตรวจสอบลายเซ็นดิจิทัล Android Verified Boot (Disable DM-Verity เมื่อดัดแปลงระบบ)',
    status: 'intact'
  },
  {
    id: 'p-super',
    name: 'super',
    startAddr: '0x0012000000',
    sizeStr: '8.50 GB',
    sizeBytes: 9126805504,
    fsType: 'DYNAMIC (EROFS)',
    region: 'USERAREA',
    critical: false,
    descriptionThai: 'Dynamic Partition รวม system, vendor, product และ odm เข้าด้วยกัน',
    status: 'intact'
  },
  {
    id: 'p-userdata',
    name: 'userdata',
    startAddr: '0x0232000000',
    sizeStr: '108.40 GB',
    sizeBytes: 116393613721,
    fsType: 'F2FS (FBEv2)',
    region: 'USERAREA',
    critical: false,
    descriptionThai: 'ข้อมูลผู้ใช้ แอปที่ติดตั้ง รูปภาพ และรหัสผ่านหน้าจอ (เข้ารหัส File-Based Encryption)',
    status: 'intact'
  }
];
