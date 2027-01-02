# Plan game dagang laut Nusantara

Salinan 29 Des 2026. Status terbaru ada di `CLAUDE.md`. Dua hal yang sudah berbeda: menu memakai JavaScript biasa, bukan React, dan tabel peluang duel di bagian fase 0 sudah usang (lihat `hasil/perang.txt`).

## Ringkasan

Bikin game dagang laut berlatar Nusantara 1605–1669, main di browser, mulai dari single-player 5 pelabuhan. Multiplayer baru dibuka setelah ekonominya terbukti seru, tapi kodenya disiapkan untuk server sejak hari pertama.

- **Pembeda utama:** angin muson. Arah angin menentukan kapan lo bisa ke timur dan kapan bisa pulang.
- **Akhir cerita:** Makassar jatuh ke VOC tahun 1669. Pasar rempah bebas makin sempit, jadi pemain berpacu dengan waktu.
- **Multiplayer:** satu dunia bersama, tiap pemain punya kapal sendiri, harga pasar dipengaruhi semua orang. Kapal tetap berlayar saat pemain offline.
- **Teknologi:** TypeScript penuh, Three.js di browser, Colyseus dan PostgreSQL di server.
- **Nama kerja:** Nakhoda 1605. Nama High Seas Trader dan asetnya tidak dipakai.

## Bedah High Seas Trader

Kekuatan game aslinya ada di dagang dan rasa memegang kemudi. Kelemahannya: navigasi dan pertempuran susah dipelajari. Kita ambil kerangkanya, lalu ganti isi dan perbaiki bagian yang lemah.

