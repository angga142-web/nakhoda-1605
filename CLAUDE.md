# Nakhoda 1605

Game dagang laut di Nusantara, 1605-1669, main di browser (HP dulu). Terinspirasi High Seas Trader (1995), nanti jadi multiplayer dengan satu dunia bersama. Pemiliknya Angga: bahasa Indonesia santai, jawaban langsung tanpa basa-basi, kritik jujur, jangan banyak tanya balik.

**Posisi sekarang: fase 1 selesai dibuat, belum lulus.** Syarat lulus: 5 dari 10 penguji main lagi besoknya tanpa disuruh. Belum pernah diuji ke orang atau di HP sungguhan. Jangan mulai fase 3 (online) sebelum ini lulus.

Rencana lengkap, riset, dan sumber sejarah ada di `RENCANA.md` (salinan 29 Des 2026). Kalau bertentangan dengan file ini atau kode, percaya kode, lalu file ini.

## Perintah

    npm ci
    npm run tes        # 41 tes aturan, sekitar 15 detik
    npm run cek        # tipe TypeScript, hanya aturan/ simulasi/ tes/
    npm run bangun     # aturan/*.ts -> tampilan/aturan/*.js
    npm run layar      # main satu putaran penuh di browser, gambar ke hasil/layar/ (butuh Playwright Python)
    npm run pemain     # pemain otomatis: 2 tahun dan kampanye penuh -> hasil/pemain.txt
    npm run ekonomi    # 10 dunia x 100 bot x 64 tahun, sekitar 3 menit -> hasil/ekonomi.txt
    npm run perang     # 300 duel per pasangan, beberapa menit -> hasil/perang.txt dan tampilan/aturan/peluang.js
    npx serve tampilan # main di browser

Main dari HP: https://angga142-web.github.io/nakhoda-1605/ . Tiap push ke `main` memasang ulang `tampilan/` ke sana (`.github/workflows/pages.yml`).

## Susunan

- `aturan/` semua aturan, TypeScript murni tanpa DOM. `permainan.ts` (mode solo), `perang.ts` (duel), `ekonomi.ts`, `pedagang.ts` (saingan komputer), `data.ts` (angka), `acak.ts` (pengacak ber-seed), `legenda.ts` (isi legenda dan relik, hanya data), `asisten.ts` (saran Asih Isyana, dagang), `panglima.ts` (saran Angga Wirayuda, keamanan dan aba-aba duel), `wakil.ts` (kejadian yang diputuskan penasihat).
- `tampilan/` JavaScript biasa tanpa framework dan bundler. `utama.js` (panel, putaran waktu, simpanan), `peta.js`, `lukis.js` (semua latar: SVG dirender sekali ke kanvas), `legenda.js` (gambar legenda dan relik), `asih.js`, `angga.js`, dan `saingan.js` (potret), `teropong.js` (kapal di cakrawala), `dermaga.js` (satu mesin 3D untuk semua layar selain peta dan kemudi: kapal di dermaga atau di laut dengan alat di geladak, kota dari atas, galangan), `ruang3d.js` (ruang 3D pasar, syahbandar, kedai, palka, kabin), `kemudi.js` (laut dari belakang roda), `duel.html` + `laga.js` (duel), `model.js` (kapal, laut, efek). Three.js 0.160.1 dari CDN sebagai `window.THREE`.
- `simulasi/` bot untuk mengecek keseimbangan. `tes/` tes aturan dan `layar.py`.

## Aturan kerja

1. **Aturan hanya di `aturan/`.** Tampilan memanggil fungsi `G.*` dan menggambar hasilnya. Jangan menghitung harga, peluang, atau kerusakan di `tampilan/`.
2. **Jangan edit `tampilan/aturan/`.** Itu hasil build, tapi ikut di-commit karena halaman disajikan statis. Jalankan `npm run bangun` setelah mengubah `aturan/`.
3. **Mengubah `perang.ts`:** jalankan `npm run perang` juga. Layar latihan menampilkan angka dari `peluang.js`.
4. **Mengubah angka ekonomi atau kapal:** bandingkan `hasil/` sebelum dan sesudah. Jangan menyetel dengan perasaan.
5. **Tidak ada `Math.random` atau `Date` di `aturan/`.** Pakai `acakDari(g)`. Seed sama harus memberi hasil sama, dan ada tesnya.
6. **`Permainan` harus tetap JSON polos.** Menambah kolom berarti menaikkan `versi` dan menambah langkah di `naikkanVersi`, supaya simpanan pemain tidak rusak.
7. **Nama di kode dan teks layar berbahasa Indonesia.** Teks ke pemain memakai "lo".
8. **Ukuran acuan 360-390 px.** Tombol minimal 44 px, tidak ada geser ke samping. Lihat gambarnya setelah mengubah tampilan.

