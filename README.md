# Eksplorasi Tipe Kepribadian

Website interaktif bertema laut untuk menjelajahi empat kelompok kepribadian MBTI: Analysts (NT), Diplomats (NF), Sentinels (SJ), dan Explorers (SP). Kartu dapat digeser, dibalik, dan dijelajahi melalui tampilan 3D.

## Fitur

- Kartu 3D dengan sisi depan dan belakang yang interaktif.
- Navigasi kartu dengan tombol, keyboard, atau geser pada layar sentuh.
- Animasi latar laut, gelembung, ikan, dan logo.
- Musik latar yang dapat dinyalakan atau dimatikan.
- Tampilan kartu alternatif jika browser tidak mendukung WebGL.
- Tata letak responsif untuk ponsel, tablet, laptop, dan desktop.

## Menjalankan proyek

Proyek ini berupa website statis dan tidak memerlukan proses build atau instalasi package.

1. Clone repository, atau unduh lalu ekstrak ZIP proyek.
2. Buka terminal di folder proyek.
3. Jalankan server lokal:

   ```powershell
   py -m http.server 8000
   ```

   Jika perintah `py` tidak tersedia, gunakan:

   ```powershell
   python -m http.server 8000
   ```

4. Buka [http://localhost:8000](http://localhost:8000) di browser.
5. Untuk menghentikan server, tekan `Ctrl+C` di terminal.

Gunakan server lokal, bukan membuka `index.html` langsung, agar file musik dan aset lain dimuat dengan benar.

## Kontrol

| Aksi | Cara |
| --- | --- |
| Pindah ke kartu berikutnya/sebelumnya | Tombol `Next` / `Prev`, tombol panah kiri/kanan, atau geser kartu |
| Membalik kartu | Klik atau ketuk kartu |
| Memutar atau menghentikan musik | Klik tombol indikator musik di kanan bawah |

Browser dapat membatasi autoplay. Jika musik tidak mulai otomatis, klik tombol musik untuk memutarnya.

## Struktur proyek

```text
.
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── script.js
│   ├── card-fallback.js
│   ├── data.js
│   └── intro.js
├── assets/
│   └── audio/
│       └── Tides_of_Clarity.mp3
├── intro_2.js
├── intro_3.js
└── intro_4.js
```

`index.html` memuat `js/script.js` dan `js/card-fallback.js`. `js/data.js`, `js/intro.js`, serta `intro_2.js`, `intro_3.js`, dan `intro_4.js` disimpan sebagai file alternatif dan saat ini tidak dimuat oleh halaman. Audio yang digunakan halaman hanya lagu `assets/audio/Tides_of_Clarity.mp3`; efek suara laut prosedural tidak digunakan.

## Teknologi

- HTML, CSS, dan JavaScript
- [Three.js](https://threejs.org/) untuk kartu 3D, dimuat dari CDN
- Google Fonts: Baloo 2 dan Fredoka

Three.js dan Google Fonts memerlukan koneksi internet. Tidak ada framework atau package tambahan yang perlu dipasang.

## Catatan publikasi

Pastikan folder `assets/audio/` ikut diunggah agar musik tersedia. Periksa lisensi musik dan font sebelum mendistribusikan proyek secara publik. Sesuaikan pengaturan visibilitas repository dan tambahkan informasi lisensi proyek jika diperlukan.
