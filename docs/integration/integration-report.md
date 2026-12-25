
# INTEGRATION REPORT
# SehatSigap Mobile Application

## 1. Pendahuluan

SehatSigap merupakan aplikasi mobile yang dikembangkan untuk membantu pengguna memperoleh informasi dan layanan terkait kondisi darurat serta fasilitas kesehatan.

Laporan ini mendokumentasikan proses integrasi sistem yang dilakukan pada Milestone 7, khususnya dari sisi System Reliability, Testing, dan Deployment.

## 2. Tujuan Integrasi

Tujuan integrasi sistem adalah:
- Memastikan layanan aplikasi dapat bekerja bersama.
- Meningkatkan keandalan sistem dalam kondisi jaringan berbeda.
- Memastikan pengelolaan izin lokasi berjalan dengan baik.
- Memastikan proses autentikasi pengguna berjalan sesuai fungsi.
- Menyiapkan konfigurasi aplikasi untuk proses deployment Android.

## 3. Komponen Sistem

Komponen yang terlibat dalam integrasi meliputi:

| Komponen | Fungsi |
|---|---|
| authService | Mengelola registrasi, login, logout, dan data pengguna |
| emergencyService | Mengelola permintaan dan riwayat darurat |
| locationService | Mengelola izin dan pengambilan lokasi GPS |
| networkService | Mendukung pengelolaan koneksi jaringan |
| offlineService | Mendukung kebutuhan operasi offline |
| realtimeService | Mendukung komunikasi data secara realtime |
| Supabase | Backend dan autentikasi aplikasi |
| Expo | Framework pengembangan aplikasi mobile |

## 4. Implementasi System Reliability

Implementasi peningkatan keandalan sistem meliputi:

### 4.1 Network Status Hook

File: `src/hooks/useNetworkStatus.ts`

Digunakan untuk memantau status koneksi internet menggunakan NetInfo.

### 4.2 Location Permission Hook

File: `src/hooks/useLocationPermission.ts`

Digunakan untuk memeriksa dan meminta izin akses lokasi pengguna.

### 4.3 Error Handler

File: `src/utils/errorHandler.ts`

Digunakan untuk menangani kesalahan dan menghasilkan pesan error yang lebih mudah dipahami.

### 4.4 Network Checker

File: `src/utils/networkChecker.ts`

Digunakan untuk memeriksa koneksi internet dan memastikan koneksi tersedia sebelum proses tertentu dilakukan.

## 5. Integrasi Layanan Lokasi

Layanan lokasi menggunakan Expo Location untuk:
- Memeriksa izin akses lokasi.
- Meminta izin lokasi kepada pengguna.
- Memeriksa status layanan GPS.
- Mengambil koordinat lokasi pengguna.
- Melakukan pemantauan lokasi secara berkala menggunakan RxJS Observable.

Sistem juga memiliki dua konfigurasi jarak tracking:
- GPS normal: 20 meter.
- GPS darurat: 5 meter.

## 6. Integrasi Autentikasi dan Permintaan Darurat

Autentikasi menggunakan Supabase Auth untuk mendukung registrasi, login, logout, dan pengambilan data pengguna.

Emergency Service digunakan untuk:
- Membuat permintaan darurat.
- Memvalidasi koordinat lokasi.
- Mengambil riwayat permintaan darurat.
- Mengambil permintaan darurat terbaru.

## 7. Konfigurasi Deployment

Aplikasi dikonfigurasi menggunakan Expo Application Services (EAS).

Konfigurasi deployment meliputi:
- `app.json` sebagai konfigurasi utama aplikasi.
- `eas.json` sebagai konfigurasi profil build.
- Android application ID: `com.putrinurnikma.sehatsigap`.
- Development Build menggunakan profil `development`.
- Project EAS: `@putrinikma/sehatsigap`.

Development Build Android berhasil dibuat melalui EAS Build.

## 8. Kesimpulan

Implementasi integrasi pada Milestone 7 mencakup peningkatan keandalan sistem, integrasi layanan autentikasi dan lokasi, pengujian fungsi utama, serta konfigurasi deployment Android.

Berdasarkan proses yang telah dilakukan, seluruh 24 test pada empat test suite berhasil dijalankan.

Development Build Android juga berhasil dibuat melalui layanan Expo EAS.

Pengujian langsung seluruh fitur pada perangkat Android masih perlu dilakukan sebagai tahap validasi lanjutan.