## Cara kerja yang tidak kelihatan dari kode

- `E.nilai` menghitung efek beli dan jual ke harga. Beli lalu jual di tempat yang sama harus selalu rugi.
- Harga pelabuhan lain adalah kabar lama yang dibawa kapal (`papan`, `catatan`). Jangan tampilkan harga asli pelabuhan lain.
- `dunia.hari` terus maju. `dunia.kalender` memetakan tahun permainan ke tahun sejarah, jadi kampanye pendek melompati tahun. Untuk tahun sejarah pakai `E.tahun(d)`, jangan `hari / 365`.
- Paling banyak satu ancaman per pelayaran. Ini keputusan desain, karena keluhan terbesar game aslinya adalah perang yang tidak bisa dihindari.
- Duel dibuka di iframe. Urutan `postMessage`: `duel.html` kirim `siap`, `utama.js` kirim `{duel}` dari `siapkanDuel(g)`, duel membalas `{hasil}`, lalu `terapkanDuel(g, hasil)`.
- Angin laut dari `E.angin(hari)`: vektor tiupan yang berputar lewat delapan mata angin dalam setahun (Januari kencang dari barat laut, Juli dari tenggara, di antaranya lemah). Nama angin adalah arah asalnya. `faktorAngin` 0,25 sampai 1,05, `hariTertahan` adalah tambahan hari dibanding angin samping dan sudah termasuk di `lama`. Angin duel terpisah dan acak.
- Arah: di `perang.ts` y ke utara dan `h` searah jarum jam. Di Three.js z = -y.
- `window.claude?.hot` hanya ada di versi artifact claude.ai. Aman diabaikan di tempat lain.
- Menit main per tanggal dicatat di `localStorage` (`nakhoda-1605-uji`) dan hanya keluar kalau penguji menekan Menu > Kirim catatan main. Dua tanggal berarti ia main lagi besoknya.
- **Pemuatan dan simpanan**: `#muat` di `index.html` tampil sampai `utama.js` jalan. Kalau ada modul yang gagal diunduh, halaman dimuat ulang dua kali, lalu muncul tombol Coba lagi. Font dimuat tanpa menahan halaman, jangan kembalikan ke `<link>` biasa. "Mulai berdagang" minta konfirmasi kalau ada simpanan. Kalau tab lain menyimpan, tab ini berhenti (`basi`) supaya tidak menimpa.
- Kalau dari satu pelabuhan tidak ada dagangan yang untung, Asih memakai `pindahKe(g)`: pelabuhan yang barangnya bisa dijual untung di tempat ketiga. Saran pertama Asih harus selalu punya `aksi`.
- Kalau Three.js atau WebGL gagal, `duel.html` kirim `{gagal}` dan pemain kembali ke pilihan kejadian.
- Asih hanya menghitung dari yang pemain tahu (`catatan`, palka, pilihan kejadian). Jangan beri dia harga asli pelabuhan lain. `saran(g)` tidak boleh mengubah `g` atau memakai pengacak. Ia aturan biasa, bukan model bahasa.
- Angga menghitung peluang dari duel percobaan dengan benih tetap (`peluangLawan`, hasilnya diingat). `mendesak(g)` murah dan boleh dipanggil tiap gambar, `laporan(g)` mahal dan hanya saat diminta.
- Nama penasihat bisa diganti di Menu, disimpan di `localStorage` (`nakhoda-1605-nama`), bukan di `Permainan`. Di tampilan pakai `nama()` atau `sapa()`, jangan tulis namanya langsung. Di kode id-nya tetap `asih` dan `angga`.
- Arsitektur tiap kota diatur di `RUPA` (`lukis.js`): bentuk atap, bahan dinding, warna, lantai, tenda, dan bangunan syahbandar. `ruangan(nama, kota)` mewarnai ruang sesuai kota.
- Tekstur bahan dan bayangan di `lukis.js`: `bahan()` membuat relief halus (frekuensi rendah, jangan sampai berbintik), `jatuh()` bayangan di tanah, `turun`/`naik`/`bulat` untuk teduh dan lengkung benda. Matahari di belakang, bayangan jatuh ke arah kita. Potret tidak memakai filter tekstur karena berkedip terus dan bisa boros baterai.
- Upah kru terkumpul harian di `g.gaji` dan dibayar tiap tanggal 1 (`gajian`), bersama perawatan kapal (`TARIF_RAWAT`, 3% harga kapal per bulan). Upah yang belum dibayar mengurangi `kekayaan`. Untuk ongkos per hari pakai `ongkosHarian`, bukan `upahHarian`.
- Setiap perubahan uang atau nilai barang harus lewat `bukukan(g, pos, n)` supaya neraca cocok, ada tesnya. Pos `kapal` (kapal dan meriam) tidak masuk laba rugi. Buku disimpan 36 bulan.
- `TUJUAN` berurutan, `CAPAIAN` boleh diraih kapan saja. Tanggal keduanya ada di `g.capai`; `null` berarti diraih sebelum tanggalnya dicatat.
- **Tombol back HP** (`popstate` di `utama.js`; diminta Angga 2 Jan 2027): menutup jendela, lalu mundur satu layar (`mundurKe`), lalu minta ditekan sekali lagi sebelum keluar. Jendela baru harus punya tombol `data-a="tutup"` supaya bisa ditutup lewat back. Riwayat hanya ditambah waktu ada ketukan, karena Chrome mengabaikan riwayat yang dibuat tanpa sentuhan.
- **Pengingat kontrak** (`#tugas`, dari `tugas(g)`; diminta Angga 2 Jan 2027 karena kontrak sering lupa diantar): menampilkan kontrak paling mendesak di semua layar kecuali waktu ada kejadian, dan diketuk untuk daftar lengkap. Selama ada kontrak, tulisan Tujuan di `#tuju` mengalah. `peta.js` memakai tinggi `#pojok` supaya pelabuhan tidak tertutup.
- **Peta bisa digeser** (`peta.js`; diminta Angga 2 Jan 2027 karena Aceh tidak kelihatan di HP). Skalanya paling kecil 16 piksel per derajat. Selama belum digeser, peta memastikan kapal dan tujuan kelihatan; di laut ia mengikuti kapal. Pelabuhan di luar layar disebut di tepi dan bisa diketuk. Tes memakai `nakhoda.peta.letak(p)`.
- Tombol Berlayar hanya ada di peta. `belumSiap(g, ke)` memberi alasan untuk layar konfirmasi. Di peta Asih memakai `saranRute`, Angga memakai `amanRute`.
- Kas minus di 3 gajian berturut-turut (`g.tunggak`, `BATAS_TUNGGAK`) berarti `sitaKapal`: kapal, meriam, dan muatan dilelang setengah harga, titipan batal, amanah turun 10, mulai lagi dari mayang dengan kas minimal 300. Gudang tetap. Utang sesudahnya dibatasi `BATAS_UTANG`, karena tanpa itu bisa jadi belasan ribu dan mustahil dilunasi. Di laut, penyitaan menunggu sampai lewat sehari di pelabuhan.
- Kejadian `legenda` menggantikan sebagian kejadian ringan (`karam`, `papasan`, `ikan`, `tenang`) di `berangkat`. Badai, karang, dan sakit tidak ikut diganti, karena waktu ikut diganti game jadi lebih mudah. Teks peluang di tombol dibuat dari data `Akibat` yang sama dengan yang diundi, jangan ditulis tangan.
- `kisah` tiap legenda harus jujur: sebut mana legenda, mana yang nyata, mana rekaan. Petunjuk relik tidak boleh menyebut nama pelabuhannya, ada tesnya.
- `g.harta` memegang satu peta. `palsu` jangan pernah ditampilkan sebelum pemain menggali di tempat yang benar. Relik yang disimpan tidak ikut dilelang saat kapal disita, dan tidak dihitung di `kekayaan` sampai dijual.
- `g.lapak` adalah ton yang benar-benar dijual di tiap pasar, terpisah dari `dunia.stok` yang menentukan harga. Jumlah wajarnya (`wajarLapak`) mengikuti daerah, musim panen (`E.panen`), kejadian, dan besar kapal, lalu pulih 1/60 per hari. Pala dan fuli dikali 0,3, karena tanpa itu bolak-balik Makassar ke Banda mengalahkan semua rute. Saingan komputer tidak memakai `lapak`.
- Hasil ukur 2 tahun, mayang, 10 dunia: bolak-balik Makassar ke Banda 26.900 perak sebelum ada `lapak` dan 14.200 sesudahnya, rute keliling Banda, Makassar, Gresik, Banjarmasin 22.300 dan 17.700. Kalau mengubah stok, pastikan rute keliling tetap menang.
- Bulan panen di `INFO_BARANG` dan fakta di `legenda.ts` punya sumber di `RENCANA.md`, bagian "Sumber legenda, relik, dan musim panen".
- **Pelayaran berwaktu nyata** (1 Jan 2027, meniru Penguin Isle): satu hari di laut = `HARI_NYATA` 20 detik, jadi 6 hari sekitar 2 menit, dan tetap jalan saat halaman ditutup. Tampilan mengirim `Date.now()` ke `G.majukan(g, kini)`; `aturan/` sendiri tetap tidak membaca jam. Kapal berhenti di kejadian sampai pemain menjawab. Di pelabuhan waktu dunia tidak berjalan. Jam HP yang dimajukan bisa mencurangi ini, di server harus memakai jam server.
- `g.token`: mulai 3, tambah 1 dari tiap tujuan dan pencapaian, tiap 5 pelayaran, kadang dari peti hanyut. `G.lewati` memakai satu token untuk sisa pelayaran, selalu lewat konfirmasi. Pembelian dengan uang sungguhan belum ada, perlu server dan penyedia pembayaran.
- `g.geladak`: empat alat (jala, dapur, tukang, lapak), satu hasil tiap `ISI_ALAT` 30 detik, paling banyak `JATAH` 3 kali tiap singgah atau pelayaran (`babakGeladak`), lima tingkat. Tanpa jatah, diam di pelabuhan jadi uang tanpa batas. Bot `simulasi/pemain.ts` ikut memetik; `TANPA_GELADAK=1` mematikannya untuk pembanding. Kekayaan bot pintar di kampanye sedang dengan dan tanpa geladak (60 permainan): bebas 28.800 dan 31.300, VOC 43.200 dan 43.000, penyelundup 37.500 dan 33.000, jadi pengaruhnya di dalam ayunan acak.
- **Biota laut**: tiga rombongan hewan di sekitar kapal tiap singgah atau pelayaran, diketuk untuk bekal seperlima hari makan kru (`tangkapBiota`). Jenisnya per pelabuhan di `BIOTA_KOTA` (`data.ts`). Di laut, paruh pertama memakai perairan asal, sisanya tujuan, dan `BIOTA_LAUT` mengganti hewan sungai. Modelnya dipilih dari `bentuk` (`hewan` di `dermaga.js`). `TANPA_BIOTA=1` mematikannya di bot. Kampanye sedang dengan dan tanpa biota (60): bebas 26.800 dan 28.800, VOC 46.600 dan 43.200, di dalam ayunan acak.
- **Latar 3D** (2 Jan 2027): kanvas `#dek3d` ada di belakang semua menu. Kelas `tiga` di `#app` berarti 3D-nya hidup, dan lukisan `lukis.js` hanya dipakai selama 3D belum siap atau gagal. `gambar3d` mengirim `suasana` (dek, kota, kapal, pasar, kontrak, kedai, palka, kabin) dan `jendela`, yaitu bagian kanvas yang tidak tertutup panel; `bidik` memaskan kameranya dengan `setViewOffset`. Selain `dek`, gambarnya setengah laju supaya hemat baterai. Isi tumpukan di palka mengikuti muatan sungguhan. `u.intip` adalah kapal yang sedang dilihat di galangan. Peta laut sengaja tetap datar karena dipakai memilih tujuan.
- **Gaya gambar** (2 Jan 2027, arahan Angga: seperti Planet of Lana II): satu warna jenuh menguasai tiap tempat, bayangan selalu nila tua dan bukan cokelat, benda jauh melebur ke warna langit, daun siluet di depan, oranye hanya untuk aksen dan tombol utama. Yang ditiru gayanya saja, tidak ada aset dari game itu. Cahaya bertingkat dan sapuan kuas dipasang sekali di awal `model.js` lewat `T.ShaderChunk`, jadi berlaku untuk semua `MeshLambertMaterial`; warna bendanya ikut ditarik ke warna `HemisphereLight`. Warna kota ada di `RUPA` (`langit`, `air`, `bukit`), laut lepas di `LEPAS` (`model.js`), siluet dan berkas cahaya di `#bingkai`. Sapuan kuas memudar di kejauhan supaya tidak berbintik. Lambung dan layar tidak menerima bayangan, karena jadi bergaris.
- **Pemegang kemudi** (`g.mudi`, `ketMudi`): `sendiri` sampai +20% laju kalau jarumnya dijaga, `asih` +4% laju dan bekal 20% lebih irit, `angga` 25% ancaman terhindar dan menghindar +8%, `nakhoda` +6/10/14% laju dan 10/15/20% ancaman terhindar. Nakhoda disewa di kedai, satu orang, di luar jatah `MAKS_AWAK`, upah 1/2,2/4,2 perak sehari. Ditanya saat pertama kali berlayar (`mudi` null), sesudah itu lewat tombol Kemudi. Hanya perompak, patroli, dan pungutan yang bisa terhindar. Ukuran bot 2 tahun, 120 permainan, pintar (nilai tengah): tanpa 5.900, Asih 6.900, Angga 6.800, nakhoda 6.300. Asih dengan laju +6% jadi 7.800, makanya diturunkan. Bot memakai Asih, `MUDI=tidak|angga|nakhoda` mengganti.
- **Sarang perompak** (`g.rawan`, `RAWAN` di `aturan/jalur.ts`, 2 Jan 2027, ide dari High Seas Trader): satu dari lima tempat, pindah tiap 45 sampai 75 hari dengan kabar di berita. Jalur yang lewat dicegat `SULIT.sarang` 2 kali lebih sering, jalur lain `SULIT.sepi` 0,8 kali, dan pencegatannya terjadi di tempat itu. Kalau di Laut Flores, semua jalur Banda kena; itu disengaja. Bot tidak menghindarinya. Ukuran 2 tahun, 120 permainan, sebelum dan sesudah: pintar 6.900 dan 6.800, pemula 4.100 dan 4.300, ancaman per pelayaran 0,31 dan 0,30.
- Peta harta yang dipegang muncul di kedai, palka, peta laut (`#harta`), dan Legenda lewat `kartuHarta`. Dulu hanya di Legenda, jadi pemain mengira petanya hilang.
- Layar `kota` menampilkan `dermaga.js` (kelas `dek`), kota dari atas ada di tombol Kota (`u.lukisan`). Di laut `u.dilaut` bernilai `dek`, `laut` (kemudi), atau `peta`; waktu ada kejadian `dek` diganti `laut` supaya musuhnya kelihatan. Gelembung adalah tombol HTML yang mengikuti titik 3D (`gambarGeladak`).
- **Cara lewat** (`Cara`: `lurus`, `putar`, `serbu`; 2 Jan 2027): hanya muncul di peta kalau jalurnya lewat sarang (`pilihanCara`). `putar` menambah jarak dari `jarakKitar` (minimal 220 km, sekitar 2 hari) dan memakai peluang `SULIT.sepi`; `jalurPutar` menggambar jalurnya. Selat Malaka hanya bisa dikitari lewat Banten dan barat Sumatra, jadi Palembang ke Aceh tambah 10 hari dan sebaliknya 16 hari. Bot yang selalu memutar hampir sama kayanya (7.400 lawan 7.500).
- **Sayembara** (`g.buru`): ditawarkan syahbandar yang jalurnya terganggu, hadiah `HADIAH_SARANG` 220, lalu `serbu` membuka kejadian `sarang`. Menang membuat `g.rawan.bubar` benar selama 30 hari. Kapal berkru 60 ke atas melawan tiga perahu, yang kecil hanya kepalanya (`perahuSarang`), karena pencalang menang duel pertama 47 dari 60 tapi tidak pernah yang kedua. Mayang dan padewakang yang dikemudikan komputer selalu kalah, lancaran ke atas selalu menang.
- **Kapal di cakrawala** (`cakrawala`, 35% pelayaran): `layar.isi` adalah jawabannya dan tidak boleh ditampilkan. Pemain melihat satu sampai tiga ciri (`CIRI`), dan `dugaan` hanya menghitung dari ciri yang kelihatan. Perompak yang menyamar menghapus ancaman lain di pelayaran itu, dan tidak muncul kalau ancamannya sudah lewat, jadi aturan satu ancaman tetap berlaku.
- **Saingan bernama** adalah `g.saingan[0]`, pedagang komputer biasa dengan nama dan potret (`NAMA.saingan`, rekaan, bisa diganti di Menu). Di `aturan/` ditulis "Saingan lo" dan `kabarkan` menggantinya dengan namanya. Waktu ia berangkat dari suatu pelabuhan, `lapak` barang yang ia beli tinggal separuh. Balapan (`g.lawan.balap`) bertaruh 6% kas, paling banyak 250; bot menang 49%.
- **Kejadian diputuskan penasihat** (`g.wakil`, `aturan/wakil.ts`; diminta Angga 2 Jan 2027 supaya kapal tidak tertahan): awalnya mati, dinyalakan dari tombol Kemudi atau di layar kejadian. `putuskan(g)` memakai `saran(g)[0]` dan dikirim tampilan ke `G.majukan`, jadi tetap jalan saat halaman ditutup. `permainan.ts` tidak mengimpor penasihat. Lebih dari dua hari sekaligus dirangkum di satu jendela. Jenis kejadian baru harus punya saran dengan `aksi`. Ukuran 120 permainan tanpa dan dengan: pintar 7.800 dan 7.400, pemula 4.300 dan 4.800.
- **Hitung mundur kejadian** (`TUNGGU_SOAL` 30 detik, `sisaTunggu`; diminta Angga 2 Jan 2027 supaya kapal bisa ditinggal): kalau `g.wakil` mati dan pemain tidak menjawab, `G.majukan` memanggil `putuskan`, juga saat halaman ditutup. Selama kejadian, `g.jam` adalah awal hitung mundurnya, jadi jawaban pemain harus mengisi `g.jam` lagi (`sesudahSoal`). Duel dan jendela yang terbuka mengulang hitungannya, `g.soal.tahan` ("Tunggu dulu") menghentikannya untuk kejadian itu saja. Keputusannya dirangkum waktu kapal sampai (`absen`).
- **Zoom kapal**: hanya di laut pada layar kapal (`dek`), lewat cubit, roda tetikus, atau tombol `#zum`. Jaraknya 0,55 sampai 2,2 kali (`jarakTuju` di `dermaga.js`).
- **Main sambil menunggu** (2 Jan 2027, diminta Angga: mancing, rasi bintang, Onet): tombol Main (`#santai`) di layar kapal waktu berlayar, aturannya di `aturan/senggang.ts`, layarnya di `tampilan/senggang.js`, gambarnya di `tampilan/hewan.js`. Jatah per pelayaran ada di `g.senggang`: tiga umpan, satu rasi, satu papan Onet. Hadiahnya bekal, setengah hari jarak, dan 4 semangat, sengaja kecil. `hibur` menutup sendiri waktu ada kejadian atau kapal sampai: ikan yang sedang ditarik tidak memakan jatah dan papan Onet bisa dilanjutkan, tapi menutup sendiri di tengah tarikan dihitung lepas. Selama terbuka, 3D di belakangnya tidak digambar. Papan Onet selalu 5 kali 8 dan diputar 90 derajat di HP miring. Rasi mengikuti bulan, ikan mengikuti perairan, catatannya di Legenda. Ukuran 120 permainan tanpa dan dengan: pintar 7.900 dan 8.400, pemula 4.300 dan 4.400. `TANPA_SENGGANG=1` mematikannya di bot.
- Ukuran 2 tahun, 120 permainan, sebelum dan sesudah empat fitur di atas: pintar 6.800 dan 7.800, pemula 4.300 dan 4.300, ancaman per pelayaran 0,30 dan 0,30. `COBA=putar|buru|balap|wakil` membuat bot selalu memakai fitur itu.
- Menaikkan versi juga berarti mengubah batas `> 13` di awal `naikkanVersi`. Kalau lupa, simpanan baru ditolak.
- `Permainan` versi 13 menambah `senggang`, `ikan`, `rasi`, dan `onet`. Versi 12 menambah `buru`, `lawan`, `wakil`, dan `rawan.bubar`. Versi 11 menambah `rawan`. Versi 10 menambah `mudi`. Versi 9 menambah `geladak.biota`. Versi 8 menambah `jam`, `token`, dan `geladak`. Versi 7 menambah `lapak`. Versi 6 menambah `legenda`, `relik`, dan `harta`. Versi 5 menambah `tunggak` dan `sita`. Versi 4 menambah upah bulanan, buku, dan pencapaian. Versi 3 menambah Palembang dan Aceh. Jalur peta untuk tiap pasang pelabuhan ada di `JALUR` (`aturan/jalur.ts`).
- `u.atas` menentukan layar: `kota`, `kabin`, `peta`, atau `ruang` (isi ruang dari `u.tab`). Di laut memakai `u.dilaut`.
- `window.nakhoda.g` membuka keadaan permainan di konsol. Berguna untuk tes.

