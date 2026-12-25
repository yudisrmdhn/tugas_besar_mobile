
# BUILD GUIDE
# SehatSigap Mobile Application

## 1. Pendahuluan

Dokumen ini menjelaskan langkah-langkah konfigurasi dan pembuatan Development Build aplikasi SehatSigap menggunakan Expo Application Services (EAS).

## 2. Persyaratan

Sebelum melakukan build, pastikan sudah tersedia:
- Node.js dan npm.
- Source code proyek SehatSigap.
- Akun Expo.
- Expo CLI melalui npx.
- EAS CLI.
- File konfigurasi app.json.
- File konfigurasi eas.json.

## 3. Konfigurasi Project

### 3.1 Instalasi Dependensi

Jalankan perintah:

```bash
npm install
```

### 3.2 Instalasi EAS CLI

Jalankan perintah:

```bash
npx eas-cli --version
```

### 3.3 Login Expo

Jalankan:

```bash
npx eas-cli login
```

Verifikasi akun:

```bash
npx eas-cli whoami
```

### 3.4 Konfigurasi EAS

Jalankan:

```bash
npx eas-cli build:configure
```

Pilih akun Expo yang digunakan dan platform Android serta iOS.

## 4. Konfigurasi Development Build

File `eas.json` berisi tiga profil build:
- development
- preview
- production

Profil development menggunakan:

```json
{
  "developmentClient": true,
  "distribution": "internal"
}
```

## 5. Proses Build Android

Jalankan perintah:

```bash
npx eas-cli build --platform android --profile development
```

Tahapan proses:
1. EAS memeriksa konfigurasi project.
2. Memasang expo-dev-client jika belum tersedia.
3. Menentukan Android application ID.
4. Menyiapkan Android Keystore.
5. Mengunggah project ke server Expo.
6. Menjalankan proses Gradle.
7. Menghasilkan file build Android.

## 6. Hasil Development Build

Development Build Android SehatSigap berhasil dibuat melalui Expo EAS.

Informasi build:

- Project: sehatsigap
- Akun Expo: putrinikma
- Platform: Android
- Profile: development
- Application ID: com.putrinurnikma.sehatsigap

Link hasil build:

https://expo.dev/accounts/putrinikma/projects/sehatsigap/builds/1b5da463-4a68-4033-9525-88517f25379d

## 7. Instalasi Aplikasi

Untuk memasang aplikasi pada perangkat Android:
1. Buka link hasil build melalui browser HP.
2. Unduh file APK.
3. Izinkan instalasi dari sumber yang diizinkan jika diminta.
4. Instal aplikasi.
5. Buka aplikasi SehatSigap.

## 8. Catatan

Development Build telah berhasil dibuat. Instalasi dan pengujian langsung pada perangkat Android masih menjadi tahap validasi lanjutan.

## 9. Kesimpulan

Proses konfigurasi EAS dan pembuatan Development Build Android berhasil dilakukan. Dengan konfigurasi ini, proyek SehatSigap telah memiliki profil build untuk pengembangan, pengujian internal, dan produksi.
