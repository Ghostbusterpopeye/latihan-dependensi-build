# Dokumentasi Keputusan Dependensi

## 1. Dependensi Utama Proyek

| Paket | Versi Pin | Kategori | Alasan Pemilihan |
| :--- | :--- | :--- | :--- |
| `express` | `4.22.3` | Direct (Production) | Framework web Node.js yang ringan, stabil, matang, dan memiliki dokumentasi serta ekosistem luas untuk membangun endpoint HTTP sederhana. |

### Aturan Pengelolaan

- Seluruh dependensi produksi di-pin menggunakan **exact version** (tanpa `^`, `~`, `*`, atau `latest`).
- `package-lock.json` wajib di-commit ke repositori untuk mengunci versi seluruh *transitive dependency* (68 paket total).
- Dependabot diaktifkan melalui `.github/dependabot.yml` dengan jadwal mingguan.

---

## 2. Keputusan Arsitektur Studi Kasus 1: "Dependency Hell"

### Skenario

- **Service A** membutuhkan `libX@1.x`
- **Service B** membutuhkan `libX@2.x` (*breaking change*)
- Keduanya harus berjalan di satu server yang sama.

### Strategi yang Dipilih: Isolasi Container (Docker Multi-Container)

Setiap service dikemas ke dalam `Dockerfile` dan container terpisah sehingga masing-masing memiliki `node_modules` dan runtime terisolasi, lalu dijalankan berdampingan pada satu host server (misalnya melalui Docker Compose / reverse proxy).

```text
+---------------------------------------------------+
|                   Host Server                     |
|                                                   |
|  +---------------------+   +-------------------+  |
|  | Container Service A |   | Container Service B| |
|  |  - node:20-alpine   |   |  - node:20-alpine  | |
|  |  - libX@1.x         |   |  - libX@2.x        | |
|  +---------------------+   +-------------------+  |
+---------------------------------------------------+
```

### Trade-off

| Aspek | Keuntungan | Kekurangan / Biaya |
| :--- | :--- | :--- |
| **Isolasi versi** | Konflik `libX@1.x` vs `libX@2.x` selesai total tanpa memaksa upgrade berisiko. | Konsumsi RAM/disk sedikit lebih besar karena masing-masing container punya image/layer sendiri. |
| **Deployment** | Tiap service dapat di-build, diuji, dan di-deploy secara independen. | Membutuhkan orkestrasi sederhana (Docker / Docker Compose). |
| **Keamanan & Maintenance** | Kerentanan atau update di satu service tidak langsung memengaruhi service lain. | Perlu menjaga `Dockerfile` dan `package-lock.json` di kedua service. |
