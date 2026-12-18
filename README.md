# Latihan Dependensi & Build

Proyek latihan penerapan standar pengelolaan dependensi, *reproducible build*, *containerization* multi-stage, dan otomasi CI/CD pada aplikasi Node.js (Pertemuan 13).

**NAMA:** SULTAN SHALAHUDDIN AL AYUBI  
**NIM:** E41252399

## Prasyarat

- Node.js `>=20.0.0` (versi ter-pin di `.nvmrc`: `20.11.1`, gunakan `nvm use` jika tersedia)
- npm (terbundel bersama Node.js)
- Docker (opsional untuk menjalankan build container secara lokal)

## Setup

```bash
npm ci
```

> Gunakan `npm ci` (bukan `npm install`) untuk memastikan instalasi bersifat *reproducible* sesuai `package-lock.json`.

## Menjalankan

```bash
npm start
```

Buka `http://localhost:3000` untuk melihat respons JSON:

```json
{"status":"ok","message":"Berjalan di Docker"}
```

## Build Docker Multi-Stage

```bash
docker build -t latihan-app:1.0.0 .
docker run -d -p 3000:3000 --name latihan latihan-app:1.0.0
curl http://localhost:3000
docker stop latihan && docker rm latihan
```

## Standar Dependensi & Kebijakan Update

- **Versi exact**: seluruh dependensi aplikasi di-pin pada versi exact di `package.json` (`"express": "4.22.3"`), dan `package-lock.json` wajib di-commit.
- **Alasan pemilihan dependensi**: lihat [docs/dependencies.md](docs/dependencies.md).
- **Audit keamanan**: jalankan `npm audit` secara berkala dan otomatis di CI (`npm audit --audit-level=high`).
- **Kebijakan update**:
  - *Patch* (`x.y.Z`): dapat diperbarui secara otomatis melalui Dependabot setelah lolos CI.
  - *Minor* (`x.Y.z`): review ringan dan verifikasi test sebelum merge.
  - *Major* (`X.y.z`): wajib review mendalam, baca *changelog*, dan pengujian menyeluruh di branch terpisah.

## CI/CD

Pipeline GitHub Actions (`.github/workflows/ci.yml`) menjalankan 4 job:

1. **build** — `npm ci`, `npm run lint`, `npm test`, `npm run build`, dan upload build artifact.
2. **security-audit** — `npm audit --audit-level=high` (fail jika ada kerentanan *high*/*critical*).
3. **docker-build** — build image Docker multi-stage menggunakan Buildx.
4. **reproducible-check** — menjalankan `npm ci` dua kali dan membandingkan checksum SHA-256 `node_modules`.
