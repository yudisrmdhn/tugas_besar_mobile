# SehatSigap — Smart Health & Emergency Response System

**SehatSigap** adalah aplikasi mobile berbasis Android yang dirancang untuk membantu pengguna mendapatkan akses layanan darurat kesehatan secara lebih cepat melalui pemanfaatan Location-Based Services (LBS). Aplikasi ini menghubungkan pengguna dengan informasi lokasi, fasilitas kesehatan, dan fitur respons keadaan darurat.

Proyek ini dikembangkan sebagai implementasi **Sustainable Development Goals (SDG) 3: Good Health and Well-Being**.

---

## 1. Tujuan Pengembangan

SehatSigap dikembangkan untuk mendukung akses terhadap layanan kesehatan dan respons keadaan darurat melalui aplikasi mobile yang memanfaatkan teknologi lokasi dan integrasi layanan berbasis cloud.

Tujuan pengembangan:
- Mempermudah pengguna mengakses fitur bantuan darurat.
- Menampilkan informasi lokasi pengguna melalui peta interaktif.
- Membantu pengguna menemukan fasilitas kesehatan di sekitar lokasi.
- Mendukung pengelolaan informasi akun dan autentikasi pengguna.
- Menyediakan pengelolaan data yang terintegrasi dengan Supabase.

## 2. Fitur Utama

### 2.1 One-Tap Panic Button
Fitur tombol darurat untuk mempermudah pengguna mengakses fungsi bantuan ketika menghadapi situasi darurat.

### 2.2 Interactive Mapping
Menampilkan peta interaktif dengan memanfaatkan lokasi pengguna dan komponen peta pada perangkat mobile.

### 2.3 Real-Time Location
Memanfaatkan Location-Based Services (LBS) untuk memperoleh dan menampilkan posisi pengguna.

### 2.4 Hospital Geofencing
Mendukung pemanfaatan informasi geografis fasilitas kesehatan berdasarkan area lokasi.

### 2.5 Authentication & User Profile
Menyediakan proses autentikasi pengguna dan pengelolaan informasi profil melalui Supabase.

### 2.6 Secure Storage
Memanfaatkan Expo SecureStore untuk penyimpanan data tertentu secara lebih aman pada perangkat.

### 2.7 Offline-First Emergency Contacts
Mendukung ketersediaan informasi kontak darurat ketika konektivitas jaringan terbatas.

### 2.8 Network & Synchronization
Mendukung pemantauan konektivitas dan pengelolaan sinkronisasi data aplikasi.

## 3. Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| React Native | Pengembangan aplikasi mobile |
| Expo | Development dan build aplikasi |
| TypeScript | Bahasa pemrograman |
| Supabase | Autentikasi dan layanan database |
| React Native Maps | Peta interaktif |
| Expo Location | Akses lokasi perangkat |
| Expo SecureStore | Penyimpanan data secara aman |
| Zustand | Pengelolaan state aplikasi |
| Jest | Pengujian kode |
| EAS Build | Proses build aplikasi Android |

## 4. Arsitektur Sistem

SehatSigap menggunakan pendekatan pemisahan komponen antarmuka, layanan aplikasi, pengelolaan state, dan integrasi layanan eksternal.

Gambaran arsitektur:

```text
                 USER
                   |
                   v
          MOBILE APPLICATION
             React Native
                   |
          +--------+--------+
          |        |        |
          v        v        v
          UI     Hooks    Store
          |        |        |
          +--------+--------+
                   |
                   v
             SERVICES LAYER
                   |
       +-----------+-----------+
       |           |           |
       v           v           v
    Supabase    Location    Network
    Service     Service     Service
       |           |           |
       v           v           v
   Database    GPS / Maps   Connectivity
   & Auth       Services    Monitoring
```

**Penjelasan arsitektur:**

1. Presentation Layer: menampilkan antarmuka dan menerima interaksi pengguna.
2. Hooks & State Management: mengelola state serta logika penggunaan fitur aplikasi.
3. Services Layer: menangani komunikasi dengan layanan eksternal dan pengolahan data.
4. External Services: menyediakan autentikasi, database, informasi lokasi, dan konektivitas.

## 5. Struktur Folder Project

Struktur utama project:

```text
SehatSigap/
│
├── assets/
│
├── docs/
│   └── backend/
│       ├── backend-documentation.md
│       ├── database-documentation.md
│       └── security-documentation.md
│
├── src/
│   ├── app/
│   │   ├── _layout.tsx
│   │   ├── admin.tsx
│   │   ├── dashboard.tsx
│   │   ├── emergency.tsx
│   │   ├── index.tsx
│   │   ├── login.tsx
│   │   ├── profile.tsx
│   │   ├── register.tsx
│   │   └── splash.tsx
│   │
│   ├── components/
│   │   ├── ConnectionStatus.tsx
│   │   ├── CustomMarker.tsx
│   │   ├── DocumentStatus.tsx
│   │   ├── EmergencyButton.tsx
│   │   ├── MapView.tsx
│   │   ├── OfflineBanner.tsx
│   │   ├── PermissionStatus.tsx
│   │   ├── SearchBar.tsx
│   │   └── SecurityStatus.tsx
│   │
│   ├── constants/
│   │   └── colors.ts
│   │
│   ├── hooks/
│   │   ├── useLocationTracking.ts
│   │   ├── useRealtimeData.ts
│   │   └── useSearch.ts
│   │
│   ├── services/
│   │   ├── authService.ts
│   │   ├── emergencyService.ts
│   │   ├── facilityService.ts
│   │   ├── locationService.ts
│   │   ├── networkService.ts
│   │   ├── offlineService.ts
│   │   ├── realtimeService.ts
│   │   ├── searchService.ts
│   │   ├── secureStorage.ts
│   │   └── supabase.ts
│   │
│   ├── store/
│   │   └── useAppStore.ts
│   │
│   ├── types/
│   │   ├── index.ts
│   │   ├── offline.types.ts
│   │   └── realtime.types.ts
│   │
│   └── utils/
│       └── haversine.ts
│
├── tests/
│   └── backend/
│       ├── auth.test.ts
│       ├── emergency.test.ts
│       └── facility.test.ts
│
├── App.tsx
├── app.json
├── eas.json
├── index.ts
├── jest.config.js
├── jest.setup.js
├── package.json
├── package-lock.json
└── tsconfig.json
```

## 6. Persyaratan Sistem

Sebelum menjalankan project, pastikan perangkat pengembangan telah memiliki:

- Node.js dan npm.
- Git.
- Expo CLI melalui penggunaan `npx expo`.
- Akun dan project Supabase.
- Expo Go untuk pengujian awal atau perangkat Android untuk pengujian aplikasi.

## 7. Instalasi dan Menjalankan Project

### 7.1 Clone Repository

```bash
git clone https://github.com/yudisrmdhn/tugas_besar_mobile.git
```

Masuk ke direktori project:

```bash
cd tugas_besar_mobile
```

### 7.2 Instalasi Dependencies

```bash
npm install
```

### 7.3 Konfigurasi Environment

Buat file `.env` pada direktori utama project.

Masukkan konfigurasi Supabase sesuai project yang digunakan:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Ganti nilai tersebut dengan kredensial project Supabase yang sebenarnya.

**Catatan keamanan:** Jangan mengunggah file `.env` yang berisi kredensial pribadi ke repository publik. Gunakan `.env.example` yang hanya berisi placeholder sebagai panduan konfigurasi.

### 7.4 Menjalankan Aplikasi

Jalankan perintah:

```bash
npx expo start
```

Untuk membersihkan cache Metro Bundler:

```bash
npx expo start -c
```

Pengujian dapat dilakukan menggunakan Expo Go atau development build yang sesuai dengan konfigurasi project.

## 8. Build Aplikasi Android (APK)

Project menggunakan Expo Application Services (EAS) untuk menghasilkan aplikasi Android.

### 8.1 Instalasi dan Login EAS

```bash
npm install -g eas-cli
eas login
```

### 8.2 Konfigurasi Build

Pastikan file `eas.json` memiliki profil preview dengan konfigurasi APK.

Contoh:

```json
{
  "cli": {
    "version": ">= 16.0.0",
    "appVersionSource": "remote"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      }
    }
  }
}
```

### 8.3 Menjalankan Build APK

```bash
eas build -p android --profile preview
```

Setelah proses build berhasil, unduh file APK melalui tautan hasil build dari Expo EAS.

File APK dapat dipasang pada perangkat Android untuk pengujian dan demonstrasi aplikasi.

## 9. Pengujian

Pengujian dilakukan untuk memeriksa fungsi utama aplikasi dan integrasi layanan.

Pengujian mencakup:

- Autentikasi pengguna.
- Pengelolaan profil.
- Navigasi halaman aplikasi.
- Akses lokasi perangkat.
- Tampilan peta interaktif.
- Fitur tombol darurat.
- Informasi fasilitas kesehatan.
- Pengelolaan penyimpanan lokal.
- Konektivitas dan sinkronisasi data.

Pengujian otomatis menggunakan Jest dengan file pengujian yang tersedia pada direktori `tests/backend/`.

## 10. Tim Pengembang

Proyek SehatSigap dikembangkan secara berkelompok oleh tiga anggota dengan pembagian tanggung jawab sebagai berikut:

| Anggota | Fokus Tanggung Jawab |
|---|---|
| Anggota 1 | Backend & Database |
| Anggota 2 | Frontend & Performance |
| Anggota 3 | Integrasi sistem, pengujian, dan dokumentasi |

## 11. Repository

GitHub: https://github.com/yudisrmdhn/tugas_besar_mobile

---

**SehatSigap — Smart Health & Emergency Response System**

Dikembangkan sebagai proyek akademik untuk mendukung Sustainable Development Goals (SDG) 3: Good Health and Well-Being.