## Keputusan yang sudah diambil

- Susunan layar meniru High Seas Trader: kota sebagai menu, ruang per bangunan, kabin, dasbor kayu. Gambarnya buatan sendiri dan modern, tanpa dithering.
- Mata uang bernama perak (dulu real).
- Kapal tidak boleh berangkat dari pasar atau kota, karena pemain pernah salah tekan.
- Dagang adalah inti. Duel harus singkat dan selalu bisa dilewati (hindari, bayar, otomatis).
- Kalah duel tidak pernah menghapus kapal. Satu-satunya cara kehilangan kapal adalah disita karena kas minus, supaya pemain hati-hati berdagang. Kalah duel paling banyak separuh muatan dan 15% uang hilang.
- Tidak menjual uang game atau kapal. Pemasukan nanti dari hiasan, dan dari token untuk melewati waktu pelayaran (diputuskan Angga 1 Jan 2027). Di mode online, melewati waktu berarti lebih banyak dagang per hari, jadi perlu dibatasi sebelum fase 3.
- Orang tidak pernah jadi barang dagangan. Tragedi Banda 1621 ditulis serius.
- Nama, gambar, teks, dan musik High Seas Trader tidak dipakai. Semua aset dibuat sendiri. "Nakhoda 1605" nama kerja, ketersediaannya belum dicek.
- Roda kemudi tidak akurat untuk 1605, sengaja dipakai sebagai ciri khas.
- Angka kapal dan harga adalah angka keseimbangan, bukan data sejarah. Jangan tampilkan sebagai fakta.

