/**
 * SabdaKelas — Logika Aplikasi Interaktif
 * Pendidikan Agama Katolik dan Budi Pekerti (SD, SMP, SMA/SMK)
 * Mendukung RPP Semester Pembelajaran Mendalam berlapis (rppSemester).
 */

(function () {
  'use strict';

  const Seed = window.SabdaKelasSeed;
  if (!Seed) {
    console.error('SabdaKelasSeed tidak ditemukan. Pastikan seed-data.js dimuat sebelum app.js.');
    return;
  }

  const VALID_LEVELS = ['SD', 'SMP', 'SMA/SMK'];
  const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

  const state = {
    data: null,
    activeLevel: 'SD',
    activeClass: '1',
    activeSemester: '1',
    activeUnitIndexByLevel: { SD: 0, SMP: 0, 'SMA/SMK': 0 },
    activeUnitIndexByPlan: {},
    showAllUnits: false,
    adminUnlocked: false,
    adminTargetLevel: 'SD',
    adminTargetClass: '1',
    adminTargetSemester: '1',
    activeAdminTab: 'rpp',
    activeRppSubtab: 'general',
    quizByLevel: {
      SD: { answers: {}, submitted: false },
      SMP: { answers: {}, submitted: false },
      'SMA/SMK': { answers: {}, submitted: false }
    }
  };

  function getLevelForClass(grade) {
    const classNumber = Number(grade);
    if (classNumber >= 1 && classNumber <= 6) return 'SD';
    if (classNumber >= 7 && classNumber <= 9) return 'SMP';
    if (classNumber >= 10 && classNumber <= 12) return 'SMA/SMK';
    throw new Error('Kelas RPP tidak valid: ' + grade);
  }

  function getFirstClassForLevel(level) {
    return level === 'SD' ? '1' : level === 'SMP' ? '7' : '10';
  }

  function filterClassOptions(select, level) {
    if (!select) return;

    Array.prototype.forEach.call(select.options, function (option) {
      option.hidden = getLevelForClass(option.value) !== level;
    });

    Array.prototype.forEach.call(select.querySelectorAll('optgroup'), function (group) {
      group.hidden = !Array.prototype.some.call(group.children, function (option) {
        return !option.hidden;
      });
    });
  }

  function getRppForClass(grade, semester) {
    const plans = state.data.rppByClass[String(grade)];
    if (!plans || !plans[String(semester)]) {
      throw new Error('RPP belum tersedia untuk kelas ' + grade + ' semester ' + semester + '.');
    }
    return plans[String(semester)];
  }

  function getActiveRpp() {
    return getRppForClass(state.activeClass, state.activeSemester);
  }

  function getAdminRpp() {
    return getRppForClass(state.adminTargetClass, state.adminTargetSemester);
  }

  function activePlanKey() {
    return state.activeClass + '-' + state.activeSemester;
  }

  window.SabdaKelasJournalContext = function () {
    const rpp = getActiveRpp();
    const units = rpp.units || [];
    const selectedIndex = state.activeUnitIndexByPlan[activePlanKey()] || 0;
    return {
      level: state.activeLevel,
      grade: state.activeClass,
      semester: state.activeSemester,
      phase: rpp.faseKelasSemester,
      topic: units[selectedIndex] ? units[selectedIndex].judul : '',
      unit: units[selectedIndex] ? units[selectedIndex].unitKe : ''
    };
  };

  function notifyJournalContext() {
    window.dispatchEvent(new CustomEvent('sabdakelas:contextchange'));
  }

  /* ========================================================================
     Utilitas Umum & Keamanan DOM
     ======================================================================== */
  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function generateId(prefix) {
    return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  }

  function sanitizeString(val, fallback) {
    return typeof val === 'string' && val.trim().length > 0 ? val.trim() : fallback;
  }

  function sanitizeOptionalString(val, fallback) {
    return typeof val === 'string' ? val.trim() : fallback;
  }

  function formatKktpItem(item) {
    if (typeof item === 'string') return item.trim();
    if (item && typeof item === 'object') {
      const label = item.kriteria || item.kategori || item.interval || item.aspek || '';
      const desc = item.deskripsi || item.indikator || item.keterangan || '';
      if (label && desc) return label + ': ' + desc;
      return label || desc || JSON.stringify(item);
    }
    return '';
  }

  function normalizeStringArray(arr, fallbackArr, formatter) {
    if (!Array.isArray(arr)) return deepClone(fallbackArr);
    const fn = formatter || function (x) { return typeof x === 'string' ? x.trim() : String(x || '').trim(); };
    return arr.map(fn).filter(Boolean);
  }

  function normalizeUnit(rawUnit, index, fallbackUnit) {
    const base = fallbackUnit || {
      unitKe: index + 1,
      judul: 'Unit Pembelajaran ' + (index + 1),
      alokasi: '3 Pertemuan / 9 JP',
      tujuanPembelajaran: '',
      identifikasi: { kesiapan: '', karakteristik: '', lintasDisiplin: '' },
      desainPembelajaran: { tujuan: '', pedagogis: '', kemitraan: '' },
      pengalamanBelajar: { awal: '', memahami: '', mengaplikasi: '', merefleksi: '', penutup: '' },
      asesmen: { awal: '', proses: '', akhir: '' }
    };
    const src = rawUnit && typeof rawUnit === 'object' ? rawUnit : {};
    const idObj = src.identifikasi && typeof src.identifikasi === 'object' ? src.identifikasi : {};
    const desObj = src.desainPembelajaran && typeof src.desainPembelajaran === 'object' ? src.desainPembelajaran : {};
    const pengObj = src.pengalamanBelajar && typeof src.pengalamanBelajar === 'object' ? src.pengalamanBelajar : {};
    const asObj = src.asesmen && typeof src.asesmen === 'object' ? src.asesmen : {};

    return {
      unitKe: Number.isInteger(Number(src.unitKe)) && Number(src.unitKe) > 0 ? Number(src.unitKe) : index + 1,
      judul: sanitizeString(src.judul, base.judul),
      alokasi: sanitizeString(src.alokasi, base.alokasi),
      tujuanPembelajaran: sanitizeOptionalString(src.tujuanPembelajaran, base.tujuanPembelajaran),
      identifikasi: {
        kesiapan: sanitizeOptionalString(idObj.kesiapan, base.identifikasi.kesiapan),
        karakteristik: sanitizeOptionalString(idObj.karakteristik, base.identifikasi.karakteristik),
        lintasDisiplin: sanitizeOptionalString(idObj.lintasDisiplin, base.identifikasi.lintasDisiplin)
      },
      desainPembelajaran: {
        tujuan: sanitizeOptionalString(desObj.tujuan, base.desainPembelajaran.tujuan),
        pedagogis: sanitizeOptionalString(desObj.pedagogis, base.desainPembelajaran.pedagogis),
        kemitraan: sanitizeOptionalString(desObj.kemitraan, base.desainPembelajaran.kemitraan)
      },
      pengalamanBelajar: {
        awal: sanitizeOptionalString(pengObj.awal, base.pengalamanBelajar.awal),
        memahami: sanitizeOptionalString(pengObj.memahami, base.pengalamanBelajar.memahami),
        mengaplikasi: sanitizeOptionalString(pengObj.mengaplikasi, base.pengalamanBelajar.mengaplikasi),
        merefleksi: sanitizeOptionalString(pengObj.merefleksi, base.pengalamanBelajar.merefleksi),
        penutup: sanitizeOptionalString(pengObj.penutup, base.pengalamanBelajar.penutup)
      },
      asesmen: {
        awal: sanitizeOptionalString(asObj.awal, base.asesmen.awal),
        proses: sanitizeOptionalString(asObj.proses, base.asesmen.proses),
        akhir: sanitizeOptionalString(asObj.akhir, base.asesmen.akhir)
      }
    };
  }

  function migrateLegacyRppToSemester(legacyRpp, seedSem) {
    const migrated = deepClone(seedSem);
    if (!legacyRpp || typeof legacyRpp !== 'object') return migrated;

    migrated.identitasPengelola = {
      penyusun: sanitizeString(legacyRpp.penyusun, seedSem.identitasPengelola.penyusun),
      nip: sanitizeString(legacyRpp.nip, seedSem.identitasPengelola.nip),
      status: sanitizeString(legacyRpp.status, seedSem.identitasPengelola.status),
      satuanPendidikan: sanitizeString(legacyRpp.unitKerja, seedSem.identitasPengelola.satuanPendidikan),
      kontak: sanitizeString(legacyRpp.kontak, seedSem.identitasPengelola.kontak),
      kolaboratorAI: sanitizeString(legacyRpp.kolaboratorAI, seedSem.identitasPengelola.kolaboratorAI)
    };

    if (legacyRpp.jenjang) {
      migrated.faseKelasSemester = sanitizeString(legacyRpp.jenjang, migrated.faseKelasSemester);
    }

    if (migrated.units.length > 0) {
      const u0 = migrated.units[0];
      u0.judul = sanitizeString(legacyRpp.topik, u0.judul);
      u0.alokasi = sanitizeString(legacyRpp.alokasiWaktu, u0.alokasi);
      u0.tujuanPembelajaran = sanitizeString(legacyRpp.tujuanPembelajaran, u0.tujuanPembelajaran);
      u0.desainPembelajaran.pedagogis = [
        legacyRpp.prinsipBerkesadaran ? 'Berkesadaran: ' + legacyRpp.prinsipBerkesadaran : '',
        legacyRpp.prinsipBermakna ? 'Bermakna: ' + legacyRpp.prinsipBermakna : '',
        legacyRpp.prinsipMenggembirakan ? 'Menggembirakan: ' + legacyRpp.prinsipMenggembirakan : ''
      ].filter(Boolean).join('\n') || u0.desainPembelajaran.pedagogis;
      u0.pengalamanBelajar.memahami = sanitizeString(legacyRpp.langkahMemahami, u0.pengalamanBelajar.memahami);
      u0.pengalamanBelajar.mengaplikasi = sanitizeString(legacyRpp.langkahMengaplikasi, u0.pengalamanBelajar.mengaplikasi);
      u0.pengalamanBelajar.merefleksi = sanitizeString(legacyRpp.langkahMerefleksi, u0.pengalamanBelajar.merefleksi);
      if (legacyRpp.asesmenRefleksi) {
        u0.asesmen.akhir = legacyRpp.asesmenRefleksi;
      }
    }
    return migrated;
  }

  function normalizeRppSemester(rawSem, seedSem, legacyRpp) {
    if (!rawSem || typeof rawSem !== 'object') {
      if (legacyRpp && typeof legacyRpp === 'object') {
        return { rppSemester: migrateLegacyRppToSemester(legacyRpp, seedSem), migrated: true };
      }
      return { rppSemester: deepClone(seedSem), migrated: true };
    }

    const srcId = rawSem.identitasPengelola && typeof rawSem.identitasPengelola === 'object' ? rawSem.identitasPengelola : {};
    const srcProc = rawSem.penilaianProses && typeof rawSem.penilaianProses === 'object' ? rawSem.penilaianProses : {};
    const srcPeng = rawSem.pengesahan && typeof rawSem.pengesahan === 'object' ? rawSem.pengesahan : {};

    let units;
    let repairedUnits = false;
    if (Array.isArray(rawSem.units)) {
      units = rawSem.units.map(function (u, i) {
        return normalizeUnit(u, i, seedSem.units[i] || seedSem.units[0]);
      });
      units.forEach(function (u, idx) {
        u.unitKe = idx + 1;
      });
    } else {
      units = deepClone(seedSem.units);
      repairedUnits = true;
    }

    const normalized = {
      jenjang: sanitizeString(rawSem.jenjang, seedSem.jenjang),
      faseKelasSemester: sanitizeString(rawSem.faseKelasSemester, seedSem.faseKelasSemester),
      tahunPelajaran: sanitizeString(rawSem.tahunPelajaran, seedSem.tahunPelajaran),
      alokasiSemester: sanitizeString(rawSem.alokasiSemester, seedSem.alokasiSemester),
      identitasPengelola: {
        penyusun: sanitizeString(srcId.penyusun, seedSem.identitasPengelola.penyusun),
        nip: sanitizeString(srcId.nip, seedSem.identitasPengelola.nip),
        status: sanitizeString(srcId.status, seedSem.identitasPengelola.status),
        satuanPendidikan: sanitizeString(srcId.satuanPendidikan || srcId.unitKerja, seedSem.identitasPengelola.satuanPendidikan),
        kontak: sanitizeString(srcId.kontak, seedSem.identitasPengelola.kontak),
        kolaboratorAI: sanitizeString(srcId.kolaboratorAI, seedSem.identitasPengelola.kolaboratorAI)
      },
      regulasi: normalizeStringArray(rawSem.regulasi, seedSem.regulasi),
      capaianPembelajaran: normalizeStringArray(rawSem.capaianPembelajaran, seedSem.capaianPembelajaran),
      dimensiProfilLulusan: normalizeStringArray(rawSem.dimensiProfilLulusan, seedSem.dimensiProfilLulusan),
      units: units,
      kktp: normalizeStringArray(rawSem.kktp, seedSem.kktp, formatKktpItem),
      penilaianProses: {
        refleksiGuru: sanitizeOptionalString(srcProc.refleksiGuru, seedSem.penilaianProses.refleksiGuru),
        umpanBalikMurid: sanitizeOptionalString(srcProc.umpanBalikMurid, seedSem.penilaianProses.umpanBalikMurid),
        supervisi: sanitizeOptionalString(srcProc.supervisi, seedSem.penilaianProses.supervisi)
      },
      pengesahan: {
        tempatTanggal: sanitizeString(srcPeng.tempatTanggal, seedSem.pengesahan.tempatTanggal),
        kepalaSekolah: sanitizeString(srcPeng.kepalaSekolah, seedSem.pengesahan.kepalaSekolah),
        nipKepalaSekolah: sanitizeString(srcPeng.nipKepalaSekolah, seedSem.pengesahan.nipKepalaSekolah)
      }
    };

    return { rppSemester: normalized, migrated: repairedUnits };
  }

  function sanitizeAndRepairData(raw) {
    const seed = Seed.createSeedData();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { data: seed, repaired: true };
    }

    let repaired = false;
    const result = {
      version: 2,
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
      profile: { ...seed.profile },
      rppByClass: {},
      levels: {}
    };

    if (raw.profile && typeof raw.profile === 'object') {
      Object.keys(seed.profile).forEach(function (key) {
        result.profile[key] = sanitizeString(raw.profile[key], seed.profile[key]);
      });
    } else {
      repaired = true;
    }

    Object.keys(seed.rppByClass).forEach(function (grade) {
      result.rppByClass[grade] = {};
      ['1', '2'].forEach(function (semester) {
        const rawPlan = raw.rppByClass && raw.rppByClass[grade] && raw.rppByClass[grade][semester];
        const planCheck = normalizeRppSemester(rawPlan, seed.rppByClass[grade][semester], null);
        result.rppByClass[grade][semester] = planCheck.rppSemester;
        if (!rawPlan || planCheck.migrated) repaired = true;
      });
    });

    VALID_LEVELS.forEach(function (lvl) {
      const seedLevel = seed.levels[lvl];
      const rawLevel = raw.levels && typeof raw.levels === 'object' ? raw.levels[lvl] : null;
      if (!rawLevel || typeof rawLevel !== 'object') {
        result.levels[lvl] = deepClone(seedLevel);
        repaired = true;
        return;
      }

      const rppCheck = normalizeRppSemester(rawLevel.rppSemester, seedLevel.rppSemester, rawLevel.rpp);
      if (rppCheck.migrated) repaired = true;

      let cleanMaterials;
      if (Array.isArray(rawLevel.materials)) {
        cleanMaterials = rawLevel.materials
          .filter(function (m) {
            return m && typeof m === 'object' && typeof m.title === 'string' && m.title.trim() !== '';
          })
          .map(function (m, idx) {
            return {
              id: sanitizeString(m.id, generateId('mat-' + idx)),
              title: m.title.trim(),
              points: Array.isArray(m.points)
                ? m.points.map(function (p) { return String(p || '').trim(); }).filter(Boolean)
                : [],
              scriptureQuote: String(m.scriptureQuote || '').trim(),
              scriptureSource: String(m.scriptureSource || '').trim(),
              realApplication: String(m.realApplication || '').trim()
            };
          });
      } else {
        cleanMaterials = deepClone(seedLevel.materials);
        repaired = true;
      }

      let cleanQuestions;
      if (Array.isArray(rawLevel.questions)) {
        cleanQuestions = rawLevel.questions
          .filter(function (q) {
            return (
              q &&
              typeof q === 'object' &&
              typeof q.question === 'string' &&
              q.question.trim() !== '' &&
              Array.isArray(q.options) &&
              q.options.length === 4
            );
          })
          .map(function (q, idx) {
            const idxNum = Number(q.correctIndex);
            const validCorrect = Number.isInteger(idxNum) && idxNum >= 0 && idxNum <= 3 ? idxNum : 0;
            return {
              id: sanitizeString(q.id, generateId('q-' + idx)),
              question: q.question.trim(),
              options: q.options.map(function (opt) { return String(opt || '').trim(); }),
              correctIndex: validCorrect,
              explanation: String(q.explanation || '').trim()
            };
          });
      } else {
        cleanQuestions = deepClone(seedLevel.questions);
        repaired = true;
      }

      result.levels[lvl] = {
        rppSemester: rppCheck.rppSemester,
        materials: cleanMaterials,
        questions: cleanQuestions
      };
    });

    return { data: result, repaired: repaired };
  }

  function loadAppData() {
    try {
      const rawText = window.localStorage.getItem(Seed.STORAGE_KEY);
      if (!rawText) {
        const fresh = Seed.createSeedData();
        saveAppData(fresh);
        return { data: fresh, recoveredFromCorruption: false };
      }
      const parsed = JSON.parse(rawText);
      const checked = sanitizeAndRepairData(parsed);
      if (checked.repaired) {
        saveAppData(checked.data);
      }
      return { data: checked.data, recoveredFromCorruption: checked.repaired };
    } catch (err) {
      console.warn('Gagal membaca localStorage, memulihkan data bawaan SabdaKelas:', err);
      const fallback = Seed.createSeedData();
      saveAppData(fallback);
      return { data: fallback, recoveredFromCorruption: true };
    }
  }

  function saveAppData(dataObj) {
    try {
      dataObj.updatedAt = new Date().toISOString();
      window.localStorage.setItem(Seed.STORAGE_KEY, JSON.stringify(dataObj));
      return true;
    } catch (err) {
      console.error('Gagal menyimpan ke localStorage:', err);
      showToast('Gagal menyimpan data ke penyimpanan lokal peramban.', 'error');
      return false;
    }
  }

  /* ========================================================================
     Notifikasi Toast & Status Admin
     ======================================================================== */
  function showToast(message, type) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast ' + (type === 'error' ? 'toast-error' : 'toast-success');
    toast.textContent = message;
    container.appendChild(toast);

    window.setTimeout(function () {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 4200);
  }

  function showAdminAlert(message, type) {
    const alertBox = document.getElementById('admin-status-alert');
    if (!alertBox) return;
    alertBox.textContent = message;
    alertBox.className = 'admin-alert ' + (type === 'error' ? 'error' : 'success');
    alertBox.classList.remove('hidden');
  }

  function clearAdminAlert() {
    const alertBox = document.getElementById('admin-status-alert');
    if (!alertBox) return;
    alertBox.classList.add('hidden');
    alertBox.textContent = '';
  }

  /* ========================================================================
     Render Tampilan Publik (Sinkron per Jenjang & Multi-Unit RPP)
     ======================================================================== */
  function renderLevelIndicators() {
    const lvl = state.activeLevel;
    const meta = Seed.LEVEL_META[lvl];
    const rppSem = getActiveRpp();

    document.querySelectorAll('.quick-level-btn, .level-tab, .bar-level-btn').forEach(function (btn) {
      const isMatch = btn.getAttribute('data-level') === lvl;
      btn.classList.toggle('active', isMatch);
      if (btn.getAttribute('role') === 'tab') {
        btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
      } else {
        btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
      }
    });

    const heroSummary = document.getElementById('hero-level-summary');
    if (heroSummary) {
      heroSummary.innerHTML =
        '<strong>' + escapeHtml(meta.fullLabel) + '</strong> (' + escapeHtml(rppSem.faseKelasSemester) + '): ' +
        escapeHtml(meta.karakter);
    }

    const activePill = document.getElementById('active-level-pill');
    if (activePill) activePill.textContent = 'Jenjang Aktif: ' + meta.label;

    const activeFase = document.getElementById('active-level-fase');
    if (activeFase) activeFase.textContent = meta.fullLabel + ' • ' + rppSem.faseKelasSemester;

    const pmCintaVisible = lvl === 'SMA/SMK';
    const pmCintaSection = document.getElementById('pm-berbasis-cinta');
    const pmCintaShortcut = document.getElementById('pm-cinta-shortcut');
    if (pmCintaSection) pmCintaSection.classList.toggle('hidden', !pmCintaVisible);
    if (pmCintaShortcut) pmCintaShortcut.classList.toggle('hidden', !pmCintaVisible);

    const classSelect = document.getElementById('rpp-grade-select');
    const semesterSelect = document.getElementById('rpp-semester-select');
    filterClassOptions(classSelect, lvl);
    if (classSelect) classSelect.value = state.activeClass;
    if (semesterSelect) semesterSelect.value = state.activeSemester;

    const sectionSubtitle = document.getElementById('section-level-subtitle');
    if (sectionSubtitle) {
      sectionSubtitle.textContent =
        'Menampilkan RPP ' + rppSem.faseKelasSemester + ' dan Ringkasan Materi untuk jenjang ' +
        meta.fullLabel + ' — ' + meta.karakter;
    }

    document.querySelectorAll('.current-level-name').forEach(function (el) {
      el.textContent = meta.label;
    });
  }

  function renderRppUnits(rppSem) {
    const units = rppSem.units || [];
    const tabsEl = document.getElementById('rpp-unit-tabs');
    const containerEl = document.getElementById('rpp-units-container');
    const countLabelEl = document.getElementById('rpp-units-total-label');
    const toggleBtn = document.getElementById('rpp-toggle-all-units-btn');
    const unitDownloadBtn = document.getElementById('download-rpp-unit-doc-btn');
    const unitDownloadHint = document.getElementById('rpp-unit-download-hint');

    countLabelEl.textContent = units.length + ' Unit';
    if (unitDownloadBtn) unitDownloadBtn.disabled = units.length === 0;

    if (toggleBtn) {
      toggleBtn.textContent = state.showAllUnits ? 'Fokus 1 Unit' : 'Tampilkan Semua Unit';
      toggleBtn.classList.toggle('hidden', units.length <= 1);
    }

    if (units.length === 0) {
      tabsEl.innerHTML = '';
      containerEl.innerHTML =
        '<div class="empty-state">' +
        '<h4>Belum Ada Unit Pembelajaran pada Jenjang ' + escapeHtml(state.activeLevel) + '</h4>' +
        '<p>Silakan buka <strong>Mode Admin &rarr; RPP Semester Mendalam &rarr; Kelola Unit Pembelajaran</strong> untuk menambahkan unit baru atau mengimpor JSON RPP.</p>' +
        '</div>';
      if (unitDownloadHint) unitDownloadHint.textContent = 'Belum ada materi yang dapat diunduh untuk pilihan kelas dan semester ini.';
      return;
    }

    const planKey = activePlanKey();
    let activeIdx = state.activeUnitIndexByPlan[planKey] || 0;
    if (activeIdx >= units.length || activeIdx < 0) {
      activeIdx = 0;
      state.activeUnitIndexByPlan[planKey] = 0;
    }
    if (unitDownloadHint) {
      unitDownloadHint.textContent = 'RPP per materi yang akan diunduh: ' + units[activeIdx].judul +
        '. Pilih tab materi lain untuk mengganti pilihan.';
    }

    tabsEl.innerHTML = units
      .map(function (u, idx) {
        const isActive = !state.showAllUnits && idx === activeIdx;
        return (
          '<button type="button" class="unit-tab-btn' + (isActive ? ' active' : '') + '" role="tab" ' +
          'aria-selected="' + (isActive ? 'true' : 'false') + '" data-unit-index="' + idx + '">' +
          '<span class="unit-tab-num">Unit ' + escapeHtml(u.unitKe || idx + 1) + '</span>' +
          '<span class="unit-tab-title">' + escapeHtml(u.judul) + '</span>' +
          '<span class="unit-tab-alokasi">' + escapeHtml(u.alokasi) + '</span>' +
          '</button>'
        );
      })
      .join('');

    containerEl.innerHTML = units
      .map(function (u, idx) {
        const isHidden = !state.showAllUnits && idx !== activeIdx;
        const unitNumber = u.unitKe || idx + 1;
        return (
          '<section class="rpp-unit-panel' + (isHidden ? ' is-hidden-unit' : '') + '" aria-label="Detail Unit ' + unitNumber + '">' +
          '<div class="rpp-unit-header">' +
          '<div>' +
          '<span class="badge badge-navy">Unit ' + escapeHtml(unitNumber) + '</span>' +
          '<h5>' + escapeHtml(u.judul) + '</h5>' +
          '</div>' +
          '<span class="rpp-time-badge">' + escapeHtml(u.alokasi) + '</span>' +
          '</div>' +

          '<div class="rpp-unit-section">' +
          '<h6 class="rpp-unit-section-title">Tujuan Pembelajaran</h6>' +
          '<div class="rpp-unit-tp-box">' + escapeHtml(u.tujuanPembelajaran || '-') + '</div>' +
          '</div>' +

          '<div class="rpp-unit-section">' +
          '<h6 class="rpp-unit-section-title">A. Identifikasi</h6>' +
          '<div class="rpp-3col-grid">' +
          '<div class="rpp-mini-card"><span class="rpp-mini-card-label">Kesiapan Peserta Didik</span><p>' + escapeHtml(u.identifikasi.kesiapan || '-') + '</p></div>' +
          '<div class="rpp-mini-card"><span class="rpp-mini-card-label">Karakteristik Materi</span><p>' + escapeHtml(u.identifikasi.karakteristik || '-') + '</p></div>' +
          '<div class="rpp-mini-card"><span class="rpp-mini-card-label">Lintas Disiplin</span><p>' + escapeHtml(u.identifikasi.lintasDisiplin || '-') + '</p></div>' +
          '</div>' +
          '</div>' +

          '<div class="rpp-unit-section">' +
          '<h6 class="rpp-unit-section-title">B. Desain Pembelajaran</h6>' +
          '<div class="rpp-3col-grid">' +
          '<div class="rpp-mini-card"><span class="rpp-mini-card-label">Tujuan Desain</span><p>' + escapeHtml(u.desainPembelajaran.tujuan || '-') + '</p></div>' +
          '<div class="rpp-mini-card"><span class="rpp-mini-card-label">Praktik Pedagogis</span><p>' + escapeHtml(u.desainPembelajaran.pedagogis || '-') + '</p></div>' +
          '<div class="rpp-mini-card"><span class="rpp-mini-card-label">Kemitraan</span><p>' + escapeHtml(u.desainPembelajaran.kemitraan || '-') + '</p></div>' +
          '</div>' +
          '</div>' +

          '<div class="rpp-unit-section">' +
          '<h6 class="rpp-unit-section-title">C. Pengalaman Belajar Mendalam</h6>' +
          '<div class="rpp-2col-grid">' +
          '<div class="rpp-mini-card"><span class="rpp-mini-card-label">1. Kegiatan Awal</span><p>' + escapeHtml(u.pengalamanBelajar.awal || '-') + '</p></div>' +
          '<div class="rpp-mini-card"><span class="rpp-mini-card-label">5. Kegiatan Penutup</span><p>' + escapeHtml(u.pengalamanBelajar.penutup || '-') + '</p></div>' +
          '</div>' +
          '<div class="steps-grid">' +
          '<div class="step-card"><div class="step-header"><span class="step-num">2</span><h5><svg class="ui-icon" aria-hidden="true"><use href="#icon-book-open"></use></svg>Memahami</h5></div><div class="rpp-text">' + escapeHtml(u.pengalamanBelajar.memahami || '-') + '</div></div>' +
          '<div class="step-card"><div class="step-header"><span class="step-num">3</span><h5><svg class="ui-icon" aria-hidden="true"><use href="#icon-compass"></use></svg>Mengaplikasi</h5></div><div class="rpp-text">' + escapeHtml(u.pengalamanBelajar.mengaplikasi || '-') + '</div></div>' +
          '<div class="step-card"><div class="step-header"><span class="step-num">4</span><h5><svg class="ui-icon" aria-hidden="true"><use href="#icon-heart"></use></svg>Merefleksi</h5></div><div class="rpp-text">' + escapeHtml(u.pengalamanBelajar.merefleksi || '-') + '</div></div>' +
          '</div>' +
          '</div>' +

          '<div class="rpp-unit-section">' +
          '<h6 class="rpp-unit-section-title"><svg class="ui-icon" aria-hidden="true"><use href="#icon-clipboard-check"></use></svg>D. Asesmen Pembelajaran</h6>' +
          '<div class="rpp-3col-grid">' +
          '<div class="rpp-mini-card"><span class="rpp-mini-card-label">Asesmen Awal</span><p>' + escapeHtml(u.asesmen.awal || '-') + '</p></div>' +
          '<div class="rpp-mini-card"><span class="rpp-mini-card-label">Asesmen Proses</span><p>' + escapeHtml(u.asesmen.proses || '-') + '</p></div>' +
          '<div class="rpp-mini-card"><span class="rpp-mini-card-label">Asesmen Akhir</span><p>' + escapeHtml(u.asesmen.akhir || '-') + '</p></div>' +
          '</div>' +
          '</div>' +
          '</section>'
        );
      })
      .join('');

    tabsEl.querySelectorAll('.unit-tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.showAllUnits = false;
        state.activeUnitIndexByPlan[planKey] = Number(btn.getAttribute('data-unit-index'));
        renderRppUnits(rppSem);
        notifyJournalContext();
      });
    });
  }

  function renderRppView() {
    const rppSem = getActiveRpp();
    const idPeng = rppSem.identitasPengelola;

    document.getElementById('rpp-view-fase-semester').textContent = rppSem.faseKelasSemester;
    document.getElementById('rpp-view-tahun-pelajaran').textContent =
      'Jenjang ' + rppSem.jenjang + ' • Tahun Pelajaran ' + rppSem.tahunPelajaran;
    document.getElementById('rpp-view-alokasi-semester').textContent = rppSem.alokasiSemester;

    const identityRows = [
      ['Penyusun', idPeng.penyusun],
      ['Status Kepegawaian', idPeng.status],
      ['Satuan Pendidikan', idPeng.satuanPendidikan],
      ['No. HP / Kontak', idPeng.kontak],
      ['Kolaborator AI', idPeng.kolaboratorAI],
      ['Jenjang / Fase', rppSem.jenjang + ' (' + rppSem.faseKelasSemester + ')'],
      ['Tahun Pelajaran', rppSem.tahunPelajaran],
      ['Alokasi Semester', rppSem.alokasiSemester]
    ];

    document.getElementById('rpp-identity-tbody').innerHTML = identityRows
      .map(function (row) {
        return '<tr><th scope="row">' + escapeHtml(row[0]) + '</th><td>' + escapeHtml(row[1]) + '</td></tr>';
      })
      .join('');

    const regEl = document.getElementById('rpp-view-regulasi');
    regEl.innerHTML = rppSem.regulasi.length > 0
      ? rppSem.regulasi.map(function (item) { return '<li>' + escapeHtml(item) + '</li>'; }).join('')
      : '<li>Belum ada regulasi dicantumkan.</li>';

    const dimEl = document.getElementById('rpp-view-dimensi');
    dimEl.innerHTML = rppSem.dimensiProfilLulusan.length > 0
      ? rppSem.dimensiProfilLulusan.map(function (d) { return '<span class="mini-pill">' + escapeHtml(d) + '</span>'; }).join('')
      : '<span class="mini-pill">Belum ada dimensi ditambahkan</span>';

    const cpEl = document.getElementById('rpp-view-cp');
    cpEl.innerHTML = rppSem.capaianPembelajaran.length > 0
      ? rppSem.capaianPembelajaran.map(function (c) { return '<li>' + escapeHtml(c) + '</li>'; }).join('')
      : '<li>Belum ada Capaian Pembelajaran dicantumkan.</li>';

    renderRppUnits(rppSem);

    const kktpEl = document.getElementById('rpp-view-kktp');
    kktpEl.innerHTML = rppSem.kktp.length > 0
      ? rppSem.kktp.map(function (k) { return '<li>' + escapeHtml(k) + '</li>'; }).join('')
      : '<li>Belum ada rubrik KKTP dicantumkan.</li>';

    document.getElementById('rpp-view-refleksi-guru').textContent = rppSem.penilaianProses.refleksiGuru || '-';
    document.getElementById('rpp-view-umpan-balik').textContent = rppSem.penilaianProses.umpanBalikMurid || '-';
    document.getElementById('rpp-view-supervisi').textContent = rppSem.penilaianProses.supervisi || '-';

    document.getElementById('rpp-view-kepala-sekolah').textContent = rppSem.pengesahan.kepalaSekolah || 'Kepala Satuan Pendidikan';
    document.getElementById('rpp-view-nip-kepala').textContent = rppSem.pengesahan.nipKepalaSekolah || 'NIP. -';
    document.getElementById('rpp-view-tempat-tanggal').textContent = rppSem.pengesahan.tempatTanggal || '-';
    document.getElementById('rpp-view-ttd-penyusun').textContent = idPeng.penyusun;
    document.getElementById('rpp-view-ttd-unit').textContent = idPeng.satuanPendidikan;

    // Sync public profile section
    const profileName = document.getElementById('profile-view-name');
    const profileStatus = document.getElementById('profile-view-status');
    const profileUnit = document.getElementById('profile-view-unit');
    const profilePhone = document.getElementById('profile-view-phone-link');
    if (profileName) profileName.textContent = state.data.profile.penyusun;
    if (profileStatus) profileStatus.textContent = state.data.profile.status;
    if (profileUnit) profileUnit.textContent = state.data.profile.unitKerja;
    if (profilePhone) {
      profilePhone.textContent = state.data.profile.kontak;
      profilePhone.setAttribute('href', 'tel:' + state.data.profile.kontak.replace(/\s+/g, ''));
    }
  }

  function renderMaterialsView() {
    const container = document.getElementById('materials-container');
    const materials = state.data.levels[state.activeLevel].materials;

    if (!materials || materials.length === 0) {
      container.innerHTML =
        '<div class="empty-state">' +
        '<h4>Belum Ada Ringkasan Materi untuk Jenjang ' + escapeHtml(state.activeLevel) + '</h4>' +
        '<p>Guru atau Admin dapat menambahkan maupun mengimpor materi baru melalui tombol <strong>Mode Admin</strong> pada bilah navigasi.</p>' +
        '</div>';
      return;
    }

    container.innerHTML = materials
      .map(function (mat, idx) {
        const pointsHtml =
          mat.points && mat.points.length > 0
            ? '<ul class="material-points">' +
              mat.points.map(function (pt) { return '<li>' + escapeHtml(pt) + '</li>'; }).join('') +
              '</ul>'
            : '<p class="text-muted">Belum ada poin ringkasan.</p>';

        const quoteHtml = mat.scriptureQuote
          ? '<blockquote class="scripture-box">' +
            '<p class="scripture-quote">' + escapeHtml(mat.scriptureQuote) + '</p>' +
            '<footer class="scripture-source">— ' + escapeHtml(mat.scriptureSource || 'Kitab Suci / Ajaran Gereja') + '</footer>' +
            '</blockquote>'
          : '';

        const appHtml = mat.realApplication
          ? '<div class="application-box">' +
            '<span class="application-label">Aplikasi Nyata dalam Kehidupan</span>' +
            '<p>' + escapeHtml(mat.realApplication) + '</p>' +
            '</div>'
          : '';

        return (
          '<article class="material-card">' +
          '<div class="material-card-header">' +
          '<h4>' + escapeHtml(mat.title) + '</h4>' +
          '<span class="badge badge-soft">Materi ' + (idx + 1) + '</span>' +
          '</div>' +
          pointsHtml +
          quoteHtml +
          appHtml +
          '</article>'
        );
      })
      .join('');
  }

  function renderQuizView() {
    const container = document.getElementById('quiz-container');
    const scoreBanner = document.getElementById('quiz-score-banner');
    const actionsBar = document.getElementById('quiz-actions-bar');
    const questions = state.data.levels[state.activeLevel].questions;
    const quizState = state.quizByLevel[state.activeLevel];

    if (!questions || questions.length === 0) {
      scoreBanner.classList.add('hidden');
      actionsBar.classList.add('hidden');
      container.innerHTML =
        '<div class="empty-state">' +
        '<h4>Belum Ada Soal Pilihan Ganda untuk Jenjang ' + escapeHtml(state.activeLevel) + '</h4>' +
        '<p>Silakan buka <strong>Mode Admin &rarr; Soal Pilihan Ganda</strong> untuk menambahkan soal latihan baru.</p>' +
        '</div>';
      return;
    }

    actionsBar.classList.remove('hidden');

    let correctCount = 0;

    container.innerHTML = questions
      .map(function (q, qIndex) {
        const selected = quizState.answers[q.id];
        const isSubmitted = quizState.submitted;
        const isCorrect = isSubmitted && selected === q.correctIndex;
        if (isCorrect) correctCount += 1;

        let cardClass = 'quiz-card';
        let statusBadge = '';
        if (isSubmitted) {
          cardClass += isCorrect ? ' is-correct' : ' is-wrong';
          statusBadge = isCorrect
            ? '<span class="quiz-status-pill correct"><svg class="ui-icon" aria-hidden="true"><use href="#icon-circle-check"></use></svg>Benar</span>'
            : '<span class="quiz-status-pill wrong">' +
              (selected === undefined
                ? '<svg class="ui-icon" aria-hidden="true"><use href="#icon-info"></use></svg>Belum Dijawab'
                : '<svg class="ui-icon" aria-hidden="true"><use href="#icon-circle-x"></use></svg>Kurang Tepat') +
              '</span>';
        }

        const optionsHtml = q.options
          .map(function (optText, optIdx) {
            const isChosen = selected === optIdx;
            let optClass = 'quiz-option';
            if (isSubmitted) {
              if (optIdx === q.correctIndex) {
                optClass += ' option-correct';
              } else if (isChosen && optIdx !== q.correctIndex) {
                optClass += ' option-wrong';
              }
            } else if (isChosen) {
              optClass += ' selected';
            }

            return (
              '<label class="' + optClass + '">' +
              '<input type="radio" name="quiz-' + escapeHtml(q.id) + '" value="' + optIdx + '"' +
              (isChosen ? ' checked' : '') +
              (isSubmitted ? ' disabled' : '') +
              ' data-question-id="' + escapeHtml(q.id) + '" />' +
              '<span><span class="quiz-opt-letter">' + OPTION_LETTERS[optIdx] + '.</span> ' + escapeHtml(optText) + '</span>' +
              '</label>'
            );
          })
          .join('');

        const explanationHtml = isSubmitted
          ? '<div class="quiz-explanation">' +
            '<strong>Kunci Jawaban: ' + OPTION_LETTERS[q.correctIndex] + '.</strong> ' +
            escapeHtml(q.explanation || 'Terus perdalam pemahaman iman dan budi pekerti!') +
            '</div>'
          : '';

        return (
          '<article class="' + cardClass + '">' +
          '<div class="quiz-q-header">' +
          '<span class="quiz-q-num">Soal ' + (qIndex + 1) + ' dari ' + questions.length + '</span>' +
          statusBadge +
          '</div>' +
          '<p class="quiz-question-text">' + escapeHtml(q.question) + '</p>' +
          '<div class="quiz-options">' + optionsHtml + '</div>' +
          explanationHtml +
          '</article>'
        );
      })
      .join('');

    if (quizState.submitted) {
      const percent = Math.round((correctCount / questions.length) * 100);
      let feedbackMsg = 'Terus semangat belajar dan membaca Sabda Tuhan setiap hari.';
      if (percent === 100) {
        feedbackMsg = 'Luar biasa! Kamu menguasai seluruh materi dengan sangat baik.';
      } else if (percent >= 75) {
        feedbackMsg = 'Bagus sekali! Pemahamanmu sudah sangat baik; pelajari kembali pembahasan untuk menyempurnakannya.';
      } else if (percent >= 50) {
        feedbackMsg = 'Cukup baik! Bacalah kembali Ringkasan Materi lalu ulangi latihan ini.';
      }

      scoreBanner.innerHTML =
        '<div class="quiz-score-top">' +
        '<span class="quiz-score-number">Skor Anda: ' + correctCount + ' / ' + questions.length + ' (' + percent + '%)</span>' +
        '<span class="badge badge-amber">Jenjang ' + escapeHtml(state.activeLevel) + '</span>' +
        '</div>' +
        '<p class="quiz-score-msg">' + escapeHtml(feedbackMsg) + '</p>';
      scoreBanner.classList.remove('hidden');
    } else {
      scoreBanner.classList.add('hidden');
    }

    container.querySelectorAll('input[type="radio"]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        const qId = radio.getAttribute('data-question-id');
        state.quizByLevel[state.activeLevel].answers[qId] = Number(radio.value);
        renderQuizView();
      });
    });
  }

  function renderPublicAll() {
    renderLevelIndicators();
    renderRppView();
    renderMaterialsView();
    renderQuizView();
    notifyJournalContext();
  }

  function setActiveLevel(level) {
    if (VALID_LEVELS.indexOf(level) === -1) return;
    const levelChanged = state.activeLevel !== level;
    state.activeLevel = level;
    if (levelChanged || getLevelForClass(state.activeClass) !== level) {
      state.activeClass = getFirstClassForLevel(level);
    }
    renderPublicAll();
  }

  /* ========================================================================
     Unduh RPP Semester Lengkap (.docx) + Cetak
     ======================================================================== */
  function escapeWordXml(value) {
    return String(value == null ? '' : value)
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function wordParagraph(value, options) {
    const config = options || {};
    const lines = String(value == null ? '' : value).split(/\r\n|\r|\n/);
    const runProperties = [
      '<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>',
      config.bold ? '<w:b/>' : '',
      config.color ? '<w:color w:val="' + config.color + '"/>' : '',
      config.size ? '<w:sz w:val="' + config.size + '"/><w:szCs w:val="' + config.size + '"/>' : ''
    ].join('');
    const runs = lines.map(function (line, index) {
      return (index ? '<w:r><w:br/></w:r>' : '') +
        '<w:r><w:rPr>' + runProperties + '</w:rPr><w:t xml:space="preserve">' +
        escapeWordXml(line) + '</w:t></w:r>';
    }).join('');
    const paragraphProperties = [
      config.keepNext ? '<w:keepNext/>' : '',
      '<w:spacing w:after="' + (config.spaceAfter == null ? 120 : config.spaceAfter) + '"/>',
      config.alignment ? '<w:jc w:val="' + config.alignment + '"/>' : ''
    ].join('');
    return '<w:p><w:pPr>' + paragraphProperties + '</w:pPr>' + runs + '</w:p>';
  }

  function wordTable(rows, columnWidths) {
    const widths = columnWidths || [3000, 7000];
    const borders = '<w:tblBorders>' +
      '<w:top w:val="single" w:sz="4" w:color="C9BFA9"/>' +
      '<w:left w:val="single" w:sz="4" w:color="C9BFA9"/>' +
      '<w:bottom w:val="single" w:sz="4" w:color="C9BFA9"/>' +
      '<w:right w:val="single" w:sz="4" w:color="C9BFA9"/>' +
      '<w:insideH w:val="single" w:sz="4" w:color="C9BFA9"/>' +
      '<w:insideV w:val="single" w:sz="4" w:color="C9BFA9"/>' +
      '</w:tblBorders>';
    const grid = widths.map(function (width) {
      return '<w:gridCol w:w="' + width + '"/>';
    }).join('');
    const tableRows = rows.map(function (row) {
      const cells = row.map(function (cell, cellIndex) {
        const span = cell.span || 1;
        const width = span > 1
          ? widths.slice(cellIndex, cellIndex + span).reduce(function (sum, item) { return sum + item; }, 0)
          : widths[cellIndex];
        const cellProperties = '<w:tcW w:w="' + width + '" w:type="dxa"/>' +
          (span > 1 ? '<w:gridSpan w:val="' + span + '"/>' : '') +
          (cell.header ? '<w:shd w:fill="F3EFE6"/>' : '');
        return '<w:tc><w:tcPr>' + cellProperties + '</w:tcPr>' +
          wordParagraph(cell.text, { bold: Boolean(cell.header) }) + '</w:tc>';
      }).join('');
      return '<w:tr>' + cells + '</w:tr>';
    }).join('');
    return '<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/>' + borders +
      '<w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>' + grid +
      '</w:tblGrid>' + tableRows + '</w:tbl>';
  }

  function buildRppWordXml(rppSem) {
    const idPeng = rppSem.identitasPengelola;
    const paragraphs = [];
    const headings = [
      { text: '1. Identitas Perangkat & Pengelola' },
      { text: '2. Regulasi, Rujukan, Capaian Pembelajaran & Dimensi Profil Lulusan' },
      { text: '3. Rincian Unit Pembelajaran' },
      { text: '4. Kriteria Ketercapaian Tujuan Pembelajaran (KKTP) & Penilaian Proses' },
      { text: '5. Lembar Pengesahan' }
    ];
    const heading = function (text) {
      return wordParagraph(text, { bold: true, size: 26, color: '1B365D', keepNext: true, spaceAfter: 160 });
    };
    const labelValue = function (label, value) {
      return [{ text: label, header: true }, { text: value }];
    };

    paragraphs.push(wordParagraph('RPP SEMESTER PEMBELAJARAN MENDALAM — SABDAKELAS', {
      bold: true, size: 32, color: '1B365D', alignment: 'center', keepNext: true, spaceAfter: 160
    }));
    paragraphs.push(wordParagraph(
      'Pendidikan Agama Katolik dan Budi Pekerti | ' + rppSem.faseKelasSemester + ' | TA ' + rppSem.tahunPelajaran,
      { bold: true, alignment: 'center', spaceAfter: 240 }
    ));

    paragraphs.push(heading(headings[0]));
    paragraphs.push(wordTable([
      labelValue('Penyusun', idPeng.penyusun),
      labelValue('Status Kepegawaian', idPeng.status),
      labelValue('Satuan Pendidikan', idPeng.satuanPendidikan),
      labelValue('No. HP / Kontak', idPeng.kontak),
      labelValue('Kolaborator AI', idPeng.kolaboratorAI),
      labelValue('Jenjang / Fase', rppSem.jenjang + ' — ' + rppSem.faseKelasSemester),
      labelValue('Tahun Pelajaran', rppSem.tahunPelajaran),
      labelValue('Alokasi Semester', rppSem.alokasiSemester)
    ]));

    paragraphs.push(heading(headings[1]));
    paragraphs.push(wordParagraph('Regulasi & Rujukan', { bold: true, keepNext: true }));
    (rppSem.regulasi || []).forEach(function (item) {
      paragraphs.push(wordParagraph('• ' + item));
    });
    paragraphs.push(wordParagraph('Capaian Pembelajaran', { bold: true, keepNext: true }));
    (rppSem.capaianPembelajaran || []).forEach(function (item) {
      paragraphs.push(wordParagraph('• ' + item));
    });
    paragraphs.push(wordParagraph(
      'Dimensi Profil Lulusan: ' + (rppSem.dimensiProfilLulusan || []).join(', '),
      { spaceAfter: 240 }
    ));

    paragraphs.push(heading(headings[2]));
    (rppSem.units || []).forEach(function (unit, index) {
      paragraphs.push(wordParagraph(
        'UNIT ' + (unit.unitKe || index + 1) + ': ' + unit.judul + ' (' + unit.alokasi + ')',
        { bold: true, size: 23, color: '2C5E8A', keepNext: true }
      ));
      paragraphs.push(wordParagraph('Tujuan Pembelajaran', { bold: true, keepNext: true }));
      paragraphs.push(wordParagraph(unit.tujuanPembelajaran, { spaceAfter: 180 }));
      paragraphs.push(wordTable([
        [{ text: 'A. Identifikasi', span: 2, header: true }],
        labelValue('Kesiapan Peserta Didik', unit.identifikasi.kesiapan),
        labelValue('Karakteristik Materi', unit.identifikasi.karakteristik),
        labelValue('Lintas Disiplin', unit.identifikasi.lintasDisiplin),
        [{ text: 'B. Desain Pembelajaran', span: 2, header: true }],
        labelValue('Tujuan Spesifik', unit.desainPembelajaran.tujuan),
        labelValue('Praktik Pedagogis', unit.desainPembelajaran.pedagogis),
        labelValue('Kemitraan', unit.desainPembelajaran.kemitraan),
        [{ text: 'C. Pengalaman Belajar Mendalam', span: 2, header: true }],
        labelValue('1. Kegiatan Awal', unit.pengalamanBelajar.awal),
        labelValue('2. Memahami', unit.pengalamanBelajar.memahami),
        labelValue('3. Mengaplikasi', unit.pengalamanBelajar.mengaplikasi),
        labelValue('4. Merefleksi', unit.pengalamanBelajar.merefleksi),
        labelValue('5. Kegiatan Penutup', unit.pengalamanBelajar.penutup),
        [{ text: 'D. Asesmen Pembelajaran', span: 2, header: true }],
        labelValue('Asesmen Awal', unit.asesmen.awal),
        labelValue('Asesmen Proses', unit.asesmen.proses),
        labelValue('Asesmen Akhir', unit.asesmen.akhir)
      ]));
    });

    paragraphs.push(heading(headings[3]));
    (rppSem.kktp || []).forEach(function (item) {
      paragraphs.push(wordParagraph('• ' + item));
    });
    paragraphs.push(wordTable([
      labelValue('Refleksi Guru', rppSem.penilaianProses.refleksiGuru),
      labelValue('Umpan Balik Murid', rppSem.penilaianProses.umpanBalikMurid),
      labelValue('Supervisi Akademik', rppSem.penilaianProses.supervisi)
    ]));

    paragraphs.push(heading(headings[4]));
    paragraphs.push(wordTable([
      [
        { text: 'Mengetahui,\n' + rppSem.pengesahan.kepalaSekolah + '\n\n\n\n' + rppSem.pengesahan.nipKepalaSekolah },
        { text: rppSem.pengesahan.tempatTanggal + '\nGuru Mata Pelajaran / Penyusun\n\n\n\n' +
          idPeng.penyusun + '\n' + idPeng.satuanPendidikan }
      ]
    ], [5000, 5000]));

    const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      '<w:body>' + paragraphs.join('') +
      '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>' +
      '<w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720" w:header="360" w:footer="360" w:gutter="0"/>' +
      '</w:sectPr></w:body></w:document>';
    return xml;
  }

  function getUnitScriptureReference(unit) {
    const text = unit.pengalamanBelajar && unit.pengalamanBelajar.memahami
      ? String(unit.pengalamanBelajar.memahami)
      : '';
    const match = text.match(
      /(Kejadian|Keluaran|Imamat|Bilangan|Ulangan|Yosua|Hakim-hakim|Rut|1 Samuel|2 Samuel|1 Raja-raja|2 Raja-raja|Mazmur|Amsal|Pengkhotbah|Yesaya|Yeremia|Ratapan|Yehezkiel|Daniel|Hosea|Yoel|Amos|Mikha|Maleakhi|Matius|Markus|Lukas|Yohanes|Kisah Para Rasul|Roma|1 Korintus|2 Korintus|Galatia|Efesus|Filipi|Kolose|1 Tesalonika|2 Tesalonika|1 Timotius|2 Timotius|Titus|Filemon|Ibrani|Yakobus|1 Petrus|2 Petrus|1 Yohanes|2 Yohanes|3 Yohanes|Yudas|Wahyu)\s+\d+:\d+(?:[-–]\d+)?/i
    );
    return match ? match[0] : 'Perikop Kitab Suci yang sesuai dengan materi';
  }

  function getUnitElement(title) {
    const normalized = String(title || '').toLowerCase();
    if (/gereja|sakramen|hierarki|kaum awam|pastoral/.test(normalized)) return 'Gereja';
    if (/yesus|mesias|juruselamat|kerajaan allah|roh kudus|allah tritunggal/.test(normalized)) return 'Yesus Kristus';
    if (/masyarakat|hidup bersama|keberagaman|persaudaraan|bangsa|perintah allah/.test(normalized)) return 'Masyarakat';
    return 'Pribadi Peserta Didik';
  }

  function getUnitTheme(title) {
    const normalized = String(title || '').toLowerCase();
    if (/doa/.test(normalized)) {
      return {
        value: 'syukur, ketekunan, dan kebiasaan berdoa',
        application: 'Murid menyusun atau mempraktikkan doa sederhana sesuai materi dan tahap perkembangannya.'
      };
    }
    if (/lingkungan|alam/.test(normalized)) {
      return {
        value: 'tanggung jawab dan kepedulian terhadap ciptaan',
        application: 'Murid memilih tindakan nyata untuk merawat lingkungan rumah atau sekolah.'
      };
    }
    if (/gereja|sakramen|hierarki|kaum awam|pastoral/.test(normalized)) {
      return {
        value: 'persekutuan, pelayanan, dan tanggung jawab umat',
        application: 'Murid menghubungkan materi dengan satu bentuk pelayanan atau partisipasi yang sesuai konteks.'
      };
    }
    if (/adil|keadilan|martabat|persaudaraan|keberagaman|masyarakat|bangsa|hidup bersama/.test(normalized)) {
      return {
        value: 'keadilan, solidaritas, penghormatan terhadap martabat, dan tanggung jawab sosial',
        application: 'Murid merancang satu langkah yang adil, damai, dan menghargai sesama.'
      };
    }
    if (/perjanjian lama|tokoh|israel/.test(normalized)) {
      return {
        value: 'iman, kepercayaan kepada Allah, dan kesetiaan melakukan yang baik',
        application: 'Murid menyebut satu sikap iman dari kisah yang dipelajari dan cara menerapkannya.'
      };
    }
    if (/yesus|mesias|juruselamat|kerajaan allah|roh kudus|allah tritunggal/.test(normalized)) {
      return {
        value: 'iman, kasih, dan tanggapan terhadap karya Allah',
        application: 'Murid menghubungkan pesan tentang Yesus atau karya Allah dengan satu tindakan kasih.'
      };
    }
    if (/panggilan|masa depan|otonom|berkembang|kemampuan/.test(normalized)) {
      return {
        value: 'tanggung jawab, pengembangan karunia, dan pilihan yang baik',
        application: 'Murid menetapkan satu langkah belajar, tanggung jawab, atau pelayanan yang realistis.'
      };
    }
    return {
      value: 'iman, kasih, penghargaan terhadap sesama, dan tanggung jawab',
      application: 'Murid memilih satu tindakan sederhana untuk menghidupi nilai materi dalam keseharian.'
    };
  }

  function buildSingleUnitRppWordXml(rppSem, unit) {
    const grade = Number(state.activeClass);
    const idPeng = rppSem.identitasPengelola;
    const title = String(unit.judul || 'Unit Pembelajaran').replace(/^Bab\s+\d+:\s*/i, '');
    const chapterMatch = String(unit.judul || '').match(/^Bab\s+(\d+)/i);
    const chapter = chapterMatch ? chapterMatch[1] : String(unit.unitKe || 1);
    const scripture = getUnitScriptureReference(unit);
    const theme = getUnitTheme(title);
    const development = grade <= 2
      ? 'Murid kelas awal SD belajar secara konkret melalui cerita, contoh, pengulangan, gerak, dan suasana aman.'
      : grade <= 6
        ? 'Murid SD mampu membaca atau menyimak teks pendek, berbagi pengalaman, dan mulai memberi alasan sederhana.'
        : grade <= 9
          ? 'Murid remaja awal sedang membangun identitas dan membutuhkan dialog yang aman, empatik, serta berbasis alasan.'
          : 'Murid remaja akhir mampu menelaah sumber, menimbang sudut pandang, dan menghubungkan iman dengan persoalan nyata.';
    const model = grade <= 2
      ? 'Discovery Learning'
      : grade <= 6
        ? 'Problem-Based Learning'
        : grade <= 9
          ? 'Inquiry Learning'
          : 'Problem-Based Learning';
    const method = grade <= 2
      ? 'Cerita bergambar, pengamatan, tanya jawab singkat, permainan peran, dan karya sederhana.'
      : grade <= 6
        ? 'Membaca terarah, diskusi kelompok, peta gagasan, karya kolaboratif, dan aksi nyata.'
        : grade <= 9
          ? 'Telaah Kitab Suci, studi kasus, diskusi terstruktur, presentasi, dan refleksi.'
          : 'Inkuiri, analisis kasus, dialog kritis, presentasi berbasis sumber, dan rancangan aksi.';
    const minutes = grade <= 6 ? 70 : grade <= 9 ? 80 : 90;
    const lessonBlock = grade <= 6 ? 35 : grade <= 9 ? 40 : 45;
    const openingMinutes = grade >= 10 ? 15 : 10;
    const closingMinutes = grade >= 10 ? 15 : 10;
    const coreMinutes = minutes - openingMinutes - closingMinutes;
    const stepMinutes = grade <= 6 ? [8, 7, 15, 12, 8] : [10, 10, 18, 14, 8];
    const unitIdentifikasi = unit.identifikasi || {};
    const unitDesign = unit.desainPembelajaran || {};
    const experience = unit.pengalamanBelajar || {};
    const assessment = unit.asesmen || {};
    const school = idPeng.satuanPendidikan &&
      !/nama satuan pendidikan/i.test(idPeng.satuanPendidikan)
      ? idPeng.satuanPendidikan
      : (grade <= 6 ? 'SD Katolik (diisi sesuai sekolah)' : grade <= 9 ? 'SMP Katolik (diisi sesuai sekolah)' : 'SMA/SMK Katolik (diisi sesuai sekolah)');
    const objective = unit.tujuanPembelajaran ||
      'Peserta didik memahami materi "' + title + '", menghubungkannya dengan iman Katolik, dan menunjukkan satu tindakan nyata.';
    const questions = grade <= 2
      ? [
        'Apa yang kamu lihat atau dengar dari materi "' + title + '"?',
        'Apa pesan dari bacaan Kitab Suci ' + scripture + '?',
        'Bagaimana kita dapat melakukan hal baik yang dipelajari di rumah atau sekolah?',
        'Apa satu tindakan yang akan kamu coba?'
      ]
      : [
        'Apa gagasan utama materi "' + title + '"?',
        'Bagaimana perikop ' + scripture + ' menerangi materi tersebut?',
        'Situasi nyata apa yang berkaitan dengan nilai yang dipelajari?',
        'Tindakan apa yang dapat dilakukan dan mengapa tindakan itu sesuai dengan iman Katolik?'
      ];
    const reflectionRows = [
      'Saya dapat menjelaskan gagasan utama materi "' + title + '".',
      'Saya dapat menyebutkan pesan dari perikop ' + scripture + '.',
      'Saya dapat menghubungkan materi dengan kehidupan sehari-hari.',
      'Saya mendengarkan dan menghargai pendapat orang lain.',
      'Saya memilih satu tindakan nyata untuk menghidupi nilai yang dipelajari.'
    ];
    const testQuestions = [
      'Jelaskan gagasan utama materi "' + title + '".',
      'Apa pesan pokok perikop ' + scripture + ' yang dipelajari?',
      'Berikan satu contoh penerapan nilai materi ini di rumah, sekolah, Gereja, atau masyarakat.',
      'Tindakan nyata apa yang akan kamu lakukan setelah pembelajaran?'
    ];
    const paragraphs = [];
    const heading = function (text) {
      paragraphs.push(wordParagraph(text, { bold: true, size: 26, color: '1B365D', keepNext: true, spaceAfter: 150 }));
    };
    const bullet = function (text) {
      paragraphs.push(wordParagraph('• ' + text));
    };
    const keyValueRows = function (rows) {
      return wordTable(rows.map(function (row) {
        return [{ text: row[0], header: true }, { text: row[1] }];
      }));
    };
    const termName = state.activeSemester === '1' ? 'Ganjil' : 'Genap';
    const profileDimensions = [
      ['Beriman, Bertakwa kepada Tuhan YME, & Berakhlak Mulia', 'Menanggapi Sabda Allah dengan syukur dan mewujudkan nilai ' + theme.value + '.'],
      ['Bernalar Kritis', 'Mengidentifikasi gagasan utama, memahami sumber, dan menghubungkan materi dengan contoh yang sesuai.'],
      ['Gotong Royong / Kolaborasi', 'Berbagi peran, menyimak, dan menyelesaikan kegiatan bersama dengan saling menghargai.'],
      ['Komunikasi / Kreativitas / Mandiri', 'Menyampaikan pemahaman melalui lisan, tulisan, karya, atau refleksi serta memilih tindak lanjut yang realistis.']
    ];

    paragraphs.push(wordParagraph('RENCANA PELAKSANAAN PEMBELAJARAN (RPP)', {
      bold: true, size: 30, color: '1B365D', alignment: 'center', keepNext: true, spaceAfter: 100
    }));
    paragraphs.push(wordParagraph('PEMBELAJARAN MENDALAM (DEEP LEARNING)', {
      bold: true, size: 24, alignment: 'center', keepNext: true
    }));
    paragraphs.push(wordParagraph(title.toUpperCase(), {
      bold: true, size: 28, color: '1B365D', alignment: 'center', keepNext: true
    }));
    paragraphs.push(wordParagraph(
      'Bab ' + chapter + ' • Kelas ' + state.activeClass + ' • Semester ' + termName,
      { alignment: 'center', spaceAfter: 240 }
    ));

    heading('A. IDENTITAS RENCANA PEMBELAJARAN');
    paragraphs.push(wordTable([
      [{ text: 'Komponen', header: true }, { text: 'Keterangan', header: true }],
      [{ text: 'Nama Penyusun', header: true }, { text: idPeng.penyusun || 'Guru Pendidikan Agama Katolik' }],
      [{ text: 'Nama Sekolah', header: true }, { text: school }],
      [{ text: 'Fase / Kelas / Semester', header: true }, { text: rppSem.faseKelasSemester + ' (' + termName + ')' }],
      [{ text: 'Mata Pelajaran', header: true }, { text: 'Pendidikan Agama Katolik dan Budi Pekerti' }],
      [{ text: 'Elemen / Pokok Bahasan', header: true }, { text: getUnitElement(title) + ' / ' + title }],
      [{ text: 'Materi Utama', header: true }, { text: 'Bab ' + chapter + ': ' + title }],
      [{ text: 'Pendekatan / Model', header: true }, { text: 'Deep Learning (Mindful, Meaningful, Joyful) / ' + model }],
      [{ text: 'Alokasi Waktu', header: true }, { text: '1 pertemuan (2 × ' + lessonBlock + ' menit = ' + minutes + ' menit)' }]
    ]));

    heading('B. KESIAPAN MURID (Diferensiasi & Profil Belajar)');
    bullet('Pengetahuan Awal: ' + (unitIdentifikasi.kesiapan || 'Guru menggali pengalaman dan pemahaman awal murid tentang materi.'));
    bullet('Pemahaman Awal: Murid mungkin telah mengenal sebagian gagasan "' + title + '"; guru menelusuri pemahaman dan pertanyaan yang masih perlu didalami.');
    bullet('Minat Belajar: Cerita, contoh nyata, dialog, dan kegiatan berkarya yang sesuai tahap perkembangan.');
    bullet('Latar Belakang Perkembangan Murid: ' + development);
    bullet('Diferensiasi Visual: Gambar, peta gagasan, infografik, atau media yang sesuai usia dan akses belajar.');
    bullet('Diferensiasi Auditori: ' + (grade <= 6 ? 'Cerita, lagu rohani, tanya jawab, dan pembacaan Kitab Suci terbimbing.' : 'Diskusi, sharing pengalaman, telaah Kitab Suci, dan presentasi.'));
    bullet('Diferensiasi Kinestetik: ' + (grade <= 6 ? 'Permainan peran, gerak, simulasi, atau karya sederhana.' : 'Studi kasus, simulasi, perancangan proyek, atau aksi kolaboratif.'));
    bullet('Kebutuhan Diferensiasi: Sediakan instruksi bertahap dan pilihan respons lisan, tertulis, visual, atau praktik; jaga ruang belajar aman dan tidak memaksa murid membuka pengalaman sensitif.');

    heading('C. KARAKTERISTIK MATERI');
    bullet('Pengetahuan Utama: ' + (unitIdentifikasi.karakteristik || 'Pendalaman materi "' + title + '" melalui buku ajar dan sumber iman yang sesuai.'));
    bullet('Tujuan / Pokok Ajaran: ' + objective);
    bullet('Konsep Peran / Nilai Iman: ' + theme.value + '.');
    bullet('Relevansi Nyata: ' + theme.application);

    heading('D. IDENTIFIKASI DIMENSI PROFIL PELAJAR PANCASILA');
    profileDimensions.forEach(function (item, index) {
      paragraphs.push(wordParagraph((index + 1) + '. ' + item[0] + ': ' + item[1]));
    });

    heading('E. DESAIN PEMBELAJARAN MENDALAM');
    bullet('Tujuan Pembelajaran: ' + objective);
    bullet('Indikator Ketercapaian Tujuan Pembelajaran (IKTP): murid mampu (1) menjelaskan gagasan utama materi; (2) menyebutkan pesan perikop ' + scripture + '; (3) memberi contoh penerapan; (4) menyampaikan satu tindakan nyata; dan (5) berpartisipasi dengan menghargai orang lain.');
    bullet('Metode Pembelajaran: ' + method);
    bullet('Model Pembelajaran: ' + model + ', dipadukan dengan pendekatan kateketik dan pedagogi reflektif—pengalaman, pendalaman Sabda, tanggapan iman, dan tindakan.');
    bullet('Mindful Learning: Doa/hening singkat, menyimak dengan penuh perhatian, dan mengenali pemahaman serta respons diri.');
    bullet('Meaningful Learning: Menghubungkan materi, perikop ' + scripture + ', dan situasi nyata murid.');
    bullet('Joyful Learning: Kegiatan interaktif, pilihan cara berekspresi, kerja kelompok, dan apresiasi yang menguatkan.');
    bullet('Kemitraan Pembelajaran Interdisipliner: ' + (unitIdentifikasi.lintasDisiplin || 'Bahasa Indonesia, Pendidikan Pancasila, dan Seni/IPAS atau mata pelajaran terkait sesuai topik.') + ' Keluarga/wali dan komunitas Gereja dapat mendukung percakapan atau aksi sesuai konteks.');

    heading('F. LANGKAH-LANGKAH PEMBELAJARAN');
    paragraphs.push(wordParagraph('1. Kegiatan Awal (' + openingMinutes + ' Menit) — Mindful & Joyful Learning', { bold: true }));
    bullet('Guru menyapa, mengecek kesiapan murid, dan memimpin doa pembuka.');
    bullet('Guru mengajak murid melakukan hening atau ice breaking/lagu rohani singkat yang sesuai usia.');
    bullet('Apersepsi menghubungkan pengalaman awal dengan materi "' + title + '"; guru mengajukan dua pertanyaan pemantik.');
    bullet('Guru menyampaikan tujuan dan manfaat pembelajaran dengan bahasa yang sesuai kelas.');
    paragraphs.push(wordParagraph('2. Kegiatan Inti (' + coreMinutes + ' Menit) — ' + model + ' & Deep Learning', { bold: true }));
    paragraphs.push(wordParagraph('Sintak 1 — Orientasi Masalah / Pengamatan (Memahami) (' + stepMinutes[0] + ' menit)', { bold: true }));
    bullet('Guru menyajikan pengalaman, gambar, kutipan, atau situasi terkait "' + title + '". Murid mengamati dan menyampaikan hal yang telah diketahui atau ingin ditanyakan.');
    paragraphs.push(wordParagraph('Sintak 2 — Pengorganisasian Belajar (Memahami) (' + stepMinutes[1] + ' menit)', { bold: true }));
    bullet('Guru membagi tugas/pasangan dan membimbing pembacaan ' + scripture + '. Gunakan teks Kitab Suci sesuai konteks serta penjelasan yang tepat usia.');
    bullet('Pendalaman materi: ' + (experience.memahami || 'Murid membaca materi dan mencatat gagasan penting dengan bimbingan guru.'));
    paragraphs.push(wordParagraph('Sintak 3 — Investigasi Mandiri dan Kelompok / Pendalaman Iman (Mengaplikasi) (' + stepMinutes[2] + ' menit)', { bold: true }));
    bullet('Murid menelaah materi dan sumber, berdialog, lalu merumuskan jawaban dengan dukungan guru sesuai kebutuhan.');
    questions.forEach(function (question) { bullet(question); });
    paragraphs.push(wordParagraph('Sintak 4 — Pengembangan & Presentasi Hasil / Karya (Menganalisis & Mengevaluasi) (' + stepMinutes[3] + ' menit)', { bold: true }));
    bullet('Murid mengembangkan peta gagasan, karya, respons kasus, atau rancangan aksi. Kegiatan aplikasi: ' + (experience.mengaplikasi || theme.application));
    bullet('Murid menyampaikan hasil secara lisan, tertulis, atau melalui karya; teman memberi tanggapan santun.');
    paragraphs.push(wordParagraph('Sintak 5 — Refleksi (Reflecting) (' + stepMinutes[4] + ' menit)', { bold: true }));
    bullet('Guru meneguhkan pesan iman dan mengajak murid merefleksikan pemahaman, perasaan, serta satu komitmen. Refleksi: ' + (experience.merefleksi || 'Apa pesan iman yang dipahami dan bagaimana menghidupinya?'));
    paragraphs.push(wordParagraph('3. Kegiatan Penutup (' + closingMinutes + ' Menit) — Evaluasi & Aksi Nyata', { bold: true }));
    bullet('Guru memberi apresiasi dan umpan balik positif berdasarkan bukti belajar.');
    bullet('Guru dan murid merangkum gagasan utama serta nilai iman.');
    bullet('Tugas Mandiri (Aksi Nyata): ' + theme.application);
    bullet('Doa penutup dan salam.');

    heading('G. ASESMEN PEMBELAJARAN');
    bullet('Assessment as Learning: Jurnal refleksi diri pada Lampiran 1; murid menilai pemahaman dan komitmen, bukan kesalehan pribadi.');
    bullet('Assessment for Learning: Observasi diskusi, partisipasi, tanggung jawab, dan presentasi/karya. Acuan asesmen proses: ' + (assessment.proses || 'Catat bukti belajar dan berikan umpan balik formatif.'));
    bullet('Assessment of Learning: Tes tertulis/lisan sesuai usia atau unjuk kerja. Acuan asesmen akhir: ' + (assessment.akhir || 'Ukur pemahaman, penerapan, dan refleksi murid.'));
    testQuestions.forEach(function (question, index) { bullet((index + 1) + '. ' + question); });

    heading('LAMPIRAN 1: RUBRIK DAN INSTRUMEN ASESMEN');
    paragraphs.push(wordParagraph('A. Jurnal Refleksi Diri Murid (Self-Assessment)', { bold: true, keepNext: true }));
    paragraphs.push(wordParagraph('Petunjuk: beri tanda centang pada satu pilihan yang paling sesuai. Guru dapat membacakan pernyataan.'));
    const reflectionTable = [[
      { text: 'Pernyataan Refleksi Diri', header: true },
      { text: 'Belum Memahami (1)', header: true },
      { text: 'Mulai Memahami (2)', header: true },
      { text: 'Sangat Memahami (3)', header: true }
    ]];
    reflectionRows.forEach(function (statement) {
      reflectionTable.push([
        { text: statement },
        { text: '[   ]' },
        { text: '[   ]' },
        { text: '[   ]' }
      ]);
    });
    paragraphs.push(wordTable(reflectionTable, [5000, 1667, 1667, 1666]));
    paragraphs.push(wordParagraph('B. Rubrik Observasi Diskusi dan Presentasi/Aktivitas Kelompok', { bold: true, keepNext: true }));
    paragraphs.push(wordTable([
      [
        { text: 'Aspek Penilaian', header: true },
        { text: 'Skor 1 (Kurang)', header: true },
        { text: 'Skor 2 (Cukup)', header: true },
        { text: 'Skor 3 (Baik)', header: true },
        { text: 'Skor 4 (Sangat Baik)', header: true }
      ],
      [
        { text: 'Kerja Sama Kelompok' },
        { text: 'Belum terlibat; perlu pendampingan intensif.' },
        { text: 'Terlibat setelah beberapa kali diarahkan.' },
        { text: 'Bekerja sama dan menghargai giliran.' },
        { text: 'Aktif membantu dan memberi ruang kepada anggota lain.' }
      ],
      [
        { text: 'Komunikasi Presentasi' },
        { text: 'Gagasan belum tersampaikan meski sudah dibantu.' },
        { text: 'Menyampaikan sebagian gagasan dengan bantuan.' },
        { text: 'Menyampaikan gagasan utama dengan cukup jelas.' },
        { text: 'Menyampaikan gagasan dengan jelas dan menanggapi secara santun.' }
      ],
      [
        { text: 'Tanggung Jawab Tugas' },
        { text: 'Tugas belum dimulai dan perlu pendampingan intensif.' },
        { text: 'Menyelesaikan sebagian tugas dengan pengingat.' },
        { text: 'Menyelesaikan tugas sesuai peran dan arahan.' },
        { text: 'Tekun menyelesaikan tugas dan menjaga mutu karya.' }
      ]
    ], [1800, 2050, 2050, 2050, 2050]));

    heading('LAMPIRAN 2: BAHAN AJAR RINGKAS (Materi Kelas ' + state.activeClass + ')');
    const materialSummary = [
      'Pokok materi: ' + title + '. ' + objective,
      'Kitab Suci: ' + scripture + '. Guru membaca perikop dalam konteksnya dan menjelaskan istilah sesuai usia.',
      'Pokok nilai iman: ' + theme.value + '.',
      'Relevansi dan aksi nyata: ' + theme.application
    ];
    if (rppSem.regulasi && rppSem.regulasi.length > 0) {
      materialSummary.push('Rujukan pembelajaran: ' + rppSem.regulasi[0]);
    }
    materialSummary.forEach(function (item, index) {
      paragraphs.push(wordParagraph((index + 1) + '. ' + item));
    });

    const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      '<w:body>' + paragraphs.join('') +
      '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>' +
      '<w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720" w:header="360" w:footer="360" w:gutter="0"/>' +
      '</w:sectPr></w:body></w:document>';
    return xml;
  }

  function crc32(bytes) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i += 1) {
      crc ^= bytes[i];
      for (let bit = 0; bit < 8; bit += 1) {
        crc = (crc >>> 1) ^ ((crc & 1) ? 0xEDB88320 : 0);
      }
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function buildDocxBlob(documentXml) {
    const encoder = new TextEncoder();
    const files = [
      {
        name: '[Content_Types].xml',
        content: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
          '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
          '<Default Extension="xml" ContentType="application/xml"/>' +
          '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
          '</Types>'
      },
      {
        name: '_rels/.rels',
        content: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
          '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
          '</Relationships>'
      },
      { name: 'word/document.xml', content: documentXml }
    ];
    const localParts = [];
    const centralParts = [];
    let localOffset = 0;

    files.forEach(function (file) {
      const nameBytes = encoder.encode(file.name);
      const dataBytes = encoder.encode(file.content);
      const checksum = crc32(dataBytes);
      const localHeader = new Uint8Array(30 + nameBytes.length);
      const localView = new DataView(localHeader.buffer);
      localView.setUint32(0, 0x04034B50, true);
      localView.setUint16(4, 20, true);
      localView.setUint16(6, 0x0800, true);
      localView.setUint16(8, 0, true);
      localView.setUint16(10, 0, true);
      localView.setUint16(12, 0x0021, true);
      localView.setUint32(14, checksum, true);
      localView.setUint32(18, dataBytes.length, true);
      localView.setUint32(22, dataBytes.length, true);
      localView.setUint16(26, nameBytes.length, true);
      localView.setUint16(28, 0, true);
      localHeader.set(nameBytes, 30);
      localParts.push(localHeader, dataBytes);

      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const centralView = new DataView(centralHeader.buffer);
      centralView.setUint32(0, 0x02014B50, true);
      centralView.setUint16(4, 20, true);
      centralView.setUint16(6, 20, true);
      centralView.setUint16(8, 0x0800, true);
      centralView.setUint16(10, 0, true);
      centralView.setUint16(12, 0, true);
      centralView.setUint16(14, 0x0021, true);
      centralView.setUint32(16, checksum, true);
      centralView.setUint32(20, dataBytes.length, true);
      centralView.setUint32(24, dataBytes.length, true);
      centralView.setUint16(28, nameBytes.length, true);
      centralView.setUint16(30, 0, true);
      centralView.setUint16(32, 0, true);
      centralView.setUint16(34, 0, true);
      centralView.setUint16(36, 0, true);
      centralView.setUint32(38, 0, true);
      centralView.setUint32(42, localOffset, true);
      centralHeader.set(nameBytes, 46);
      centralParts.push(centralHeader);
      localOffset += localHeader.length + dataBytes.length;
    });

    const centralSize = centralParts.reduce(function (sum, part) { return sum + part.length; }, 0);
    const endRecord = new Uint8Array(22);
    const endView = new DataView(endRecord.buffer);
    endView.setUint32(0, 0x06054B50, true);
    endView.setUint16(4, 0, true);
    endView.setUint16(6, 0, true);
    endView.setUint16(8, files.length, true);
    endView.setUint16(10, files.length, true);
    endView.setUint32(12, centralSize, true);
    endView.setUint32(16, localOffset, true);
    endView.setUint16(20, 0, true);

    return new Blob(localParts.concat(centralParts, [endRecord]), {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    });
  }

  function triggerBlobDownload(content, mimeType, filename) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1200);
  }

  function handleDownloadRpp() {
    const rppSem = getActiveRpp();
    const filename = 'RPP-SabdaKelas-Kelas-' + state.activeClass + '-Semester-' + state.activeSemester + '.docx';
    const docx = buildDocxBlob(buildRppWordXml(rppSem));
    triggerBlobDownload(docx, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', filename);

    const banner = document.getElementById('download-status-banner');
    const msg = 'Berhasil mengunduh dokumen "' + filename + '" (lengkap semua unit & pengesahan).';
    if (banner) {
      banner.textContent = msg;
      banner.classList.remove('hidden');
    }
    showToast(msg, 'success');
  }

  function handleDownloadUnitRpp() {
    const rppSem = getActiveRpp();
    const units = rppSem.units || [];
    const unitIndex = state.activeUnitIndexByPlan[activePlanKey()] || 0;
    const unit = units[unitIndex];
    if (!unit) {
      showToast('Belum ada materi untuk dibuatkan RPP pada pilihan kelas dan semester ini.', 'error');
      return;
    }

    const safeTitle = String(unit.judul || 'materi')
      .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '-')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
    const filename = 'RPP-SabdaKelas-Kelas-' + state.activeClass +
      '-Semester-' + state.activeSemester + '-' + safeTitle + '.docx';
    const docx = buildDocxBlob(buildSingleUnitRppWordXml(rppSem, unit));
    triggerBlobDownload(docx, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', filename);

    const banner = document.getElementById('download-status-banner');
    const msg = 'Berhasil mengunduh RPP untuk "' + unit.judul + '" (' +
      rppSem.faseKelasSemester + ', Semester ' + (state.activeSemester === '1' ? 'Ganjil' : 'Genap') + ').';
    if (banner) {
      banner.textContent = msg;
      banner.classList.remove('hidden');
    }
    showToast(msg, 'success');
  }

  /* ========================================================================
     Parser Impor RPP (JSON Semester, JSON Legacy, Teks / Markdown Multi-Unit)
     ======================================================================== */
  function parseLabeledSections(rawText, keyMap) {
    const lines = String(rawText || '').replace(/\r\n/g, '\n').split('\n');
    const parsed = {};
    let currentKey = null;

    lines.forEach(function (rawLine) {
      const cleanedHeading = rawLine.replace(/^#+\s*/, '').replace(/\*\*/g, '').trim();
      const match = cleanedHeading.match(/^([A-Za-z0-9\s/().&-]{2,50})\s*:\s*(.*)$/);
      if (match) {
        const normalizedLabel = match[1].trim().toLowerCase();
        if (keyMap[normalizedLabel]) {
          currentKey = keyMap[normalizedLabel];
          const inlineVal = match[2].trim();
          parsed[currentKey] = inlineVal ? inlineVal : '';
          return;
        }
      }
      if (currentKey) {
        parsed[currentKey] = parsed[currentKey] ? parsed[currentKey] + '\n' + rawLine : rawLine;
      }
    });

    Object.keys(parsed).forEach(function (k) {
      parsed[k] = parsed[k].trim();
    });
    return parsed;
  }

  function parseRppTextToSemester(text, currentSem) {
    const updated = deepClone(currentSem);
    const lines = String(text || '').replace(/\r\n/g, '\n').split('\n');

    // Parse header info + multi-unit blocks separated by "Unit X:" / "## Unit X"
    let activeUnit = null;
    const parsedUnits = [];
    let currentField = null;

    const headerKeyMap = {
      jenjang: 'jenjang',
      'fase / kelas / semester': 'faseKelasSemester',
      'fase/kelas/semester': 'faseKelasSemester',
      'tahun pelajaran': 'tahunPelajaran',
      'alokasi semester': 'alokasiSemester',
      'alokasi waktu semester': 'alokasiSemester',
      penyusun: 'penyusun',
      nip: 'nip',
      status: 'status',
      'satuan pendidikan': 'satuanPendidikan',
      'unit kerja': 'satuanPendidikan',
      kontak: 'kontak',
      'kolaborator ai': 'kolaboratorAI',
      regulasi: 'regulasi',
      'capaian pembelajaran': 'capaianPembelajaran',
      cp: 'capaianPembelajaran',
      'dimensi profil lulusan': 'dimensiProfilLulusan',
      kktp: 'kktp',
      'refleksi guru': 'refleksiGuru',
      'umpan balik murid': 'umpanBalikMurid',
      supervisi: 'supervisi',
      'tempat & tanggal': 'tempatTanggal',
      'tempat tanggal': 'tempatTanggal',
      'kepala sekolah': 'kepalaSekolah',
      'nip kepala sekolah': 'nipKepalaSekolah'
    };

    const unitKeyMap = {
      alokasi: 'alokasi',
      'alokasi waktu': 'alokasi',
      'tujuan pembelajaran': 'tujuanPembelajaran',
      tujuan: 'tujuanPembelajaran',
      kesiapan: 'kesiapan',
      karakteristik: 'karakteristik',
      'lintas disiplin': 'lintasDisiplin',
      'tujuan desain': 'desainTujuan',
      pedagogis: 'pedagogis',
      'praktik pedagogis': 'pedagogis',
      kemitraan: 'kemitraan',
      awal: 'awal',
      'kegiatan awal': 'awal',
      memahami: 'memahami',
      mengaplikasi: 'mengaplikasi',
      merefleksi: 'merefleksi',
      penutup: 'penutup',
      'kegiatan penutup': 'penutup',
      'asesmen awal': 'asesmenAwal',
      'asesmen proses': 'asesmenProses',
      'asesmen akhir': 'asesmenAkhir',
      asesmen: 'asesmenAkhir'
    };

    const headerValues = {};
    let recognizedCount = 0;

    function assignField(targetObj, fieldName, val) {
      if (!val) return;
      targetObj[fieldName] = targetObj[fieldName] ? targetObj[fieldName] + '\n' + val : val;
    }

    lines.forEach(function (rawLine) {
      const cleaned = rawLine.replace(/^#+\s*/, '').replace(/\*\*/g, '').trim();
      const unitMatch = cleaned.match(/^unit\s+(\d+)\s*[:-]\s*(.+)$/i);
      if (unitMatch) {
        activeUnit = {
          unitKe: Number(unitMatch[1]),
          judul: unitMatch[2].trim(),
          alokasi: '3 Pertemuan / 9 JP',
          tujuanPembelajaran: '',
          kesiapan: '',
          karakteristik: '',
          lintasDisiplin: '',
          desainTujuan: '',
          pedagogis: '',
          kemitraan: '',
          awal: '',
          memahami: '',
          mengaplikasi: '',
          merefleksi: '',
          penutup: '',
          asesmenAwal: '',
          asesmenProses: '',
          asesmenAkhir: ''
        };
        parsedUnits.push(activeUnit);
        currentField = null;
        recognizedCount += 1;
        return;
      }

      const labelMatch = cleaned.match(/^([A-Za-z0-9\s/().&-]{2,48})\s*:\s*(.*)$/);
      if (labelMatch) {
        const keyLabel = labelMatch[1].trim().toLowerCase();
        const rest = labelMatch[2].trim();

        if (activeUnit && unitKeyMap[keyLabel]) {
          currentField = { scope: 'unit', key: unitKeyMap[keyLabel] };
          activeUnit[currentField.key] = rest;
          recognizedCount += 1;
          return;
        }
        if (headerKeyMap[keyLabel]) {
          activeUnit = null;
          currentField = { scope: 'header', key: headerKeyMap[keyLabel] };
          headerValues[currentField.key] = rest;
          recognizedCount += 1;
          return;
        }
        if (!activeUnit && (keyLabel === 'topik' || keyLabel === 'judul' || unitKeyMap[keyLabel])) {
          activeUnit = {
            unitKe: parsedUnits.length + 1,
            judul: (keyLabel === 'topik' || keyLabel === 'judul') ? (rest || 'Unit Pembelajaran 1') : currentSem.units[0] ? currentSem.units[0].judul : 'Unit 1',
            alokasi: '3 Pertemuan / 9 JP',
            tujuanPembelajaran: '',
            kesiapan: '',
            karakteristik: '',
            lintasDisiplin: '',
            desainTujuan: '',
            pedagogis: '',
            kemitraan: '',
            awal: '',
            memahami: '',
            mengaplikasi: '',
            merefleksi: '',
            penutup: '',
            asesmenAwal: '',
            asesmenProses: '',
            asesmenAkhir: ''
          };
          parsedUnits.push(activeUnit);
          recognizedCount += 1;
          if (unitKeyMap[keyLabel]) {
            currentField = { scope: 'unit', key: unitKeyMap[keyLabel] };
            activeUnit[currentField.key] = rest;
          } else {
            currentField = null;
          }
          return;
        }
      }

      if (currentField) {
        if (currentField.scope === 'unit' && activeUnit) {
          assignField(activeUnit, currentField.key, rawLine);
        } else if (currentField.scope === 'header') {
          assignField(headerValues, currentField.key, rawLine);
        }
      }
    });

    if (recognizedCount === 0) {
      throw new Error('Format teks tidak dikenali. Gunakan JSON RPP atau label seperti "Unit 1: Judul", "Tujuan Pembelajaran:", "Memahami:", dll.');
    }

    if (headerValues.jenjang) updated.jenjang = headerValues.jenjang;
    if (headerValues.faseKelasSemester) updated.faseKelasSemester = headerValues.faseKelasSemester;
    if (headerValues.tahunPelajaran) updated.tahunPelajaran = headerValues.tahunPelajaran;
    if (headerValues.alokasiSemester) updated.alokasiSemester = headerValues.alokasiSemester;
    if (headerValues.penyusun) updated.identitasPengelola.penyusun = headerValues.penyusun;
    if (headerValues.nip) updated.identitasPengelola.nip = headerValues.nip;
    if (headerValues.status) updated.identitasPengelola.status = headerValues.status;
    if (headerValues.satuanPendidikan) updated.identitasPengelola.satuanPendidikan = headerValues.satuanPendidikan;
    if (headerValues.kontak) updated.identitasPengelola.kontak = headerValues.kontak;
    if (headerValues.kolaboratorAI) updated.identitasPengelola.kolaboratorAI = headerValues.kolaboratorAI;

    if (headerValues.regulasi) {
      updated.regulasi = headerValues.regulasi.split('\n').map(function (s) { return s.replace(/^[-*•\d.)\s]+/, '').trim(); }).filter(Boolean);
    }
    if (headerValues.capaianPembelajaran) {
      updated.capaianPembelajaran = headerValues.capaianPembelajaran.split('\n').map(function (s) { return s.replace(/^[-*•\d.)\s]+/, '').trim(); }).filter(Boolean);
    }
    if (headerValues.dimensiProfilLulusan) {
      updated.dimensiProfilLulusan = headerValues.dimensiProfilLulusan.split('\n').map(function (s) { return s.replace(/^[-*•\d.)\s]+/, '').trim(); }).filter(Boolean);
    }
    if (headerValues.kktp) {
      updated.kktp = headerValues.kktp.split('\n').map(function (s) { return s.replace(/^[-*•\d.)\s]+/, '').trim(); }).filter(Boolean);
    }
    if (headerValues.refleksiGuru) updated.penilaianProses.refleksiGuru = headerValues.refleksiGuru;
    if (headerValues.umpanBalikMurid) updated.penilaianProses.umpanBalikMurid = headerValues.umpanBalikMurid;
    if (headerValues.supervisi) updated.penilaianProses.supervisi = headerValues.supervisi;
    if (headerValues.tempatTanggal) updated.pengesahan.tempatTanggal = headerValues.tempatTanggal;
    if (headerValues.kepalaSekolah) updated.pengesahan.kepalaSekolah = headerValues.kepalaSekolah;
    if (headerValues.nipKepalaSekolah) updated.pengesahan.nipKepalaSekolah = headerValues.nipKepalaSekolah;

    if (parsedUnits.length > 0) {
      updated.units = parsedUnits.map(function (pu, idx) {
        return {
          unitKe: idx + 1,
          judul: pu.judul.trim(),
          alokasi: pu.alokasi.trim() || '3 Pertemuan / 9 JP',
          tujuanPembelajaran: pu.tujuanPembelajaran.trim(),
          identifikasi: {
            kesiapan: pu.kesiapan.trim(),
            karakteristik: pu.karakteristik.trim(),
            lintasDisiplin: pu.lintasDisiplin.trim()
          },
          desainPembelajaran: {
            tujuan: pu.desainTujuan.trim(),
            pedagogis: pu.pedagogis.trim(),
            kemitraan: pu.kemitraan.trim()
          },
          pengalamanBelajar: {
            awal: pu.awal.trim(),
            memahami: pu.memahami.trim(),
            mengaplikasi: pu.mengaplikasi.trim(),
            merefleksi: pu.merefleksi.trim(),
            penutup: pu.penutup.trim()
          },
          asesmen: {
            awal: pu.asesmenAwal.trim(),
            proses: pu.asesmenProses.trim(),
            akhir: pu.asesmenAkhir.trim()
          }
        };
      });
    }

    return updated;
  }

  function parseImportedRppToSemester(rawText, filename) {
    const trimmed = String(rawText || '').trim();
    if (!trimmed) {
      throw new Error('Isi berkas atau teks yang ditempel masih kosong.');
    }

    const currentSem = getAdminRpp();
    const lower = (filename || '').toLowerCase();

    if (lower.endsWith('.json') || trimmed.startsWith('{')) {
      const obj = JSON.parse(trimmed);
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
        throw new Error('Format JSON RPP harus berupa objek.');
      }

      if (obj.rppSemester && typeof obj.rppSemester === 'object') {
        return normalizeRppSemester(obj.rppSemester, currentSem, null).rppSemester;
      }

      if (Array.isArray(obj.units) || obj.faseKelasSemester || obj.identitasPengelola) {
        return normalizeRppSemester(obj, currentSem, null).rppSemester;
      }

      // Legacy flat RPP JSON compatibility
      if (obj.topik || obj.tujuanPembelajaran || obj.langkahMemahami) {
        return migrateLegacyRppToSemester(obj, currentSem);
      }

      throw new Error('Struktur JSON RPP tidak dikenali. Gunakan objek {"rppSemester": {...}}.');
    }

    return parseRppTextToSemester(trimmed, currentSem);
  }

  function parseMaterialsFileContent(text, filename) {
    const lower = (filename || '').toLowerCase();
    if (lower.endsWith('.json') || text.trim().startsWith('{') || text.trim().startsWith('[')) {
      const raw = JSON.parse(text);
      const list = Array.isArray(raw) ? raw : [raw];
      return list
        .filter(function (item) {
          return item && typeof item.title === 'string' && item.title.trim() !== '';
        })
        .map(function (item) {
          return {
            id: generateId('mat'),
            title: item.title.trim(),
            points: Array.isArray(item.points)
              ? item.points.map(function (p) { return String(p).trim(); }).filter(Boolean)
              : String(item.points || '').split('\n').map(function (p) { return p.trim(); }).filter(Boolean),
            scriptureQuote: String(item.scriptureQuote || '').trim(),
            scriptureSource: String(item.scriptureSource || '').trim(),
            realApplication: String(item.realApplication || '').trim()
          };
        });
    }

    const matKeyMap = {
      judul: 'title',
      'judul materi': 'title',
      poin: 'points',
      'poin utama': 'points',
      ringkasan: 'points',
      kutipan: 'scriptureQuote',
      'kutipan kitab suci': 'scriptureQuote',
      sumber: 'scriptureSource',
      ayat: 'scriptureSource',
      aplikasi: 'realApplication',
      'aplikasi nyata': 'realApplication'
    };

    const parsed = parseLabeledSections(text, matKeyMap);
    if (!parsed.title) {
      throw new Error('Berkas materi harus memuat bagian "Judul:" serta poin atau kutipan.');
    }

    const pointsArray = (parsed.points || '')
      .split('\n')
      .map(function (line) {
        return line.replace(/^[-*•\d.)\s]+/, '').trim();
      })
      .filter(Boolean);

    return [
      {
        id: generateId('mat'),
        title: parsed.title,
        points: pointsArray,
        scriptureQuote: parsed.scriptureQuote || '',
        scriptureSource: parsed.scriptureSource || '',
        realApplication: parsed.realApplication || ''
      }
    ];
  }

  /* ========================================================================
     Panel Admin: Render & Aksi CRUD (RPP Umum, Multi-Unit, Materi, Soal)
     ======================================================================== */
  function renderAdminTargetLabels() {
    const classRoman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][Number(state.adminTargetClass) - 1];
    document.querySelectorAll('.admin-level-badge').forEach(function (el) {
      el.textContent = state.adminTargetLevel + ' • Kelas ' + classRoman + ' • Semester ' + state.adminTargetSemester;
    });
  }

  function populateAdminRppGeneralForm() {
    const rppSem = getAdminRpp();
    const idPeng = rppSem.identitasPengelola;

    document.getElementById('rpp-input-jenjang').value = rppSem.jenjang;
    document.getElementById('rpp-input-fase-semester').value = rppSem.faseKelasSemester;
    document.getElementById('rpp-input-tahun').value = rppSem.tahunPelajaran;
    document.getElementById('rpp-input-alokasi-semester').value = rppSem.alokasiSemester;

    document.getElementById('rpp-input-penyusun').value = idPeng.penyusun;
    document.getElementById('rpp-input-nip').value = idPeng.nip;
    document.getElementById('rpp-input-status').value = idPeng.status;
    document.getElementById('rpp-input-unit').value = idPeng.satuanPendidikan;
    document.getElementById('rpp-input-kontak').value = idPeng.kontak;
    document.getElementById('rpp-input-kolaborator').value = idPeng.kolaboratorAI;

    document.getElementById('rpp-input-regulasi').value = (rppSem.regulasi || []).join('\n');
    document.getElementById('rpp-input-dimensi').value = (rppSem.dimensiProfilLulusan || []).join('\n');
    document.getElementById('rpp-input-cp').value = (rppSem.capaianPembelajaran || []).join('\n');
    document.getElementById('rpp-input-kktp').value = (rppSem.kktp || []).join('\n');

    document.getElementById('rpp-input-refleksi-guru').value = rppSem.penilaianProses.refleksiGuru || '';
    document.getElementById('rpp-input-umpan-balik').value = rppSem.penilaianProses.umpanBalikMurid || '';
    document.getElementById('rpp-input-supervisi').value = rppSem.penilaianProses.supervisi || '';

    document.getElementById('rpp-input-tempat-tanggal').value = rppSem.pengesahan.tempatTanggal || '';
    document.getElementById('rpp-input-kepala-sekolah').value = rppSem.pengesahan.kepalaSekolah || '';
    document.getElementById('rpp-input-nip-kepala').value = rppSem.pengesahan.nipKepalaSekolah || '';
  }

  function resetUnitForm() {
    document.getElementById('unit-edit-index').value = '-1';
    document.getElementById('unit-input-judul').value = '';
    document.getElementById('unit-input-alokasi').value = '3 Pertemuan / 9 JP';
    document.getElementById('unit-input-tp').value = '';
    document.getElementById('unit-input-id-kesiapan').value = '';
    document.getElementById('unit-input-id-karakteristik').value = '';
    document.getElementById('unit-input-id-lintas').value = '';
    document.getElementById('unit-input-des-tujuan').value = '';
    document.getElementById('unit-input-des-pedagogis').value = '';
    document.getElementById('unit-input-des-kemitraan').value = '';
    document.getElementById('unit-input-peng-awal').value = '';
    document.getElementById('unit-input-peng-memahami').value = '';
    document.getElementById('unit-input-peng-mengaplikasi').value = '';
    document.getElementById('unit-input-peng-merefleksi').value = '';
    document.getElementById('unit-input-peng-penutup').value = '';
    document.getElementById('unit-input-as-awal').value = '';
    document.getElementById('unit-input-as-proses').value = '';
    document.getElementById('unit-input-as-akhir').value = '';
    document.getElementById('unit-form-heading').textContent = 'Tambah Unit Pembelajaran Baru';
    document.getElementById('unit-save-btn').textContent = 'Simpan Unit';
    document.getElementById('unit-cancel-edit-btn').classList.add('hidden');
  }

  function loadUnitIntoForm(index) {
    const units = getAdminRpp().units;
    const u = units[index];
    if (!u) return;

    document.getElementById('unit-edit-index').value = String(index);
    document.getElementById('unit-input-judul').value = u.judul;
    document.getElementById('unit-input-alokasi').value = u.alokasi;
    document.getElementById('unit-input-tp').value = u.tujuanPembelajaran || '';
    document.getElementById('unit-input-id-kesiapan').value = u.identifikasi.kesiapan || '';
    document.getElementById('unit-input-id-karakteristik').value = u.identifikasi.karakteristik || '';
    document.getElementById('unit-input-id-lintas').value = u.identifikasi.lintasDisiplin || '';
    document.getElementById('unit-input-des-tujuan').value = u.desainPembelajaran.tujuan || '';
    document.getElementById('unit-input-des-pedagogis').value = u.desainPembelajaran.pedagogis || '';
    document.getElementById('unit-input-des-kemitraan').value = u.desainPembelajaran.kemitraan || '';
    document.getElementById('unit-input-peng-awal').value = u.pengalamanBelajar.awal || '';
    document.getElementById('unit-input-peng-memahami').value = u.pengalamanBelajar.memahami || '';
    document.getElementById('unit-input-peng-mengaplikasi').value = u.pengalamanBelajar.mengaplikasi || '';
    document.getElementById('unit-input-peng-merefleksi').value = u.pengalamanBelajar.merefleksi || '';
    document.getElementById('unit-input-peng-penutup').value = u.pengalamanBelajar.penutup || '';
    document.getElementById('unit-input-as-awal').value = u.asesmen.awal || '';
    document.getElementById('unit-input-as-proses').value = u.asesmen.proses || '';
    document.getElementById('unit-input-as-akhir').value = u.asesmen.akhir || '';

    document.getElementById('unit-form-heading').textContent = 'Edit Unit ' + (u.unitKe || index + 1);
    document.getElementById('unit-save-btn').textContent = 'Perbarui Unit';
    document.getElementById('unit-cancel-edit-btn').classList.remove('hidden');
  }

  function renderAdminUnitList() {
    const container = document.getElementById('admin-unit-list');
    const units = getAdminRpp().units;
    document.getElementById('admin-unit-count-badge').textContent = String(units.length);

    if (!units || units.length === 0) {
      container.innerHTML =
        '<div class="empty-state"><h4>Belum Ada Unit</h4><p>Tambahkan Unit Pembelajaran menggunakan formulir di samping.</p></div>';
      return;
    }

    container.innerHTML = units
      .map(function (u, idx) {
        return (
          '<div class="admin-item-card">' +
          '<h4>Unit ' + escapeHtml(u.unitKe || idx + 1) + ': ' + escapeHtml(u.judul) + '</h4>' +
          '<p class="admin-item-meta">' + escapeHtml(u.alokasi) + '</p>' +
          '<div class="admin-item-actions">' +
          '<button type="button" class="btn btn-sm btn-outline edit-unit-btn" data-index="' + idx + '">Edit</button>' +
          '<button type="button" class="btn btn-sm btn-ghost move-unit-up-btn" data-index="' + idx + '"' + (idx === 0 ? ' disabled' : '') + ' aria-label="Geser unit ke atas">&uarr; Naik</button>' +
          '<button type="button" class="btn btn-sm btn-ghost move-unit-down-btn" data-index="' + idx + '"' + (idx === units.length - 1 ? ' disabled' : '') + ' aria-label="Geser unit ke bawah">&darr; Turun</button>' +
          '<button type="button" class="btn btn-sm btn-danger delete-unit-btn" data-index="' + idx + '">Hapus</button>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');

    container.querySelectorAll('.edit-unit-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        loadUnitIntoForm(Number(btn.getAttribute('data-index')));
      });
    });

    container.querySelectorAll('.move-unit-up-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const idx = Number(btn.getAttribute('data-index'));
        if (idx <= 0) return;
        const list = getAdminRpp().units;
        const temp = list[idx - 1];
        list[idx - 1] = list[idx];
        list[idx] = temp;
        list.forEach(function (u, i) { u.unitKe = i + 1; });
        saveAppData(state.data);
        renderAdminUnitList();
        renderPublicAll();
        showAdminAlert('Urutan Unit berhasil diperbarui.', 'success');
      });
    });

    container.querySelectorAll('.move-unit-down-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const idx = Number(btn.getAttribute('data-index'));
        const list = getAdminRpp().units;
        if (idx >= list.length - 1) return;
        const temp = list[idx + 1];
        list[idx + 1] = list[idx];
        list[idx] = temp;
        list.forEach(function (u, i) { u.unitKe = i + 1; });
        saveAppData(state.data);
        renderAdminUnitList();
        renderPublicAll();
        showAdminAlert('Urutan Unit berhasil diperbarui.', 'success');
      });
    });

    container.querySelectorAll('.delete-unit-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const idx = Number(btn.getAttribute('data-index'));
        const list = getAdminRpp().units;
        list.splice(idx, 1);
        list.forEach(function (u, i) { u.unitKe = i + 1; });
        if (Number(document.getElementById('unit-edit-index').value) === idx) {
          resetUnitForm();
        }
        saveAppData(state.data);
        renderAdminUnitList();
        renderPublicAll();
        const msg = 'Unit berhasil dihapus dari jenjang ' + state.adminTargetLevel + '.';
        showAdminAlert(msg, 'success');
        showToast(msg, 'success');
      });
    });
  }

  function resetMaterialForm() {
    document.getElementById('mat-input-id').value = '';
    document.getElementById('mat-input-title').value = '';
    document.getElementById('mat-input-points').value = '';
    document.getElementById('mat-input-quote').value = '';
    document.getElementById('mat-input-source').value = '';
    document.getElementById('mat-input-application').value = '';
    document.getElementById('material-form-heading').textContent = 'Tambah Materi Baru';
    document.getElementById('mat-save-btn').textContent = 'Simpan Materi';
    document.getElementById('mat-cancel-edit-btn').classList.add('hidden');
  }

  function renderAdminMaterialList() {
    const container = document.getElementById('admin-material-list');
    const materials = state.data.levels[state.adminTargetLevel].materials;

    if (!materials || materials.length === 0) {
      container.innerHTML =
        '<div class="empty-state"><h4>Belum Ada Materi</h4><p>Tambahkan materi melalui formulir di samping atau impor berkas.</p></div>';
      return;
    }

    container.innerHTML = materials
      .map(function (mat, idx) {
        return (
          '<div class="admin-item-card">' +
          '<h4>' + (idx + 1) + '. ' + escapeHtml(mat.title) + '</h4>' +
          '<p class="admin-item-meta">' +
          escapeHtml((mat.points ? mat.points.length : 0) + ' poin utama') +
          (mat.scriptureSource ? ' • ' + escapeHtml(mat.scriptureSource) : '') +
          '</p>' +
          '<div class="admin-item-actions">' +
          '<button type="button" class="btn btn-sm btn-outline edit-mat-btn" data-id="' + escapeHtml(mat.id) + '">Edit</button>' +
          '<button type="button" class="btn btn-sm btn-danger delete-mat-btn" data-id="' + escapeHtml(mat.id) + '">Hapus</button>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');

    container.querySelectorAll('.edit-mat-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-id');
        const mat = materials.find(function (m) { return m.id === id; });
        if (!mat) return;
        document.getElementById('mat-input-id').value = mat.id;
        document.getElementById('mat-input-title').value = mat.title;
        document.getElementById('mat-input-points').value = (mat.points || []).join('\n');
        document.getElementById('mat-input-quote').value = mat.scriptureQuote || '';
        document.getElementById('mat-input-source').value = mat.scriptureSource || '';
        document.getElementById('mat-input-application').value = mat.realApplication || '';
        document.getElementById('material-form-heading').textContent = 'Edit Materi Terpilih';
        document.getElementById('mat-save-btn').textContent = 'Perbarui Materi';
        document.getElementById('mat-cancel-edit-btn').classList.remove('hidden');
      });
    });

    container.querySelectorAll('.delete-mat-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-id');
        const list = state.data.levels[state.adminTargetLevel].materials;
        state.data.levels[state.adminTargetLevel].materials = list.filter(function (m) { return m.id !== id; });
        if (document.getElementById('mat-input-id').value === id) {
          resetMaterialForm();
        }
        saveAppData(state.data);
        renderAdminMaterialList();
        renderPublicAll();
        const msg = 'Materi berhasil dihapus dari jenjang ' + state.adminTargetLevel + '.';
        showAdminAlert(msg, 'success');
        showToast(msg, 'success');
      });
    });
  }

  function resetQuestionForm() {
    document.getElementById('q-input-id').value = '';
    document.getElementById('q-input-text').value = '';
    document.getElementById('q-input-opt-a').value = '';
    document.getElementById('q-input-opt-b').value = '';
    document.getElementById('q-input-opt-c').value = '';
    document.getElementById('q-input-opt-d').value = '';
    document.getElementById('q-input-correct').value = '0';
    document.getElementById('q-input-explanation').value = '';
    document.getElementById('question-form-heading').textContent = 'Tambah Soal Pilihan Ganda';
    document.getElementById('q-save-btn').textContent = 'Simpan Soal';
    document.getElementById('q-cancel-edit-btn').classList.add('hidden');
  }

  function renderAdminQuestionList() {
    const container = document.getElementById('admin-question-list');
    const questions = state.data.levels[state.adminTargetLevel].questions;

    if (!questions || questions.length === 0) {
      container.innerHTML =
        '<div class="empty-state"><h4>Belum Ada Soal</h4><p>Tambahkan soal pilihan ganda baru melalui formulir di samping.</p></div>';
      return;
    }

    container.innerHTML = questions
      .map(function (q, idx) {
        return (
          '<div class="admin-item-card">' +
          '<h4>Soal ' + (idx + 1) + ': ' + escapeHtml(q.question) + '</h4>' +
          '<p class="admin-item-meta">Kunci Jawaban: <strong>' + OPTION_LETTERS[q.correctIndex] + '</strong></p>' +
          '<div class="admin-item-actions">' +
          '<button type="button" class="btn btn-sm btn-outline edit-q-btn" data-id="' + escapeHtml(q.id) + '">Edit</button>' +
          '<button type="button" class="btn btn-sm btn-danger delete-q-btn" data-id="' + escapeHtml(q.id) + '">Hapus</button>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');

    container.querySelectorAll('.edit-q-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-id');
        const q = questions.find(function (item) { return item.id === id; });
        if (!q) return;
        document.getElementById('q-input-id').value = q.id;
        document.getElementById('q-input-text').value = q.question;
        document.getElementById('q-input-opt-a').value = q.options[0] || '';
        document.getElementById('q-input-opt-b').value = q.options[1] || '';
        document.getElementById('q-input-opt-c').value = q.options[2] || '';
        document.getElementById('q-input-opt-d').value = q.options[3] || '';
        document.getElementById('q-input-correct').value = String(q.correctIndex);
        document.getElementById('q-input-explanation').value = q.explanation || '';
        document.getElementById('question-form-heading').textContent = 'Edit Soal Terpilih';
        document.getElementById('q-save-btn').textContent = 'Perbarui Soal';
        document.getElementById('q-cancel-edit-btn').classList.remove('hidden');
      });
    });

    container.querySelectorAll('.delete-q-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-id');
        const list = state.data.levels[state.adminTargetLevel].questions;
        state.data.levels[state.adminTargetLevel].questions = list.filter(function (q) { return q.id !== id; });
        delete state.quizByLevel[state.adminTargetLevel].answers[id];
        if (document.getElementById('q-input-id').value === id) {
          resetQuestionForm();
        }
        saveAppData(state.data);
        renderAdminQuestionList();
        renderPublicAll();
        const msg = 'Soal berhasil dihapus dari jenjang ' + state.adminTargetLevel + '.';
        showAdminAlert(msg, 'success');
        showToast(msg, 'success');
      });
    });
  }

  function renderAdminWorkspace() {
    document.getElementById('admin-target-level').value = state.adminTargetLevel;
    const adminGradeSelect = document.getElementById('admin-target-grade');
    filterClassOptions(adminGradeSelect, state.adminTargetLevel);
    adminGradeSelect.value = state.adminTargetClass;
    document.getElementById('admin-target-semester').value = state.adminTargetSemester;
    renderAdminTargetLabels();
    populateAdminRppGeneralForm();
    resetUnitForm();
    renderAdminUnitList();
    resetMaterialForm();
    resetQuestionForm();
    renderAdminMaterialList();
    renderAdminQuestionList();
  }

  function closeAdminPanel() {
    state.adminUnlocked = false;
    const panel = document.getElementById('admin-panel');
    const navBtn = document.getElementById('admin-mode-btn');
    const navBtnLabel = document.getElementById('admin-mode-btn-label');

    panel.classList.add('hidden');
    if (navBtn) navBtn.classList.remove('is-active');
    if (navBtnLabel) navBtnLabel.textContent = 'Mode Admin';
    showToast('Mode Admin ditutup.', 'success');
  }

  /* ========================================================================
     Modal Helpers
     ======================================================================== */
  function openResetModal() {
    document.getElementById('reset-modal').classList.remove('hidden');
  }

  function closeResetModal() {
    document.getElementById('reset-modal').classList.add('hidden');
  }

  /* ========================================================================
     Event Binding & Initialization
     ======================================================================== */
  function bindEvents() {
    // Mobile nav toggle
    const navToggleBtn = document.getElementById('nav-toggle-btn');
    const navCollapse = document.getElementById('primary-navigation');
    navToggleBtn.addEventListener('click', function () {
      const isOpen = navCollapse.classList.toggle('open');
      navToggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      navToggleBtn.setAttribute('aria-label', isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    });

    navCollapse.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        navCollapse.classList.remove('open');
        navToggleBtn.setAttribute('aria-expanded', 'false');
      });
    });

    // Centralized & quick level switchers
    document.querySelectorAll('.quick-level-btn, .level-tab, .bar-level-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const lvl = btn.getAttribute('data-level');
        setActiveLevel(lvl);
        if (state.adminUnlocked) {
          state.adminTargetLevel = lvl;
          state.adminTargetClass = state.activeClass;
          state.adminTargetSemester = state.activeSemester;
          renderAdminWorkspace();
        }
      });
    });

    document.getElementById('rpp-grade-select').addEventListener('change', function (e) {
      state.activeClass = e.target.value;
      state.activeLevel = getLevelForClass(state.activeClass);
      if (state.adminUnlocked) {
        state.adminTargetLevel = state.activeLevel;
        state.adminTargetClass = state.activeClass;
      }
      renderPublicAll();
      if (state.adminUnlocked) renderAdminWorkspace();
    });

    document.getElementById('rpp-semester-select').addEventListener('change', function (e) {
      state.activeSemester = e.target.value;
      if (state.adminUnlocked) state.adminTargetSemester = state.activeSemester;
      renderPublicAll();
      if (state.adminUnlocked) renderAdminWorkspace();
    });

    // Toggle All Units / Focus 1 Unit
    document.getElementById('rpp-toggle-all-units-btn').addEventListener('click', function () {
      state.showAllUnits = !state.showAllUnits;
      renderRppUnits(getActiveRpp());
    });

    // RPP download & print
    document.getElementById('download-rpp-doc-btn').addEventListener('click', function () {
      handleDownloadRpp();
    });
    document.getElementById('download-rpp-unit-doc-btn').addEventListener('click', function () {
      handleDownloadUnitRpp();
    });
    document.getElementById('print-rpp-btn').addEventListener('click', function () {
      window.print();
    });

    // Quiz submit & reset
    document.getElementById('quiz-submit-btn').addEventListener('click', function () {
      const questions = state.data.levels[state.activeLevel].questions;
      if (!questions || questions.length === 0) return;
      state.quizByLevel[state.activeLevel].submitted = true;
      renderQuizView();
      document.getElementById('quiz-score-banner').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    document.getElementById('quiz-reset-btn').addEventListener('click', function () {
      state.quizByLevel[state.activeLevel] = { answers: {}, submitted: false };
      renderQuizView();
      showToast('Latihan soal diulang. Silakan pilih kembali jawaban Anda.', 'success');
    });

    document.getElementById('feedback-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const form = e.currentTarget;
      const name = form.elements.name.value.trim();
      const topic = form.elements.topic.value;
      const message = form.elements.message.value.trim();
      const status = document.getElementById('feedback-status');
      const recipient = form.dataset.recipient;

      if (!message) {
        status.textContent = 'Silakan tulis pesan sebelum melanjutkan.';
        form.elements.message.focus();
        return;
      }

      const subject = 'Masukan SabdaKelas - ' + topic;
      const body = [
        'Topik: ' + topic,
        'Nama: ' + (name || 'Tidak diisi'),
        '',
        message
      ].join('\n');
      const mailto = 'mailto:' + recipient +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);

      status.textContent = 'Email akan disiapkan. Tinjau pesan lalu tekan Kirim di aplikasi email Anda. Jika aplikasi tidak terbuka, kirim manual ke ' + recipient + '.';
      window.location.href = mailto;
    });

    document.getElementById('admin-logout-btn').addEventListener('click', closeAdminPanel);

    // Admin Target Level selector
    document.getElementById('admin-target-level').addEventListener('change', function (e) {
      const target = e.target.value;
      if (VALID_LEVELS.indexOf(target) === -1) return;
      state.adminTargetLevel = target;
      state.adminTargetClass = target === 'SD' ? '1' : target === 'SMP' ? '7' : '10';
      state.activeClass = state.adminTargetClass;
      setActiveLevel(target);
      renderAdminWorkspace();
      clearAdminAlert();
    });

    document.getElementById('admin-target-grade').addEventListener('change', function (e) {
      state.adminTargetClass = e.target.value;
      state.adminTargetLevel = getLevelForClass(state.adminTargetClass);
      state.activeClass = state.adminTargetClass;
      state.activeLevel = state.adminTargetLevel;
      renderPublicAll();
      renderAdminWorkspace();
      clearAdminAlert();
    });

    document.getElementById('admin-target-semester').addEventListener('change', function (e) {
      state.adminTargetSemester = e.target.value;
      state.activeSemester = state.adminTargetSemester;
      renderPublicAll();
      renderAdminWorkspace();
      clearAdminAlert();
    });

    // Admin Main Tabs
    document.querySelectorAll('.admin-tab').forEach(function (tabBtn) {
      tabBtn.addEventListener('click', function () {
        const tabName = tabBtn.getAttribute('data-admin-tab');
        state.activeAdminTab = tabName;
        document.querySelectorAll('.admin-tab').forEach(function (b) {
          const active = b.getAttribute('data-admin-tab') === tabName;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        document.querySelectorAll('.admin-tab-panel').forEach(function (panel) {
          panel.classList.toggle('active', panel.id === 'admin-tab-' + tabName);
        });
      });
    });

    // Admin RPP Sub-tabs
    document.querySelectorAll('.admin-subtab').forEach(function (subBtn) {
      subBtn.addEventListener('click', function () {
        const subName = subBtn.getAttribute('data-rpp-subtab');
        state.activeRppSubtab = subName;
        document.querySelectorAll('.admin-subtab').forEach(function (b) {
          const active = b.getAttribute('data-rpp-subtab') === subName;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        document.querySelectorAll('.admin-rpp-subpanel').forEach(function (panel) {
          panel.classList.toggle('active', panel.id === 'admin-rpp-sub-' + subName);
        });
      });
    });

    // Save RPP General Info form
    document.getElementById('admin-rpp-general-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const target = state.adminTargetLevel;
      const currentSem = getAdminRpp();
      const linesToArr = function (val) {
        return String(val || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      };

      currentSem.jenjang = document.getElementById('rpp-input-jenjang').value.trim();
      currentSem.faseKelasSemester = document.getElementById('rpp-input-fase-semester').value.trim();
      currentSem.tahunPelajaran = document.getElementById('rpp-input-tahun').value.trim();
      currentSem.alokasiSemester = document.getElementById('rpp-input-alokasi-semester').value.trim();

      currentSem.identitasPengelola = {
        penyusun: document.getElementById('rpp-input-penyusun').value.trim(),
        nip: document.getElementById('rpp-input-nip').value.trim(),
        status: document.getElementById('rpp-input-status').value.trim(),
        satuanPendidikan: document.getElementById('rpp-input-unit').value.trim(),
        kontak: document.getElementById('rpp-input-kontak').value.trim(),
        kolaboratorAI: document.getElementById('rpp-input-kolaborator').value.trim()
      };

      currentSem.regulasi = linesToArr(document.getElementById('rpp-input-regulasi').value);
      currentSem.dimensiProfilLulusan = linesToArr(document.getElementById('rpp-input-dimensi').value);
      currentSem.capaianPembelajaran = linesToArr(document.getElementById('rpp-input-cp').value);
      currentSem.kktp = linesToArr(document.getElementById('rpp-input-kktp').value);

      currentSem.penilaianProses = {
        refleksiGuru: document.getElementById('rpp-input-refleksi-guru').value.trim(),
        umpanBalikMurid: document.getElementById('rpp-input-umpan-balik').value.trim(),
        supervisi: document.getElementById('rpp-input-supervisi').value.trim()
      };

      currentSem.pengesahan = {
        tempatTanggal: document.getElementById('rpp-input-tempat-tanggal').value.trim(),
        kepalaSekolah: document.getElementById('rpp-input-kepala-sekolah').value.trim(),
        nipKepalaSekolah: document.getElementById('rpp-input-nip-kepala').value.trim()
      };

      state.data.profile.penyusun = currentSem.identitasPengelola.penyusun;
      state.data.profile.nip = currentSem.identitasPengelola.nip;
      state.data.profile.status = currentSem.identitasPengelola.status;
      state.data.profile.unitKerja = currentSem.identitasPengelola.satuanPendidikan;
      state.data.profile.kontak = currentSem.identitasPengelola.kontak;

      saveAppData(state.data);
      setActiveLevel(target);

      const msg = 'Informasi umum RPP Semester jenjang ' + target + ' berhasil disimpan.';
      showAdminAlert(msg, 'success');
      showToast(msg, 'success');
    });

    // Save / Update Unit Pembelajaran
    document.getElementById('new-unit-btn').addEventListener('click', resetUnitForm);
    document.getElementById('unit-cancel-edit-btn').addEventListener('click', resetUnitForm);

    document.getElementById('admin-unit-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const target = state.adminTargetLevel;
      const units = getAdminRpp().units;
      const editIdx = Number(document.getElementById('unit-edit-index').value);

      const unitObj = {
        unitKe: editIdx >= 0 ? editIdx + 1 : units.length + 1,
        judul: document.getElementById('unit-input-judul').value.trim(),
        alokasi: document.getElementById('unit-input-alokasi').value.trim(),
        tujuanPembelajaran: document.getElementById('unit-input-tp').value.trim(),
        identifikasi: {
          kesiapan: document.getElementById('unit-input-id-kesiapan').value.trim(),
          karakteristik: document.getElementById('unit-input-id-karakteristik').value.trim(),
          lintasDisiplin: document.getElementById('unit-input-id-lintas').value.trim()
        },
        desainPembelajaran: {
          tujuan: document.getElementById('unit-input-des-tujuan').value.trim(),
          pedagogis: document.getElementById('unit-input-des-pedagogis').value.trim(),
          kemitraan: document.getElementById('unit-input-des-kemitraan').value.trim()
        },
        pengalamanBelajar: {
          awal: document.getElementById('unit-input-peng-awal').value.trim(),
          memahami: document.getElementById('unit-input-peng-memahami').value.trim(),
          mengaplikasi: document.getElementById('unit-input-peng-mengaplikasi').value.trim(),
          merefleksi: document.getElementById('unit-input-peng-merefleksi').value.trim(),
          penutup: document.getElementById('unit-input-peng-penutup').value.trim()
        },
        asesmen: {
          awal: document.getElementById('unit-input-as-awal').value.trim(),
          proses: document.getElementById('unit-input-as-proses').value.trim(),
          akhir: document.getElementById('unit-input-as-akhir').value.trim()
        }
      };

      if (editIdx >= 0 && editIdx < units.length) {
        units[editIdx] = unitObj;
        state.activeUnitIndexByPlan[activePlanKey()] = editIdx;
      } else {
        units.push(unitObj);
        state.activeUnitIndexByPlan[activePlanKey()] = units.length - 1;
      }

      saveAppData(state.data);
      resetUnitForm();
      renderAdminUnitList();
      setActiveLevel(target);

      const msg = editIdx >= 0
        ? 'Unit ' + unitObj.unitKe + ' jenjang ' + target + ' berhasil diperbarui.'
        : 'Unit baru berhasil ditambahkan ke jenjang ' + target + '.';
      showAdminAlert(msg, 'success');
      showToast(msg, 'success');
    });

    // RPP File Import (.json, .txt, .md)
    document.getElementById('rpp-import-file').addEventListener('change', function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const target = state.adminTargetLevel;
          const updatedSem = parseImportedRppToSemester(String(reader.result || ''), file.name);
          state.data.rppByClass[state.adminTargetClass][state.adminTargetSemester] = updatedSem;
          state.activeUnitIndexByPlan[activePlanKey()] = 0;
          saveAppData(state.data);
          renderAdminWorkspace();
          setActiveLevel(target);
          const msg = 'Berkas "' + file.name + '" berhasil diimpor ke RPP Semester jenjang ' + target + ' (' + updatedSem.units.length + ' unit).';
          showAdminAlert(msg, 'success');
          showToast(msg, 'success');
        } catch (err) {
          const errMsg = 'Gagal mengimpor berkas RPP: ' + err.message;
          showAdminAlert(errMsg, 'error');
          showToast(errMsg, 'error');
        } finally {
          e.target.value = '';
        }
      };
      reader.readAsText(file, 'UTF-8');
    });

    // Paste RPP JSON/Text directly
    document.getElementById('load-sample-rpp-json-btn').addEventListener('click', function () {
      const sample = { rppSemester: getAdminRpp() };
      document.getElementById('rpp-paste-input').value = JSON.stringify(sample, null, 2);
      showToast('JSON RPP Semester aktif dimuat ke kotak tempel.', 'success');
    });

    document.getElementById('admin-rpp-paste-form').addEventListener('submit', function (e) {
      e.preventDefault();
      try {
        const raw = document.getElementById('rpp-paste-input').value;
        const target = state.adminTargetLevel;
        const updatedSem = parseImportedRppToSemester(raw, '');
        state.data.rppByClass[state.adminTargetClass][state.adminTargetSemester] = updatedSem;
        state.activeUnitIndexByPlan[activePlanKey()] = 0;
        saveAppData(state.data);
        renderAdminWorkspace();
        setActiveLevel(target);
        const msg = 'Teks/JSON RPP Semester jenjang ' + target + ' berhasil diterapkan (' + updatedSem.units.length + ' unit).';
        showAdminAlert(msg, 'success');
        showToast(msg, 'success');
      } catch (err) {
        const errMsg = 'Gagal menerapkan teks/JSON RPP: ' + err.message;
        showAdminAlert(errMsg, 'error');
        showToast(errMsg, 'error');
      }
    });

    // Download Template RPP (.json)
    document.getElementById('download-rpp-template-btn').addEventListener('click', function () {
      const sample = { rppSemester: getAdminRpp() };
      const filename = 'Template-RPP-SabdaKelas-Kelas-' + state.adminTargetClass + '-Semester-' + state.adminTargetSemester + '.json';
      triggerBlobDownload(JSON.stringify(sample, null, 2), 'application/json;charset=utf-8', filename);
      showToast('Contoh JSON RPP Semester "' + filename + '" berhasil diunduh.', 'success');
    });

    // Materials CRUD
    document.getElementById('new-material-btn').addEventListener('click', resetMaterialForm);
    document.getElementById('mat-cancel-edit-btn').addEventListener('click', resetMaterialForm);

    document.getElementById('admin-material-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const target = state.adminTargetLevel;
      const editId = document.getElementById('mat-input-id').value.trim();
      const pointsRaw = document.getElementById('mat-input-points').value;
      const points = pointsRaw.split('\n').map(function (line) { return line.trim(); }).filter(Boolean);

      const newItem = {
        id: editId || generateId('mat'),
        title: document.getElementById('mat-input-title').value.trim(),
        points: points,
        scriptureQuote: document.getElementById('mat-input-quote').value.trim(),
        scriptureSource: document.getElementById('mat-input-source').value.trim(),
        realApplication: document.getElementById('mat-input-application').value.trim()
      };

      const list = state.data.levels[target].materials;
      if (editId) {
        const idx = list.findIndex(function (m) { return m.id === editId; });
        if (idx !== -1) list[idx] = newItem; else list.push(newItem);
      } else {
        list.push(newItem);
      }

      saveAppData(state.data);
      resetMaterialForm();
      renderAdminMaterialList();
      setActiveLevel(target);

      const msg = editId
        ? 'Ringkasan materi jenjang ' + target + ' berhasil diperbarui.'
        : 'Materi baru berhasil ditambahkan ke jenjang ' + target + '.';
      showAdminAlert(msg, 'success');
      showToast(msg, 'success');
    });

    // Material File Import
    document.getElementById('material-import-file').addEventListener('change', function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const importedList = parseMaterialsFileContent(String(reader.result || ''), file.name);
          if (importedList.length === 0) {
            throw new Error('Tidak ditemukan materi valid dalam berkas.');
          }
          const target = state.adminTargetLevel;
          state.data.levels[target].materials = state.data.levels[target].materials.concat(importedList);
          saveAppData(state.data);
          renderAdminMaterialList();
          setActiveLevel(target);
          const msg = importedList.length + ' materi dari "' + file.name + '" berhasil diimpor ke jenjang ' + target + '.';
          showAdminAlert(msg, 'success');
          showToast(msg, 'success');
        } catch (err) {
          const errMsg = 'Gagal mengimpor materi: ' + err.message;
          showAdminAlert(errMsg, 'error');
          showToast(errMsg, 'error');
        } finally {
          e.target.value = '';
        }
      };
      reader.readAsText(file, 'UTF-8');
    });

    // Questions CRUD
    document.getElementById('new-question-btn').addEventListener('click', resetQuestionForm);
    document.getElementById('q-cancel-edit-btn').addEventListener('click', resetQuestionForm);

    document.getElementById('admin-question-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const target = state.adminTargetLevel;
      const editId = document.getElementById('q-input-id').value.trim();

      const item = {
        id: editId || generateId('q'),
        question: document.getElementById('q-input-text').value.trim(),
        options: [
          document.getElementById('q-input-opt-a').value.trim(),
          document.getElementById('q-input-opt-b').value.trim(),
          document.getElementById('q-input-opt-c').value.trim(),
          document.getElementById('q-input-opt-d').value.trim()
        ],
        correctIndex: Number(document.getElementById('q-input-correct').value),
        explanation: document.getElementById('q-input-explanation').value.trim()
      };

      const list = state.data.levels[target].questions;
      if (editId) {
        const idx = list.findIndex(function (q) { return q.id === editId; });
        if (idx !== -1) list[idx] = item; else list.push(item);
      } else {
        list.push(item);
      }

      saveAppData(state.data);
      resetQuestionForm();
      renderAdminQuestionList();
      setActiveLevel(target);

      const msg = editId
        ? 'Soal pilihan ganda jenjang ' + target + ' berhasil diperbarui.'
        : 'Soal pilihan ganda baru berhasil ditambahkan ke jenjang ' + target + '.';
      showAdminAlert(msg, 'success');
      showToast(msg, 'success');
    });

    // Backup Export JSON
    document.getElementById('export-json-btn').addEventListener('click', function () {
      const dateStamp = new Date().toISOString().slice(0, 10);
      const filename = 'sabdakelas-backup-' + dateStamp + '.json';
      const jsonText = JSON.stringify(state.data, null, 2);
      triggerBlobDownload(jsonText, 'application/json;charset=utf-8', filename);
      const msg = 'Cadangan JSON "' + filename + '" berhasil diunduh.';
      showAdminAlert(msg, 'success');
      showToast(msg, 'success');
    });

    // Restore Import JSON
    document.getElementById('import-json-file').addEventListener('change', function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const parsed = JSON.parse(String(reader.result || ''));
          if (!parsed || typeof parsed !== 'object' || !parsed.levels) {
            throw new Error('Struktur JSON bukan cadangan SabdaKelas yang valid.');
          }
          const validated = sanitizeAndRepairData(parsed);
          state.data = validated.data;
          saveAppData(state.data);
          state.activeUnitIndexByLevel = { SD: 0, SMP: 0, 'SMA/SMK': 0 };
          state.activeUnitIndexByPlan = {};
          state.quizByLevel = {
            SD: { answers: {}, submitted: false },
            SMP: { answers: {}, submitted: false },
            'SMA/SMK': { answers: {}, submitted: false }
          };
          renderAdminWorkspace();
          renderPublicAll();
          const msg = 'Data berhasil dipulihkan dari "' + file.name + '".';
          showAdminAlert(msg, 'success');
          showToast(msg, 'success');
        } catch (err) {
          const errMsg = 'Gagal memulihkan JSON: ' + err.message;
          showAdminAlert(errMsg, 'error');
          showToast(errMsg, 'error');
        } finally {
          e.target.value = '';
        }
      };
      reader.readAsText(file, 'UTF-8');
    });

    // Reset to Seed Data
    document.getElementById('request-reset-btn').addEventListener('click', openResetModal);
    document.getElementById('reset-modal-close').addEventListener('click', closeResetModal);
    document.getElementById('reset-cancel-btn').addEventListener('click', closeResetModal);

    document.getElementById('confirm-reset-btn').addEventListener('click', function () {
      state.data = Seed.createSeedData();
      saveAppData(state.data);
      state.activeUnitIndexByLevel = { SD: 0, SMP: 0, 'SMA/SMK': 0 };
      state.activeUnitIndexByPlan = {};
      state.quizByLevel = {
        SD: { answers: {}, submitted: false },
        SMP: { answers: {}, submitted: false },
        'SMA/SMK': { answers: {}, submitted: false }
      };
      closeResetModal();
      renderAdminWorkspace();
      renderPublicAll();
      const msg = 'Seluruh data SabdaKelas berhasil dikembalikan ke data awal bawaan.';
      showAdminAlert(msg, 'success');
      showToast(msg, 'success');
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closePinModal();
        closeResetModal();
      }
    });
  }

  function activatePmDeepLink() {
    if (window.location.hash !== '#pm-berbasis-cinta') return;

    if (state.activeLevel !== 'SMA/SMK') {
      state.activeLevel = 'SMA/SMK';
      state.activeClass = getFirstClassForLevel(state.activeLevel);
      renderPublicAll();
    }

    const section = document.getElementById('pm-berbasis-cinta');
    if (section) section.scrollIntoView({ block: 'start' });
  }

  function init() {
    const loaded = loadAppData();
    state.data = loaded.data;

    const yearEl = document.getElementById('footer-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    const storageStatusEl = document.getElementById('footer-storage-status');
    if (storageStatusEl) {
      storageStatusEl.innerHTML =
        loaded.recoveredFromCorruption
          ? 'Penyimpanan lokal dipulihkan ke data bawaan (<code>sabdakelas_data_v1</code>)'
          : 'Data tersimpan lokal pada peramban ini (<code>sabdakelas_data_v1</code>)';
    }

    bindEvents();
    renderPublicAll();
    activatePmDeepLink();
    window.addEventListener('hashchange', activatePmDeepLink);
    window.addEventListener('load', activatePmDeepLink, { once: true });

    if (loaded.recoveredFromCorruption) {
      showToast('Data lokal diperbarui aman ke struktur SabdaKelas terbaru.', 'success');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
