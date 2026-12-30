const LEGENDA = {
  naga: {
    nama: "Naga laut",
    mistis: true,
    teks: "Punggung bersisik sepanjang tiga kapal timbul di samping lambung, lalu menyelam pelan. Kru menahan napas.",
    kisah: "Legenda. Naga penjaga air ada di ukiran, wayang, dan cerita pesisir di seluruh Nusantara.",
    pilihan: [
      { id: "sesaji", label: "Hanyutkan sesaji", bayar: 5, hasil: [{ p: 0.7, pesan: "Arus tiba-tiba membantu. Kru yakin naganya senang.", semangat: 8, hemat: 1 }, { p: 0.3, pesan: "Laut kembali tenang.", semangat: 6 }] },
      { id: "diam", label: "Padamkan lampu dan diam", hasil: [{ p: 0.7, pesan: "Ia lewat tanpa menoleh." }, { p: 0.3, pesan: "Ekornya menyenggol lambung.", lambung: -8 }] }
    ]
  },
  duyung: {
    nama: "Nyanyian duyung",
    mistis: true,
    teks: "Dari balik kabut terdengar nyanyian perempuan. Juru mudi mulai memutar kemudi tanpa disuruh.",
    kisah: "Legenda, tapi hewannya ada. Duyung juga nama lain dugong, mamalia laut pemakan lamun. Kedua kata itu satu akar, dan di beberapa bahasa Nusantara artinya sekaligus putri duyung.",
    pilihan: [
      { id: "ikuti", label: "Ikuti suaranya", hasil: [{ p: 0.35, pesan: "Di atas karang ada tabung bambu berisi peta tua.", peta: true, tunda: 1 }, { p: 0.4, pesan: "Cuma dua ekor dugong dan anaknya.", semangat: 5, tunda: 1 }, { p: 0.25, pesan: "Lambung menggesek karang.", lambung: -12 }] },
      { id: "sumbat", label: "Sumbat telinga kru", hasil: [{ p: 1, pesan: "Suaranya hilang bersama kabut." }] }
    ]
  },
  gajahmina: {
    nama: "Gajah mina",
    mistis: true,
    teks: "Seekor ikan sebesar rumah mengangkat kepalanya. Ada belalai dan gading.",
    kisah: "Legenda. Makhluk berkepala gajah dan berekor ikan ini kerabat makara, hiasan yang sering dipahat di candi.",
    pilihan: [
      { id: "ikuti", label: "Ikuti jejak airnya", hasil: [{ p: 0.6, pesan: "Ia berenang mengikuti arus kencang, kapal ikut terbawa.", hemat: 1 }, { p: 0.4, pesan: "Jejaknya berputar-putar.", tunda: 1 }] },
      { id: "jalan", label: "Beri jalan", hasil: [{ p: 1, pesan: "Kru bercerita soal ini semalaman.", semangat: 6 }] }
    ]
  },
  hantu: {
    nama: "Kapal tanpa awak",
    mistis: true,
    teks: "Sebuah kapal hanyut dengan layar terpasang. Lampunya menyala, tapi tidak ada yang menjawab.",
    kisah: "Cerita pelaut. Kapal kosong memang pernah ditemukan, biasanya karena wabah, bajak laut, atau ditinggal saat badai.",
    pilihan: [
      { id: "periksa", label: "Naik dan periksa", hasil: [{ p: 0.4, pesan: "Di kamar nakhoda ada kotak uang.", uang: 40 }, { p: 0.25, pesan: "Di laci ada peta tua.", peta: true }, { p: 0.35, pesan: "Pintu palka terbanting sendiri. Semua lari.", semangat: -12 }] },
      { id: "lewat", label: "Jangan dekat-dekat", hasil: [{ p: 1, pesan: "Lampunya hilang di belakang." }] }
    ]
  },
  saranjana: {
    nama: "Kota Saranjana",
    mistis: true,
    wilayah: ["Banjarmasin"],
    teks: "Di pantai yang seharusnya hutan, berdiri kota terang dengan menara emas. Ada orang melambai dari dermaga.",
    kisah: "Legenda kota gaib di Pulau Laut, Kalimantan Selatan. Nama Saranjana baru tercatat di peta tahun 1845, sebagai nama tanjung. Kotanya tidak pernah terbukti ada.",
    pilihan: [
      { id: "singgah", label: "Singgah semalam", hasil: [{ p: 0.45, pesan: "Pedagangnya membayar bekal lo dengan emas. Paginya kota itu hilang.", uang: 70, tunda: 1 }, { p: 0.55, pesan: "Paginya cuma ada bakau dan dua hari yang hilang.", tunda: 2 }] },
      { id: "lewat", label: "Teruskan berlayar", hasil: [{ p: 1, pesan: "Cahayanya padam begitu lo berpaling." }] }
    ]
  },
  penyu: {
    nama: "Pulau yang bergerak",
    mistis: true,
    teks: "Pulau kecil berumput ini tidak ada di peta. Dan kelihatannya ia berpindah sejak tadi pagi.",
    kisah: "Legenda lama para pelaut. Di kisah Sindbad, pulau tempat ia mendarat ternyata seekor paus raksasa. Di cerita lain hewannya penyu.",
    pilihan: [
      { id: "turun", label: "Turun cari air tawar", hasil: [{ p: 0.6, pesan: "Ada mata air dan kelapa. Pulaunya bergeser sedikit.", bekal: 5 }, { p: 0.4, pesan: "Pulaunya menyelam! Semua berenang ke kapal.", tunda: 1, semangat: -6 }] },
      { id: "amati", label: "Amati dari jauh", hasil: [{ p: 1, pesan: "Sebuah mata sebesar gong berkedip.", semangat: 3 }] }
    ]
  },
  ratu: {
    nama: "Penguasa Laut Selatan",
    mistis: true,
    wilayah: ["Banten", "Gresik"],
    teks: "Kabut turun dan ombak berhenti. Kru diam-diam melipat semua kain hijau mereka.",
    kisah: "Kepercayaan yang masih hidup. Ratu Laut Selatan dihormati terutama di pesisir selatan Jawa, dan orang pantang memakai hijau di sana. Sejak kapan pantangan itu ada masih diperdebatkan.",
    pilihan: [
      { id: "hormat", label: "Beri hormat", hasil: [{ p: 1, pesan: "Angin kembali. Kru percaya nakhodanya tahu adat.", semangat: 6, amanah: 1 }] },
      { id: "terus", label: "Terus saja", hasil: [{ p: 0.5, pesan: "Tidak terjadi apa-apa." }, { p: 0.5, pesan: "Kru gelisah semalaman.", semangat: -10 }] }
    ]
  },
  pahitlidah: {
    nama: "Si Pahit Lidah",
    mistis: true,
    wilayah: ["Palembang"],
    teks: "Seorang tua di rakit minta tumpangan. Di sekitarnya, batu-batu karang berbentuk seperti orang.",
    kisah: "Legenda Sumatera Selatan. Ucapan Si Pahit Lidah konon mengubah apa saja jadi batu. Arca batu tua di Besemah dipercaya korbannya, padahal peninggalan zaman megalitik.",
    pilihan: [
      { id: "antar", label: "Antar dengan sopan", hasil: [{ p: 0.45, pesan: "Ia turun dan meninggalkan gulungan peta.", peta: true, tunda: 1, amanah: 2 }, { p: 0.55, pesan: "Ia turun tanpa bicara. Kru lega.", tunda: 1, amanah: 2 }] },
      { id: "tolak", label: "Tolak halus", hasil: [{ p: 0.65, pesan: "Ia hanya mengangguk." }, { p: 0.35, pesan: "Jangkar cadangan berubah jadi batu dan menghantam lambung.", lambung: -10 }] }
    ]
  },
  sawerigading: {
    nama: "Kapal Sawerigading",
    mistis: true,
    wilayah: ["Makassar"],
    teks: "Di kaki langit lewat kapal emas yang besar sekali. Kru Bugis berdiri dan melepas ikat kepala.",
    kisah: "Dari La Galigo, wiracarita Bugis yang termasuk terpanjang di dunia. Sawerigading berlayar jauh mencari We Cudai.",
    pilihan: [
      { id: "nyanyi", label: "Biarkan kru bernyanyi", hasil: [{ p: 1, pesan: "Mereka menyanyikan La Galigo sampai pagi.", semangat: 10 }] },
      { id: "kejar", label: "Ikuti haluannya", hasil: [{ p: 0.5, pesan: "Haluannya ternyata jalan pintas.", hemat: 1 }, { p: 0.5, pesan: "Kapal itu lenyap, dan lo tersesat.", tunda: 1 }] }
    ]
  },
  api: {
    nama: "Api di pucuk tiang",
    mistis: false,
    teks: "Udara berdengung. Nyala biru menari di ujung tiang, tapi kayunya tidak terbakar.",
    kisah: "Nyata. Listrik udara saat cuaca buruk membuat ujung tiang berpendar. Pelaut Eropa menyebutnya api Santo Elmo.",
    pilihan: [
      { id: "tenang", label: "Tenangkan kru", hasil: [{ p: 0.75, pesan: "Nyalanya padam, kru tertawa lega.", semangat: 7 }, { p: 0.25, pesan: "Badai menyusul dan menyobek layar.", layar: -12 }] },
      { id: "gulung", label: "Gulung layar", hasil: [{ p: 1, pesan: "Badai lewat tanpa kerusakan.", tunda: 1 }] }
    ]
  },
  lautsusu: {
    nama: "Laut menyala",
    mistis: false,
    wilayah: ["Banda", "Makassar"],
    teks: "Tengah malam, laut berpendar putih seperti susu dari ujung ke ujung.",
    kisah: "Nyata. Bakteri bercahaya kadang membuat laut berpendar luas, dan pernah dicatat pelaut di Laut Banda.",
    pilihan: [
      { id: "nikmati", label: "Kumpulkan kru di geladak", hasil: [{ p: 1, pesan: "Tidak ada yang mau tidur malam itu.", semangat: 9 }] },
      { id: "jala", label: "Tebar jala", hasil: [{ p: 0.5, pesan: "Ikannya banyak, semuanya berpendar.", bekal: 3 }, { p: 0.5, pesan: "Jalanya kosong. Kru merasa itu pertanda buruk.", semangat: -5 }] }
    ]
  },
  paus: {
    nama: "Paus dan ambar",
    mistis: false,
    teks: "Seekor paus menyembur di dekat haluan. Di belakangnya mengapung gumpalan abu-abu yang harum.",
    kisah: "Nyata. Ambar dari perut paus sperma dipakai untuk wewangian dan sangat mahal pada masa ini.",
    pilihan: [
      { id: "ambil", label: "Turunkan perahu kecil", hasil: [{ p: 0.4, pesan: "Benar ambar! Seorang saudagar langsung menawarnya.", uang: 75 }, { p: 0.35, pesan: "Cuma lemak busuk." }, { p: 0.25, pesan: "Perahu kecilnya terbalik kena ekor.", semangat: -8 }] },
      { id: "biarkan", label: "Nikmati dari jauh", hasil: [{ p: 1, pesan: "Paus itu menemani kapal sampai sore.", semangat: 5 }] }
    ]
  },
  komet: {
    nama: "Bintang berekor",
    mistis: false,
    tahun: [1607, 1618],
    teks: "Sebuah bintang dengan ekor panjang menggantung di langit. Semua orang bertanya apa artinya.",
    kisah: "Nyata. Komet Halley terlihat tahun 1607, dan komet yang sangat terang muncul tahun 1618.",
    pilihan: [
      { id: "doa", label: "Adakan doa bersama", hasil: [{ p: 1, pesan: "Kru tenang kembali.", semangat: 10 }] },
      { id: "catat", label: "Catat letaknya", hasil: [{ p: 1, pesan: "Catatan lo dibicarakan di pelabuhan.", amanah: 2 }] }
    ]
  },
  cenderawasih: {
    nama: "Burung surga",
    mistis: false,
    wilayah: ["Banda", "Makassar"],
    teks: "Pedagang dari timur menawarkan burung berbulu emas. Katanya burung ini tidak punya kaki dan tidak pernah hinggap.",
    kisah: "Nyata. Kulit cenderawasih diawetkan dan dijual tanpa kaki, jadi orang Eropa mengira burungnya selalu terbang. Sekarang satwa ini dilindungi.",
    pilihan: [
      { id: "tolak", label: "Biarkan lewat", hasil: [{ p: 1, pesan: "Ia mendayung ke kapal berikutnya." }] },
      { id: "beli", label: "Beli seekor", bayar: 25, hasil: [{ p: 0.55, pesan: "Seorang bangsawan membelinya dari lo.", uang: 60 }, { p: 0.45, pesan: "Kena hujan, warnanya luntur. Ternyata ayam dicat." }] }
    ]
  },
  gajah: {
    nama: "Gajah istana hanyut",
    mistis: false,
    wilayah: ["Aceh"],
    teks: "Sebuah rakit lepas dari tambatannya. Di atasnya ada seekor gajah istana dan pawang yang panik.",
    kisah: "Rakitnya rekaan, gajahnya nyata. Seorang pedagang Prancis yang datang tahun 1621 menyebut Sultan Aceh punya sekitar 900 gajah.",
    pilihan: [
      { id: "tarik", label: "Tarik rakitnya", hasil: [{ p: 0.7, pesan: "Gajahnya selamat dan istana mengirim hadiah.", uang: 45, amanah: 3, tunda: 1 }, { p: 0.3, pesan: "Gajahnya selamat, tapi sempat menyeruduk lambung.", lambung: -10, amanah: 3, tunda: 1 }] },
      { id: "lewat", label: "Terlalu berbahaya", hasil: [{ p: 1, pesan: "Perahu istana akhirnya datang menolong." }] }
    ]
  },
  bajau: {
    nama: "Orang Bajau",
    mistis: false,
    teks: "Beberapa rumah perahu berkumpul di atas karang. Penyelamnya melambaikan segenggam mutiara.",
    kisah: "Nyata. Orang Bajau hidup di laut dan terkenal sebagai penyelam. Catatan Belanda menyebut banyak yang tinggal di sekitar Makassar pada awal abad ke-17.",
    pilihan: [
      { id: "jalur", label: "Tanya jalur terbaik", hasil: [{ p: 1, pesan: "Mereka menunjukkan arus yang tidak ada di peta.", hemat: 0.5 }] },
      { id: "mutiara", label: "Beli mutiaranya", bayar: 20, hasil: [{ p: 0.6, pesan: "Mutiaranya bagus dan cepat laku.", uang: 45 }, { p: 0.4, pesan: "Mutiaranya kecil, laku murah.", uang: 10 }] }
    ]
  },
  gelap: {
    nama: "Penumpang gelap",
    mistis: false,
    teks: "Seorang remaja ditemukan tidur di antara karung. Katanya ia mau melihat dunia.",
    kisah: "Rekaan, tapi wajar. Pelabuhan penuh anak muda yang mencari pekerjaan di kapal.",
    pilihan: [
      { id: "terima", label: "Jadikan kru", hasil: [{ p: 0.8, pesan: "Ia rajin dan cepat belajar.", kru: 1, semangat: 3 }, { p: 0.2, pesan: "Paginya ia hilang bersama sekantong uang.", uang: -12 }] },
      { id: "turunkan", label: "Titipkan ke kapal pulang", hasil: [{ p: 1, pesan: "Orang tuanya pasti lega.", amanah: 1 }] }
    ]
  },
  kucing: {
    nama: "Kucing di palka",
    mistis: false,
    teks: "Ada yang mengeong di palka. Seekor kucing belang dengan tikus besar di mulutnya.",
    kisah: "Nyata. Pelaut membawa kucing untuk menjaga bekal dan tali dari tikus.",
    pilihan: [
      { id: "pelihara", label: "Angkat jadi awak kapal", hasil: [{ p: 1, pesan: "Kru langsung memberinya nama dan jatah ikan.", semangat: 8 }] },
      { id: "turunkan", label: "Turunkan di pelabuhan", hasil: [{ p: 1, pesan: "Kru cemberut sampai sore.", semangat: -4 }] }
    ]
  },
  peti: {
    nama: "Peti hanyut",
    mistis: false,
    teks: "Sebuah peti kayu berukir terombang-ambing. Kuncinya masih terpasang.",
    kisah: "Rekaan, tapi wajar. Muatan sering dibuang saat badai supaya kapal lebih ringan.",
    pilihan: [
      { id: "buka", label: "Angkat dan buka", hasil: [{ p: 0.4, pesan: "Isinya kain dan sedikit uang.", uang: 25 }, { p: 0.2, pesan: "Di dasar peti ada peta tua.", peta: true }, { p: 0.2, pesan: "Isinya beras kering, masih bagus.", bekal: 2 }, { p: 0.2, pesan: "Isinya topeng yang seolah menatap balik. Langsung dibuang.", semangat: -7 }] },
      { id: "lewat", label: "Biarkan hanyut", hasil: [{ p: 1, pesan: "Peti itu hilang di antara ombak." }] }
    ]
  },
  abu: {
    nama: "Hujan abu",
    mistis: false,
    teks: "Siang jadi gelap. Abu halus turun ke geladak dan ada gemuruh dari arah gunung.",
    kisah: "Nyata. Banyak gunung api Nusantara dekat dengan jalur kapal, dan abunya bisa jatuh jauh di laut.",
    pilihan: [
      { id: "berhenti", label: "Berhenti dan bersihkan", hasil: [{ p: 1, pesan: "Sehari menyapu geladak, layar selamat.", tunda: 1 }] },
      { id: "terus", label: "Jalan terus", hasil: [{ p: 0.5, pesan: "Lolos sebelum abunya tebal." }, { p: 0.5, pesan: "Layar berat oleh abu dan sobek.", layar: -14 }] }
    ]
  }
};
const DAFTAR_LEGENDA = Object.keys(LEGENDA);
const RELIK = {
  dirham: { nama: "Dirham emas Pasai", di: "Aceh", harga: 90, petunjuk: "Gali di ujung barat, tempat kapal pertama melihat pulau besar ini setelah menyeberang samudra.", kisah: "Samudra Pasai, kerajaan Islam awal di utara Sumatera, mencetak koin emas kecil. Beratnya sekitar setengah gram. Aceh menaklukkannya tahun 1524." },
  astrolab: { nama: "Astrolab Flor de la Mar", di: "Aceh", harga: 180, petunjuk: "Kapal Portugis yang karam membawa harta Melaka. Nelayan di kota para gajah menyimpan sepotongnya.", kisah: "Flor de la Mar karam di lepas pantai utara Sumatera, kemungkinan akhir 1511, bersama rampasan dari Melaka. Letak bangkainya masih diperdebatkan. Benda ini rekaan." },
  arca: { nama: "Arca perunggu Sriwijaya", di: "Palembang", harga: 140, petunjuk: "Mudik ke sungai besar. Di bawah kota yang sekarang menjual lada, ada kerajaan yang dulu menguasai selat.", kisah: "Arca Buddha dari abad ke-7 sampai ke-9 tersebar di aliran Sungai Musi, daerah awal Sriwijaya. Beberapa terbuat dari perunggu." },
  guci: { nama: "Guci biru putih Ming", di: "Banten", harga: 110, petunjuk: "Cari di dekat pecinan, di kota lada paling barat di pulau Jawa, tidak jauh dari selat yang berapi.", kisah: "Banten ramai oleh pedagang dari Laut Tiongkok dan punya kampung pecinan. Gucinya rekaan." },
  keris: { nama: "Keris lama Majapahit", di: "Gresik", harga: 130, petunjuk: "Tertanam di kota pasar beras dan garam, dekat makam para wali.", kisah: "Bentuk keris seperti sekarang dikenal sejak sekitar abad ke-14, zaman Majapahit, lalu menyebar ke luar Jawa. Keris ini rekaan." },
  intan: { nama: "Intan mentah Martapura", di: "Banjarmasin", harga: 160, petunjuk: "Ikuti sungai di pulau besar tempat orang mendulang batu yang berkilau.", kisah: "Orang Belanda sudah mengenal intan Kalimantan pada awal abad ke-17. Sejak kapan intan didulang di sana masih diperdebatkan." },
  nekara: { nama: "Nekara perunggu", di: "Makassar", harga: 170, petunjuk: "Genderang berhias katak dikubur di negeri para pembuat perahu, di kaki barat daya pulau berlengan empat.", kisah: "Nekara sudah berumur lebih dari seribu tahun pada masa ini. Yang terkenal ada di Selayar, dengan empat hiasan katak, dan kabarnya baru ditemukan warga tahun 1686." },
  lontar: { nama: "Lontar La Galigo", di: "Makassar", harga: 100, petunjuk: "Kisah Sawerigading tersimpan di kota yang raja-rajanya membuka laut untuk semua bangsa.", kisah: "La Galigo lama hidup sebagai cerita lisan dan naskah beraksara lontara. Naskah yang masih ada sekarang kebanyakan dari abad ke-18 sampai ke-20, jadi lontar ini rekaan." },
  lonceng: { nama: "Lonceng kapal Portugis", di: "Banda", harga: 120, petunjuk: "Berlayarlah ke timur sampai tercium pala. Loncengnya tenggelam di kaki gunung api kecil.", kisah: "Kapal Portugis pertama sampai ke kepulauan pala ini tahun 1512. Loncengnya rekaan." }
};
const DAFTAR_RELIK = Object.keys(RELIK);
export {
  DAFTAR_LEGENDA,
  DAFTAR_RELIK,
  LEGENDA,
  RELIK
};