## Yang belum beres

Dari hasil simulasi terakhir:

- Ghurab menang 93% saat menyerbu jacht. Terlalu kuat.
- Kabur dari fluyt dan retourschip hampir selalu lolos (jong dari retourschip 36%).
- Tarung geladak terlalu mudah kalau hafal polanya: 59 dari 60 menang, asal tekan 12 dari 60.
- Gambar kota adalah gambaran bebas arsitektur daerah, belum dicek ke ahli sejarah.
- Padewakang selalu kalah lawan perompak kalau bertarung. Mungkin wajar, belum diputuskan.
- **Kesulitan sengaja dibuat berat (30 Des 2026).** Angga mau pemain mengeluh terlalu susah dulu, baru dilonggarkan. Semua angkanya di `SULIT` (`permainan.ts`), dengan setelan lama di komentarnya. Kalau dilonggarkan, ukur ulang juga `LAMA[..].selundup`. Jangan menaikkan `rawat` ke 0,045: di kampanye sedang jalur bebas kapal bot disita di 26 dari 60 permainan.
- Hasil ukur dengan `SULIT` sekarang: 2 tahun, bot asal-asalan 3.600 perak dan pintar 7.300 (120 permainan, dulu 6.500 dan 13.900 di 60 permainan). Rute keliling mayang 10.400 lawan bolak-balik Makassar ke Banda 8.900 (20 dunia).
- Target kekayaan di `LAMA` 75.000, 180.000, dan 400.000 (dulu 45.000, 75.000, 170.000). Nilai tengah warisan bot pintar bebas, VOC, penyelundup: pendek 62, 59, 49 (60 permainan), sedang 63, 64, 53 (60), panjang 63, 64, 57 (30). Sepersepuluh terbaik 66 sampai 75, jadi belum ada kelompok bot yang biasa mencapai gelar tertinggi (80). Pernah disita: pendek 11, 16, 12 dari 60, sedang 7, 20, 11 dari 60, panjang 2, 8, 3 dari 30. Pakai minimal 60 benih untuk menyetel. Mode bebas memakai target sedang.
- Sebelum `SULIT`, dengan `lapak`: bot asal-asalan sekitar 5.500 perak setelah 2 tahun (120), bot pintar 13.300 (60). Angka berikut dari sebelum ada `lapak`. Bot asal-asalan punya sekitar 6.600 perak setelah 2 tahun, 9 dari 360 berakhir dengan kas minus. Bot pintar 15.800. Bot tidak pernah membeli peta atau menggali, jadi harta karun belum ikut terukur. Angga memutuskan bangkrut boleh terjadi. Yang pernah disita: asal-asalan 11 dari 360 dalam 2 tahun, pintar 1 dari 100. Kampanye penuh: VOC 5 dari 60 (pendek) dan 9 dari 80 (sedang), penyelundup 4 dan 7, bebas 4 dari 60 dan 5 dari 160.
- Di dunia 100 bot, 2 sampai 3 dari 10 pendatang setelah 1621 bangkrut. Tidak terjadi di mode solo, tapi penting untuk online.
- Dagang pertama yang mengejar angka hijau terbesar rugi di 10% dunia (Gresik ke Makassar) sampai 29% (Makassar ke Gresik), karena kabarnya lama. Saran pertama Asih rugi di sekitar 2% (4 dari 239 dunia, 7 pelabuhan), ada tesnya.
- Pemain yang selalu menurut Asih punya sekitar 11.900 perak setelah 2 tahun (24 dunia, terendah 5.200, diukur sebelum upah bulanan). Diukur lagi 2 Jan 2027 sesudah ada `pindahKe`: 120 dunia, 6 pelabuhan asal, 1 tahun. Mediannya 4.654 perak (p10 3.115), Asih tidak punya saran dagang di 6% persinggahan (dulu 26%), menginap hampir nol.
- `kota.js` tidak dipakai lagi sejak latar pindah ke `lukis.js`. Boleh dihapus.

Belum diuji: HP sungguhan (terutama `kemudi.js`), kampanye panjang sampai tamat (layar tamat sudah dicek dengan memajukan hari), Safari iOS, pembaca layar.

Belum ada: 4 pelabuhan lain (Melaka, Ambon, Ternate, Timor) dan Batavia, armada sampai tiga kapal, tutorial selain Asih, musik, simpanan selain `localStorage`.

## Sebelum jadi online (fase 3)

Aturannya bisa dipakai server, tapi bentuknya masih satu pemain:

- `Permainan` menyatukan dunia dan pemain. Harus dipisah jadi `Dunia` bersama dan `Pemain`.
- Hasil duel dan bonus kemudi (sampai 20%) dihitung browser dan dipercaya begitu saja. Di server harus dihitung ulang atau dibuang.
- Seed ada di `g.rng`, jadi pemain bisa menebak kejadian. Server tidak boleh mengirimnya.
- Waktu dijalankan browser. Di server memakai satu jam bersama, 1 hari game = 3 menit.

Rencana server: Colyseus dan PostgreSQL di Singapura. Alasannya ada di `RENCANA.md`. Cek ulang versi dan harganya sebelum dipakai.
