(function () {
  'use strict';

  const STORAGE_KEY = 'sabdakelas_sabda_hari_ini_v1';
  const STATUS_LABELS = {
    draft: 'Draf',
    review: 'Menunggu verifikasi',
    ready: 'Siap diterbitkan',
    published: 'Sudah diterbitkan'
  };
  const state = {
    entries: [],
    selectedDate: '',
    editingId: '',
    storageError: false
  };

  function byId(id) {
    return document.getElementById(id);
  }

  function todayISO() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return now.getFullYear() + '-' + month + '-' + day;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function textBlock(value) {
    return '<div class="sabda-text-block">' + escapeHtml(value).replace(/\r?\n/g, '<br>') + '</div>';
  }

  function formatDate(dateString) {
    const parts = String(dateString || '').split('-').map(Number);
    if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return dateString;
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(new Date(parts[0], parts[1] - 1, parts[2]));
  }

  function validISODate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return false;
    const parts = value.split('-').map(Number);
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    return date.getFullYear() === parts[0] &&
      date.getMonth() === parts[1] - 1 &&
      date.getDate() === parts[2];
  }

  function normalizeEntry(raw) {
    const entry = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const stringFields = [
      'date', 'liturgicalDay', 'liturgicalSeason', 'liturgicalColor',
      'gospelReference', 'gospelText', 'gospelSourceName', 'gospelSourceUrl',
      'gospelContext', 'gospelKeyVerses', 'gospelMainMessage',
      'catechismParagraphs', 'catechismExplanation', 'catechismConnection', 'catechismSourceUrl',
      'faithDeepening', 'reflection', 'action', 'closingPrayer',
      'verifiedBy', 'verifiedAt'
    ];
    const clean = {};
    stringFields.forEach(function (field) {
      clean[field] = typeof entry[field] === 'string' ? entry[field].trim() : '';
    });
    clean.id = typeof entry.id === 'string' ? entry.id : '';
    clean.status = Object.prototype.hasOwnProperty.call(STATUS_LABELS, entry.status) ? entry.status : 'draft';
    clean.reflectionQuestions = Array.isArray(entry.reflectionQuestions)
      ? entry.reflectionQuestions.filter(function (question) {
        return typeof question === 'string' && question.trim();
      }).map(function (question) { return question.trim(); }).slice(0, 3)
      : [];
    clean.gospelSourceVerified = entry.gospelSourceVerified === true;
    clean.catechismSourceVerified = entry.catechismSourceVerified === true;
    clean.doctrineReviewed = entry.doctrineReviewed === true;
    clean.updatedAt = typeof entry.updatedAt === 'string' ? entry.updatedAt : '';
    return clean;
  }

  function setAlert(message, type) {
    const alert = byId('sabda-admin-alert');
    if (!alert) return;
    alert.textContent = message;
    alert.className = 'sabda-alert ' + (type === 'error' ? 'error' : 'success');
  }

  function loadEntries() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) throw new Error('Struktur data Sabda Hari Ini tidak valid.');
      return parsed.map(normalizeEntry);
    } catch (error) {
      state.storageError = true;
      console.error('Gagal membaca data Sabda Hari Ini dari localStorage:', error);
      setAlert('Data Sabda Hari Ini tidak dapat dibaca. Penyuntingan dinonaktifkan agar data lama tidak tertimpa.', 'error');
      return [];
    }
  }

  function saveEntries(nextEntries) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextEntries));
    } catch (error) {
      console.error('Gagal menyimpan data Sabda Hari Ini ke localStorage:', error);
      setAlert('Gagal menyimpan data ke penyimpanan lokal browser. Pastikan ruang penyimpanan tersedia.', 'error');
      return false;
    }
    state.entries = nextEntries;
    return true;
  }

  function getHttpsUrl(value) {
    try {
      const parsed = new URL(value);
      return parsed.protocol === 'https:' ? parsed.href : '';
    } catch (error) {
      return '';
    }
  }

  function isVaticanUrl(value) {
    const safeUrl = getHttpsUrl(value);
    if (!safeUrl) return false;
    const host = new URL(safeUrl).hostname.toLowerCase();
    return host === 'vatican.va' || host.endsWith('.vatican.va');
  }

  function contentErrors(entry) {
    const requiredFields = [
      ['liturgicalDay', 'Hari liturgi'],
      ['liturgicalSeason', 'Masa liturgi'],
      ['liturgicalColor', 'Warna liturgi'],
      ['gospelReference', 'Referensi Injil'],
      ['gospelText', 'Teks Injil'],
      ['gospelSourceName', 'Nama sumber Injil'],
      ['gospelContext', 'Konteks perikop'],
      ['gospelKeyVerses', 'Penjelasan ayat penting'],
      ['gospelMainMessage', 'Makna teologis dan pesan utama'],
      ['catechismParagraphs', 'Nomor paragraf KGK'],
      ['catechismExplanation', 'Parafrasa ajaran KGK'],
      ['catechismConnection', 'Hubungan KGK dengan Injil'],
      ['catechismSourceUrl', 'Sumber resmi KGK'],
      ['faithDeepening', 'Pendalaman iman Katolik'],
      ['reflection', 'Renungan harian'],
      ['action', 'Aksi nyata'],
      ['closingPrayer', 'Doa penutup']
    ];
    const errors = [];
    if (!validISODate(entry.date)) errors.push('Tanggal liturgi belum valid.');
    requiredFields.forEach(function (field) {
      if (!entry[field[0]]) errors.push(field[1] + ' wajib diisi.');
    });
    if (entry.reflectionQuestions.length < 2 || entry.reflectionQuestions.length > 3) {
      errors.push('Isi 2 atau 3 pertanyaan refleksi.');
    }
    if (!entry.gospelSourceUrl || !getHttpsUrl(entry.gospelSourceUrl)) {
      errors.push('Sumber Injil harus berupa tautan HTTPS yang dapat ditelusuri.');
    }
    if (!isVaticanUrl(entry.catechismSourceUrl)) {
      errors.push('Sumber KGK harus berupa tautan HTTPS dari situs resmi Vatican.va.');
    }
    if (!/\d{1,4}/.test(entry.catechismParagraphs)) {
      errors.push('Cantumkan nomor paragraf KGK yang relevan.');
    }
    return errors;
  }

  function publicationErrors(entry) {
    const errors = contentErrors(entry);
    if (!entry.gospelSourceVerified) errors.push('Konfirmasi pemeriksaan sumber Injil belum dicentang.');
    if (!entry.catechismSourceVerified) errors.push('Konfirmasi pemeriksaan sumber KGK belum dicentang.');
    if (!entry.doctrineReviewed) errors.push('Konfirmasi pemeriksaan teologis belum dicentang.');
    if (!entry.verifiedBy) errors.push('Nama pemeriksa wajib diisi.');
    if (!validISODate(entry.verifiedAt)) errors.push('Tanggal verifikasi belum valid.');
    return errors;
  }

  function readForm() {
    function value(id) {
      return byId(id).value.trim();
    }
    return normalizeEntry({
      id: state.editingId || 'sabda-' + Date.now().toString(36),
      date: value('sabda-date'),
      liturgicalDay: value('sabda-liturgical-day'),
      liturgicalSeason: value('sabda-liturgical-season'),
      liturgicalColor: value('sabda-liturgical-color'),
      gospelReference: value('sabda-gospel-reference'),
      gospelText: value('sabda-gospel-text'),
      gospelSourceName: value('sabda-gospel-source-name'),
      gospelSourceUrl: value('sabda-gospel-source-url'),
      gospelContext: value('sabda-gospel-context'),
      gospelKeyVerses: value('sabda-gospel-key-verses'),
      gospelMainMessage: value('sabda-gospel-message'),
      catechismParagraphs: value('sabda-kgk-paragraphs'),
      catechismExplanation: value('sabda-kgk-explanation'),
      catechismConnection: value('sabda-kgk-connection'),
      catechismSourceUrl: value('sabda-kgk-source-url'),
      faithDeepening: value('sabda-faith-deepening'),
      reflection: value('sabda-reflection'),
      reflectionQuestions: [
        value('sabda-question-1'),
        value('sabda-question-2'),
        value('sabda-question-3')
      ].filter(Boolean),
      action: value('sabda-action'),
      closingPrayer: value('sabda-closing-prayer'),
      status: value('sabda-status'),
      gospelSourceVerified: byId('sabda-check-gospel').checked,
      catechismSourceVerified: byId('sabda-check-kgk').checked,
      doctrineReviewed: byId('sabda-check-doctrine').checked,
      verifiedBy: value('sabda-verified-by'),
      verifiedAt: value('sabda-verified-at'),
      updatedAt: new Date().toISOString()
    });
  }

  function field(id, value) {
    byId(id).value = value || '';
  }

  function resetForm() {
    state.editingId = '';
    byId('sabda-editor-form').reset();
    field('sabda-date', state.selectedDate || todayISO());
    field('sabda-status', 'draft');
    byId('sabda-admin-form-title').textContent = 'Tambah Renungan Harian';
    byId('sabda-save-button').textContent = 'Simpan Entri';
    byId('sabda-cancel-edit').classList.add('hidden');
    setAlert('Konten Draf, Menunggu verifikasi, dan Siap diterbitkan tidak tampil ke publik.', 'success');
  }

  function loadEntryIntoForm(id) {
    const entry = state.entries.find(function (item) { return item.id === id; });
    if (!entry) return;
    state.editingId = entry.id;
    field('sabda-date', entry.date);
    field('sabda-liturgical-day', entry.liturgicalDay);
    field('sabda-liturgical-season', entry.liturgicalSeason);
    field('sabda-liturgical-color', entry.liturgicalColor);
    field('sabda-gospel-reference', entry.gospelReference);
    field('sabda-gospel-text', entry.gospelText);
    field('sabda-gospel-source-name', entry.gospelSourceName);
    field('sabda-gospel-source-url', entry.gospelSourceUrl);
    field('sabda-gospel-context', entry.gospelContext);
    field('sabda-gospel-key-verses', entry.gospelKeyVerses);
    field('sabda-gospel-message', entry.gospelMainMessage);
    field('sabda-kgk-paragraphs', entry.catechismParagraphs);
    field('sabda-kgk-explanation', entry.catechismExplanation);
    field('sabda-kgk-connection', entry.catechismConnection);
    field('sabda-kgk-source-url', entry.catechismSourceUrl);
    field('sabda-faith-deepening', entry.faithDeepening);
    field('sabda-reflection', entry.reflection);
    field('sabda-question-1', entry.reflectionQuestions[0]);
    field('sabda-question-2', entry.reflectionQuestions[1]);
    field('sabda-question-3', entry.reflectionQuestions[2]);
    field('sabda-action', entry.action);
    field('sabda-closing-prayer', entry.closingPrayer);
    field('sabda-status', entry.status);
    byId('sabda-check-gospel').checked = entry.gospelSourceVerified;
    byId('sabda-check-kgk').checked = entry.catechismSourceVerified;
    byId('sabda-check-doctrine').checked = entry.doctrineReviewed;
    field('sabda-verified-by', entry.verifiedBy);
    field('sabda-verified-at', entry.verifiedAt);
    byId('sabda-admin-form-title').textContent = 'Sunting Renungan Harian';
    byId('sabda-save-button').textContent = 'Simpan Perubahan';
    byId('sabda-cancel-edit').classList.remove('hidden');
    byId('sabda-admin-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function publicEntryForDate(date) {
    return state.entries.find(function (entry) {
      return entry.date === date &&
        entry.status === 'published' &&
        publicationErrors(entry).length === 0;
    }) || null;
  }

  function sourceLink(url, label) {
    const safeUrl = getHttpsUrl(url);
    if (!safeUrl) return '';
    return '<a href="' + escapeHtml(safeUrl) + '" target="_blank" rel="noopener noreferrer">' +
      escapeHtml(label) + '</a>';
  }

  function renderPublicEntry(entry) {
    const colorClass = {
      Putih: 'white',
      Hijau: 'green',
      Merah: 'red',
      Ungu: 'purple',
      MerahMuda: 'rose',
      Hitam: 'black'
    }[entry.liturgicalColor] || 'neutral';
    return (
      '<article class="sabda-reading">' +
      '<header class="sabda-liturgical-summary">' +
      '<div><span class="sabda-overline">Kalender Liturgi</span>' +
      '<h3>' + escapeHtml(entry.liturgicalDay) + '</h3>' +
      '<p>' + escapeHtml(formatDate(entry.date)) + ' · ' + escapeHtml(entry.liturgicalSeason) + '</p></div>' +
      '<span class="sabda-color-label sabda-color-' + colorClass + '">Warna: ' + escapeHtml(entry.liturgicalColor) + '</span>' +
      '</header>' +
      '<section class="sabda-reading-part"><span class="sabda-part-number">02</span><div>' +
      '<h3>Bacaan Injil · ' + escapeHtml(entry.gospelReference) + '</h3>' +
      textBlock(entry.gospelText) +
      '<p class="sabda-source-note">Sumber bacaan: ' + escapeHtml(entry.gospelSourceName) +
      (entry.gospelSourceUrl ? ' · ' + sourceLink(entry.gospelSourceUrl, 'Buka sumber') : '') + '</p>' +
      '</div></section>' +
      '<section class="sabda-reading-part"><span class="sabda-part-number">03</span><div>' +
      '<h3>Memahami Sabda</h3>' +
      '<h4>Konteks perikop</h4>' + textBlock(entry.gospelContext) +
      '<h4>Ayat-ayat penting</h4>' + textBlock(entry.gospelKeyVerses) +
      '<h4>Makna teologis dan pesan utama Yesus</h4>' + textBlock(entry.gospelMainMessage) +
      '</div></section>' +
      '<section class="sabda-reading-part"><span class="sabda-part-number">04</span><div>' +
      '<h3>Terang Katekismus Gereja Katolik</h3>' +
      '<p class="sabda-kgk-citation">KGK paragraf ' + escapeHtml(entry.catechismParagraphs) + '</p>' +
      '<h4>Parafrasa ajaran (bukan kutipan langsung)</h4>' + textBlock(entry.catechismExplanation) +
      '<h4>Hubungan dengan Injil</h4>' + textBlock(entry.catechismConnection) +
      '<p class="sabda-source-note">Sumber resmi KGK: ' + sourceLink(entry.catechismSourceUrl, 'Vatican.va') + '</p>' +
      '</div></section>' +
      '<section class="sabda-reading-part"><span class="sabda-part-number">05</span><div>' +
      '<h3>Pendalaman Iman Katolik</h3>' + textBlock(entry.faithDeepening) +
      '</div></section>' +
      '<section class="sabda-reading-part"><span class="sabda-part-number">06</span><div>' +
      '<h3>Renungan Harian</h3>' + textBlock(entry.reflection) +
      '</div></section>' +
      '<section class="sabda-reading-part"><span class="sabda-part-number">07</span><div>' +
      '<h3>Pertanyaan Refleksi</h3><ol class="sabda-question-list">' +
      entry.reflectionQuestions.map(function (question) { return '<li>' + escapeHtml(question) + '</li>'; }).join('') +
      '</ol></div></section>' +
      '<section class="sabda-reading-part"><span class="sabda-part-number">08</span><div>' +
      '<h3>Aksi Nyata</h3>' + textBlock(entry.action) +
      '</div></section>' +
      '<section class="sabda-reading-part sabda-prayer"><span class="sabda-part-number">09</span><div>' +
      '<h3>Doa Penutup</h3>' + textBlock(entry.closingPrayer) +
      '</div></section>' +
      '</article>'
    );
  }

  function renderArchive() {
    const dates = state.entries.filter(function (entry) {
      return entry.status === 'published' && publicationErrors(entry).length === 0;
    }).map(function (entry) { return entry.date; });
    const uniqueDates = Array.from(new Set(dates)).sort().reverse();
    const container = byId('sabda-archive-list');
    if (uniqueDates.length === 0) {
      container.innerHTML = '<p class="sabda-empty-archive">Arsip bacaan terbit akan muncul di sini.</p>';
      return;
    }
    container.innerHTML = uniqueDates.map(function (date) {
      const selected = date === state.selectedDate;
      return '<button type="button" class="sabda-archive-date' + (selected ? ' active' : '') +
        '" data-sabda-date="' + escapeHtml(date) + '"' +
        (selected ? ' aria-current="date"' : '') + '>' + escapeHtml(formatDate(date)) + '</button>';
    }).join('');
  }

  function renderPublic() {
    const dateInput = byId('sabda-selected-date');
    dateInput.value = state.selectedDate;
    const entry = publicEntryForDate(state.selectedDate);
    if (entry) {
      byId('sabda-public-content').innerHTML = renderPublicEntry(entry);
    } else {
      byId('sabda-public-content').innerHTML =
        '<div class="sabda-empty-state">' +
        '<span class="sabda-empty-icon" aria-hidden="true"><svg class="ui-icon" aria-hidden="true"><use href="#icon-info"></use></svg></span>' +
        '<h3>Belum ada bacaan terverifikasi untuk tanggal ini</h3>' +
        '<p>Konten hanya ditampilkan setelah sumber Injil dan KGK diperiksa oleh editor, lalu statusnya diubah menjadi <strong>Sudah diterbitkan</strong>.</p>' +
        '<p><svg class="ui-icon" aria-hidden="true"><use href="#icon-laptop"></use></svg>Entri yang dikelola di sini tersimpan di LocalStorage browser ini dan tidak tersinkron ke perangkat atau pengunjung lain.</p>' +
        '</div>';
    }
    renderArchive();
  }

  function renderAdminList() {
    const container = byId('sabda-entry-list');
    const entries = state.entries.slice().sort(function (a, b) {
      return b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt);
    });
    if (entries.length === 0) {
      container.innerHTML = '<div class="sabda-admin-empty">Belum ada entri. Mulai dengan menyimpan Draf.</div>';
      return;
    }
    container.innerHTML = entries.map(function (entry) {
      const incomplete = entry.status === 'ready' || entry.status === 'published'
        ? publicationErrors(entry).length > 0
        : false;
      return (
        '<article class="sabda-entry-card">' +
        '<div><span class="sabda-status-badge sabda-status-' + escapeHtml(entry.status) + '">' +
        escapeHtml(STATUS_LABELS[entry.status]) + '</span>' +
        '<h4>' + escapeHtml(entry.gospelReference || 'Referensi Injil belum diisi') + '</h4>' +
        '<p>' + escapeHtml(formatDate(entry.date)) + ' · ' + escapeHtml(entry.liturgicalDay || 'Hari liturgi belum diisi') + '</p>' +
        (incomplete ? '<p class="sabda-validation-warning">Belum memenuhi pemeriksaan publikasi; tidak tampil ke publik.</p>' : '') +
        '</div><div class="sabda-entry-actions">' +
        '<button type="button" class="btn btn-sm btn-outline" data-sabda-action="edit" data-sabda-id="' + escapeHtml(entry.id) + '">Sunting</button>' +
        '<button type="button" class="btn btn-sm btn-danger" data-sabda-action="delete" data-sabda-id="' + escapeHtml(entry.id) + '">Hapus</button>' +
        '</div></article>'
      );
    }).join('');
  }

  function renderAll() {
    renderPublic();
    renderAdminList();
  }

  function saveForm(event) {
    event.preventDefault();
    if (state.storageError) {
      setAlert('Penyimpanan lokal bermasalah. Data tidak disimpan agar konten lama tidak tertimpa.', 'error');
      return;
    }

    const entry = readForm();
    if (!entry.date) {
      setAlert('Tanggal liturgi wajib diisi.', 'error');
      byId('sabda-date').focus();
      return;
    }
    if (entry.status === 'review') {
      const errors = contentErrors(entry);
      if (errors.length) {
        setAlert('Lengkapi konten dan sumber sebelum mengirim untuk verifikasi: ' + errors.join(' '), 'error');
        return;
      }
    }
    if (entry.status === 'ready' || entry.status === 'published') {
      const errors = publicationErrors(entry);
      if (errors.length) {
        setAlert('Belum dapat disimpan dengan status "' + STATUS_LABELS[entry.status] + '": ' + errors.join(' '), 'error');
        return;
      }
      const duplicate = state.entries.some(function (item) {
        return item.date === entry.date && item.status === 'published' && item.id !== entry.id;
      });
      if (entry.status === 'published' && duplicate) {
        setAlert('Sudah ada bacaan yang diterbitkan untuk tanggal ini. Sunting entri tersebut agar hanya ada satu bacaan harian terbit.', 'error');
        return;
      }
    }

    const nextEntries = state.entries.filter(function (item) { return item.id !== entry.id; });
    nextEntries.push(entry);
    if (!saveEntries(nextEntries)) return;
    state.selectedDate = entry.date;
    resetForm();
    renderAll();
    setAlert('Entri berhasil disimpan sebagai "' + STATUS_LABELS[entry.status] + '".', 'success');
  }

  function handleEntryAction(event) {
    const button = event.target.closest('button[data-sabda-action]');
    if (!button) return;
    const id = button.getAttribute('data-sabda-id');
    if (button.getAttribute('data-sabda-action') === 'edit') {
      loadEntryIntoForm(id);
      return;
    }
    if (button.getAttribute('data-sabda-action') === 'delete') {
      const entry = state.entries.find(function (item) { return item.id === id; });
      if (!entry || !window.confirm('Hapus entri Sabda Hari Ini tanggal ' + formatDate(entry.date) + '?')) return;
      const nextEntries = state.entries.filter(function (item) { return item.id !== id; });
      if (saveEntries(nextEntries)) {
        if (state.editingId === id) resetForm();
        renderAll();
        setAlert('Entri Sabda Hari Ini berhasil dihapus dari browser ini.', 'success');
      }
    }
  }

  function init() {
    const today = todayISO();
    state.selectedDate = today;
    state.entries = loadEntries();
    byId('sabda-date').value = today;
    byId('sabda-verified-at').value = today;
    byId('sabda-selected-date').value = today;

    if (state.storageError) {
      byId('sabda-editor-form').querySelectorAll('input, textarea, select, button[type="submit"]').forEach(function (control) {
        control.disabled = true;
      });
    }

    byId('sabda-selected-date').addEventListener('change', function (event) {
      if (validISODate(event.target.value)) {
        state.selectedDate = event.target.value;
        renderPublic();
      }
    });
    byId('sabda-today-button').addEventListener('click', function () {
      state.selectedDate = todayISO();
      renderPublic();
    });
    byId('sabda-archive-list').addEventListener('click', function (event) {
      const button = event.target.closest('button[data-sabda-date]');
      if (!button) return;
      state.selectedDate = button.getAttribute('data-sabda-date');
      renderPublic();
    });
    byId('sabda-admin-toggle').addEventListener('click', function () {
      const panel = byId('sabda-admin-panel');
      const isOpening = panel.classList.contains('hidden');
      panel.classList.toggle('hidden', !isOpening);
      byId('sabda-admin-toggle').setAttribute('aria-expanded', isOpening ? 'true' : 'false');
      if (isOpening) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    byId('sabda-editor-form').addEventListener('submit', saveForm);
    byId('sabda-cancel-edit').addEventListener('click', resetForm);
    byId('sabda-entry-list').addEventListener('click', handleEntryAction);

    renderAll();
  }

  init();
})();
