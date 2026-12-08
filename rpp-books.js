(function (global) {
  'use strict';

  const books = [
    { grade: 1, isbn: '978-602-244-414-5', title: 'Pendidikan Agama Katolik dan Budi Pekerti untuk SD Kelas I', url: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik-BS-KLS-I.pdf', guideUrl: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik-BG-KLS-I.pdf', chapters: [['1', 'Aku Bangga Menjadi Diriku'], ['2', 'Aku Berkembang dalam Lingkungan'], ['4', 'Kisah Kelahiran Yesus Kristus'], ['5', 'Doa dalam Gereja Katolik']] },
    { grade: 2, isbn: '978-602-244-595-1', title: 'Pendidikan Agama Katolik dan Budi Pekerti untuk SD Kelas II', url: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik-BS-KLS-II.pdf', guideUrl: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik-BG-KLS-II.pdf', chapters: [['1', 'Aku dan Lingkunganku'], ['2', 'Tokoh-tokoh Iman dalam Perjanjian Lama'], ['3', 'Masa Kanak-kanak Yesus'], ['4', 'Beriman dan Berdoa kepada Allah'], ['5', 'Mewujudkan Iman dalam Masyarakat']] },
    { grade: 3, isbn: '978-602-244-596-8', title: 'Pendidikan Agama Katolik dan Budi Pekerti untuk SD Kelas III', url: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik_BS_KLS_III.pdf', guideUrl: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik_BG_KLS_III.pdf', chapters: [['1', 'Aku Tumbuh dan Berkembang dalam Kebaikan'], ['2', 'Allah Menyelamatkan melalui Tokoh-tokoh Perjanjian Lama'], ['3', 'Yesus Tampil di Depan Umum'], ['4', 'Tanda dan Sarana Keselamatan Allah'], ['5', 'Mewujudkan Iman dalam Masyarakat']] },
    { grade: 4, isbn: '978-602-244-405-3', title: 'Pendidikan Agama Katolik dan Budi Pekerti untuk SD Kelas IV', url: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik-BS-KLS-IV.pdf', guideUrl: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik-BG-KLS-IV.pdf', chapters: [['1', 'Aku Dipanggil untuk Berkembang'], ['2', 'Allah Membimbing Umat Israel'], ['3', 'Yesus Kristus Wujud Kehadiran Allah'], ['4', 'Doa sebagai Tanggapan atas Kehadiran Allah'], ['5', 'Menghayati Perintah Allah dalam Kehidupan Bersama']] },
    { grade: 5, isbn: '978-602-244-599-9', title: 'Pendidikan Agama Katolik dan Budi Pekerti untuk SD Kelas V', url: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik-BS-KLS-V.pdf', guideUrl: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik-BG-KLS-V.pdf', chapters: [['1', 'Aku Diciptakan sebagai Perempuan atau Laki-Laki'], ['2', 'Tokoh-Tokoh Khusus Perjanjian Lama'], ['3', 'Yesus Sang Mesias'], ['4', 'Roh Kudus Membimbing Gereja'], ['5', 'Mewujudkan Iman di Tengah Masyarakat']] },
    { grade: 6, isbn: '978-602-244-690-3', title: 'Pendidikan Agama Katolik dan Budi Pekerti untuk SD Kelas VI', url: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik_BS_KLS_VI.pdf', guideUrl: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik_BG_KLS_VI.pdf', chapters: [['1', 'Aku Warga Indonesia dan Warga Dunia'], ['2', 'Umat Allah Merindukan Juruselamat'], ['3', 'Gereja Melanjutkan Karya Sang Juruselamat'], ['4', 'Bertindak Adil Menurut Hati Nurani']] },
    { grade: 7, isbn: '978-602-244-409-1', title: 'Pendidikan Agama Katolik dan Budi Pekerti untuk SMP Kelas VII', url: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik-BS-KLS-VII.pdf', guideUrl: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/KATOLIK-BG-KLS-VII.pdf', chapters: [['1', 'Manusia sebagai Citra Allah'], ['2', 'Kemampuan dan Keterbatasanku'], ['3', 'Manusia Berkembang Berkat Peran Sesama'], ['4', 'Yesus Teladan Hidupku'], ['5', 'Nilai-Nilai Dasar Hidup Bersama']] },
    { grade: 8, isbn: '978-602-244-697-2', title: 'Pendidikan Agama Katolik dan Budi Pekerti untuk SMP Kelas VIII', url: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik-BS-KLS-VIII.pdf', guideUrl: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik-BG-KLS-VIII.pdf', chapters: [['1', 'Yesus Mewartakan Kerajaan Allah'], ['2', 'Panggilan dan Perutusan Murid Yesus'], ['3', 'Konsekuensi Pewartaan Yesus'], ['4', 'Peran Roh Kudus bagi Murid Yesus'], ['5', 'Gereja sebagai Komunitas Orang Beriman'], ['6', 'Sakramen Inisiasi'], ['7', 'Sakramen Penyembuhan']] },
    { grade: 9, isbn: '978-602-244-699-6', title: 'Pendidikan Agama Katolik dan Budi Pekerti untuk SMP Kelas IX', url: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik-BS-KLS-IX.pdf', guideUrl: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik-BG-KLS-IX.pdf', chapters: [['1', 'Sakramen Perkawinan dan Sakramen Imamat'], ['2', 'Membangun Masa Depan'], ['3', 'Menanggapi Karya Keselamatan Allah'], ['4', 'Hidup di Tengah Masyarakat'], ['5', 'Menghargai Martabat Manusia dan Alam'], ['6', 'Membangun Persaudaraan dengan Semua Orang']] },
    { grade: 10, isbn: '978-602-244-388-9', title: 'Pendidikan Agama Katolik dan Budi Pekerti untuk SMA/SMK Kelas X', url: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik-BS-KLS-X.pdf', guideUrl: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik-BG-KLS-X.pdf', chapters: [['1', 'Manusia Makhluk Pribadi'], ['2', 'Manusia Makhluk Otonom'], ['3', 'Sumber-Sumber untuk Mengenal Yesus'], ['4', 'Yesus Mewartakan dan Memperjuangkan Kerajaan Allah'], ['5', 'Peran Roh Kudus dan Allah Tritunggal'], ['6', 'Meneladan Yesus']] },
    { grade: 11, isbn: '978-602-244-590-6', title: 'Pendidikan Agama Katolik dan Budi Pekerti untuk SMA/SMK Kelas XI', url: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik-BS-KLS-XI.pdf', guideUrl: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik-BG-KLS-XI.pdf', chapters: [['1', 'Makna dan Paham tentang Gereja'], ['2', 'Sifat-Sifat Gereja'], ['3', 'Peran Hierarki dan Peran Kaum Awam dalam Gereja Katolik'], ['4', 'Karya Pastoral Gereja'], ['5', 'Gereja dan Dunia'], ['6', 'Membangun Hidup yang Bermartabat']] },
    { grade: 12, isbn: '978-602-244-591-3', title: 'Pendidikan Agama Katolik dan Budi Pekerti untuk SMA/SMK Kelas XII', url: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik_BS_KLS_XII.pdf', guideUrl: 'https://static-sc.cloudapp.web.id/content/pdf/bukuteks/kurikulum21/Katolik_BG_KLS_XII.pdf', chapters: [['1', 'Panggilan Hidup'], ['2', 'Memperjuangkan Nilai-Nilai Kehidupan dalam Masyarakat'], ['3', 'Hidup Bersama dalam Keberagaman'], ['4', 'Dialog dan Kerja Sama Antarumat Beragama'], ['5', 'Keterlibatan Umat Katolik dalam Pembangunan Bangsa Indonesia']] }
  ];

  const roman = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

  function getLevel(grade) {
    if (grade <= 6) return 'SD';
    if (grade <= 9) return 'SMP';
    return 'SMA/SMK';
  }

  function getPhase(grade) {
    if (grade <= 2) return 'A';
    if (grade <= 4) return 'B';
    if (grade <= 6) return 'C';
    if (grade <= 9) return 'D';
    if (grade === 10) return 'E';
    return 'F';
  }

  function phaseProfile(grade) {
    if (grade <= 2) {
      return {
        language: 'bahasa konkret, singkat, dan ramah anak; kegiatan dibantu gambar, cerita, gerak, dan pengulangan',
        readiness: 'Peserta didik belajar melalui pengalaman dekat, teladan, cerita, benda konkret, serta dukungan dan rasa aman.',
        method: 'Doa singkat, cerita bergambar, tanya-jawab sederhana, permainan peran, gambar atau karya, dan pembiasaan satu tindakan kasih.',
        cross: 'Bahasa Indonesia (menyimak dan bercerita), Seni (gambar/lagu), Pendidikan Pancasila (hidup rukun).',
        apply: 'Membuat gambar/kartu sederhana atau memeragakan satu tindakan baik yang sesuai dengan bab.',
        reflect: 'Dengan kalimat, gambar, atau simbol, murid menyebut satu hal yang disyukuri dan satu tindakan baik yang akan dicoba.',
        assess: 'Amati pemahaman lisan, partisipasi, karya sederhana, dan praktik; beri contoh serta umpan balik langsung.'
      };
    }
    if (grade <= 6) {
      return {
        language: 'bahasa konkret menuju reflektif; hubungkan cerita iman dengan pengalaman, kerja sama, dan pilihan sehari-hari',
        readiness: 'Peserta didik mampu berbagi pengalaman, membaca teks pendek, bekerja dalam kelompok, dan mulai memberi alasan sederhana.',
        method: 'Membaca terarah, peta gagasan, dialog kelompok, bermain peran, karya kolaboratif, dan aksi nyata terukur.',
        cross: 'Bahasa Indonesia (membaca dan presentasi), Pendidikan Pancasila (hak/tanggung jawab), Seni atau IPAS sesuai topik.',
        apply: 'Menyusun peta gagasan/karya kelompok, menguji gagasan pada contoh keseharian, lalu memilih satu tindakan nyata.',
        reflect: 'Murid menuliskan atau menyampaikan pesan bab, alasan pilihan, dan komitmen tindakan yang dapat diamati.',
        assess: 'Gunakan tanya-jawab, catatan observasi, peta gagasan/karya, presentasi, dan refleksi; sediakan dukungan baca/tulis.'
      };
    }
    if (grade <= 9) {
      return {
        language: 'dialogis dan reflektif untuk remaja; tuntut alasan, bukti dari sumber, empati, dan pertimbangan beberapa sudut pandang',
        readiness: 'Peserta didik mulai membangun identitas, mampu berdiskusi dan menganalisis kasus, serta membutuhkan ruang dialog yang aman.',
        method: 'Telaah bab dan Kitab Suci, studi kasus, diskusi terstruktur, peta konsep, refleksi pribadi, dan proyek pelayanan.',
        cross: 'Pendidikan Pancasila (martabat/kewargaan), Bahasa Indonesia (argumentasi), Informatika, IPA, atau IPS sesuai kasus.',
        apply: 'Menganalisis kasus yang dekat dengan remaja, mendukung pendapat dengan sumber, dan merancang respons atau aksi kelompok.',
        reflect: 'Murid menimbang nilai yang dipelajari, dampak pilihan bagi diri dan sesama, lalu menulis tindak lanjut yang realistis.',
        assess: 'Nilai pemahaman, kualitas alasan dan penggunaan sumber, kolaborasi, produk, serta refleksi; gunakan umpan balik formatif.'
      };
    }
    return {
      language: 'analitis, dialogis, dan kontekstual; kaitkan sumber iman dengan persoalan pribadi, Gereja, masyarakat, serta panggilan hidup',
      readiness: 'Peserta didik mampu membaca sumber, menilai argumen, menghubungkan konsep iman dengan isu nyata, dan menyusun karya/refleksi.',
      method: 'Inkuiri berbasis pertanyaan, hermeneutika teks, dialog kritis, analisis kasus, presentasi berbukti, dan proyek aksi.',
      cross: 'Pendidikan Pancasila (kewargaan/konstitusi), Sejarah atau Sosiologi (konteks), Bahasa Indonesia (argumentasi), dan bidang keahlian.',
      apply: 'Menyusun analisis atau proyek kontekstual yang menautkan isi bab, Kitab Suci/ajaran Gereja, bukti, dan dampak tindakan.',
      reflect: 'Murid mengevaluasi alasan dan dampak pilihannya, mendengarkan perspektif lain, serta merumuskan komitmen yang dapat ditindaklanjuti.',
      assess: 'Gunakan rubrik pemahaman, ketepatan sumber, kualitas penalaran, komunikasi, kolaborasi, produk, dan refleksi individual.'
    };
  }

  function scriptureFor(title) {
    const text = title.toLowerCase();
    if (/doa/.test(text)) return 'Matius 6:9-13';
    if (/kelahiran/.test(text)) return 'Lukas 2:1-20';
    if (/perjanjian lama|israel|tokoh-tokoh iman/.test(text)) return 'Ibrani 11:1-16';
    if (/yesus|mesias|juruselamat|kerajaan allah|roh kudus|allah tritunggal/.test(text)) return 'Lukas 4:16-21';
    if (/gereja|sakramen|umat allah|pastoral|hierarki|kaum awam/.test(text)) return 'Kisah Para Rasul 2:42-47';
    if (/adil|keadilan|masyarakat|martabat|persaudaraan|keberagaman|dialog|dunia|bangsa/.test(text)) return 'Mikha 6:8';
    if (/panggilan|masa depan|perutusan/.test(text)) return 'Markus 1:16-20';
    if (/lingkungan|alam/.test(text)) return 'Kejadian 2:15';
    if (/perempuan|laki-laki|citra allah|pribadi|diriku|kemampuan|berkembang/.test(text)) return 'Kejadian 1:26-27';
    return 'Matius 22:37-39';
  }

  function makeUnit(book, chapter, index, sessionCount, grade) {
    const profile = phaseProfile(grade);
    const chapterLabel = 'Bab ' + chapter[0] + ': ' + chapter[1];
    const scripture = scriptureFor(chapter[1]);
    const activity = profile.apply;
    return {
      unitKe: index + 1,
      judul: chapterLabel,
      alokasi: sessionCount + ' pertemuan (usulan; sesuaikan dengan KOSP)',
      tujuanPembelajaran: 'Setelah mempelajari "' + chapter[1] + '" melalui bacaan buku, pendalaman ' + scripture + ', dialog, dan kegiatan kontekstual, peserta didik mampu menjelaskan gagasan pokok bab dengan bahasa sendiri, menghubungkannya dengan iman Katolik, serta menunjukkan satu sikap atau tindakan yang selaras dalam kehidupan sehari-hari.',
      identifikasi: {
        kesiapan: profile.readiness,
        karakteristik: 'Bab rujukan: "' + chapter[1] + '" dalam buku resmi kelas ' + roman[grade] + '. Kegiatan mengutamakan pemahaman sesuai usia, keterhubungan dengan Kitab Suci, dan penghormatan pada pengalaman serta latar peserta didik.',
        lintasDisiplin: profile.cross
      },
      desainPembelajaran: {
        tujuan: 'Membantu peserta didik memahami "' + chapter[1] + '", menanggapi Sabda Allah, dan menghidupi nilai kasih, martabat, keadilan, serta tanggung jawab sesuai konteks bab.',
        pedagogis: 'Berkesadaran: doa dan tujuan belajar yang jelas. Bermakna: menautkan isi bab dengan pengalaman nyata. Menggembirakan: ' + profile.method,
        kemitraan: 'Keluarga mendukung percakapan dan praktik nilai di rumah; guru PAK dapat berkolaborasi dengan wali kelas, pendamping pastoral, atau komunitas setempat tanpa membebani keluarga.'
      },
      pengalamanBelajar: {
        awal: 'Pembukaan dengan sapaan dan doa yang sesuai, tujuan belajar, apersepsi dari pengalaman dekat, serta pertanyaan diagnostik tentang "' + chapter[1] + '".',
        memahami: 'Peserta didik membaca bagian terkait dalam "' + book.title + '" secara terbimbing, mencatat gagasan penting, lalu mendalami ' + scripture + ' dengan pertanyaan pemandu. Guru mengklarifikasi istilah dan menghubungkan sumber iman dengan tujuan bab.',
        mengaplikasi: activity + ' Guru mengamati partisipasi dan memberi dukungan sesuai kebutuhan belajar.',
        merefleksi: 'Murid menanggapi pertanyaan: "Apa pesan penting bab ' + chapter[0] + ', bagaimana hal itu menolongku mengikuti Yesus, dan tindakan apa yang akan kulakukan?" Respons dapat berupa lisan, jurnal, gambar, atau rekaman singkat.',
        penutup: 'Menyimpulkan satu gagasan iman, memberi umpan balik yang spesifik, menyepakati tindak lanjut, lalu menutup dengan doa.'
      },
      asesmen: {
        awal: 'Percakapan atau pertanyaan pemantik untuk mengetahui pengalaman awal dan pemahaman peserta didik tentang "' + chapter[1] + '".',
        proses: 'Observasi dengan catatan/rubrik sederhana terhadap pemahaman bacaan, penggunaan sumber Kitab Suci, partisipasi, sikap saling menghargai, dan kemajuan tugas.',
        akhir: 'Produk atau unjuk kerja terkait bab, penjelasan dengan bahasa sendiri, serta refleksi/komitmen tindakan. Gunakan bukti beragam; jangan menilai kesalehan pribadi atau memaksa murid membuka pengalaman sensitif.'
      }
    };
  }

  function makeSemester(book, semester, chapters, profile) {
    const grade = book.grade;
    const level = getLevel(grade);
    const phase = getPhase(grade);
    const phaseLabel = 'Fase ' + phase + ' / Kelas ' + roman[grade] + ' / Semester ' + semester + (semester === 1 ? ' (Ganjil)' : ' (Genap)');
    const baseSessions = Math.floor(18 / chapters.length);
    const extraSessions = 18 % chapters.length;
    const units = chapters.map(function (chapter, index) {
      return makeUnit(book, chapter, index, baseSessions + (index < extraSessions ? 1 : 0), grade);
    });
    const phaseCp = {
      A: 'Pemetaan ringkas Fase A (bukan kutipan CP): pengalaman iman yang dekat dengan diri dan lingkungan; mengenal kasih Allah, Yesus, doa, hidup bersama, dan tindakan baik sesuai usia.',
      B: 'Pemetaan ringkas Fase B (bukan kutipan CP): memahami karya Allah dan Yesus melalui Kitab Suci, mengembangkan kebiasaan doa, dan mewujudkan iman dalam relasi serta hidup bermasyarakat.',
      C: 'Pemetaan ringkas Fase C (bukan kutipan CP): memperdalam iman kepada Allah Tritunggal, memahami Gereja dan panggilan hidup, serta mewujudkan tanggung jawab, keadilan, dan kepedulian.',
      D: 'Pemetaan ringkas Fase D (bukan kutipan CP): memahami pribadi manusia, Yesus Kristus, Gereja, dan hidup bermasyarakat serta mengambil keputusan yang bertanggung jawab berdasarkan iman.',
      E: 'Pemetaan ringkas Fase E (bukan kutipan CP): mendalami pribadi dan karya Yesus, Gereja, serta panggilan; menalar pilihan moral dan mewujudkan iman dalam hidup bersama.',
      F: 'Pemetaan ringkas Fase F (bukan kutipan CP): menghayati Gereja, panggilan hidup, martabat manusia, dan keterlibatan sosial; berdialog serta bertindak sebagai saksi iman yang bertanggung jawab.'
    }[phase];
    const levelData = {
      jenjang: level,
      faseKelasSemester: phaseLabel,
      tahunPelajaran: '2026 / 2027 (dapat disesuaikan)',
      alokasiSemester: 'Contoh perencanaan: 18 pertemuan; alokasi JP dan kalender belajar ditetapkan sesuai struktur kurikulum, KOSP, dan kondisi sekolah.',
      identitasPengelola: {
        penyusun: profile.penyusun,
        nip: profile.nip,
        status: profile.status,
        satuanPendidikan: 'Nama satuan pendidikan (diisi sesuai sekolah)',
        kontak: profile.kontak,
        kolaboratorAI: profile.kolaboratorAI
      },
      regulasi: [
        'Permendikbudristek No. 12 Tahun 2024 sebagaimana diubah dengan Permendikdasmen No. 13 Tahun 2025; periksa kembali ketentuan terbaru dan KOSP saat pengesahan.',
        'CP PAK dan Budi Pekerti Fase ' + phase + ': butir di bawah merupakan pemetaan ringkas, bukan kutipan. Cocokkan dengan dokumen BSKAP resmi yang berlaku.',
        'Sumber isi: ' + book.title + ' (Pusat Perbukuan; ISBN ' + book.isbn + '), bab yang tercantum pada unit semester ini. Buku siswa: ' + book.url,
        'Pendamping guru: Buku Panduan Guru Pendidikan Agama Katolik dan Budi Pekerti kelas ' + roman[grade] + ' (Pusat Perbukuan): ' + book.guideUrl,
        'Pembagian bab ke semester adalah usulan SabdaKelas berdasarkan urutan bab pada buku; buku tidak menetapkan pembagian semester. Sesuaikan dengan KOSP, kalender sekolah, dan kemampuan belajar murid.'
      ],
      capaianPembelajaran: [
        phaseCp,
        'Tujuan dan aktivitas semester diturunkan dari bab buku kelas ' + roman[grade] + ' yang dicantumkan pada setiap unit.',
        'Guru memeriksa rumusan lengkap CP resmi Fase ' + phase + ' dari BSKAP dan menyesuaikan tujuan pembelajaran dengan asesmen serta kebutuhan peserta didik.'
      ],
      dimensiProfilLulusan: [
        'Keimanan dan ketakwaan terhadap Tuhan Yang Maha Esa',
        'Kewargaan dan penghargaan terhadap martabat setiap manusia',
        'Penalaran kritis dalam memahami bacaan, Kitab Suci, dan persoalan kontekstual',
        'Kreativitas dalam menyampaikan gagasan iman melalui karya',
        'Kolaborasi dalam dialog, tugas kelompok, dan pelayanan',
        'Kemandirian dalam refleksi serta tindak lanjut belajar',
        'Kesehatan dan kesejahteraan dalam relasi yang aman dan saling menghargai',
        'Komunikasi yang santun, jujur, dan empatik'
      ],
      units: units,
      kktp: [
        'Perlu pendampingan: mulai mengenali gagasan bab melalui pertanyaan pemandu, bacaan/audio, contoh, atau dukungan visual.',
        'Mulai berkembang: menjelaskan gagasan utama dengan bahasa sendiri dan menghubungkannya dengan satu contoh yang dekat.',
        'Berkembang sesuai harapan: menjelaskan pesan bab dengan rujukan yang sesuai serta menerapkannya pada situasi sehari-hari.',
        'Sangat berkembang: membandingkan perspektif secara adil, menyampaikan alasan yang kuat, dan merancang tindakan iman yang realistis.',
        'Gunakan bukti lisan, tulisan, praktik, karya, dan refleksi; sediakan remedial/pengayaan sesuai kebutuhan, tanpa ambang angka seragam.'
      ],
      penilaianProses: {
        refleksiGuru: 'Setelah unit, tinjau ketercapaian tujuan, relevansi bab dan sumber iman, partisipasi, keamanan emosional, aksesibilitas media, serta tindak lanjut bagi murid.',
        umpanBalikMurid: 'Murid menyampaikan pemahaman baru, pertanyaan yang belum terjawab, dan dukungan belajar yang membantu melalui lisan, tulisan, gambar, atau cara lain.',
        supervisi: 'Telaah bersama guru PAK/tim kurikulum: kesesuaian CP fase, bab buku, tujuan, asesmen, alokasi KOSP, dan kebutuhan belajar.'
      },
      pengesahan: {
        tempatTanggal: 'Diisi sesuai tempat dan tanggal pengesahan',
        kepalaSekolah: 'Kepala satuan pendidikan (diisi sekolah)',
        nipKepalaSekolah: 'NIP. -'
      }
    };
    return levelData;
  }

  function createCatalog(profile) {
    const catalog = {};
    books.forEach(function (book) {
      const firstTermCount = Math.ceil(book.chapters.length / 2);
      catalog[String(book.grade)] = {
        '1': makeSemester(book, 1, book.chapters.slice(0, firstTermCount), profile),
        '2': makeSemester(book, 2, book.chapters.slice(firstTermCount), profile)
      };
    });
    return catalog;
  }

  global.SabdaKelasBookRpp = {
    createCatalog: createCatalog
  };
})(typeof window !== 'undefined' ? window : globalThis);
