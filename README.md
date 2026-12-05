# 🌱 SIPPA TK
Sistem Informasi Administrasi Pembayaran SPP dan Perkembangan Anak TK (SKPL FNC01 – Jurusan Sistem Informasi UNDA).

Web statis (HTML, CSS, JavaScript), responsif untuk PC dan HP. Data demo disimpan di `localStorage` browser.

## Fitur per peran
| Peran | Hak akses |
|---|---|
| Admin | Tambah/ubah/cari data anak, kelola kegiatan (tambah/ubah/hapus/cari), buat tagihan SPP per periode, catat pembayaran, status, riwayat, tunggakan, rekap (ekspor CSV/cetak) |
| Guru | Lihat data anak, kelola kegiatan pembelajaran, catat hasil perkembangan (BB/MB/BSH/BSB), riwayat dan rekap perkembangan |
| Kepala Sekolah | Rekap pembayaran dan tunggakan, laporan perkembangan anak |
| Orang Tua | Status dan riwayat SPP anak, perkembangan anak |

Auto-logout setelah 10 menit tidak aktif (sesuai SKPL).

## Akun demo
`admin/admin123` · `guru/guru123` · `kepsek/kepsek123` · `ortu/ortu123`

## Menjalankan
Buka `index.html` di browser, atau jalankan `python -m http.server`.

## Deploy ke GitHub Pages
1. Buat repository baru, lalu upload `index.html`, `style.css`, `app.js`, `README.md`.
2. Buka **Settings → Pages**, pilih Source **Deploy from a branch**, branch `main`, folder `/ (root)`.
3. Situs aktif di `https://<username>.github.io/<nama-repo>/`.

## Catatan
Ini prototipe tanpa backend: login dan data hanya di sisi browser, jadi **belum aman untuk data nyata**. Untuk produksi, gunakan backend dan database (misalnya PHP/MySQL atau Node.js) dengan password ter-hash.
