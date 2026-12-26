<div align="center">

# LectureLens

**Dari rekaman kuliah ke latihan mandiri.** Temukan bagian yang penting, cek kutipan aslinya, lalu uji ingatanmu.

[![Tes Windows dan Linux](https://github.com/Muhafaizz/LectureLens/actions/workflows/tests.yml/badge.svg)](https://github.com/Muhafaizz/LectureLens/actions/workflows/tests.yml)
![Whisper Tiny](https://img.shields.io/badge/Whisper-Tiny-6547d7)
![Bahasa](https://img.shields.io/badge/UI-Indonesia-41319a)

[**Unduh ZIP**](https://github.com/Muhafaizz/LectureLens/archive/refs/heads/main.zip) · [**Video panduan · 44 detik**](https://github.com/Muhafaizz/LectureLens/raw/refs/heads/main/docs/panduan.mp4) · [Cara pakai](#cara-pakai) · [Pengujian](#pengujian)

[![Transkrip, ringkasan, dan kutipan sumber pada contoh Struktur Data](docs/overview.png)](docs/panduan.mp4)

</div>

Ubah rekaman kuliah menjadi transkrip bertanda waktu, ringkasan, kartu belajar, dan kuis. Telusuri kutipan sumber dan ekspor catatan langsung di browser dengan Whisper Tiny.

## Coba dalam satu menit

Ekstrak **seluruh** ZIP, lalu buka **index.html** di Chrome atau Edge. Contoh *Mengenal Struktur Data* langsung tampil. Pilih **Tanya**, masukkan “Bagaimana prinsip FIFO?”, lalu klik waktu **01:08**. Transkrip akan menyorot penjelasan tentang antrean. Buka **Kartu** untuk mengingat kembali istilah yang dihilangkan.

## Cara pakai

| 1 · Impor materi | 2 · Latih ingatan |
| --- | --- |
| [![Dialog impor](docs/import.png)](docs/import.png) | [![Kartu belajar setelah jawaban dibuka](docs/cards.png)](docs/cards.png) |
| Klik **Materi baru**. Pilih satu file atau tempel teks. Untuk rekaman, tentukan bahasa lalu tekan **Olah materi**. | Tebak bagian yang kosong sebelum menekan **Lihat jawaban**. Gunakan panah untuk berganti kartu atau pilih **Kuis**. |

**3 · Periksa sumber.** Klik waktu di bawah kutipan untuk berpindah ke bagian rekaman. Jika materi hanya berisi teks, tombol putar menjalankan sorotan baca tanpa suara. Klik **Edit** untuk memperbaiki istilah, ejaan nama, atau penanda waktu. Mengolah ulang transkrip akan membuat ulang latihan.

**4 · Cari dan simpan.** Tab **Tanya** mengurutkan hingga tiga kutipan berdasarkan kecocokan kata. Jika tidak ada yang cocok, coba istilah yang lebih spesifik. **Unduh TXT** menyimpan catatan, kartu, dan transkrip. Untuk PDF, pilih **Ekspor PDF → Simpan sebagai PDF** di dialog cetak. Unduh sebelum mengganti materi atau menutup tab.

<details><summary>Lihat contoh pencarian kutipan</summary>

![Pencarian kata kunci FIFO beserta waktu sumber](docs/search.png)

</details>

## Cara kerja

- **Transkripsi audio** menggunakan [Whisper Tiny](https://huggingface.co/Xenova/whisper-tiny) lewat Transformers.js. Browser mengubah audio menjadi mono 16 kHz dan menjalankan inferensi dalam Web Worker. Pilih bahasa Indonesia, Inggris, atau deteksi otomatis. Model dapat salah mengenali dialek, nama, dan istilah teknis.
- **Ringkasan** memilih bagian asli menggunakan frekuensi istilah lintas bagian, lalu mengembalikannya sesuai urutan materi. **Tanya** mencari kutipan, bukan percakapan generatif.
- **Latihan** menyembunyikan kata kunci dari teks. Kuis menggunakan istilah dari bagian lain sebagai pilihan. Materi yang sangat pendek belum tentu menghasilkan cukup kartu untuk kuis.
- **Privasi**. Aplikasi tidak mengunggah rekaman ke server transkripsi. Browser menghubungi jsDelivr dan Hugging Face untuk mengambil pustaka dan model ketika mengolah audio. Gunakan rekaman yang kamu miliki atau diizinkan untuk diproses.

| Sumber | Batas dan kebutuhan |
| --- | --- |
| Audio | Hingga 30 menit dan 80 MB. Gunakan WAV atau MP3 yang dapat didekode browser. Pengunduhan model memerlukan internet. |
| TXT, SRT, VTT atau teks tempel | Maksimal 200.000 karakter dan 3.500 bagian. Fitur teks bekerja offline. |
| Teks dengan waktu | Awali tiap baris dengan `[00:25]` atau `[01:02:03]`. Tanpa waktu, rujukan memakai nomor bagian. |

## Pengujian

[Hasil uji aplikasi dan model](https://github.com/Muhafaizz/LectureLens/actions/runs/51935133872) · [Riwayat pengujian](https://github.com/Muhafaizz/LectureLens/actions)

Sepuluh pengujian inti mencakup parser, waktu, kutipan, kartu, kuis, dan kesalahan input. Tes antarmuka membuka file tanpa jaringan di Chrome dan Edge pada Windows Server 2022/2025 serta Chrome di Ubuntu. Tes memeriksa antara lain impor subtitle, pengunduhan TXT, persiapan cetak, dan lebar layar 320–1.366 piksel. Dialog cetak sistem digantikan fungsi uji.

Uji model lokal di Chromium memakai bobot sungguhan yang telah diunduh dan [sampel audio bahasa Inggris](https://huggingface.co/datasets/Xenova/transformers.js-docs/resolve/main/jfk.wav). Tes memeriksa satu frasa dan pemutaran audio. Akurasi rekaman kuliah berbahasa Indonesia belum diukur. Video menyajikan urutan tampilan aplikasi dengan waktu pemrosesan dipersingkat.

Di Windows Server 2025, Chrome juga lulus uji versi satu file dan uji model dengan data publik. Pengujian ini tidak mencakup Windows 10 dan 11 desktop.

### Menjalankan pengujian sendiri

Node.js 22 dan browser terpasang hanya diperlukan untuk perintah pengembangan.

```sh
npm ci --ignore-scripts
npm test
node tests/browser.cjs chrome
node tests/model.cjs chrome
node portable.cjs
```

Perintah uji model memerlukan internet. Perintah terakhir menghasilkan **LectureLens.html** berisi seluruh antarmuka dalam satu file. Model tetap diambil saat dibutuhkan. Font DM Sans disertakan dengan [SIL Open Font License](fonts/OFL.txt).

## Topik

`lecture-notes` `speech-to-text` `whisper` `transformers-js` `automatic-speech-recognition` `flashcards` `quiz` `edtech` `indonesian-language` `javascript` `webassembly` `browser-app`
