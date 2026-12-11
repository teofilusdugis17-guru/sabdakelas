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

    countLabelEl.textContent = units.length + ' Unit';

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
      return;
    }

    const planKey = activePlanKey();
    let activeIdx = state.activeUnitIndexByPlan[planKey] || 0;
    if (activeIdx >= units.length || activeIdx < 0) {
      activeIdx = 0;
      state.activeUnitIndexByPlan[planKey] = 0;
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
     Unduh RPP Semester Lengkap (.doc) + Cetak
     ======================================================================== */
  function buildRppWordHtml(rppSem) {
    const idPeng = rppSem.identitasPengelola;
    const nlToBr = function (str) {
      return escapeHtml(str).replace(/\n/g, '<br/>');
    };

    const unitsHtml = (rppSem.units || [])
      .map(function (u, idx) {
        const unitNum = u.unitKe || idx + 1;
        return (
          '<h3>UNIT ' + unitNum + ': ' + escapeHtml(u.judul) + ' (' + escapeHtml(u.alokasi) + ')</h3>' +
          '<p><strong>Tujuan Pembelajaran:</strong><br/>' + nlToBr(u.tujuanPembelajaran) + '</p>' +
          '<table>' +
          '<tr><th colspan="2">A. Identifikasi</th></tr>' +
          '<tr><th>Kesiapan Peserta Didik</th><td>' + nlToBr(u.identifikasi.kesiapan) + '</td></tr>' +
          '<tr><th>Karakteristik Materi</th><td>' + nlToBr(u.identifikasi.karakteristik) + '</td></tr>' +
          '<tr><th>Lintas Disiplin</th><td>' + nlToBr(u.identifikasi.lintasDisiplin) + '</td></tr>' +
          '<tr><th colspan="2">B. Desain Pembelajaran</th></tr>' +
          '<tr><th>Tujuan Spesifik</th><td>' + nlToBr(u.desainPembelajaran.tujuan) + '</td></tr>' +
          '<tr><th>Praktik Pedagogis</th><td>' + nlToBr(u.desainPembelajaran.pedagogis) + '</td></tr>' +
          '<tr><th>Kemitraan</th><td>' + nlToBr(u.desainPembelajaran.kemitraan) + '</td></tr>' +
          '<tr><th colspan="2">C. Pengalaman Belajar Mendalam</th></tr>' +
          '<tr><th>1. Kegiatan Awal</th><td>' + nlToBr(u.pengalamanBelajar.awal) + '</td></tr>' +
          '<tr><th>2. Memahami</th><td>' + nlToBr(u.pengalamanBelajar.memahami) + '</td></tr>' +
          '<tr><th>3. Mengaplikasi</th><td>' + nlToBr(u.pengalamanBelajar.mengaplikasi) + '</td></tr>' +
          '<tr><th>4. Merefleksi</th><td>' + nlToBr(u.pengalamanBelajar.merefleksi) + '</td></tr>' +
          '<tr><th>5. Kegiatan Penutup</th><td>' + nlToBr(u.pengalamanBelajar.penutup) + '</td></tr>' +
          '<tr><th colspan="2">D. Asesmen Pembelajaran</th></tr>' +
          '<tr><th>Asesmen Awal</th><td>' + nlToBr(u.asesmen.awal) + '</td></tr>' +
          '<tr><th>Asesmen Proses</th><td>' + nlToBr(u.asesmen.proses) + '</td></tr>' +
          '<tr><th>Asesmen Akhir</th><td>' + nlToBr(u.asesmen.akhir) + '</td></tr>' +
          '</table>'
        );
      })
      .join('<br/>');

    return (
      '<html xmlns:o="urn:schemas-microsoft-com:office:office" ' +
      'xmlns:w="urn:schemas-microsoft-com:office:word" ' +
      'xmlns="http://www.w3.org/TR/REC-html40">' +
      '<head><meta charset="utf-8"><title>RPP Semester Pembelajaran Mendalam - SabdaKelas</title>' +
      '<style>' +
      'body { font-family: Calibri, Arial, sans-serif; color: #1E242B; line-height: 1.5; font-size: 11pt; }' +
      'h1 { color: #1B365D; font-size: 15.5pt; margin-bottom: 3pt; }' +
      'h2 { color: #1B365D; font-size: 12.5pt; border-bottom: 1.5pt solid #C88A2B; padding-bottom: 3pt; margin-top: 14pt; }' +
      'h3 { color: #2C5E8A; font-size: 11.5pt; margin-top: 12pt; margin-bottom: 4pt; }' +
      'table { width: 100%; border-collapse: collapse; margin-top: 6pt; margin-bottom: 8pt; }' +
      'th, td { border: 1pt solid #C9BFA9; padding: 5pt 7pt; text-align: left; vertical-align: top; }' +
      'th { width: 28%; background-color: #F3EFE6; color: #1B365D; }' +
      '.sign-table td { border: none; width: 50%; padding: 8pt 10pt; }' +
      '</style></head><body>' +
      '<h1>RPP SEMESTER PEMBELAJARAN MENDALAM — SABDAKELAS</h1>' +
      '<p><strong>Pendidikan Agama Katolik dan Budi Pekerti</strong> | ' + escapeHtml(rppSem.faseKelasSemester) + ' | TA ' + escapeHtml(rppSem.tahunPelajaran) + '</p>' +
      '<h2>1. Identitas Perangkat &amp; Pengelola</h2>' +
      '<table>' +
      '<tr><th>Penyusun</th><td>' + escapeHtml(idPeng.penyusun) + '</td></tr>' +
      '<tr><th>Status Kepegawaian</th><td>' + escapeHtml(idPeng.status) + '</td></tr>' +
      '<tr><th>Satuan Pendidikan</th><td>' + escapeHtml(idPeng.satuanPendidikan) + '</td></tr>' +
      '<tr><th>No. HP / Kontak</th><td>' + escapeHtml(idPeng.kontak) + '</td></tr>' +
      '<tr><th>Kolaborator AI</th><td>' + escapeHtml(idPeng.kolaboratorAI) + '</td></tr>' +
      '<tr><th>Jenjang / Fase</th><td>' + escapeHtml(rppSem.jenjang) + ' — ' + escapeHtml(rppSem.faseKelasSemester) + '</td></tr>' +
      '<tr><th>Tahun Pelajaran</th><td>' + escapeHtml(rppSem.tahunPelajaran) + '</td></tr>' +
      '<tr><th>Alokasi Semester</th><td>' + escapeHtml(rppSem.alokasiSemester) + '</td></tr>' +
      '</table>' +
      '<h2>2. Regulasi, Rujukan, Capaian Pembelajaran &amp; Dimensi Profil Lulusan</h2>' +
      '<p><strong>Regulasi &amp; Rujukan:</strong></p><ul>' +
      rppSem.regulasi.map(function (r) { return '<li>' + escapeHtml(r) + '</li>'; }).join('') +
      '</ul><p><strong>Capaian Pembelajaran:</strong></p><ul>' +
      rppSem.capaianPembelajaran.map(function (c) { return '<li>' + escapeHtml(c) + '</li>'; }).join('') +
      '</ul><p><strong>Dimensi Profil Lulusan:</strong> ' + escapeHtml(rppSem.dimensiProfilLulusan.join(', ')) + '</p>' +
      '<h2>3. Rincian Unit Pembelajaran</h2>' +
      unitsHtml +
      '<h2>4. Kriteria Ketercapaian Tujuan Pembelajaran (KKTP) &amp; Penilaian Proses</h2>' +
      '<ul>' + rppSem.kktp.map(function (k) { return '<li>' + escapeHtml(k) + '</li>'; }).join('') + '</ul>' +
      '<table>' +
      '<tr><th>Refleksi Guru</th><td>' + nlToBr(rppSem.penilaianProses.refleksiGuru) + '</td></tr>' +
      '<tr><th>Umpan Balik Murid</th><td>' + nlToBr(rppSem.penilaianProses.umpanBalikMurid) + '</td></tr>' +
      '<tr><th>Supervisi Akademik</th><td>' + nlToBr(rppSem.penilaianProses.supervisi) + '</td></tr>' +
      '</table>' +
      '<h2>5. Lembar Pengesahan</h2>' +
      '<table class="sign-table"><tr>' +
      '<td>Mengetahui,<br/><strong>' + escapeHtml(rppSem.pengesahan.kepalaSekolah) + '</strong><br/><br/><br/><br/>' +
      escapeHtml(rppSem.pengesahan.nipKepalaSekolah) + '</td>' +
      '<td>' + escapeHtml(rppSem.pengesahan.tempatTanggal) + '<br/><strong>Guru Mata Pelajaran / Penyusun</strong><br/><br/><br/><br/>' +
      '<u><strong>' + escapeHtml(idPeng.penyusun) + '</strong></u><br/>' + escapeHtml(idPeng.satuanPendidikan) + '</td>' +
      '</tr></table></body></html>'
    );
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
    const filename = 'RPP-SabdaKelas-Kelas-' + state.activeClass + '-Semester-' + state.activeSemester + '.doc';
    const htmlDoc = buildRppWordHtml(rppSem);
    triggerBlobDownload('\ufeff' + htmlDoc, 'application/msword;charset=utf-8', filename);

    const banner = document.getElementById('download-status-banner');
    const msg = 'Berhasil mengunduh dokumen "' + filename + '" (lengkap semua unit & pengesahan).';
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