| Sistem | Di game asli (1995) | Di game kita |
| --- | --- | --- |
| Peran | Bangsawan miskin yang [membangun lagi nama dan hartanya](https://www.mobygames.com/game/4256) | Nakhoda muda dengan satu perahu kecil dan utang modal |
| Asal | [Lima negara Eropa](https://en.wikipedia.org/wiki/High_Seas_Trader) | Banten, Gresik, Gowa, Ternate, atau Aceh |
| Kapal | [Enam kapal](https://en.wikipedia.org/wiki/High_Seas_Trader), dari fluyt 300 ton sampai fourth rate | Enam kapal Nusantara, dari mayang sampai jong |
| Pangkat | [Empat nilai](https://www.abandonwaredos.com/docawd.php?sf=highseastmanual.txt&st=manual&sg=High+Seas+Trader&idg=2184) (daring, honor, loyalty, nobility) ditukar jadi gelar | Keberanian, amanah, kesetiaan, kemuliaan |
| Politik | [Perang dan damai](https://en.wikipedia.org/wiki/High_Seas_Trader) menentukan pelabuhan yang terbuka | Sama, plus monopoli VOC yang melebar tiap dekade |
| Kru | [Moral bisa turun sampai memberontak](https://www.abandonwaredos.com/docawd.php?sf=highseastmanual.txt&st=manual&sg=High+Seas+Trader&idg=2184) | Sama, dipengaruhi beras, air, upah, dan lama di laut |
| Senjata | [Peluru bulat, rantai, dan grape](https://en.wikipedia.org/wiki/High_Seas_Trader) | Sama, fungsinya sudah jelas dan enak dimainkan |
| Bank | [Tabungan aman kalau kapal hilang](https://en.wikipedia.org/wiki/High_Seas_Trader) | Titipan modal ke saudagar di pelabuhan asal |
| Sudut pandang | [Orang pertama dari belakang kemudi](https://www.mobygames.com/game/4256) | Peta dari atas untuk pelayaran, kemudi 3D untuk pertempuran |
| Kemudi manual | [Butuh waktu lama untuk dikuasai](https://dosgamezone.com/download/high-seas-trader-10383.html) | Pilih tujuan, kapal jalan sendiri, pemain ambil alih saat ada kejadian |

Sumber mekanik di atas adalah Wikipedia, MobyGames, panduan buatan pemain, dan ulasan. Main game aslinya beberapa jam sebelum mengunci angka tetap perlu, karena rumus harganya tidak terdokumentasi.

### Suara pemain dan perbaikannya

Pemain paling memuji dagangnya, dan paling mengeluhkan pertempuran yang terlalu sering dan berulang. Reddit tidak bisa dicari, jadi sumbernya Usenet 1995, GOG, My Abandonware, Steam, dan ulasan lama.

| Keluhan | Perbaikan | Fase |
| --- | --- | --- |
| [Musuh terlalu banyak dan tidak bisa dihindari](https://www.old-games.com/download/4301/high-seas-trader) | Paling banyak satu ancaman per pelayaran biasa, selalu terlihat dulu di peta, bisa dihindari atau dibayar | 1 |
| [Peta dan kemudi ribet](https://www.amigareviews.leveluphost.com/highseas.htm) | Ketuk pelabuhan, kapal jalan sendiri, peta tidak bergeser sendiri | 1 |
| [Bosan setelah sekitar dua jam, tidak makin sulit](https://groups.google.com/g/comp.sys.ibm.pc.games.strategic/c/4N7_I0pc6Ig) | Tujuan baru tiap sesi, dan dunia berubah lewat garis waktu 1605–1669 | 1–2 |
| [Kota kurang beragam](https://squakenet.com/game/high-seas-trader) | Tiap pelabuhan punya penguasa, barang, aturan, dan orang yang berbeda | 1–2 |
| [Menyerbu cuma gambar diam dan bar](https://groups.google.com/g/comp.sys.ibm.pc.games.strategic/c/4N7_I0pc6Ig) | Tambah keputusan saat serbuan: tekan, bertahan, mundur, tawarkan menyerah | 1 |
| [Cuma dagang yang menghasilkan uang](https://www.myabandonware.com/game/high-seas-trader-24p) | Kontrak antar, penumpang, selundupan, kawal konvoi, kapal rampasan | 1–2 |
| [Cuma satu kapal, tamat dapat gambar](https://groups.google.com/g/comp.sys.ibm.pc.games.strategic/c/4N7_I0pc6Ig) | Sampai tiga kapal, jabatan syahbandar, dan ringkasan warisan | 2 |
| [Tombol menyerah tanpa konfirmasi](https://groups.google.com/g/comp.sys.ibm.pc.games.strategic/c/4N7_I0pc6Ig) | Konfirmasi untuk keluar duel dan buang muatan, simpan otomatis | 1 |

## Setting: Nusantara 1605–1669

Periode ini dipilih karena pemain bisa melihat pasar bebas berubah jadi monopoli. Makassar jadi pusatnya: kapal mampir untuk [beras lokal, kain India, lada Kalimantan, cengkih Ambon, dan pala Banda](https://www.oxis.org/p-z/sutherland-heather/sutherland-2004.pdf).

*Diagram: Lima pelabuhan awal: beras ke timur, rempah ke barat (peta skematis · 11 pelabuhan)*

Posisi menurut koordinat asli, tanpa garis pantai. Titik besar = versi pertama.\
Aceh · lada\
Melaka · kain India\
Palembang · lada\
Banten · lada\
Gresik · beras, garam\
Banjarmasin · lada\
Makassar · beras, kain\
Solor · cendana Timor\
Ternate · cengkih\
Ambon · cengkih\
Banda · pala, fuli\
Musim barat (mulai Desember): angin mendorong ke timur · Musim timur (mulai April atau Mei): angin membawa pulang ke barat

Muson barat laut [mulai Desember, dan angin balik dari tenggara mulai April atau Mei](https://www.ebsco.com/research-starters/history/sulawesi-traders-make-contact-australian-aborigines). Berlayar melawan musim tetap bisa, tapi lambat dan boros bekal.

### Perubahan dunia dari tahun ke tahun

| Tahun | Kejadian | Dampak di game |
| --- | --- | --- |
| 1605 | [Ambon direbut dari Portugis](https://www.globalsecurity.org/military/world/indonesia/history-dutch-voc.htm) | Awal permainan, VOC masih lemah |
| 1607 | [VOC buka pos dagang di Makassar](https://atlasofmutualheritage.nl/en/id/4114) | Pembeli cengkih baru, harga naik |
| 1615 | [Konflik VOC dan Makassar mulai](https://atlasofmutualheritage.nl/en/id/4114) | Patroli di jalur Maluku |
| 1619 | Jayakarta jadi Batavia | Pelabuhan baru, saingan Banten |
| 1621 | [Banda ditaklukkan, hampir semua penduduknya dibunuh atau dibuang](https://www.globalsecurity.org/military/world/indonesia/history-dutch-voc.htm) | Pala legal hanya lewat VOC, sisanya selundupan berisiko |
| 1660 | [Portugis diusir dari Makassar](https://atlasofmutualheritage.nl/en/id/4114) | Jalur cendana dan kain terganggu |
| 1669 | [Gowa kalah](https://atlasofmutualheritage.nl/en/id/4114) | Akhir permainan dan penghitungan warisan |

Tahun 1619 mengikuti [arsip ANRI](https://jdih.anri.go.id/storage/artikel-hukums/February2024/846AI3fjyg7HnXvYTVKM.pdf) dan tahun 1621 mengikuti [kajian UNNES](https://journal.unnes.ac.id/journals/jih/article/download/26288/4836). Satu kejadian lagi masuk di 1655: [Amangkurat I dari Mataram menutup pelabuhan pesisir dan memerintahkan kapal dihancurkan](<https://en.wikipedia.org/wiki/Jong_(ship)>), jadi Gresik tutup sementara.

### Kapal

Angka di bawah adalah usulan keseimbangan game, bukan data sejarah.

| Kapal | Muatan (ton) | Kru | Meriam | Harga (perak) | Peran |
| --- | --- | --- | --- | --- | --- |
| Mayang | 10 | 6 | 0 | 400 | Kapal awal |
| Padewakang | 30 | 15 | 2 | 1.500 | Pedagang serbaguna |
| Lancaran | 25 | 60 | 6 | 3.000 | Cepat, punya dayung, cocok menyelundup |
| Pencalang | 60 | 25 | 4 | 4.500 | Muatan besar, kru sedikit |
| Ghurab | 120 | 90 | 16 | 12.000 | Dagang bersenjata |
| Jong | 200 | 150 | 14 | 30.000 | Raksasa lambat, incaran perompak |

Jong setelah 1600 [umumnya 20–200 ton](<https://en.wikipedia.org/wiki/Jong_(ship)>), jauh lebih kecil dari jong zaman Majapahit. Setelah kejadian 1655 kapal ini tidak dijual lagi. Pinisi tidak dipakai karena [yang pertama diperkirakan baru dibuat tahun 1906](https://www.academia.edu/37277974). Kora-kora muncul sebagai kapal perang Maluku yang dikendalikan komputer.

## Desain game

Satu putaran main: cek harga, isi palka, pilih jalur dan waktu berangkat, hadapi kejadian di laut, jual, lalu perbesar kapal atau pangkat.

### Ekonomi

Harga bergerak karena stok, bukan acak. Tiap pelabuhan punya stok target untuk tiap barang, lalu memproduksi dan memakainya setiap hari.

```latex
P = P_{dasar} \times \left(\frac{S_{target}}{S_{sekarang}}\right)^{0{,}6} \times M_{musim} \times K_{kejadian}
```

- Harga dibatasi antara 0,4 dan 3 kali harga dasar.
- Tiap unit yang dijual menurunkan harga unit berikutnya, jadi menumpuk satu barang di satu pelabuhan cepat rugi.
- Selisih harga beli dan jual mulai dari 5%, ditambah bea pelabuhan menurut reputasi pemain.
- Harga di pelabuhan lain tampil sebagai kabar lama dengan umur, misalnya “pala di Makassar, 12 hari lalu”. Informasi jadi barang berharga.
- Mulai dengan 8 barang: beras, garam, lada, pala, fuli, cengkih, kain India, cendana.

### Pelayaran

- Pemain memilih tujuan, lalu kapal mengikuti jalur sendiri. Kecepatan tergantung arah angin, muatan, dan kondisi lambung.
- Bekal beras dan air habis tiap hari. Bekal kosong menurunkan moral, dan moral rendah memicu pemberontakan.
- Kejadian di laut: badai, karang, perompak, patroli, kapal karam, penumpang, kabar harga. Tiap kejadian punya 2–3 pilihan dengan risiko yang terlihat.

### Pertempuran

- Tampilan 3D dari geladak, durasi target 3–5 menit.
- Kendali cukup kemudi, layar, jenis peluru, dan tembak, supaya jalan di HP.
- Pilihan lain selalu ada: lari, bayar upeti, atau buang muatan.
- Pertempuran bisa diselesaikan otomatis bagi pemain yang cuma mau dagang.

### Pangkat

Empat nilai dikumpulkan lalu ditukar jadi gelar, sama seperti aslinya: Pedagang Keliling, Nakhoda, Juragan, Saudagar, Orang Kaya, Syahbandar.

Gelar membuka kapal lebih besar, gudang, dan nakhoda bawahan. Syahbandar jadi puncak karena mengatur bea satu pelabuhan, dan di multiplayer keputusan itu dirasakan semua pemain.

## Multiplayer

Semua pemain hidup di satu dunia dengan satu jam bersama. Tiap pemain mulai dengan satu kapal sendiri, lalu bisa menambah sampai tiga kapal yang dibawa nakhoda bawahan.

### Jam dunia

Satu hari game = 3 menit nyata, jadi satu tahun game sekitar 18 jam. Akibatnya musim angin bergeser tiap malam, dan pemain yang cuma sempat main jam 8 malam tetap kebagian musim barat dan timur.

Periode 1605–1669 selesai dalam sekitar 7 minggu. Itu jadi satu musim kompetisi. Setelah tamat, dunia diulang dan pemain membawa gelar serta hiasan kapal, bukan uang.

| Jalur | Jarak lurus (km) | Hari game | Menit nyata |
| --- | --- | --- | --- |
| Banjarmasin–Gresik | 480 | 3 | 10 |
| Banten–Gresik | 730 | 5 | 15 |
| Gresik–Makassar | 780 | 5 | 16 |
| Makassar–Banda | 1.160 | 8 | 24 |

Perhitungan memakai angin baik, sekitar 147 km per hari, dari [simulasi pelayaran Gresik–Palembang](https://www.helsinki.fi/assets/drupal/2025-05/poster_wesa_perttola.pdf) (1.000 km dalam 6,8 hari). Di mode solo waktu bisa dipercepat.

### Hubungan antar pemain

- **Pasar bersama:** kalau sepuluh orang membawa pala ke Makassar, harganya jatuh untuk semua.
- **Tetap jalan saat offline:** pemain memberi perintah sebelum keluar: tujuan, jual di harga minimal berapa, dan sikap kalau dicegat (lari, bayar, lawan).
- **Konvoi:** beberapa pemain berlayar bareng supaya perompak pikir dua kali.
- **Kongsi:** serikat dagang dengan modal dan gudang bersama.
- **Syahbandar:** jabatan per pelabuhan, direbut lewat kontribusi dagang, bisa mengatur bea dalam batas tertentu.

### Perlindungan pemain

- Perairan dekat pelabuhan aman. Serang-menyerang hanya di laut terbuka dan jalur rempah.
- Kalah berarti kehilangan paling banyak separuh muatan. Kapal rusak, tidak hilang.
- Pemain baru kebal serangan sampai gelar Nakhoda.
- Menyerang kapal yang jauh lebih kecil menurunkan amanah, dan pelabuhan mulai menolak.

## Arsitektur teknis

Kunci supaya single-player bisa naik jadi online: semua aturan game hidup di satu paket TypeScript tanpa tampilan. Mode solo menjalankannya di browser, mode online menjalankannya di server.

*Diagram: Satu paket aturan dipakai browser dan server (arsitektur · browser, server, database)*

Browser pemain (HP dan laptop)\
Peta dan kemudi · Three.js\
Layar pelabuhan · React, tabel dan tombol\
Mode solo · simulasi jalan lokal\
WebSocket: perintah naik, hasil turun\
Server game (Node.js dan Colyseus)\
Dunia · jam, angin, posisi kapal\
Pelabuhan · stok, harga, obrolan\
Pertempuran · satu ruang per laga\
Paket aturan (TypeScript) · harga, angin, pelayaran, tembakan\
PostgreSQL · akun, kapal, muatan, transaksi

| Bagian | Pilihan | Alasan |
| --- | --- | --- |
| Bahasa | TypeScript di semua sisi | Aturan ditulis sekali, dan enak dikerjakan dengan Claude Code |
| Gambar | Three.js | Satu mesin untuk peta dari atas dan kemudi 3D |
| Menu | React dan HTML biasa | Tabel harga lebih rapi dan cepat dibanding menu di dalam kanvas |
| Server game | Colyseus | [Gratis kalau dipasang sendiri, versi cloud mulai $15 per bulan](https://app.cinevva.com/guides/multiplayer-browser-game) |
| Database | PostgreSQL | Uang dan muatan pindah dalam satu transaksi, tidak bisa dobel |
| Lokasi server | Singapura | Dekat dengan pemain Indonesia |
| Hosting halaman | Cloudflare Pages atau sejenisnya | Berkas statis, murah |

### Aturan yang tidak boleh dilanggar

- Browser hanya mengirim niat, misalnya “beli 20 pala”. Server yang menghitung harga dan hasilnya.
- Posisi kapal dihitung dari waktu berangkat dan jalur, bukan disimpan tiap detik. Ribuan kapal offline nyaris tanpa beban.
- Semua kejadian acak memakai seed yang dicatat, supaya bug dan kecurangan bisa diputar ulang.
- Setiap uang masuk dan keluar tercatat di buku besar.

### Kenapa bukan Cloudflare Durable Objects

Durable Objects cocok untuk game dengan ruang-ruang terpisah. Di sini kapal, pasar, dan uang pindah antar pelabuhan terus, jadi satu database dengan transaksi biasa lebih aman dan lebih sederhana. Kalau pemain sudah membeludak, Colyseus [bisa dipecah ke beberapa proses dengan Redis](https://docs.colyseus.io/scalability).

## Roadmap

Tiap fase punya syarat lulus. Kalau belum lulus, perbaiki dulu dan jangan lanjut, terutama di fase 0 dan 1.

| Fase | Yang dibuat | Lulus kalau |
| --- | --- | --- |
| 0. Simulator ekonomi | Rumus harga, 5 pelabuhan, 8 barang, bot pedagang. Tanpa grafik | 100 bot berdagang 64 tahun game tanpa ada satu jalur yang selalu paling untung |
| 1. Prototipe solo | Peta, layar pelabuhan, mayang, padewakang, dan pencalang, muson, 10 kejadian laut | 5 dari 10 penguji main lagi besoknya tanpa disuruh |
| 2. Solo lengkap | 11 pelabuhan plus Batavia, 6 kapal, pangkat, garis waktu sejarah, pertempuran 3D | Bisa ditamatkan, lancar di HP Android kelas menengah |
| 3. Online tertutup | Akun, dunia bersama, pelayaran offline, obrolan pelabuhan, kapal pemain lain di peta | 30 pemain selama satu minggu, tanpa uang atau barang dobel |
| 4. Persaingan | Duel, konvoi, kongsi, syahbandar | Pemain baru masih bisa untung di minggu ketiga |
| 5. Rilis publik | Musim 7 minggu, moderasi, papan peringkat, hiasan kapal berbayar | Satu musim penuh selesai tanpa reset darurat |

Pemasukan dari hiasan saja: motif layar, ukiran haluan, bendera kongsi. Menjual uang game atau kapal akan merusak pasar bersama, padahal itu daya tarik utamanya.

### Hasil fase 0

Ekonomi lulus: di 10 dunia, jalur terbaik (fuli Banda ke Makassar) paling banyak juara di 34% tahun, di bawah batas 50% yang dipasang. Simulasi memakai 100 bot ditambah 30 pendatang, selama 64 tahun game.

- Pala dan fuli dari Banda untung 1,55 perak per ton per hari, beras dan garam 0,72. Di setelan pertama rempah nyaris tidak untung, jadi harga dasar dan stoknya diubah.
- Kekayaan median naik ke sekitar 10.000 perak di 1609, lalu turun ke 3.000–5.000 setelah monopoli 1621.
- Belum beres: pendatang yang masuk tahun 1626 atau 1647 sekitar 3 dari 10 bangkrut dalam dua tahun. Perlu bantuan modal atau kontrak aman untuk pemain baru.

Peluang per duel, dari 300 duel komputer tiap pasangan, dengan cara terbaik tiap kapal:

| Kapal | Lawan jacht | Lawan fluyt | Lawan retourschip |
| --- | --- | --- | --- |
| Mayang | Lolos 49% | Lolos 100% | Lolos 100% |
| Padewakang | Lolos 42% | Lolos 100% | Lolos 100% |
| Lancaran | Lolos 98%, menyerbu menang 38% | Menyerbu menang 99% | Lolos 100% |
| Pencalang | Lolos 30% | Lolos 100% | Lolos 97% |
| Ghurab | Menyerbu menang 100% | Menyerbu menang 99% | Lolos 100%, menang 2% |
| Jong | Adu meriam menang 94% | Menyerbu menang 100% | Lolos 36%, menang 7% |

Menyerbu masih terlalu kuat untuk ghurab, dan kabur masih terlalu gampang dari fluyt dan retourschip. Retourschip sengaja dibuat sebagai lawan konvoi.

### Hasil fase 1

Mode solo sudah bisa dimainkan dari dagang sampai duel 3D, tapi belum lulus: syaratnya 5 dari 10 penguji main lagi besoknya, dan itu belum diuji ke orang.

- **Isi:** 5 pelabuhan, 8 barang, 6 kapal, catatan harga dengan umur kabar, kontrak, awak ahli, gudang, 11 jenis kejadian laut, dan 9 pedagang saingan.
- **Tidak ada yang macet:** 160 permainan otomatis selama 2 tahun game, separuhnya mulai 1622 setelah monopoli VOC, semuanya berakhir dengan kekayaan di atas nol.
- **Ancaman jarang:** muncul di 1 dari 5 pelayaran, paling banyak satu, dan bisa dihindari atau dibayar.
- **Naik kapal pertama:** sekitar hari game ke-100 untuk pemain yang mengejar untung, ke-150 untuk yang asal jalan.
- **Serbuan:** pemain memilih menekan, bertahan, menyuruh menyerah, atau potong kait. Membaca gerakan musuh menang 59 dari 60 duel uji, asal menekan 12 dari 60.

Yang masih perlu disetel: serbuan mungkin terlalu mudah bagi pemain yang sudah hafal polanya, dan ghurab masih menang 93% saat menyerbu jacht.

### Kampanye, sikap, dan jalan hidup

Tiga ide dari Civilization IV sudah masuk: panjang kampanye yang bisa dipilih, hubungan dengan alasan yang terlihat, dan tiga cara main.

- **Kampanye:** sejarah 1605–1669 dipadatkan jadi 4, 8, atau 16 tahun permainan, sekitar 80, 140, atau 300 pelayaran. Di akhir ada nilai warisan 0–100.
- **Sikap penguasa:** −10 sampai +10 untuk enam pihak, dengan daftar alasannya. Sikap mengubah bea, jumlah dan bayaran kontrak, serta patroli VOC.
- **Layar:** pelabuhan berupa pemandangan yang bangunannya bisa diketuk, dan pelayaran dilihat dari belakang roda kemudi. Memegang kemudi tidak wajib, tapi menambah laju sampai 20%.

Hasil 16 permainan otomatis per jalan, kampanye sedang:

| Jalan | Kekayaan akhir (perak) | Warisan | Ciri |
| --- | --- | --- | --- |
| Pedagang bebas | 87.700 | 78 | Bea lokal lebih murah, kontrak dibayar lebih tinggi |
| Rekanan VOC | 66.700 | 70 | Tanpa pungutan, tapi dimusuhi Gowa |
| Penyelundup | 76.700 | 72 | Rempah laku lebih mahal, diburu VOC |

Pedagang bebas masih sedikit lebih unggul. Roda kemudi sendiri tidak akurat untuk kapal tahun 1605, tapi dipakai karena jadi ciri khas game yang ditiru.

## Risiko dan langkah pertama

Risiko terbesar bukan teknologi, tapi dunia online yang sepi. Karena itu mode solo harus sudah menarik sendiri, dan bot pedagang tetap mengisi pasar saat pemain sedikit.

| Risiko | Cara menanganinya |
| --- | --- |
| Dunia sepi | Bot pedagang, pelayaran offline, satu server saja di awal |
| Ekonomi rusak atau inflasi | Upah kru, perawatan, bea, dan pajak gudang sebagai penyedot uang. Pantau jumlah uang beredar |
| Bot dan akun ganda | Semua hitungan di server, batas transaksi antar akun baru |
| Lingkup melebar | Fase 0 dan 1 cuma 5 pelabuhan dan 3 kapal |
| Sejarah kolonial dan perbudakan | Tidak jadi barang dagangan. Tragedi Banda diceritakan serius lewat kejadian dan ensiklopedia |
| Hak cipta | Nama, teks, gambar, musik, dan kode asli tidak dipakai. Semua aset dibuat sendiri |

Soal hak cipta: Impressions Games [dibeli Sierra tahun 1995](https://www.mobygames.com/company/impressions-games), dan [merek Sierra sekarang di bawah Microsoft](https://wikipedia.com/wiki/Sierra_FX). Pemegang hak game ini sendiri belum dipastikan. Mekanik dagang umumnya bebas ditiru, tapi ini bukan nasihat hukum, jadi cek ke konsultan HKI sebelum rilis berbayar.

### Langkah pertama

- [ ] Main High Seas Trader beberapa jam, catat yang bikin nagih dan yang bikin kesal (baru sebagian, lihat di bawah)
- [x] Buat repo dengan folder aturan, simulasi, dan tampilan
- [x] Bangun simulator ekonomi fase 0 dan jalankan 100 bot
- [x] Purwarupa duel 3D lawan kapal VOC
- [ ] Cek ketersediaan nama Nakhoda 1605 (domain, merek, toko aplikasi)

### Catatan main High Seas Trader (30 Des 2026)

Dimainkan sekitar 10 menit di emulator browser playclassic.games, sebagai Belanda dari Amsterdam. Emulatornya crash tiga kali, jadi perang, menyerbu, dan tiba di pelabuhan kedua belum terlihat.

| Yang terlihat | Dibanding Nakhoda |
| --- | --- |
| Mulai dengan fluyt 300 ton, 8 meriam, 50 awak, 5.000 emas, tanpa utang | Kita mulai kecil dan berutang, jadi rasa naiknya lebih terasa |
| 15 barang. Beli 125 unit sekaligus, harga per unit tetap. Selisih jual-beli sekitar 6% di Amsterdam | Harga kita bergerak per ton. Pertahankan |
| Buku log per barang: 10 pelabuhan termurah untuk beli atau jual | Tabel Catatan sudah setara untuk 5 pelabuhan. Dengan 11 pelabuhan perlu urutan seperti ini |
| Wilayah dibuka dengan membeli peta. Awalnya cuma Eropa Barat | Belum ada. Calon untuk fase 2: Banda dan pelabuhan jauh dibuka lewat pandu |
| Layar pangkat menampilkan syarat gelar berikutnya dan nilai sekarang | Kita cuma satu baris teks di Catatan. Layak dibuat lebih menonjol |
| Bekal empat jenis, kain layar, papan, senjata, peluru, meriam per posisi | Terlalu rinci untuk HP. Tetap satu bekal |
| Berangkat tanpa juru mudi memunculkan peringatan | Kita sudah memperingatkan bekal kurang |
| Kapal lain muncul kurang dari semenit setelah berangkat | Cocok dengan keluhan soal musuh terlalu sering. Batas satu ancaman tetap |

### Sumber legenda, relik, dan musim panen (dicek 30 Des 2026)

Dicek lewat hasil pencarian, belum membaca buku atau arsip aslinya. Banyak yang sumbernya media populer.

| Bahan | Yang dipakai | Sumber |
| --- | --- | --- |
| Duyung | Duyung dan dugong satu akar kata, bukan yang satu berasal dari yang lain | [Wiktionary](https://en.wiktionary.com/wiki/duyung), [Austronesian Comparative Dictionary](https://acd.clld.org/cognatesets/30483) |
| Gajah mina | Kerabat makara, ada di candi. Motif batik tidak terbukti, dihapus | [Mythlok](https://mythlok.com/gajah-mina/) |
| Saranjana | Nama tanjung di peta tahun 1845, kotanya tidak terbukti | [Good News From Indonesia](https://www.goodnewsfromindonesia.id/2020/06/27/penelusuran-ilmiah-soal-keberadaan-kota-hilang-saranjana), [jurnal Unmul](https://jurnal.fkip.unmul.ac.id/index.php/yupa/article/download/112/44) |
| Pulau bergerak | Di kisah Sindbad hewannya paus | [A Book of Creatures](https://abookofcreatures.com/2019/08/16/aspidochelone/) |
| Ratu Laut Selatan | Pantangan hijau ada, asal-usulnya diperdebatkan | [detik](https://www.detik.com/jogja/budaya/d-7070732/legenda-nyi-roro-kidul-penguasa-laut-selatan), [CNBC Indonesia](https://www.cnbcindonesia.com/entrepreneur/20240726094716-25-557801/geger-nyi-roro-kidul-muncul-di-tangerang-mitosnya-sudah-terbongkar) |
| Si Pahit Lidah | Arca Besemah peninggalan megalitik | [Mongabay](https://mongabay.co.id/2021/04/03/tinggalan-purba-dan-legenda-si-pahit-lidah-yang-jaga-kawasan-kerinci-seblat/) |
| La Galigo | Naskah yang tersisa kebanyakan abad ke-18 sampai ke-20 | [Universitas Leiden](https://digitalcollections.universiteitleiden.nl/LaGaligo), [Wikipedia](https://en.wikipedia.org/wiki/La_Galigo) |
| Api Santo Elmo | Pelepasan listrik di ujung tiang | [Live Science](https://www.livescience.com/stelmos-fire.html) |
| Laut menyala | Dilaporkan pelaut di Laut Banda | [Scientific Reports 2021](https://www.nature.com/articles/s41598-021-94823-z) |
| Ambar | Barang mahal abad ke-16 dan ke-17 | [Smithsonian](https://www.smithsonianmag.com/science-nature/brief-fascinating-history-ambergris-180978517/) |
| Komet 1607 dan 1618 | Halley, lalu komet besar | [JPL](https://ssd.jpl.nasa.gov/sb/great_comets.html), [History](https://www.history.com/articles/a-brief-history-of-halleys-comet-sightings) |
| Cenderawasih | Kulit dijual tanpa kaki | [Public Domain Review](https://publicdomainreview.org/essay/fallen-angels-birds-of-paradise-in-early-modern-europe/) |
| Gajah Aceh | Sekitar 900 ekor menurut Beaulieu, 1621. Lewat sumber populer | [Good News From Indonesia](https://www.goodnewsfromindonesia.id/2021/11/24/kisah-sultan-iskandar-muda-dan-seribu-pasukan-gajah-yang-agung) |
| Bajau | Banyak di sekitar Makassar awal abad ke-17. Mutiara terbukti di Sulu, belum di Sulawesi | [ANU Press](https://press-files.anu.edu.au/downloads/press/p69411/html/ch13s04.html) |
| Kucing kapal | Penjaga dari tikus | [National Geographic](https://www.nationalgeographic.com/history/article/cats-ships-navy-history) |
| Dirham Pasai | Emas, sekitar 0,57 gram. Pasai jatuh ke Aceh 1524 | [Wikipedia](https://en.wikipedia.org/wiki/Samudera_Pasai_Sultanate) |
| Flor de la Mar | Akhir 1511 atau awal 1512, letak diperdebatkan | [Wikipedia](https://en.wikipedia.org/wiki/Flor_de_la_Mar) |
| Arca Sriwijaya | Sebaran abad ke-7 sampai ke-9 di aliran Musi | [BRIN](https://ejournal.brin.go.id/nw/article/view/5633) |
| Guci Ming | Temuan Ming di Banten tidak ketemu sumbernya, ditulis rekaan | [Site report NUS](https://epress.nus.edu.sg/sitereports/samis/content/12.%20Banten-an-Early-Islamic-Port) |
| Keris | Bentuk modern sekitar abad ke-14 | [Roots Singapura](https://www.roots.gov.sg/Collection-Landing/listing/1079788) |
| Intan | Dikenal Belanda awal abad ke-17, awal penambangan diperdebatkan | [GIA](https://www.gia.edu/doc/The-Diamond-Deposits-of-Kalimantan-Borneo.pdf) |
| Nekara Selayar | Empat katak, ditemukan 1686 menurut satu sumber | [Jalur Rempah](https://jalurrempah.kemdikbud.go.id/en/article/ancient-bronze-nekara-exploring-the-spice-routes-in-selayar-islands-3690) |
| Portugis di Banda | Awal 1512 | [Wikipedia](https://en.wikipedia.org/wiki/Ant%C3%B3nio_de_Abreu) |

Belum dicari sumbernya: naga laut, kapal tanpa awak, hujan abu, peti hanyut, penumpang gelap.

Musim, semuanya memakai data masa kini karena catatan abad ke-17 tidak ketemu: pala dan fuli April, dengan panen kecil Juni dan Desember ([Mongabay](https://mongabay.co.id/2025/12/24/pala-banda-dan-iklim-yang-tidak-bersahabat/), sumber lain menyebut Agustus sampai Desember). Cengkih Agustus sampai September ([detik](https://finance.detik.com/foto-bisnis/d-7533422/melihat-proses-panen-cengkeh-di-tidore)). Lada Juni sampai Agustus ([Antara](https://babel.antaranews.com/berita/199366/petani-lada-di-belitung-mulai-masuki-musim-panen)). Kain datang dengan angin dari India akhir Mei sampai Agustus, perkiraan dari pola muson. Beras April, garam kemarau, dan cendana belum ada sumber langsungnya.

## Yang diambil dari Penguin Isle (1 Jan 2027)

Dari ulasan dan panduan, gamenya sendiri belum dimainkan.

| Di Penguin Isle | Di Nakhoda |
| --- | --- |
| [Hati muncul di atas habitat, diketuk atau terkumpul sendiri](https://www.touchtapplay.com/penguins-isle-guide-tips-and-cheats-to-build-the-perfect-island/) | Gelembung di atas empat alat geladak |
| [Hasil dipakai menaikkan habitat](https://gamingonphone.com/reviews/penguin-isle-review) | Alat naik sampai tingkat 5, bentuk 3D-nya bertambah |
| [Hasil tetap masuk saat aplikasi ditutup](https://m-s-y.com/en/app/review/penguin-isle/) | Kapal tetap berlayar saat halaman ditutup |
| [Tiket lewati iklan dan permata dijual](https://apps.apple.com/gb/app/penguin-isle/id1474314811) | Token melewati pelayaran. Tanpa iklan, belum dijual |
| [Habitat akhir bisa menunggu satu sampai dua minggu](https://m-s-y.com/en/app/review/penguin-isle/) | Sengaja tidak ditiru, pelayaran hanya beberapa menit |

## Sumber biota laut (dicek 2 Jan 2027)

Dari hasil pencarian, belum membaca makalahnya utuh. Hampir semuanya data perikanan sekarang, bukan catatan abad ke-17.

| Perairan | Hewan | Sumber |
| --- | --- | --- |
| Banten | Rajungan, teri, cumi-cumi | [IPB, komoditas unggulan Teluk Banten](https://journal.ipb.ac.id/index.php/bulpsp/article/view/6243/11959) |
| Gresik | Bandeng, belanak, rajungan | Studi tangkapan nelayan Ujungpangkah 2021, [salah satu hasil pencarian](https://journal.umg.ac.id/index.php/jpp/article/download/3063/1896), perlu dicocokkan |
| Banjarmasin | Udang galah, kepiting bakau | [Kompas, Pulau Curiak](https://lestari.kompas.com/read/2025/05/08/074743886/mangrove-rusak-populasi-udang-galah-di-curiak-menurun), [ULM, Aluh-Aluh](https://ppjp.ulm.ac.id/journal/index.php/es/article/view/522) |
| Palembang | Patin, udang galah | [KKP, udang galah Sungai Musi](https://ejournal-balitbang.kkp.go.id/index.php/jppi/article/view/4485). Patin Musi dari riset KKP 2003 |
| Makassar | Ikan terbang, layang, cakalang | [Cultural Survival, nelayan Mandar](https://www.culturalsurvival.org/publications/cultural-survival-quarterly/flying-fishermen-mandar?form=donatenow), [Unhas, purse seine](https://journal.unhas.ac.id/index.php/torani/article/view/52223/14711) |
| Banda | Cakalang, madidihang, layang | [KKP, tuna Laut Banda](https://ejournal-balitbang.kkp.go.id/index.php/jkpi/article/download/36/33), [Mongabay, Pulau Rhun](https://mongabay.co.id/2020/12/08/bukan-covid-19-infrastruktur-perikanan-yang-jadi-kendala-nelayan-pulau-rhun-maluku-kenapa/) |
| Aceh | Cakalang, tongkol, layang | [KKP, PPS Kutaraja](https://ejournal-balitbang.kkp.go.id/index.php/psnp/article/view/13987) |
| Laut lepas Palembang dan Banjarmasin | Udang, rajungan | Udang dari studi tuguk di muara Musi dan Barito. Rajungan di sini dugaan, belum ada sumbernya |

## Sumber rasi pelaut dan ikan pancingan (dicek 2 Jan 2027)

Dicek dari satu artikel populer dan ringkasan pencarian. Makalah UIN Alauddin dan buku Ammarell, Bugis Navigation (1999), belum terbaca. Semuanya catatan masa kini, bukan dari tahun 1605, dan itu ditulis di layar.

| Di game | Yang dipakai | Sumber |
|---|---|---|
| Bintoéng Kappalaé | Biduk, penanda utara | [Good News From Indonesia](https://www.goodnewsfromindonesia.id/kkn-inspiratif/maritim/pelaut-bugis-naskah-lontaraq-pananrang) |
| Bintoéng Rakkalaé | Orion, penanda barat, tiga bintang berjajar di tengah | sama |
| Bale Mangngiweng | Bintang hiu di gugus Scorpio, dipakai mencari pelabuhan | sama |
| Manuk | Vega, Altair, Deneb, langit utara | sama |
| Balla Keppang | Salib Selatan, penanda selatan (Makassar) | [UIN Alauddin](https://journal3.uin-alauddin.ac.id/index.php/hisabuna/article/download/17166/pdf), hanya lewat ringkasan pencarian |
| Waluku | Nama Jawa untuk Orion, berarti bajak | [detikJogja](https://www.detik.com/jogja/budaya/d-7337799/mengenal-lintang-waluku-rasi-bintang-fenomenal-yang-menjadi-pranata-mangsa), lewat ringkasan pencarian |

Letak bintang dan bulan terlihatnya dihitung kira-kira dari koordinat langit masa kini. Sebaran dan berat ikan pancingan (`IKAN`, `IKAN_LAUT`) memakai pengetahuan umum, belum dicari sumbernya.
