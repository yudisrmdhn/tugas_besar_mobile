
# TESTING REPORT
# SehatSigap Mobile Application

## 1. Pendahuluan

Testing report ini mendokumentasikan hasil pengujian integrasi pada aplikasi SehatSigap.

Pengujian dilakukan menggunakan Jest dengan konfigurasi jest-expo untuk memastikan fungsi utama aplikasi berjalan sesuai kondisi yang diharapkan.

## 2. Tujuan Pengujian

- Menguji validasi input autentikasi.
- Menguji proses autentikasi pengguna.
- Menguji validasi permintaan darurat.
- Menguji pengambilan data permintaan darurat.
- Menguji izin dan layanan lokasi GPS.
- Menguji proses pemantauan lokasi.

## 3. Tools Pengujian

| Tools | Kegunaan |
|---|---|
| Jest | Framework pengujian |
| jest-expo | Preset pengujian Expo |
| TypeScript | Bahasa pemrograman |
| VS Code | Lingkungan pengembangan |
| Supabase Mock | Simulasi layanan backend |
| Expo Location Mock | Simulasi layanan lokasi |

## 4. Hasil Pengujian

Pengujian dilakukan terhadap empat test suite.

| No. | Test Suite | Jumlah Test | Hasil |
|---|---|---:|---|
| 1 | auth-flow.test.ts | 4 | PASS |
| 2 | emergency-flow.test.ts | 5 | PASS |
| 3 | user-admin-flow.test.ts | 6 | PASS |
| 4 | location-flow.test.ts | 9 | PASS |
| | **Total** | **24** | **PASS** |

## 5. Detail Pengujian

### 5.1 Authentication Flow

Pengujian mencakup:
- Validasi email kosong.
- Validasi password kosong.
- Validasi nama kosong.
- Validasi format email.

Hasil: Seluruh test berhasil.

### 5.2 Emergency Flow

Pengujian mencakup:
- Validasi latitude.
- Validasi longitude.
- Validasi autentikasi pengguna.
- Pengambilan permintaan darurat terbaru.
- Pengambilan riwayat permintaan darurat.

Hasil: Seluruh test berhasil.

### 5.3 User Admin Flow

Pengujian mencakup:
- Pengambilan sesi pengguna.
- Pengambilan data pengguna.
- Proses logout.
- Penanganan kegagalan logout.
- Validasi registrasi.
- Validasi login.

Hasil: Seluruh test berhasil.

### 5.4 Location Flow

Pengujian mencakup:
- Pemeriksaan izin lokasi.
- Permintaan izin lokasi.
- Pemeriksaan layanan GPS.
- Pengambilan koordinat lokasi.
- Penolakan akses lokasi.
- Penanganan GPS tidak aktif.
- Validasi koordinat.
- Konfigurasi interval GPS.
- Penghentian GPS tracking.

Hasil: Seluruh test berhasil.

## 6. Perintah Pengujian

Pengujian dijalankan menggunakan perintah:

```bash
npm test -- --runInBand
```

Hasil terminal terakhir:

```text
Test Suites: 4 passed, 4 total
Tests:       24 passed, 24 total
Snapshots:   0 total
```

## 7. Kesimpulan

Berdasarkan hasil pengujian, sebanyak 24 test dari empat test suite berhasil dijalankan tanpa kegagalan.

Pengujian menggunakan mock untuk mensimulasikan layanan eksternal seperti Supabase dan Expo Location. Oleh karena itu, hasil ini menunjukkan keberhasilan pengujian fungsi pada lingkungan test, bukan bukti bahwa seluruh fitur telah diuji langsung pada perangkat nyata.

Pengujian perangkat Android secara langsung masih diperlukan sebagai validasi lanjutan.
