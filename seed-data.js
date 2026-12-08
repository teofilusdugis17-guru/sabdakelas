/**
 * SabdaKelas - Data Bawaan (Seed Data) & Konstanta Versi
 * Mata Pelajaran: Pendidikan Agama Katolik dan Budi Pekerti (SD, SMP, SMA/SMK)
 * Mendukung struktur RPP Semester Pembelajaran Mendalam berlapis (rppSemester).
 */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'sabdakelas_data_v1';

  const DEFAULT_PROFILE = {
    penyusun: 'Teofilus Dugis, S.Ag., Gr.',
    nip: '',
    status: 'PNS',
    unitKerja: 'SMAN 2 Rahong Utara Beokina',
    kontak: '08123820849',
    kolaboratorAI: 'Gemini'
  };

  function makeIdentitasPengelola(satuanPendidikan) {
    return {
      penyusun: DEFAULT_PROFILE.penyusun,
      nip: DEFAULT_PROFILE.nip,
      status: DEFAULT_PROFILE.status,
      satuanPendidikan: satuanPendidikan,
      kontak: DEFAULT_PROFILE.kontak,
      kolaboratorAI: DEFAULT_PROFILE.kolaboratorAI
    };
  }

  const LEVEL_META = {
    SD: {
      code: 'SD',
      label: 'SD',
      fullLabel: 'Sekolah Dasar (SD)',
      fase: 'Fase B / Kelas IV / Semester 1',
      karakter: 'Bahasa ramah anak, fokus pada keunikan diri, kasih Allah lewat keluarga dan teman, doa harian, serta sikap mengampuni.'
    },
    SMP: {
      code: 'SMP',
      label: 'SMP',
      fullLabel: 'Sekolah Menengah Pertama (SMP)',
      fase: 'Fase D / Kelas VII / Semester 1',
      karakter: 'Bahasa komunikatif untuk remaja awal, fokus pada perkembangan diri, kejujuran, makna Sakramen, dan Gereja sebagai komunitas.'
    },
    'SMA/SMK': {
      code: 'SMA/SMK',
      label: 'SMA/SMK',
      fullLabel: 'SMA / SMK',
      fase: 'Fase E / Kelas X / Semester 1',
      karakter: 'Bahasa analitis dan kontekstual untuk remaja akhir, fokus pada hati nurani, keputusan moral, keadilan sosial, panggilan hidup, dan kesaksian iman.'
    }
  };

  function createSeedData() {
    return {
      version: 2,
      updatedAt: '2026-07-15T08:00:00.000Z',
      profile: { ...DEFAULT_PROFILE },
      rppByClass: global.SabdaKelasBookRpp.createCatalog(DEFAULT_PROFILE),
      levels: {
        SD: {
          rppSemester: {
            jenjang: 'SD',
            faseKelasSemester: 'Fase B / Kelas IV / Semester 1 (Ganjil)',
            tahunPelajaran: '2026 / 2027',
            alokasiSemester: 'Contoh: 18 Pertemuan / 54 JP (18 Pekan × 3 JP @ 35 Menit); sesuaikan dengan KOSP dan kalender sekolah',
            identitasPengelola: makeIdentitasPengelola('Nama satuan pendidikan (diisi sesuai sekolah)'),
            regulasi: [
              'Permendikbudristek No. 12 Tahun 2024 tentang Kurikulum pada PAUD, Jenjang Dikdas, dan Dikmen sebagaimana diubah dengan Permendikdasmen No. 13 Tahun 2025.',
              'Capaian Pembelajaran Pendidikan Agama Katolik dan Budi Pekerti Fase B: cocokkan rumusan lengkap dengan dokumen resmi BSKAP yang berlaku saat perangkat ajar disahkan.',
              'Panduan Pembelajaran Mendalam Kemendikdasmen: prinsip berkesadaran, bermakna, menggembirakan; pengalaman belajar memahami, mengaplikasi, dan merefleksi.',
              'Rujukan iman Katolik: Kitab Suci, Katekismus Gereja Katolik, dan ajaran Gereja sesuai tema serta usia peserta didik.'
            ],
            capaianPembelajaran: [
              'Pemetaan ringkas CP Fase B (bukan kutipan CP): peserta didik mengenali martabat diri sebagai ciptaan Allah, mengembangkan rasa syukur, dan menghargai keunikan sesama.',
              'Peserta didik mengenal kasih Allah dalam Yesus Kristus melalui kisah Kitab Suci dan menghubungkan pesan Injil dengan pengalaman sehari-hari.',
              'Peserta didik mengenal hidup menggereja dan membangun kebiasaan doa serta perilaku kasih, jujur, rukun, dan peduli dalam keluarga maupun sekolah.',
              'Sebelum pengesahan, guru menyandingkan pemetaan ini dengan rumusan CP Fase B resmi yang berlaku dan Kurikulum Operasional Satuan Pendidikan.'
            ],
            dimensiProfilLulusan: [
              'Keimanan dan ketakwaan terhadap Tuhan Yang Maha Esa',
              'Kewargaan: hidup rukun, peduli, dan menghargai perbedaan',
              'Penalaran kritis: memahami pesan Kitab Suci dan memilih tindakan baik',
              'Kreativitas: mengungkapkan syukur melalui karya dan doa',
              'Kolaborasi: belajar serta bermain dengan saling menolong',
              'Kemandirian: membiasakan doa dan tanggung jawab sederhana',
              'Kesehatan: merawat diri dan menjaga keselamatan bersama',
              'Komunikasi: menyampaikan cerita dan perasaan dengan santun'
            ],
            units: [
              {
                unitKe: 1,
                judul: 'Aku Pribadi yang Unik sebagai Ciptaan Allah',
                alokasi: '6 Pertemuan (contoh: 18 JP; sesuaikan dengan KOSP)',
                tujuanPembelajaran:
                  'Peserta didik mampu mengenali keunikan diri (ciri fisik, sifat, dan bakat) sebagai anugerah kasih Allah serta mengungkapkan rasa syukur dengan menghargai diri dan teman.',
                identifikasi: {
                  kesiapan: 'Siswa kelas IV senang bercerita tentang hobi dan cita-cita, perlu dibimbing agar tidak membandingkan diri secara negatif.',
                  karakteristik: 'Konkret, visual, dan penuh sukacita berdasar Kejadian 1:26-27 serta Mazmur 139:13-14.',
                  lintasDisiplin: 'IPAS (mengenal ciri makhluk hidup), Seni Budaya (menggambar potret & pohon syukur).'
                },
                desainPembelajaran: {
                  tujuan: 'Membangun citra diri anak yang gembira sebagai anak Allah dan menghargai perbedaan teman.',
                  pedagogis: 'Berkesadaran lewat doa hening singkat; Bermakna melalui cerita bakat anak; Menggembirakan lewat lagu dan gambar.',
                  kemitraan: 'Orang tua di rumah menceritakan hal positif dan talenta anak saat mendampingi belajar.'
                },
                pengalamanBelajar: {
                  awal: 'Guru menyapa hangat, menyanyikan lagu "Tuhan Ciptakan Aku Istimewa", doa pembuka, dan tebak bakat teman.',
                  memahami: 'Menyimak bacaan Kejadian 1:26-27 dan Mazmur 139:13-14 tentang berharganya setiap anak di mata Allah.',
                  mengaplikasi: 'Membuat "Pohon Syukur Diriku" berisi 3 kelebihan diri dan 1 cara memakai kelebihan untuk membantu teman.',
                  merefleksi: 'Hening singkat mensyukuri tubuh serta bakat pemberian Tuhan, lalu memberi senyum dan pujian tulus bagi teman sebangku.',
                  penutup: 'Merangkum pesan utama pelajaran, doa syukur penutup, dan pesan kasih untuk keluarga di rumah.'
                },
                asesmen: {
                  awal: 'Tanya jawab lisan tentang hobi dan hal yang disyukuri anak.',
                  proses: 'Observasi sikap saling menghargai saat presentasi karya.',
                  akhir: 'Penilaian produk Pohon Syukur Diriku dan 1 kalimat doa syukur.'
                }
              },
              {
                unitKe: 2,
                judul: 'Kasih Allah Melalui Keluarga, Teman, dan Gembala yang Baik',
                alokasi: '6 Pertemuan (contoh: 18 JP; sesuaikan dengan KOSP)',
                tujuanPembelajaran:
                  'Peserta didik mampu menceritakan pesan kasih Yesus dalam perumpamaan Gembala yang Baik (Yohanes 10:11-15) dan mempraktikkan sikap saling menolong di rumah serta sekolah.',
                identifikasi: {
                  kesiapan: 'Siswa memiliki pengalaman nyata dirawat orang tua dan bermain bersama teman sebaya.',
                  karakteristik: 'Narasi perumpamaan Injil yang hangat dan dekat dengan dunia anak.',
                  lintasDisiplin: 'Bahasa Indonesia (menceritakan kembali kisah), Pendidikan Pancasila (kerukunan bersama).'
                },
                desainPembelajaran: {
                  tujuan: 'Anak mengenali kehadiran kasih Allah melalui ayah, ibu, saudara, guru, dan sahabat.',
                  pedagogis: 'Bercerita bergambar, bermain peran (role play) menolong teman, dan kartu kasih keluarga.',
                  kemitraan: 'Keterlibatan keluarga dalam mendoakan anak dan berbagi cerita kasih di rumah.'
                },
                pengalamanBelajar: {
                  awal: 'Bernyanyi "Kasih Yesus Indah Oh Indah" dan berbagi satu pengalaman ditolong orang tua atau teman.',
                  memahami: 'Menyimak kisah Yohanes 10:11-15 tentang Gembala yang Baik yang mengenal dan menjaga domba-dombanya.',
                  mengaplikasi: 'Bermain peran singkat: meminjamkan alat tulis, menolong teman yang terjatuh, dan berbagi bekal dengan sukacita.',
                  merefleksi: 'Hening singkat: "Kebaikan apa yang akan kulakukan untuk mama, papa, dan teman sepulang sekolah?"',
                  penutup: 'Doa syukur bagi keluarga dan sahabat serta peneguhan dari guru.'
                },
                asesmen: {
                  awal: 'Kuis lisan pembuka tentang peran anggota keluarga.',
                  proses: 'Rubrik observasi kerja sama dan empati saat bermain peran.',
                  akhir: 'Kartu Doa untuk Keluarga dan latihan soal pemahaman.'
                }
              },
              {
                unitKe: 3,
                judul: 'Doa Harian dan Sikap Saling Mengampuni dalam Hidup Bersama',
                alokasi: '6 Pertemuan (contoh: 18 JP; sesuaikan dengan KOSP)',
                tujuanPembelajaran:
                  'Peserta didik membiasakan doa harian sederhana (bangun tidur, sebelum makan, sebelum belajar, sebelum tidur) serta berani meminta maaf dan memaafkan teman (Matius 22:39; Lukas 15:11-32).',
                identifikasi: {
                  kesiapan: 'Sebagian siswa sudah hafal doa Bapa Kami dan Salam Maria, perlu pendalaman makna doa harian.',
                  karakteristik: 'Pembiasaan rohani harian dan praktik pengampunan yang ramah anak.',
                  lintasDisiplin: 'Pendidikan Karakter / Budi Pekerti (membiasakan kata maaf, tolong, terima kasih).'
                },
                desainPembelajaran: {
                  tujuan: 'Menjadikan doa sebagai percakapan akrab dengan Allah Bapa dan membentuk hati anak yang pemaaf.',
                  pedagogis: 'Berkesadaran melalui suasana doa tenang, Bermakna lewat jurnal doa 7 hari, Menggembirakan lewat kartu doa warna-warni.',
                  kemitraan: 'Orang tua memberi paraf apresiasi pada jurnal doa harian anak di rumah.'
                },
                pengalamanBelajar: {
                  awal: 'Tepuk semangat anak Katolik dan doa pembuka yang dipimpin siswa secara bergiliran.',
                  memahami: 'Membaca ringkasan kisah Anak yang Hilang (Lukas 15:11-32) dan hukum kasih (Matius 22:39).',
                  mengaplikasi: 'Menulis doa syukur harian pribadi serta berlatih mengucapkan "Maaf" dan "Aku memaafkanmu" dalam simulasi kelas.',
                  merefleksi: 'Siswa memeriksa hati apakah masih menyimpan kesal kepada teman, lalu menyerahkannya dalam doa Bapa Kami.',
                  penutup: 'Menutup semester dengan nyanyian syukur dan doa berkat.'
                },
                asesmen: {
                  awal: 'Cek kebiasaan doa harian siswa sebelum pelajaran.',
                  proses: 'Pengamatan ketenangan dan ketulusan sikap berdoa di kelas.',
                  akhir: 'Jurnal Doa Harian 7 hari dan evaluasi akhir semester.'
                }
              }
            ],
            kktp: [
              'Belum berkembang: dengan pendampingan, peserta didik mulai mengenali topik dan memerlukan contoh konkret untuk menjelaskan pemahamannya.',
              'Mulai berkembang: peserta didik menjelaskan gagasan utama dengan bantuan pertanyaan, gambar, atau contoh.',
              'Berkembang sesuai harapan: peserta didik menjelaskan pesan iman dengan kata-kata sendiri dan menerapkannya pada situasi sehari-hari.',
              'Sangat berkembang: peserta didik memberi alasan yang sesuai, merefleksikan tindakannya, dan secara sukarela menunjukkan kasih serta penghargaan kepada sesama.',
              'Gunakan bukti belajar dari percakapan, karya, praktik, dan refleksi; tentukan tindak lanjut sesuai kriteria satuan pendidikan, bukan ambang angka seragam.'
            ],
            penilaianProses: {
              refleksiGuru: 'Setelah setiap unit, guru meninjau ketercapaian tujuan, partisipasi, keamanan emosional, aksesibilitas media, dan apakah semua anak merasa dihargai; hasil refleksi dipakai untuk menyesuaikan kegiatan berikutnya.',
              umpanBalikMurid: 'Murid menyampaikan hal yang dipahami, hal yang masih membingungkan, dan satu kegiatan yang membantu belajar melalui lisan, gambar, atau tulisan sederhana.',
              supervisi: 'Kepala sekolah/rekan guru menelaah kesesuaian CP fase, tujuan, asesmen, dan kebutuhan belajar; tindak lanjut dicatat bersama guru PAK.'
            },
            pengesahan: {
              tempatTanggal: 'Beokina, 15 Juli 2026',
              kepalaSekolah: 'Kepala satuan pendidikan (diisi sekolah)',
              nipKepalaSekolah: 'NIP. -'
            }
          },
          materials: [
            {
              id: 'sd-mat-1',
              title: 'Kasih Allah Hadir Lewat Keluarga dan Teman',
              points: [
                'Allah menciptakan setiap anak dengan penuh kasih dan selalu menjaga kita setiap hari.',
                'Keluarga (ayah, ibu, kakak, adik, kakek, nenek) adalah tempat pertama kita merasakan cinta dan perhatian Tuhan.',
                'Teman di sekolah dan lingkungan adalah sahabat yang diberikan Tuhan agar kita belajar berbagi, rukun, dan saling menolong.',
                'Berdoa setiap hari—saat bangun tidur, sebelum makan, sebelum belajar, dan sebelum tidur—adalah cara kita berbicara akrab dengan Tuhan.'
              ],
              scriptureQuote:
                '“Aku adalah gembala yang baik. Gembala yang baik memberikan nyawanya bagi domba-dombanya.”',
              scriptureSource: 'Yohanes 10:11',
              realApplication:
                'Biasakan mengucapkan terima kasih kepada orang tua di rumah, menyapa teman dengan senyum, mau meminjamkan alat tulis kepada teman yang lupa membawa, dan mendoakan keluarga setiap malam.'
            },
            {
              id: 'sd-mat-2',
              title: 'Doa Harian dan Belajar Mengampuni Seperti Yesus',
              points: [
                'Yesus mengajarkan doa Bapa Kami agar kita memanggil Allah sebagai Bapa yang baik hati.',
                'Dalam perumpamaan Anak yang Hilang (Lukas 15:11-32), Allah digambarkan seperti Bapa yang selalu menunggu dan memeluk anak-Nya yang mau bertobat.',
                'Anak Katolik tidak menyimpan dendam; ketika bersalah berani meminta maaf, dan ketika teman meminta maaf kita mau memaafkan.'
              ],
              scriptureQuote:
                '“Kasihilah sesamamu manusia seperti dirimu sendiri.”',
              scriptureSource: 'Matius 22:39',
              realApplication:
                'Ucapkan kata "Maaf", "Tolong", dan "Terima Kasih" dengan tulus setiap hari. Jika berselisih dengan teman saat bermain, segera berdamai sebelum pulang sekolah.'
            }
          ],
          questions: [
            {
              id: 'sd-q-1',
              question: 'Dalam perumpamaan Yesus pada Yohanes 10:11, Yesus menyebut diri-Nya sebagai...',
              options: [
                'Raja yang kaya raya',
                'Gembala yang baik',
                'Nelayan yang kuat',
                'Hakim yang tegas'
              ],
              correctIndex: 1,
              explanation:
                'Yesus menyebut diri-Nya sebagai Gembala yang baik karena Ia mengenal, menjaga, dan mengasihi umat-Nya dengan tulus.'
            },
            {
              id: 'sd-q-2',
              question: 'Cara sederhana anak Katolik mensyukuri kasih Allah melalui keluarga di rumah adalah...',
              options: [
                'Menolak membantu pekerjaan rumah karena lelah',
                'Marah jika keinginan belum dituruti orang tua',
                'Menghormati, menaati nasihat, dan mendoakan orang tua',
                'Bermain gawai sepanjang hari tanpa menyapa keluarga'
              ],
              correctIndex: 2,
              explanation:
                'Menghormati, mendengarkan nasihat, membantu dengan senang hati, dan mendoakan orang tua merupakan wujud syukur atas kasih Allah dalam keluarga.'
            },
            {
              id: 'sd-q-3',
              question: 'Ketika melihat teman terjatuh saat bermain di halaman sekolah, sikap yang sesuai dengan ajaran Yesus adalah...',
              options: [
                'Menertawakannya bersama teman lain',
                'Pura-pura tidak melihat dan langsung pergi',
                'Segera menolongnya berdiri dan memastikan keadaannya baik',
                'Memarahinya karena kurang hati-hati'
              ],
              correctIndex: 2,
              explanation:
                'Yesus mengajarkan kita untuk mengasihi sesama melalui tindakan nyata, seperti segera menolong teman yang sedang kesusahan.'
            },
            {
              id: 'sd-q-4',
              question: 'Doa yang diajarkan langsung oleh Tuhan Yesus kepada para murid-Nya adalah doa...',
              options: [
                'Bapa Kami',
                'Malaikat Tuhan',
                'Syahadat Para Rasul',
                'Aku Percaya'
              ],
              correctIndex: 0,
              explanation:
                'Doa Bapa Kami diajarkan langsung oleh Yesus kepada para murid-Nya agar kita menyapa Allah dengan penuh kepercayaan sebagai Bapa.'
            }
          ]
        },

        SMP: {
          rppSemester: {
            jenjang: 'SMP',
            faseKelasSemester: 'Fase D / Kelas VII / Semester 1 (Ganjil)',
            tahunPelajaran: '2026 / 2027',
            alokasiSemester: 'Contoh: 18 Pertemuan / 54 JP (18 Pekan × 3 JP @ 40 Menit); sesuaikan dengan KOSP dan kalender sekolah',
            identitasPengelola: makeIdentitasPengelola('Nama satuan pendidikan (diisi sesuai sekolah)'),
            regulasi: [
              'Permendikbudristek No. 12 Tahun 2024 tentang Kurikulum pada PAUD, Jenjang Dikdas, dan Dikmen sebagaimana diubah dengan Permendikdasmen No. 13 Tahun 2025.',
              'Capaian Pembelajaran Pendidikan Agama Katolik dan Budi Pekerti Fase D: cocokkan rumusan lengkap dengan dokumen resmi BSKAP yang berlaku saat perangkat ajar disahkan.',
              'Panduan Pembelajaran Mendalam Kemendikdasmen: prinsip berkesadaran, bermakna, menggembirakan; pengalaman belajar memahami, mengaplikasi, dan merefleksi.',
              'Rujukan iman Katolik: Kitab Suci, Katekismus Gereja Katolik, dan ajaran Gereja sesuai tema serta tahap perkembangan remaja.'
            ],
            capaianPembelajaran: [
              'Pemetaan ringkas CP Fase D (bukan kutipan CP): peserta didik memahami martabat pribadi sebagai citra Allah, pertumbuhan diri, serta tanggung jawab membina hidup yang jujur dan bermakna.',
              'Peserta didik memahami Yesus Kristus dan pesan Kitab Suci sebagai dasar untuk menilai pilihan hidup serta menghayati iman dalam kehidupan sehari-hari.',
              'Peserta didik memahami Gereja dan perayaan iman, termasuk makna sakramen yang relevan dengan tahap pembelajaran, serta mengambil bagian dalam kehidupan menggereja.',
              'Peserta didik menghidupi kasih, keadilan, kepedulian, dan tanggung jawab di tengah keluarga, sekolah, masyarakat, serta ruang digital.',
              'Sebelum pengesahan, guru menyandingkan pemetaan ini dengan rumusan CP Fase D resmi yang berlaku dan Kurikulum Operasional Satuan Pendidikan.'
            ],
            dimensiProfilLulusan: [
              'Keimanan dan ketakwaan terhadap Tuhan Yang Maha Esa',
              'Kewargaan: menghormati martabat, keberagaman, dan hidup bersama',
              'Penalaran kritis: menimbang dilema dengan Kitab Suci dan ajaran Gereja',
              'Kreativitas: merancang solusi dan karya pelayanan yang kontekstual',
              'Kolaborasi: bekerja sama dalam kelompok dan komunitas',
              'Kemandirian: mengelola pilihan dan tanggung jawab pribadi',
              'Kesehatan: menjaga kesejahteraan diri dan relasi yang sehat',
              'Komunikasi: berdialog dengan jujur, empatik, dan bertanggung jawab'
            ],
            units: [
              {
                unitKe: 1,
                judul: 'Bertumbuh sebagai Citra Allah pada Masa Remaja Awal',
                alokasi: '6 Pertemuan (contoh: 18 JP; sesuaikan dengan KOSP)',
                tujuanPembelajaran:
                  'Peserta didik mampu memahami perkembangan diri masa remaja awal sebagai anugerah citra Allah (Kejadian 1:27) serta mengelola emosi dan pergaulan secara sehat.',
                identifikasi: {
                  kesiapan: 'Siswa kelas VII sedang berada pada masa transisi dari SD ke SMP dengan rasa ingin tahu dan sensitivitas sosial tinggi.',
                  karakteristik: 'Komunikatif, reflektif-ringan, memadukan dinamika psikologis remaja dengan Kitab Suci.',
                  lintasDisiplin: 'IPA (perubahan masa pubertas), Bimbingan Konseling (pengenalan potensi & emosi diri).'
                },
                desainPembelajaran: {
                  tujuan: 'Mengantar remaja menerima perubahan dirinya secara positif dan bertanggung jawab.',
                  pedagogis: 'Berkesadaran lewat refleksi perubahan diri; Bermakna melalui diskusi kelompok sebaya; Menggembirakan dengan permainan kartu kekuatan diri.',
                  kemitraan: 'Sinergi guru BK dan pembina remaja paroki dalam mendampingi pertumbuhan karakter siswa.'
                },
                pengalamanBelajar: {
                  awal: 'Doa pembuka oleh siswa, ice breaking "Cermin Positif", dan pertanyaan pemantik tentang hal baru yang dialami di bangku SMP.',
                  memahami: 'Pendalaman teks Kejadian 1:26-28 dan Mazmur 139 mengenai martabat manusia sebagai citra Allah sejak masa remaja.',
                  mengaplikasi: 'Siswa menyusun "Peta Pertumbuhan Diriku" yang mencakup aspek jasmani, intelektual, sosial, dan rohani.',
                  merefleksi: 'Menulis satu komitmen menjaga martabat diri dan menghormati teman yang sedang mengalami perubahan fisik/emosi.',
                  penutup: 'Ulasan singkat guru, apresiasi karya siswa, dan doa bagi remaja Katolik.'
                },
                asesmen: {
                  awal: 'Angket refleksi singkat pengenalan diri.',
                  proses: 'Keaktifan dan sikap menghargai teman selama diskusi kelompok.',
                  akhir: 'Portofolio Peta Pertumbuhan Diriku dan tes formatif uraian singkat.'
                }
              },
              {
                unitKe: 2,
                judul: 'Kejujuran dan Tanggung Jawab Remaja di Sekolah & Dunia Digital',
                alokasi: '6 Pertemuan (contoh: 18 JP; sesuaikan dengan KOSP)',
                tujuanPembelajaran:
                  'Peserta didik mampu menganalisis tantangan ketidakjujuran di sekolah maupun media sosial serta mempraktikkan perkataan dan tindakan jujur berdasarkan Efesus 4:25.',
                identifikasi: {
                  kesiapan: 'Siswa sudah akrab dengan gawai, grup chat, dan situasi ujian/tugas di sekolah.',
                  karakteristik: 'Studi dilema moral remaja yang konkret dan dekat dengan keseharian.',
                  lintasDisiplin: 'Informatika (etika digital & anti-hoaks), Bahasa Indonesia (komunikasi santun).'
                },
                desainPembelajaran: {
                  tujuan: 'Menumbuhkan keberanian remaja berkata benar, menolak menyontek, dan tidak menyebarkan gosip digital.',
                  pedagogis: 'Studi kasus dilema remaja, diskusi panel mini, dan pemeriksaan batin terbimbing.',
                  kemitraan: 'Orang tua dan wali kelas mendukung budaya jujur di rumah dan ruang ujian.'
                },
                pengalamanBelajar: {
                  awal: 'Permainan "Fakta atau Hoaks?" dan doa memohon Roh Kebenaran.',
                  memahami: 'Membaca Efesus 4:25 dan menelaah mengapa dusta merusak persaudaraan dalam tubuh Kristus.',
                  mengaplikasi: 'Kelompok menganalisis 3 skenario dilema (menyontek ulangan, menyebar tangkapan layar teman, berbohong soal jam pulang) lalu merumuskan solusi jujur.',
                  merefleksi: 'Pemeriksaan batin hening: mengenali satu area hidup di mana siswa perlu lebih jujur minggu ini.',
                  penutup: 'Deklarasi kelas "Remaja Jujur, Hati Damai" dan doa penutup.'
                },
                asesmen: {
                  awal: 'Polling awal sikap menghadapi godaan menyontek.',
                  proses: 'Rubrik presentasi solusi studi kasus kelompok.',
                  akhir: 'Jurnal Komitmen Kejujuran 1 pekan dan soal evaluasi pilihan ganda.'
                }
              },
              {
                unitKe: 3,
                judul: 'Sakramen Inisiasi, Sakramen Tobat, dan Gereja sebagai Komunitas',
                alokasi: '6 Pertemuan (contoh: 18 JP; sesuaikan dengan KOSP)',
                tujuanPembelajaran:
                  'Peserta didik mampu menjelaskan makna Sakramen Inisiasi (Baptis, Ekaristi, Krisma) dan Sakramen Tobat serta menunjukkan partisipasi aktif dalam komunitas Gereja (Roma 12:5).',
                identifikasi: {
                  kesiapan: 'Sebagian besar siswa telah dibaptis dan menerima Komuni Pertama, sedang bersiap menuju Krisma.',
                  karakteristik: 'Liturgis-kateketis dan kontekstual pada keterlibatan kaum muda di paroki/stasi.',
                  lintasDisiplin: 'IPS (kehidupan berkomunitas), Seni Musik (nyanyian liturgi).'
                },
                desainPembelajaran: {
                  tujuan: 'Membantu siswa merasakan Sakramen sebagai sumber kekuatan hidup dan Gereja sebagai rumah bersama.',
                  pedagogis: 'Pemetaan visual 7 Sakramen, simulasi pengakuan dosa secara tepat, dan perencanaan aksi pelayanan komunitas.',
                  kemitraan: 'Katekis paroki / pengurus Sekami atau Remaja Katolik setempat.'
                },
                pengalamanBelajar: {
                  awal: 'Berbagi pengalaman berkesan saat mengikuti Misa Minggu atau kegiatan misdinar/koor remaja.',
                  memahami: 'Eksplorasi Roma 12:5 tentang satu tubuh dalam Kristus serta bagan makna Sakramen Baptis, Ekaristi, Krisma, dan Tobat.',
                  mengaplikasi: 'Merancang "Peta Keterlibatan Komunitas": memilih satu bidang pelayanan remaja (misdinar, lektor, koor, kebersihan kapel/gereja, aksi sosial).',
                  merefleksi: 'Menulis doa pribadi menyambut rahmat Ekaristi dan kerinduan membangun persaudaraan di komunitas.',
                  penutup: 'Doa penutup untuk Gereja universal dan paroki setempat.'
                },
                asesmen: {
                  awal: 'Kuis diagnostik mengenal 3 Sakramen Inisiasi.',
                  proses: 'Ketepatan peta konsep Sakramen yang disusun kelompok.',
                  akhir: 'Penilaian rancangan Peta Keterlibatan Komunitas dan tes sumatif semester.'
                }
              }
            ],
            kktp: [
              'Belum berkembang: dengan bimbingan, peserta didik mulai mengenali konsep atau contoh yang terkait dengan tujuan unit.',
              'Mulai berkembang: peserta didik menjelaskan konsep utama dan memberi contoh dengan bantuan sumber atau pertanyaan pemandu.',
              'Berkembang sesuai harapan: peserta didik menggunakan bukti Kitab Suci/ajaran Gereja untuk menjelaskan pilihan dan menerapkannya pada kasus yang dekat dengan kehidupan remaja.',
              'Sangat berkembang: peserta didik menimbang beberapa sudut pandang secara adil, menyampaikan alasan yang kuat, dan merancang tindakan bertanggung jawab.',
              'Nilai ketercapaian berdasarkan bukti pengetahuan, keterampilan, dan refleksi; gunakan kriteria serta tindak lanjut yang ditetapkan satuan pendidikan, bukan ambang angka seragam.'
            ],
            penilaianProses: {
              refleksiGuru: 'Guru meninjau ketercapaian tujuan, kualitas dialog, relevansi kasus, penggunaan sumber iman, dan keterlibatan murid yang beragam; temuan digunakan untuk memperbaiki strategi dan dukungan belajar.',
              umpanBalikMurid: 'Murid mengidentifikasi pemahaman yang bertambah, pertanyaan yang belum terjawab, serta bentuk kegiatan/dukungan yang membantu mereka belajar.',
              supervisi: 'Tim kurikulum menelaah keselarasan CP fase, tujuan pembelajaran, aktivitas, asesmen formatif-sumatif, dan layanan tindak lanjut/remedial-pengayaan bersama guru PAK.'
            },
            pengesahan: {
              tempatTanggal: 'Beokina, 15 Juli 2026',
              kepalaSekolah: 'Kepala satuan pendidikan (diisi sekolah)',
              nipKepalaSekolah: 'NIP. -'
            }
          },
          materials: [
            {
              id: 'smp-mat-1',
              title: 'Perkembangan Diri Remaja dan Keutamaan Kejujuran',
              points: [
                'Masa SMP adalah masa transisi penuh dinamika: perubahan fisik, emosi, pencarian jati diri, dan kebutuhan diterima oleh teman sebaya.',
                'Sebagai citra Allah, remaja dipanggil mengembangkan bakat sekaligus menjaga integritas diri melalui kejujuran dalam perkataan, tindakan, dan dunia digital.',
                'Kejujuran memang terkadang terasa berat, tetapi kejujuran membangun kepercayaan, kedamaian batin, dan persahabatan yang sehat.',
                'Ketidakjujuran seperti menyontek, berbohong kepada orang tua, atau menyebar hoaks merusak relasi dengan sesama dan menjauhkan diri dari kebenaran Kristus.'
              ],
              scriptureQuote:
                '“Karena itu buanglah dusta dan berkatalah benar seorang kepada yang lain, karena kita adalah sesama anggota.”',
              scriptureSource: 'Efesus 4:25',
              realApplication:
                'Berani mengerjakan ulangan dengan kemampuan sendiri, mengakui kesalahan secara terbuka tanpa melempar tanggung jawab, dan menjaga etika bermedia sosial dengan tidak ikut menyebarkan kabar bohong.'
            },
            {
              id: 'smp-mat-2',
              title: 'Makna Sakramen dan Gereja sebagai Komunitas Iman',
              points: [
                'Sakramen adalah tanda dan sarana kelihatan dari rahmat Allah yang tidak kelihatan, yang dianugerahkan Kristus melalui Gereja untuk menguduskan hidup kita.',
                'Melalui Sakramen Baptis kita dilahirkan kembali menjadi anak Allah dan anggota Gereja; melalui Ekaristi iman kita dipelihara oleh Tubuh dan Darah Kristus; melalui Penguatan (Krisma) kita diteguhkan Roh Kudus untuk menjadi saksi Kristus.',
                'Sakramen Tobat (Rekonsiliasi) memulihkan relasi kita dengan Allah dan sesama ketika kita jatuh dalam dosa.',
                'Gereja bukan sekadar gedung batu, melainkan komunitas hidup umat beriman yang saling melayani (Koinonia, Liturgia, Diakonia, Kerygma, Martyria).'
              ],
              scriptureQuote:
                '“Demikianlah juga kita, walaupun banyak, adalah satu tubuh di dalam Kristus; tetapi kita masing-masing adalah anggota yang seorang terhadap yang lain.”',
              scriptureSource: 'Roma 12:5',
              realApplication:
                'Mengikuti Perayaan Ekaristi hari Minggu dengan penuh kesadaran, menerima Sakramen Tobat secara berkala, serta terlibat aktif dalam kelompok remaja paroki, misdinar, lektor, atau kegiatan sosial lingkungan.'
            }
          ],
          questions: [
            {
              id: 'smp-q-1',
              question: 'Mengapa kejujuran sangat penting dalam perkembangan diri seorang remaja Katolik?',
              options: [
                'Agar selalu mendapat pujian tanpa perlu berusaha',
                'Karena kejujuran membangun kepercayaan, kedamaian batin, dan kesetiaan pada kebenaran Kristus',
                'Supaya terhindar dari semua tugas sekolah',
                'Agar dianggap paling hebat di antara teman-teman'
              ],
              correctIndex: 1,
              explanation:
                'Kejujuran mencerminkan integritas pribadi sebagai citra Allah yang membangun kepercayaan dan persahabatan sejati (Efesus 4:25).'
            },
            {
              id: 'smp-q-2',
              question: 'Tiga sakramen yang menjadikan seseorang secara penuh menjadi anggota Gereja Katolik (Sakramen Inisiasi) adalah...',
              options: [
                'Baptis, Tobat, dan Perkawinan',
                'Baptis, Ekaristi, dan Penguatan (Krisma)',
                'Ekaristi, Imamat, dan Pengurapan Orang Sakit',
                'Tobat, Krisma, dan Perkawinan'
              ],
              correctIndex: 1,
              explanation:
                'Sakramen Inisiasi dalam Gereja Katolik terdiri atas Sakramen Baptis, Sakramen Ekaristi, dan Sakramen Penguatan (Krisma).'
            },
            {
              id: 'smp-q-3',
              question: 'Makna utama Gereja sebagai sebuah komunitas (Communio) bagi remaja Katolik adalah...',
              options: [
                'Tempat berkumpul hanya saat hari raya besar saja',
                'Bangunan megah yang tidak melibatkan kaum muda',
                'Persekutuan umat beriman yang saling menguatkan, beribadah, dan melayani bersama dalam Kristus',
                'Kelompok eksklusif yang menutup diri dari masyarakat sekitar'
              ],
              correctIndex: 2,
              explanation:
                'Gereja adalah persekutuan hidup umat Allah yang satu tubuh dalam Kristus (Roma 12:5), tempat setiap anggota—termasuk remaja—saling meneguhkan dan melayani.'
            },
            {
              id: 'smp-q-4',
              question: 'Sakramen yang memulihkan hubungan kita dengan Allah dan Gereja setelah kita berbuat dosa disebut...',
              options: [
                'Sakramen Tobat / Rekonsiliasi',
                'Sakramen Imamat',
                'Sakramen Perkawinan',
                'Sakramen Pengurapan Orang Sakit'
              ],
              correctIndex: 0,
              explanation:
                'Sakramen Tobat atau Rekonsiliasi adalah sarana rahmat pengampunan Allah bagi umat yang menyesal dan berniat memperbarui hidupnya.'
            }
          ]
        },

        'SMA/SMK': {
          rppSemester: {
            jenjang: 'SMA/SMK',
            faseKelasSemester: 'Fase E / Kelas X / Semester 1 (Ganjil)',
            tahunPelajaran: '2026 / 2027',
            alokasiSemester: 'Contoh: 18 Pertemuan / 54 JP (18 Pekan × 3 JP @ 45 Menit); sesuaikan dengan KOSP dan kalender sekolah',
            identitasPengelola: makeIdentitasPengelola('SMAN 2 Rahong Utara Beokina'),
            regulasi: [
              'Permendikbudristek No. 12 Tahun 2024 tentang Kurikulum pada PAUD, Jenjang Dikdas, dan Dikmen sebagaimana diubah dengan Permendikdasmen No. 13 Tahun 2025.',
              'Capaian Pembelajaran Pendidikan Agama Katolik dan Budi Pekerti Fase E: cocokkan rumusan lengkap dengan dokumen resmi BSKAP yang berlaku saat perangkat ajar disahkan.',
              'Panduan Pembelajaran Mendalam Kemendikdasmen: prinsip berkesadaran, bermakna, menggembirakan; pengalaman belajar memahami, mengaplikasi, dan merefleksi.',
              'Rujukan iman Katolik: Kitab Suci, Katekismus Gereja Katolik, Gaudium et Spes, Laudato Si’, dan Ajaran Sosial Gereja sesuai tema.'
            ],
            capaianPembelajaran: [
              'Pemetaan ringkas CP Fase E (bukan kutipan CP): peserta didik merefleksikan martabat dan keunikan pribadi, mengembangkan potensi, serta membina hati nurani dan tanggung jawab atas pilihan moral.',
              'Peserta didik mendalami Yesus Kristus dan Kitab Suci sebagai sumber peneguhan iman serta menggunakan ajaran Gereja untuk menilai budaya, media, dan persoalan kehidupan.',
              'Peserta didik memahami panggilan hidup sebagai pribadi dan anggota Gereja, serta mewujudkan iman melalui solidaritas, keadilan, dialog, dan kepedulian terhadap keutuhan ciptaan.',
              'Sebelum pengesahan, guru menyandingkan pemetaan ini dengan rumusan CP Fase E resmi yang berlaku dan Kurikulum Operasional Satuan Pendidikan.'
            ],
            dimensiProfilLulusan: [
              'Keimanan dan ketakwaan terhadap Tuhan Yang Maha Esa',
              'Kewargaan: dialog, solidaritas, dan tanggung jawab sosial',
              'Penalaran kritis: discernment moral berbasis sumber iman yang tepat',
              'Kreativitas: menghasilkan gagasan/karya untuk kebaikan bersama',
              'Kolaborasi: merancang dan melaksanakan aksi bersama',
              'Kemandirian: mengambil keputusan dan mengelola pengembangan diri',
              'Kesehatan: menjaga kesejahteraan diri, sesama, dan lingkungan',
              'Komunikasi: menyampaikan argumen dan kesaksian dengan jujur serta hormat'
            ],
            units: [
              {
                unitKe: 1,
                judul: 'Aku Pribadi yang Unik sebagai Citra Allah',
                alokasi: '3 Pertemuan (contoh: 9 JP; sesuaikan dengan KOSP)',
                tujuanPembelajaran:
                  'Peserta didik mampu mengidentifikasi keunikan dan martabat diri sebagai citra Allah (Kejadian 1:26-31; Mazmur 139:13-16) serta membangun rasa percaya diri yang rendah hati.',
                identifikasi: {
                  kesiapan: 'Siswa baru Kelas X di SMAN 2 Rahong Utara Beokina berasal dari berbagai SMP sekitar; perlu penguatan kepercayaan diri di awal SMA.',
                  karakteristik: 'Teologis-reflektif mengenai martabat pribadi manusia (Imago Dei) yang berharga di hadapan Allah.',
                  lintasDisiplin: 'Sosiologi (identitas individu & sosial), Bimbingan Konseling (adaptasi siswa baru).'
                },
                desainPembelajaran: {
                  tujuan: 'Meneguhkan harga diri siswa sebagai ciptaan Allah yang luhur agar siap bertumbuh di jenjang SMA/SMK.',
                  pedagogis: 'Berkesadaran lewat refleksi hening diri; Bermakna melalui analisis keunikan pribadi; Menggembirakan lewat galeri apresiasi teman.',
                  kemitraan: 'Kolaborasi dengan wali kelas X dan guru BK dalam pendampingan siswa baru.'
                },
                pengalamanBelajar: {
                  awal: 'Salam damai Kristus, doa pembuka yang dipimpin siswa, ice breaking "Dua Fakta Unikku", dan penyampaian tujuan belajar.',
                  memahami: 'Pendalaman teks Kejadian 1:26-31 dan Mazmur 139:13-16 tentang martabat pribadi manusia yang unik dan tak tergantikan.',
                  mengaplikasi: 'Siswa menyusun "Kartu Identitas Citra Allah" berisi keunikan diri, nilai hidup yang dijunjung, dan sikap hormat terhadap keunikan sesama.',
                  merefleksi: 'Keheningan reflektif mensyukuri hidup serta menuliskan apresiasi tulus bagi seorang teman sekelas.',
                  penutup: 'Peneguhan oleh guru (Teofilus Dugis, S.Ag., Gr.), rangkuman bersama, dan doa syukur.'
                },
                asesmen: {
                  awal: 'Pertanyaan pemantik tertulis tentang hal yang paling disyukuri di awal masa SMA.',
                  proses: 'Observasi sikap saling menghargai keunikan teman saat diskusi.',
                  akhir: 'Penilaian portofolio Kartu Identitas Citra Allah dan refleksi tertulis.'
                }
              },
              {
                unitKe: 2,
                judul: 'Mengembangkan Karunia Allah Melalui Talenta dan Keterbatasan',
                alokasi: '3 Pertemuan (contoh: 9 JP; sesuaikan dengan KOSP)',
                tujuanPembelajaran:
                  'Peserta didik mampu memetakan potensi/talenta dan keterbatasan diri secara jujur serta merancang langkah pengembangan diri berdasarkan Perumpamaan Talenta (Matius 25:14-30).',
                identifikasi: {
                  kesiapan: 'Siswa Kelas X mulai memilih ekstrakurikuler dan arah minat belajar, namun sebagian masih ragu menghadapi keterbatasan akademik maupun ekonomi.',
                  karakteristik: 'Praktis-motivasional memadukan perumpamaan Injil dengan perencanaan pengembangan diri pelajar.',
                  lintasDisiplin: 'Prakarya & Kewirausahaan (pengembangan potensi), Bimbingan Konseling (minat bakat).'
                },
                desainPembelajaran: {
                  tujuan: 'Mendorong siswa berani melatih talenta secara tekun dan menerima keterbatasan sebagai ruang belajar rendah hati.',
                  pedagogis: 'Berkesadaran lewat evaluasi jujur diri; Bermakna dengan rencana aksi 30 hari; Menggembirakan lewat pameran minat bakat mini.',
                  kemitraan: 'Pembina ekstrakurikuler dan orang tua mendukung pengembangan bakat siswa.'
                },
                pengalamanBelajar: {
                  awal: 'Doa pembuka dan berbagi cerita tokoh muda inspiratif yang bangkit dari keterbatasan.',
                  memahami: 'Mengkaji Matius 25:14-30 dan 1 Korintus 12:4-11 tentang keragaman karunia Roh demi kepentingan bersama.',
                  mengaplikasi: 'Menyusun "Peta Talenta & Rencana Aksi 30 Hari" untuk melatih satu keterampilan akademik, seni, olahraga, atau pelayanan gerejani.',
                  merefleksi: 'Refleksi batin: apakah aku selama ini mengubur talentaku karena rasa malas atau takut gagal?',
                  penutup: 'Komitmen bersama saling mendukung bakat teman dan doa mohon ketekunan.'
                },
                asesmen: {
                  awal: 'Inventarisasi minat dan bakat awal siswa.',
                  proses: 'Diskusi kelompok tentang cara mengatasi keterbatasan diri secara konstruktif.',
                  akhir: 'Rubrik penilaian Peta Talenta & Rencana Aksi 30 Hari.'
                }
              },
              {
                unitKe: 3,
                judul: 'Kesetaraan Laki-Laki dan Perempuan sebagai Mitra Allah',
                alokasi: '3 Pertemuan (contoh: 9 JP; sesuaikan dengan KOSP)',
                tujuanPembelajaran:
                  'Peserta didik mampu mengevaluasi stereotip gender yang merendahkan martabat manusia dan membangun relasi kesetaraan sejati seturut Kejadian 1:27 dan Galatia 3:28.',
                identifikasi: {
                  kesiapan: 'Siswa remaja akhir mulai membangun relasi sosial lebih luas dan perlu memahami penghormatan martabat pria-wanita.',
                  karakteristik: 'Kontekstual sosial-budaya (dialog nilai iman Katolik dengan tradisi lokal Manggarai/NTT dan budaya modern).',
                  lintasDisiplin: 'PPKn / Pendidikan Pancasila (kesetaraan hak & kewajiban warga), Antropologi budaya.'
                },
                desainPembelajaran: {
                  tujuan: 'Mendorong budaya saling menghormati, anti-perundungan, dan kerja sama setara di sekolah.',
                  pedagogis: 'Diskusi studi kasus pembagian peran di sekolah/keluarga, dialog konstruktif, dan penyusunan piagam saling menghormati.',
                  kemitraan: 'OSIS SMAN 2 Rahong Utara Beokina dan pembina kesiswaan untuk kampanye sekolah ramah dan setara.'
                },
                pengalamanBelajar: {
                  awal: 'Doa pembuka dan analisis singkat contoh pembagian peran di sekolah/rumah.',
                  memahami: 'Mengkaji Kejadian 1:27, Kejadian 2:18-24, dan Galatia 3:28 tentang keluhuran laki-laki dan perempuan sebagai mitra yang saling melengkapi.',
                  mengaplikasi: 'Kelompok merancang "Komitmen Kemitraan Setara di Kelas X" untuk mencegah ejekan berbasis gender dan membangun kerja sama adil.',
                  merefleksi: 'Siswa merefleksikan cara bertutur kata dan bersikap terhadap sesama di dunia nyata maupun media sosial.',
                  penutup: 'Rangkuman nilai kesetaraan martabat manusia dan doa mohon hati yang murni serta penuh hormat.'
                },
                asesmen: {
                  awal: 'Curah pendapat awal mengenai peran laki-laki dan perempuan dalam kepemimpinan pelajar.',
                  proses: 'Rubrik argumentasi kritis berbasis Kitab Suci saat diskusi kelompok.',
                  akhir: 'Produk komitmen kelas tentang kesetaraan dan anti-perundungan.'
                }
              },
              {
                unitKe: 4,
                judul: 'Hati Nurani dan Pengambilan Keputusan Moral yang Bertanggung Jawab',
                alokasi: '3 Pertemuan (contoh: 9 JP; sesuaikan dengan KOSP)',
                tujuanPembelajaran:
                  'Peserta didik mampu menganalisis hakikat hati nurani menurut Gaudium et Spes art. 16 serta menerapkannya dalam mengambil keputusan moral yang jujur di tengah tekanan pergaulan dan era AI.',
                identifikasi: {
                  kesiapan: 'Siswa Kelas X menghadapi dilema nyata seperti plagiarisme tugas berbantuan AI, kejujuran ujian, dan tekanan teman sebaya.',
                  karakteristik: 'Analitis-etis memadukan teologi moral Katolik, Mikha 6:8, dan situasi pelajar masa kini.',
                  lintasDisiplin: 'Informatika (etika AI & integritas akademik), Pendidikan Pancasila (tanggung jawab moral).'
                },
                desainPembelajaran: {
                  tujuan: 'Melatih siswa melakukan discernment (penegasan suara hati) sebelum bertindak agar tidak sekadar ikut arus.',
                  pedagogis: 'Berkesadaran melalui latihan discernment batin; Bermakna dengan bedah dilema integritas digital; Menggembirakan lewat simulasi sidang etika.',
                  kemitraan: 'Kolaborasi lintas guru mata pelajaran untuk menumbuhkan budaya jujur akademik di SMAN 2 Rahong Utara Beokina.'
                },
                pengalamanBelajar: {
                  awal: 'Keheningan 1 menit dan pertanyaan pemantik: "Pernahkah suara hatimu bertentangan dengan ajakan teman?"',
                  memahami: 'Mendalami Konstitusi Pastoral Gaudium et Spes art. 16 tentang hati nurani sebagai sanggar suci serta Mikha 6:8 tentang berlaku adil dan rendah hati.',
                  mengaplikasi: 'Analisis kasus: penggunaan AI untuk menyalin tugas tanpa memahami, menyontek, atau menyebar komentar kebencian; siswa merumuskan 4 langkah discernment moral.',
                  merefleksi: 'Menulis refleksi pribadi tentang satu keputusan moral yang sedang dihadapi dan bagaimana membina hati nurani tetap peka.',
                  penutup: 'Penguatan guru, rangkuman prinsip pembinaan hati nurani, dan doa penutup.'
                },
                asesmen: {
                  awal: 'Kuis diagnostik pemahaman arti hati nurani.',
                  proses: 'Penilaian ketajaman analisis etis dalam studi kasus dilema moral.',
                  akhir: 'Esai reflektif 4 langkah pengambilan keputusan moral dan soal pilihan ganda.'
                }
              },
              {
                unitKe: 5,
                judul: 'Sikap Kritis terhadap Media Massa, Gaya Hidup, dan Era Digital',
                alokasi: '3 Pertemuan (contoh: 9 JP; sesuaikan dengan KOSP)',
                tujuanPembelajaran:
                  'Peserta didik mampu mengevaluasi pengaruh media sosial, hoaks, dan gaya hidup konsumtif terhadap nilai iman serta membangun kebiasaan literasi digital yang sehat (Filipi 4:8).',
                identifikasi: {
                  kesiapan: 'Sebagian besar pelajar aktif menggunakan smartphone dan media sosial setiap hari.',
                  karakteristik: 'Kritis-literatif mengevaluasi tren media sosial berdasarkan nilai Injil dan kebenaran.',
                  lintasDisiplin: 'Informatika (literasi & keamanan digital), Bahasa Indonesia (verifikasi informasi).'
                },
                desainPembelajaran: {
                  tujuan: 'Membentuk pelajar Katolik yang bijak menyaring informasi dan menghasilkan konten positif.',
                  pedagogis: 'Audit jejak digital pribadi secara sadar, bedah konten viral, dan pembuatan pesan damai digital.',
                  kemitraan: 'Komunitas literasi sekolah dan pendampingan orang tua terkait penggunaan gawai yang sehat.'
                },
                pengalamanBelajar: {
                  awal: 'Doa pembuka dan refleksi singkat berapa jam rata-rata waktu layar (screen time) siswa per hari.',
                  memahami: 'Membaca Filipi 4:8 dan Roma 12:2 tentang tidak menjadi serupa dengan arus dunia yang merusak, melainkan membarui budi.',
                  mengaplikasi: 'Kelompok mengevaluasi contoh berita hoaks/ujaran kebencian lalu menyusun kampanye mikro "Saring Sebelum Sharing".',
                  merefleksi: 'Evaluasi jujur: apakah aktivitas media sosialku membangun damai atau justru menyakiti dan membuang waktu belajar?',
                  penutup: 'Komitmen "Puasa Gawai Bijak" selama 3 hari dan doa penutup.'
                },
                asesmen: {
                  awal: 'Survei singkat kebiasaan penggunaan media sosial.',
                  proses: 'Ketepatan analisis kritis terhadap studi kasus konten digital.',
                  akhir: 'Karya kampanye positif "Saring Sebelum Sharing".'
                }
              },
              {
                unitKe: 6,
                judul: 'Keadilan Sosial, Ekologi Integral, dan Kesaksian Iman Pelajar',
                alokasi: '3 Pertemuan (contoh: 9 JP; sesuaikan dengan KOSP)',
                tujuanPembelajaran:
                  'Peserta didik mampu mengaitkan Ajaran Sosial Gereja dan Laudato Si’ dengan realitas sosial-ekologis sekitar serta merancang aksi nyata kesaksian iman (Yakobus 2:14-17).',
                identifikasi: {
                  kesiapan: 'Siswa dekat dengan realitas kehidupan masyarakat dan lingkungan alam di Rahong Utara / Manggarai dan konteks Indonesia.',
                  karakteristik: 'Transformatif-kontekstual menghubungkan iman dengan solidaritas sosial dan keutuhan ciptaan.',
                  lintasDisiplin: 'Geografi/Biologi (ekologi & pelestarian alam), Sosiologi (keadilan sosial & solidaritas).'
                },
                desainPembelajaran: {
                  tujuan: 'Menggerakkan pelajar mewujudkan iman yang hidup melalui aksi solidaritas teman dan pelestarian lingkungan sekolah.',
                  pedagogis: 'Proyek kolaboratif "Piagam Aksi Kesaksian Iman & Ekologi Pelajar" di SMAN 2 Rahong Utara Beokina.',
                  kemitraan: 'Keterlibatan OSIS, komunitas OMK, dan warga sekitar sekolah.'
                },
                pengalamanBelajar: {
                  awal: 'Doa syukur atas alam ciptaan dan pengamatan foto kondisi lingkungan sekolah/kampung.',
                  memahami: 'Membaca Yakobus 2:14-17 serta inti Ajaran Sosial Gereja (solidaritas, opsi bagi kaum lemah, dan ekologi integral Laudato Si’).',
                  mengaplikasi: 'Menyusun rencana aksi nyata kelompok: membantu teman yang kesulitan belajar dan aksi penghijauan/kebersihan lingkungan sekolah.',
                  merefleksi: 'Menuliskan refleksi pribadi mengenai panggilan hidup dan kontribusi iman di masa depan.',
                  penutup: 'Presentasi piagam aksi, penguatan oleh guru, dan doa pengutusan akhir semester.'
                },
                asesmen: {
                  awal: 'Identifikasi masalah sosial-lingkungan di sekitar sekolah.',
                  proses: 'Observasi kerja sama penyusunan rencana aksi kelompok.',
                  akhir: 'Penilaian Piagam Aksi Kesaksian Iman dan evaluasi sumatif akhir semester.'
                }
              }
            ],
            kktp: [
              'Belum berkembang: peserta didik mengidentifikasi isu atau konsep, tetapi masih memerlukan bimbingan untuk menghubungkannya dengan sumber iman.',
              'Mulai berkembang: peserta didik menjelaskan gagasan dan menggunakan setidaknya satu rujukan yang relevan dengan dukungan pertanyaan pemandu.',
              'Berkembang sesuai harapan: peserta didik menganalisis dilema dengan alasan yang logis, rujukan Kitab Suci/ajaran Gereja yang sesuai, dan pertimbangan martabat manusia.',
              'Sangat berkembang: peserta didik mengevaluasi konsekuensi dan sudut pandang secara kritis, merefleksikan pilihan, serta merancang aksi nyata yang dapat dipertanggungjawabkan.',
              'Gunakan rubrik dan bukti belajar per tujuan; satuan pendidikan menetapkan pelaporan dan tindak lanjut tanpa menganggap rentang angka seragam sebagai ketentuan nasional.'
            ],
            penilaianProses: {
              refleksiGuru: 'Guru meninjau keselarasan tujuan-asesmen, kedalaman dialog iman dan nalar, ketepatan sumber, keamanan diskusi isu sensitif, serta dampak tugas; hasilnya menjadi dasar perbaikan unit.',
              umpanBalikMurid: 'Murid mengevaluasi relevansi kasus, kesempatan menyampaikan pandangan, kualitas sumber, dan dukungan yang diperlukan melalui refleksi tertulis atau anonim.',
              supervisi: 'Kepala sekolah/tim kurikulum dan pendamping Pendidikan Agama Katolik menelaah CP fase, tujuan, asesmen, inklusivitas, serta tindak lanjut belajar bersama guru.'
            },
            pengesahan: {
              tempatTanggal: 'Beokina, 15 Juli 2026',
              kepalaSekolah: 'Kepala SMAN 2 Rahong Utara Beokina',
              nipKepalaSekolah: 'NIP. -'
            }
          },
          materials: [
            {
              id: 'sma-mat-1',
              title: 'Hati Nurani dan Pengambilan Keputusan Moral yang Bertanggung Jawab',
              points: [
                'Dalam Konstitusi Pastoral Gaudium et Spes art. 16, Gereja mengajarkan bahwa hati nurani adalah inti manusia yang paling rahasia dan sanggar suci; di sana manusia seorang diri bersama Allah yang sapaan-Nya menggema dalam batinnya.',
                'Hati nurani bukanlah sekadar perasaan subjektif atau ikut-ikutan tren, melainkan penilaian akal budi praktis yang wajib dibina terus-menerus melalui Sabda Allah, ajaran Gereja, doa, dan nasihat bijaksana.',
                'Pengambilan keputusan moral yang dewasa menuntut tiga unsur: kesadaran akan norma kebenaran objektif, kemurnian maksud/niat, serta kesediaan menanggung konsekuensi secara bertanggung jawab.',
                'Di era digital, ketajaman hati nurani teruji dalam integritas akademik, penggunaan teknologi/AI secara jujur, serta sikap kritis terhadap konten yang merendahkan martabat manusia.'
              ],
              scriptureQuote:
                '“Hai manusia, telah diberitahukan kepadamu apa yang baik. Dan apakah yang dituntut TUHAN dari padamu: selain berlaku adil, mencintai kesetiaan, dan hidup dengan rendah hati di hadapan Allahmu?”',
              scriptureSource: 'Mikha 6:8',
              realApplication:
                'Saat menghadapi tekanan teman sebaya atau jalan pintas yang tidak jujur (plagiarisme, kecurangan ujian, ujaran kebencian di media sosial), latihlah diri berhenti sejenak untuk melakukan discernment: apakah keputusan ini memuliakan Allah dan menghormati martabat sesama?'
            },
            {
              id: 'sma-mat-2',
              title: 'Keadilan Sosial, Panggilan Hidup, dan Kesaksian Iman Kontekstual',
              points: [
                'Iman Katolik tidak berhenti pada doa pribadi, tetapi menuntut kesaksian nyata dalam perjuangan menegakkan keadilan sosial, martabat manusia, solidaritas, dan subsidiaritas (Ajaran Sosial Gereja).',
                'Option for the poor (keberpihakan pada kaum kecil, lemah, dan tersingkir) menggerakkan pelajar untuk peka terhadap teman yang kesulitan belajar, warga yang rentan, serta kelestarian lingkungan hidup (Laudato Si’).',
                'Setiap orang beriman memiliki panggilan hidup (vocation): baik sebagai awam yang membangun keluarga Kristiani dan berkarya di berbagai profesi, maupun panggilan khusus sebagai imam, biarawan, atau biarawati.',
                'Di konteks komunitas sekolah seperti SMAN 2 Rahong Utara Beokina dan masyarakat Indonesia yang majemuk, pelajar Katolik dipanggil menjadi pembawa damai, pekerja keras, dan saksi kasih Kristus di tengah keberagaman.'
              ],
              scriptureQuote:
                '“Demikian juga halnya dengan iman: Jika iman itu tidak disertai perbuatan, maka iman itu pada hakekatnya adalah mati.”',
              scriptureSource: 'Yakobus 2:17',
              realApplication:
                'Wujudkan kesaksian iman melalui budaya saling membantu belajar antar teman sekelas, menjaga kebersihan dan kelestarian lingkungan sekolah/kampung, menghormati sesama lintas suku dan agama, serta tekun mempersiapkan cita-cita sebagai bentuk tanggung jawab atas panggilan hidup.'
            }
          ],
          questions: [
            {
              id: 'sma-q-1',
              question: 'Menurut Gaudium et Spes art. 16, hakikat hati nurani bagi manusia adalah...',
              options: [
                'Keinginan bebas tanpa batas yang tidak perlu dibina oleh kebenaran',
                'Inti manusia yang paling rahasia dan sanggar suci, tempat manusia bersama Allah yang suaranya menggema dalam batin',
                'Aturan hukum negara yang berlaku sementara waktu',
                'Perasaan takut semata ketika melanggar tata tertib'
              ],
              correctIndex: 1,
              explanation:
                'Konsili Vatikan II (Gaudium et Spes art. 16) menegaskan hati nurani sebagai sanggar suci tempat Allah menyapa batin manusia untuk melakukan yang baik dan mengelakkan yang jahat.'
            },
            {
              id: 'sma-q-2',
              question: 'Mengapa hati nurani tetap perlu dibina dan dididik secara terus-menerus?',
              options: [
                'Karena hati nurani bisa tumpul atau keliru akibat kebiasaan buruk, egoisme, dan pengaruh lingkungan yang salah',
                'Karena hati nurani hanya dimiliki oleh orang dewasa saja',
                'Supaya kita selalu menyetujui pendapat mayoritas meskipun salah',
                'Agar tidak perlu lagi membaca Kitab Suci dan belajar ajaran Gereja'
              ],
              correctIndex: 0,
              explanation:
                'Hati nurani bisa menjadi keliru atau tumpul jika tidak diterangi oleh Sabda Allah, ajaran Gereja, refleksi jujur, dan pendampingan moral yang sehat.'
            },
            {
              id: 'sma-q-3',
              question: 'Pesan utama surat Yakobus 2:17 dan Ajaran Sosial Gereja tentang keadilan sosial bagi pelajar SMA/SMK adalah...',
              options: [
                'Iman cukup disimpan dalam hati tanpa perlu peduli pada penderitaan sesama',
                'Kesuksesan pribadi lebih penting daripada solidaritas di sekolah',
                'Iman yang hidup harus diwujudkan melalui perbuatan kasih, keadilan, dan kepedulian nyata terhadap sesama serta lingkungan',
                'Keadilan sosial hanya menjadi urusan pemerintah, bukan tanggung jawab pelajar'
              ],
              correctIndex: 2,
              explanation:
                'Yakobus 2:17 menegaskan bahwa iman tanpa perbuatan adalah mati. Pelajar Katolik dipanggil mewujudkan iman lewat solidaritas, kejujuran, dan keberpihakan pada keadilan.'
            },
            {
              id: 'sma-q-4',
              question: 'Dalam memahami panggilan hidup (vocation), cara pandang iman Katolik yang tepat bagi siswa SMA/SMK adalah...',
              options: [
                'Panggilan hidup hanya berlaku bagi mereka yang menjadi imam atau biarawati',
                'Memilih jurusan atau pekerjaan semata-mata demi gengsi tanpa melihat nilai pelayanan',
                'Setiap jalan hidup—keluarga, profesi di masyarakat, maupun hidup bakti—adalah panggilan Allah untuk mengasihi dan melayani',
                'Menunggu masa depan tanpa perlu mempersiapkan diri melalui belajar dan doa'
              ],
              correctIndex: 2,
              explanation:
                'Gereja Katolik mengajarkan bahwa setiap umat beriman dipanggil kepada kekudusan dan pelayanan sesuai jalan hidupnya masing-masing, baik sebagai awam maupun kaum tertahbis/biarawan.'
            }
          ]
        }
      }
    };
  }

  global.SabdaKelasSeed = {
    STORAGE_KEY: STORAGE_KEY,
    DEFAULT_PROFILE: DEFAULT_PROFILE,
    LEVEL_META: LEVEL_META,
    createSeedData: createSeedData
  };
})(typeof window !== 'undefined' ? window : globalThis);
