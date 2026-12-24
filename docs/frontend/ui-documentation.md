
# SehatSigap - UI Documentation

## 1. Overview

SehatSigap merupakan aplikasi mobile berbasis React Native dan Expo yang dirancang untuk membantu pengguna mengakses layanan bantuan medis darurat.

Dokumentasi ini menjelaskan struktur antarmuka (User Interface), halaman aplikasi, komponen utama, serta navigasi yang tersedia.

## 2. Technology

Teknologi yang digunakan dalam pengembangan antarmuka SehatSigap:

- React Native: membangun antarmuka aplikasi mobile.
- Expo: mendukung proses pengembangan dan pengujian aplikasi.
- TypeScript: mendukung penulisan kode dengan tipe data.
- React Navigation: mengatur navigasi antarhalaman.
- React Native Maps: menampilkan peta.
- React Native Reanimated: mendukung animasi antarmuka.
- Zustand: mengelola state aplikasi.

## 3. Application Structure

Antarmuka aplikasi dibagi menjadi dua bagian utama:

### 3.1 User Interface

Antarmuka pengguna menyediakan halaman:

1. Splash Screen
2. Login
3. Register
4. Home
5. Dashboard
6. Emergency
7. Profile

### 3.2 Admin Interface

Antarmuka Admin menyediakan halaman untuk melihat dan mengelola permintaan bantuan medis yang masuk.

## 4. UI Components

### 4.1 Splash Screen

Splash Screen merupakan halaman awal yang ditampilkan ketika aplikasi dibuka sebelum pengguna diarahkan ke halaman autentikasi atau halaman utama.

### 4.2 Login Screen

Halaman Login digunakan oleh pengguna untuk masuk ke aplikasi menggunakan akun yang telah terdaftar.

Komponen utama:
- Input email.
- Input password.
- Tombol Login.
- Navigasi menuju halaman Register.

### 4.3 Register Screen

Halaman Register digunakan untuk membuat akun baru.

Komponen utama:
- Input nama lengkap.
- Input nomor telepon.
- Input email.
- Input password.
- Tombol Register.

### 4.4 Home Screen

Home merupakan halaman utama pengguna.

Komponen utama:
- Header SehatSigap.
- Indikator status koneksi.
- Informasi kondisi offline.
- Tampilan peta.
- Tombol Emergency.
- Akses menuju Dashboard apabila tersedia.

### 4.5 Dashboard Screen

Dashboard menyediakan akses terhadap informasi dan fitur utama aplikasi.

### 4.6 Emergency Screen

Halaman Emergency digunakan untuk mengakses informasi dan aktivitas terkait permintaan bantuan medis darurat.

### 4.7 Profile Screen

Halaman Profile merupakan bagian navigasi pengguna untuk mengakses informasi akun dan pengaturan profil.

### 4.8 Admin Screen

Halaman Admin digunakan untuk memantau dan mengelola permintaan bantuan medis.

Komponen utama:
- Daftar permintaan bantuan.
- Informasi status permintaan.
- Filter status.
- Tombol untuk menerima permintaan.
- Tombol untuk menolak permintaan.
- Tombol Logout.

## 5. Navigation Structure

Navigasi aplikasi dibedakan berdasarkan peran pengguna.

### User Navigation

- Home
- Dashboard
- Emergency
- Profile

### Admin Navigation

Admin diarahkan menuju halaman khusus Admin setelah proses autentikasi dan pemeriksaan role.

## 6. UI Responsiveness

Antarmuka Home mendukung penyesuaian tampilan pada ukuran layar yang berbeda, termasuk perangkat tablet dan orientasi landscape.

Penggunaan React Native Reanimated juga diterapkan untuk mendukung animasi interaksi pada komponen tertentu.

## 7. UI Testing

Pengujian antarmuka dilakukan menggunakan Jest dan React Native Testing Library.

Pengujian mencakup:
- Rendering halaman.
- Tampilan komponen utama.
- Interaksi tombol.
- Kondisi offline.
- Konfirmasi permintaan darurat.
- Interaksi pada halaman Admin.

Pengujian menggunakan mock pada beberapa dependency sehingga hasilnya merupakan pengujian komponen dan interaksi UI, bukan pengujian menyeluruh terhadap perangkat maupun layanan backend secara langsung.
