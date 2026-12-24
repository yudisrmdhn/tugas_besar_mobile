
# SehatSigap - Feature Documentation

## 1. Overview

SehatSigap merupakan aplikasi Smart Health & Emergency Response System yang dikembangkan untuk membantu pengguna mengirimkan permintaan bantuan medis darurat.

Aplikasi menggunakan React Native dan Expo sebagai teknologi frontend serta Supabase sebagai layanan backend.

Dokumentasi ini menjelaskan fitur utama, alur kerja, dan integrasi yang digunakan dalam aplikasi.

## 2. Authentication

Fitur Authentication digunakan untuk mengelola proses masuk dan pendaftaran akun pengguna.

### 2.1 Register

Pengguna dapat membuat akun baru dengan mengisi informasi:
- Nama lengkap.
- Nomor telepon.
- Email.
- Password.

Data autentikasi dikelola menggunakan Supabase Authentication.

Informasi profil pengguna disimpan pada tabel profiles.

### 2.2 Login

Pengguna dapat masuk menggunakan email dan password yang telah terdaftar.

Setelah autentikasi berhasil, aplikasi memeriksa informasi profil dan role pengguna untuk menentukan halaman yang dapat diakses.

### 2.3 Session Management

Aplikasi memeriksa session pengguna agar status autentikasi dapat dipertahankan selama session masih berlaku.

Pengguna juga dapat melakukan Logout untuk mengakhiri session.

## 3. Emergency Request

Fitur Emergency Request memungkinkan pengguna mengirimkan permintaan bantuan medis darurat.

### 3.1 Emergency Submission

Alur proses:
1. Pengguna membuka halaman Home.
2. Pengguna menekan tombol Emergency.
3. Aplikasi memeriksa status koneksi.
4. Aplikasi meminta akses lokasi perangkat apabila diperlukan.
5. Aplikasi memperoleh koordinat lokasi pengguna.
6. Koordinat disimpan pada state aplikasi.
7. Aplikasi mengirimkan permintaan darurat melalui service.
8. Aplikasi menampilkan informasi hasil pengiriman permintaan.

Permintaan dibuat melalui fungsi createEmergencyRequest.

Pesan permintaan yang digunakan:
"Permintaan bantuan medis darurat".

### 3.2 Emergency History

Fitur ini digunakan untuk mengambil riwayat permintaan darurat pengguna.

Data diperoleh melalui service emergency.

### 3.3 Latest Emergency Request

Aplikasi menyediakan pengambilan data permintaan darurat terbaru untuk menampilkan informasi permintaan terakhir.

### 3.4 Realtime Subscription

Service emergency mendukung subscription Supabase Realtime untuk menerima pembaruan data permintaan darurat.

## 4. Location and Map

Fitur peta digunakan untuk menampilkan informasi lokasi pada antarmuka aplikasi.

### 4.1 Map Display

Halaman Home menampilkan peta menggunakan React Native Maps.

### 4.2 User Location

Aplikasi menggunakan layanan lokasi perangkat untuk memperoleh koordinat pengguna ketika melakukan pengiriman permintaan darurat.

Penggunaan lokasi memerlukan izin akses lokasi dari perangkat.

### 4.3 Medical Facilities

Aplikasi mengambil informasi fasilitas medis dari tabel medical_facilities melalui Supabase.

Data fasilitas medis yang digunakan mencakup informasi koordinat yang divalidasi sebelum digunakan.

## 5. Network Status

Aplikasi memiliki mekanisme pemantauan status koneksi jaringan.

Fungsi yang tersedia:
- Menampilkan status koneksi.
- Menampilkan peringatan ketika perangkat offline.
- Mencegah pengiriman permintaan darurat ketika tidak tersedia koneksi internet.

## 6. Admin Management

Fitur Admin digunakan untuk mengelola permintaan bantuan medis yang masuk.

Fungsi utama:
- Menampilkan daftar permintaan.
- Mengambil data dari Supabase.
- Menampilkan statistik permintaan.
- Melakukan filter berdasarkan status.
- Menerima permintaan bantuan.
- Menolak permintaan bantuan.
- Menampilkan konfirmasi sebelum tindakan dilakukan.
- Melakukan Logout.

Status permintaan yang digunakan dalam pengelolaan meliputi:
- Pending
- Accepted
- Rejected

## 7. State Management

Zustand digunakan untuk mengelola state aplikasi.

Pengelolaan state mencakup informasi yang dibutuhkan oleh halaman dan fitur aplikasi, termasuk informasi lokasi dan status jaringan.

## 8. Backend Integration

Aplikasi menggunakan Supabase sebagai layanan backend.

Integrasi meliputi:

### 8.1 Supabase Authentication

Digunakan untuk:
- Register.
- Login.
- Logout.
- Pemeriksaan session.
- Pengambilan informasi pengguna.

### 8.2 Supabase Database

Tabel yang digunakan dalam integrasi aplikasi antara lain:
- profiles
- medical_facilities
- Data permintaan darurat sesuai struktur database project.

### 8.3 Supabase Realtime

Digunakan oleh service emergency untuk mendukung subscription terhadap perubahan data permintaan darurat.

## 9. Error Handling

Aplikasi menangani beberapa kondisi kesalahan, antara lain:
- Koneksi internet tidak tersedia.
- Pengguna belum memberikan izin lokasi.
- Koordinat lokasi tidak valid.
- Proses autentikasi gagal.
- Pengiriman permintaan darurat gagal.
- Pengambilan data dari backend gagal.

## 10. Testing

Pengujian dilakukan menggunakan Jest dan React Native Testing Library.

Pengujian frontend mencakup:
- Rendering komponen.
- Interaksi pengguna.
- Kondisi online dan offline.
- Pengiriman permintaan darurat menggunakan mock.
- Pengelolaan permintaan pada halaman Admin.

Pengujian dengan mock tidak dapat dijadikan bukti bahwa seluruh integrasi berjalan pada backend produksi.
