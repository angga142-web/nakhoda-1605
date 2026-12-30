# Nakhoda 1605

Game dagang laut Nusantara, 1605 sampai 1669. Isi saat ini: mode solo dari dagang sampai duel 3D, dengan kampanye 1605-1669, sikap penguasa, dan tiga jalan hidup.

## Menjalankan

    npm install
    npm run ekonomi        # 10 dunia x 100 bot x 64 tahun, hasil di hasil/ekonomi.txt
    npm run perang         # 300 duel per pasangan kapal, hasil di hasil/perang.txt
    npm run pemain         # pemain otomatis main 2 tahun, hasil di hasil/pemain.txt
    npm run tes
    npm run layar          # main otomatis di browser, butuh Playwright untuk Python
    npm run bangun         # ubah aturan TypeScript jadi JavaScript untuk browser
    npx serve tampilan     # main di browser

Setelah mengubah aturan/perang.ts, jalankan `npm run perang` lalu `npm run bangun`.

## Susunan

- `aturan/`    aturan game tanpa tampilan. Dipakai simulasi, browser, dan nanti server.
  - `data.ts`     barang, pelabuhan, kapal dagang
  - `ekonomi.ts`  harga, stok, kejadian, muson, lama berlayar
  - `pedagang.ts` pedagang komputer dan kabar harga yang dibawa kapal
  - `permainan.ts` mode solo: palka, kontrak, awak, gudang, pelayaran, kejadian, hasil duel
  - `perang.ts`   gerak kapal, meriam, tarung geladak, nakhoda komputer
  - `acak.ts`     pengacak dengan seed
- `simulasi/`  bot pedagang, duel massal, dan pemain otomatis
- `tampilan/`  tanpa bundler
  - `index.html`, `utama.js`              kerangka dan panel
  - `peta.js`, `kota.js`, `kemudi.js`     peta, pemandangan pelabuhan, laut dari belakang kemudi
  - `duel.html`, `laga.js`, `model.js`    duel 3D (Three.js), dibuka di dalam iframe
  - `aturan/`                             hasil `npm run bangun`, jangan diedit langsung
- `tes/`       tes aturan
- `hasil/`     keluaran simulasi terakhir

Semua angka kapal dan harga adalah angka keseimbangan game, bukan data sejarah.

Garis pantai: Natural Earth 1:10m, domain publik.

Panduan kerja dan status: CLAUDE.md. Rencana: RENCANA.md.
