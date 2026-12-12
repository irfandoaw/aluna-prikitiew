# Aluna Prikitiew

App pendamping persalinan untuk iPhone (web app offline, dipasang di Home Screen).

- Timer kontraksi + deteksi pola 5-1-1
- Kabar otomatis ke suami via ntfy
- Tombol darurat, checklist tas RS, riwayat untuk bidan
- Kartu ukuran bayi & tips mingguan, mode latihan

Stack: React, Tailwind CSS, komponen gaya shadcn/ui (Radix), Motion, Lucide.
Data pribadi (kontak, riwayat) hanya tersimpan di HP pemakai.

## Pengembangan
```
npm ci
npm run dev
npm run build
```
Setiap push ke `main` otomatis di-deploy ke GitHub Pages.
