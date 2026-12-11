(function () {
  'use strict';

  const STORAGE_KEY = 'sabdakelas_jurnal_v1';
  const GRADE_OPTIONS = {
    'SD': ['1', '2', '3', '4', '5', '6'],
    'SMP': ['7', '8', '9'],
    'SMA/SMK': ['10', '11', '12']
  };
  const GRADE_LABELS = {
    '1': 'I', '2': 'II', '3': 'III', '4': 'IV', '5': 'V', '6': 'VI',
    '7': 'VII', '8': 'VIII', '9': 'IX', '10': 'X', '11': 'XI', '12': 'XII'
  };
  const state = { entries: [], readOnly: false, context: null, editing: false };

  function byId(id) {
    return document.getElementById(id);
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function localDate() {
    const now = new Date();
    return now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  }

  function createId() {
    return 'jurnal-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  function setStatus(message, type) {
    const status = byId('journal-status');
    status.textContent = message;
    status.className = 'journal-status' + (type === 'error' ? ' error' : '');
    status.classList.remove('hidden');
  }

  function normalizeEntry(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      throw new Error('Format salah satu entri jurnal tidak valid.');
    }
    const levels = Object.keys(GRADE_OPTIONS);
    const level = levels.indexOf(raw.level) !== -1 ? raw.level : 'SD';
    const grade = GRADE_OPTIONS[level].indexOf(String(raw.grade)) !== -1 ? String(raw.grade) : GRADE_OPTIONS[level][0];
    const list = function (value) {
      return Array.isArray(value) ? value.filter(function (item) { return typeof item === 'string'; }).slice(0, 8) : [];
    };
    const count = function (value) {
      const number = Number(value);
      return Number.isFinite(number) && number >= 0 ? Math.floor(number) : 0;
    };
    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : createId(),
      date: typeof raw.date === 'string' ? raw.date : '',
      level: level,
      phase: typeof raw.phase === 'string' ? raw.phase : '',
      grade: grade,
      semester: raw.semester === '2' ? '2' : '1',
      topic: typeof raw.topic === 'string' ? raw.topic : '',
      role: typeof raw.role === 'string' ? raw.role : '',
      period: typeof raw.period === 'string' ? raw.period : '',
      meeting: count(raw.meeting),
      stages: list(raw.stages),
      atmosphere: list(raw.atmosphere),
      activities: typeof raw.activities === 'string' ? raw.activities : '',
      attendance: {
        present: count(raw.attendance && raw.attendance.present),
        sick: count(raw.attendance && raw.attendance.sick),
        permit: count(raw.attendance && raw.attendance.permit),
        absent: count(raw.attendance && raw.attendance.absent)
      },
      observation: typeof raw.observation === 'string' ? raw.observation : '',
      challenges: typeof raw.challenges === 'string' ? raw.challenges : '',
      reflection: typeof raw.reflection === 'string' ? raw.reflection : '',
      followUp: typeof raw.followUp === 'string' ? raw.followUp : '',
      createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString()
    };
  }

  function loadEntries() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) throw new Error('Struktur penyimpanan jurnal tidak valid.');
      return parsed.map(normalizeEntry);
    } catch (error) {
      state.readOnly = true;
      console.error('Gagal membaca jurnal kelas dari localStorage:', error);
      setStatus('Jurnal tidak dapat dibaca dari penyimpanan browser. Entri tidak diubah agar data lama tetap aman.', 'error');
      return [];
    }
  }

  function persistEntries(entries) {
    if (state.readOnly) {
      setStatus('Penyimpanan jurnal dinonaktifkan karena data lokal tidak dapat dibaca. Ekspor atau periksa penyimpanan browser sebelum melanjutkan.', 'error');
      return false;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch (error) {
      console.error('Gagal menyimpan jurnal kelas ke localStorage:', error);
      setStatus('Gagal menyimpan jurnal ke browser. Periksa ruang penyimpanan perangkat.', 'error');
      return false;
    }
    state.entries = entries;
    setStatus('Entri jurnal tersimpan di browser ini.', 'success');
    renderEntries();
    return true;
  }

  function fillGradeSelect(select, level, includeAll) {
    const previous = select.value;
    const options = includeAll ? '<option value="">Semua kelas</option>' : '';
    select.innerHTML = options + GRADE_OPTIONS[level].map(function (grade) {
      return '<option value="' + grade + '">' + level + ' Kelas ' + GRADE_LABELS[grade] + '</option>';
    }).join('');
    if (GRADE_OPTIONS[level].indexOf(previous) !== -1) select.value = previous;
  }

  function fillAllGradeFilter() {
    const select = byId('journal-filter-grade');
    const previous = select.value;
    select.innerHTML = '<option value="">Semua kelas</option>' + Object.keys(GRADE_OPTIONS).map(function (level) {
      return GRADE_OPTIONS[level].map(function (grade) {
        return '<option value="' + grade + '">' + level + ' Kelas ' + GRADE_LABELS[grade] + '</option>';
      }).join('');
    }).join('');
    select.value = previous;
  }

  function levelDescription(level) {
    if (level === 'SD') {
      return {
        role: 'Mode mengajar (Guru Kelas / Mapel)',
        rolePlaceholder: 'Contoh: Guru Kelas IV atau Guru Mapel',
        observation: 'Observasi kesiapan, kebiasaan positif, dan pendampingan',
        observationPlaceholder: 'Amati kesiapan emosi dalam aktivitas konkret/pendalaman Kitab Suci, kebiasaan belajar, dan dukungan personal anak.'
      };
    }
    if (level === 'SMP') {
      return {
        role: 'Rombongan belajar / kelas paralel',
        rolePlaceholder: 'Contoh: VII-A',
        observation: 'Observasi dinamika kelompok dan keaktifan diskusi',
        observationPlaceholder: 'Amati diskusi kelompok, sharing pengalaman hidup, kerja sama, dan adaptasi proses belajar pada masa remaja.'
      };
    }
    return {
      role: 'Kelas / jurusan',
      rolePlaceholder: 'Contoh: X IPA 1 atau XI Teknik',
      observation: 'Observasi pendalaman konsep dan kemandirian belajar',
      observationPlaceholder: 'Amati pendalaman ajaran Gereja/konsep, proyek, daya pikir kritis, dan kemandirian belajar.'
    };
  }

  function updateLevelGuidance() {
    const guidance = levelDescription(byId('journal-level').value);
    byId('journal-role-label').textContent = guidance.role;
    byId('journal-role').placeholder = guidance.rolePlaceholder;
    byId('journal-observation-label').textContent = guidance.observation;
    byId('journal-observation').placeholder = guidance.observationPlaceholder;
  }

  function syncContext(force) {
    if (typeof window.SabdaKelasJournalContext !== 'function') {
      setStatus('Konteks RPP belum tersedia. Muat ulang halaman untuk mencoba kembali.', 'error');
      return;
    }
    const next = window.SabdaKelasJournalContext();
    const previous = state.context;
    if (force || (previous && byId('journal-level').value === previous.level)) {
      byId('journal-level').value = next.level;
    }
    updateLevelGuidance();
    fillGradeSelect(byId('journal-grade'), byId('journal-level').value, false);
    fillAllGradeFilter();

    if (force || (previous && byId('journal-grade').value === previous.grade)) {
      if (GRADE_OPTIONS[byId('journal-level').value].indexOf(next.grade) !== -1) byId('journal-grade').value = next.grade;
    }
    if (force || (previous && byId('journal-semester').value === previous.semester)) {
      byId('journal-semester').value = next.semester;
    }
    if (force || (previous && byId('journal-phase').value === previous.phase)) {
      byId('journal-phase').value = next.phase;
    }
    if (force || (previous && byId('journal-topic').value === previous.topic)) {
      if (next.topic) byId('journal-topic').value = next.topic;
    }
    state.context = next;
  }

  function checkedValues(name) {
    return Array.prototype.map.call(document.querySelectorAll('input[name="' + name + '"]:checked'), function (input) {
      return input.value;
    });
  }

  function readForm() {
    return normalizeEntry({
      id: byId('journal-entry-id').value || createId(),
      date: byId('journal-date').value,
      level: byId('journal-level').value,
      phase: byId('journal-phase').value.trim(),
      grade: byId('journal-grade').value,
      semester: byId('journal-semester').value,
      topic: byId('journal-topic').value.trim(),
      role: byId('journal-role').value.trim(),
      period: byId('journal-period').value.trim(),
      meeting: byId('journal-meeting').value,
      stages: checkedValues('journal-stages'),
      atmosphere: checkedValues('journal-atmosphere'),
      activities: byId('journal-activities').value.trim(),
      attendance: {
        present: byId('journal-present').value,
        sick: byId('journal-sick').value,
        permit: byId('journal-permit').value,
        absent: byId('journal-absent').value
      },
      observation: byId('journal-observation').value.trim(),
      challenges: byId('journal-challenges').value.trim(),
      reflection: byId('journal-reflection').value.trim(),
      followUp: byId('journal-follow-up').value.trim()
    });
  }

  function escapeCsv(value) {
    return '"' + String(value == null ? '' : value).replace(/"/g, '""') + '"';
  }

  function attendanceText(entry) {
    return 'Hadir ' + entry.attendance.present + ', Sakit ' + entry.attendance.sick +
      ', Izin ' + entry.attendance.permit + ', Alpa ' + entry.attendance.absent;
  }

  function getFilteredEntries() {
    const query = byId('journal-search').value.trim().toLowerCase();
    const topic = byId('journal-filter-topic').value.trim().toLowerCase();
    const grade = byId('journal-filter-grade').value;
    const from = byId('journal-filter-from').value;
    const to = byId('journal-filter-to').value;
    return state.entries.filter(function (entry) {
      const searchable = [
        entry.topic, entry.phase, entry.role, entry.period, entry.activities, entry.observation,
        entry.challenges, entry.reflection, entry.followUp, entry.grade, entry.level
      ].join(' ').toLowerCase();
      return (!query || searchable.indexOf(query) !== -1) &&
        (!topic || entry.topic.toLowerCase().indexOf(topic) !== -1) &&
        (!grade || entry.grade === grade) &&
        (!from || entry.date >= from) &&
        (!to || entry.date <= to);
    }).sort(function (a, b) {
      return b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt);
    });
  }

  function renderEntries() {
    const entries = getFilteredEntries();
    byId('journal-result-count').textContent = entries.length + ' entri';
    byId('journal-empty-state').classList.toggle('hidden', entries.length > 0);
    byId('journal-entry-list').innerHTML = entries.map(function (entry) {
      const classLabel = entry.level + ' Kelas ' + GRADE_LABELS[entry.grade];
      const stages = entry.stages.length ? entry.stages.join(', ') : '—';
      const notes = [
        entry.activities && '<strong>Kegiatan:</strong> ' + escapeHtml(entry.activities),
        entry.observation && '<strong>Observasi:</strong> ' + escapeHtml(entry.observation),
        entry.challenges && '<strong>Kendala:</strong> ' + escapeHtml(entry.challenges),
        entry.reflection && '<strong>Refleksi:</strong> ' + escapeHtml(entry.reflection),
        entry.followUp && '<strong>Tindak lanjut:</strong> ' + escapeHtml(entry.followUp)
      ].filter(Boolean).join('<br>');
      return '<tr>' +
        '<td><strong>' + escapeHtml(entry.date) + '</strong><br>' + escapeHtml(classLabel) +
        (entry.role ? '<br><span>' + escapeHtml(entry.role) + '</span>' : '') +
        (entry.period ? '<br><span>JP ' + escapeHtml(entry.period) + '</span>' : '') +
        (entry.meeting ? '<br><span>Pertemuan ' + entry.meeting + '</span>' : '') + '</td>' +
        '<td><strong>' + escapeHtml(entry.topic) + '</strong><br><span>' + escapeHtml(entry.phase) + '</span></td>' +
        '<td>' + escapeHtml(attendanceText(entry)) + '<br><span>Tahap: ' + escapeHtml(stages) + '</span>' +
        (entry.atmosphere.length ? '<br><span>' + escapeHtml(entry.atmosphere.join(', ')) + '</span>' : '') + '</td>' +
        '<td>' + (notes || '—') + '</td>' +
        '<td class="no-print"><div class="journal-row-actions"><button type="button" class="btn btn-sm btn-ghost" data-journal-edit="' + escapeHtml(entry.id) + '">Edit</button>' +
        '<button type="button" class="btn btn-sm btn-danger" data-journal-delete="' + escapeHtml(entry.id) + '">Hapus</button></div></td>' +
        '</tr>';
    }).join('');
    byId('journal-entry-list').querySelectorAll('[data-journal-edit]').forEach(function (button) {
      button.addEventListener('click', function () { editEntry(button.getAttribute('data-journal-edit')); });
    });
    byId('journal-entry-list').querySelectorAll('[data-journal-delete]').forEach(function (button) {
      button.addEventListener('click', function () { deleteEntry(button.getAttribute('data-journal-delete')); });
    });
  }

  function clearForm() {
    byId('journal-entry-form').reset();
    byId('journal-entry-id').value = '';
    byId('journal-date').value = localDate();
    byId('journal-present').value = '0';
    byId('journal-sick').value = '0';
    byId('journal-permit').value = '0';
    byId('journal-absent').value = '0';
    state.editing = false;
    byId('journal-save-btn').textContent = 'Simpan Entri';
    byId('journal-cancel-btn').classList.add('hidden');
    syncContext(true);
    updateCharacterCount();
  }

  function updateCharacterCount() {
    byId('journal-activities-count').textContent = String(byId('journal-activities').value.length);
  }

  function editEntry(id) {
    const entry = state.entries.find(function (item) { return item.id === id; });
    if (!entry || state.readOnly) return;
    byId('journal-date').value = entry.date;
    byId('journal-level').value = entry.level;
    updateLevelGuidance();
    fillGradeSelect(byId('journal-grade'), entry.level, false);
    byId('journal-grade').value = entry.grade;
    byId('journal-phase').value = entry.phase;
    byId('journal-semester').value = entry.semester;
    byId('journal-topic').value = entry.topic;
    byId('journal-role').value = entry.role;
    byId('journal-period').value = entry.period;
    byId('journal-meeting').value = entry.meeting || '';
    byId('journal-activities').value = entry.activities;
    byId('journal-present').value = entry.attendance.present;
    byId('journal-sick').value = entry.attendance.sick;
    byId('journal-permit').value = entry.attendance.permit;
    byId('journal-absent').value = entry.attendance.absent;
    byId('journal-observation').value = entry.observation;
    byId('journal-challenges').value = entry.challenges;
    byId('journal-reflection').value = entry.reflection;
    byId('journal-follow-up').value = entry.followUp;
    byId('journal-entry-id').value = entry.id;
    document.querySelectorAll('input[name="journal-stages"], input[name="journal-atmosphere"]').forEach(function (input) {
      const selected = input.name === 'journal-stages' ? entry.stages : entry.atmosphere;
      input.checked = selected.indexOf(input.value) !== -1;
    });
    state.editing = true;
    byId('journal-save-btn').textContent = 'Simpan Perubahan';
    byId('journal-cancel-btn').classList.remove('hidden');
    updateCharacterCount();
    byId('journal-entry-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function deleteEntry(id) {
    const entry = state.entries.find(function (item) { return item.id === id; });
    if (!entry || state.readOnly) return;
    if (!window.confirm('Hapus catatan jurnal ' + entry.date + ' — ' + entry.topic + '? Tindakan ini tidak dapat dibatalkan.')) return;
    const remaining = state.entries.filter(function (item) { return item.id !== id; });
    if (persistEntries(remaining) && byId('journal-entry-id').value === id) clearForm();
  }

  function saveEntry(event) {
    event.preventDefault();
    if (state.readOnly || !byId('journal-entry-form').reportValidity()) return;
    const entry = readForm();
    const current = state.entries.find(function (item) { return item.id === entry.id; });
    entry.createdAt = current ? current.createdAt : new Date().toISOString();
    entry.updatedAt = new Date().toISOString();
    const next = current
      ? state.entries.map(function (item) { return item.id === entry.id ? entry : item; })
      : state.entries.concat([entry]);
    if (persistEntries(next)) clearForm();
  }

  function duplicateEntry() {
    if (state.readOnly) return;
    if (!byId('journal-entry-form').reportValidity()) return;
    const entry = readForm();
    const targetRole = byId('journal-duplicate-role').value.trim();
    if (!targetRole || targetRole === entry.role) {
      setStatus('Isi nama rombongan belajar atau kelas paralel tujuan yang berbeda.', 'error');
      return;
    }
    entry.id = createId();
    entry.role = targetRole;
    entry.createdAt = new Date().toISOString();
    entry.updatedAt = entry.createdAt;
    if (persistEntries(state.entries.concat([entry]))) {
      setStatus('Catatan berhasil diduplikasi ke ' + targetRole + '.', 'success');
      byId('journal-duplicate-role').value = '';
    }
  }

  function entriesAsText(entries) {
    if (!entries.length) return 'Tidak ada catatan jurnal pada filter ini.';
    return entries.map(function (entry) {
      return [
        entry.date + ' | ' + entry.level + ' Kelas ' + GRADE_LABELS[entry.grade] + ' | ' + entry.topic,
        'Fase/semester: ' + entry.phase + ' / Semester ' + entry.semester + (entry.meeting ? ' / Pertemuan ' + entry.meeting : ''),
        'Jam pelajaran: ' + (entry.period || '—') + ' | ' + attendanceText(entry),
        'Tahap: ' + (entry.stages.join(', ') || '—'),
        'Suasana: ' + (entry.atmosphere.join(', ') || '—'),
        'Kegiatan: ' + (entry.activities || '—'),
        'Observasi: ' + (entry.observation || '—'),
        'Kendala: ' + (entry.challenges || '—'),
        'Refleksi guru: ' + (entry.reflection || '—'),
        'Tindak lanjut: ' + (entry.followUp || '—')
      ].join('\n');
    }).join('\n\n');
  }

  function copyText() {
    const text = entriesAsText(getFilteredEntries());
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        setStatus('Catatan tersalin. Silakan tempel ke dokumen atau WhatsApp.', 'success');
      }).catch(function (error) {
        console.error('Gagal menyalin teks jurnal:', error);
        setStatus('Teks tidak dapat disalin otomatis. Periksa izin clipboard browser.', 'error');
      });
      return;
    }
    const temporary = document.createElement('textarea');
    temporary.value = text;
    temporary.setAttribute('readonly', '');
    temporary.style.position = 'fixed';
    temporary.style.opacity = '0';
    document.body.appendChild(temporary);
    temporary.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(temporary);
    setStatus(copied ? 'Catatan tersalin. Silakan tempel ke dokumen atau WhatsApp.' : 'Browser tidak mengizinkan penyalinan teks.', copied ? 'success' : 'error');
  }

  function downloadCsv() {
    const entries = getFilteredEntries();
    const headers = ['Tanggal', 'Jenjang', 'Fase', 'Kelas', 'Semester', 'Unit/Topik', 'Mode/Rombel/Jurusan', 'Jam Pelajaran', 'Pertemuan', 'Hadir', 'Sakit', 'Izin', 'Alpa', 'Tahapan', 'Suasana', 'Kegiatan', 'Observasi', 'Kendala', 'Refleksi Guru', 'Tindak Lanjut'];
    const rows = entries.map(function (entry) {
      return [
        entry.date, entry.level, entry.phase, entry.grade, entry.semester, entry.topic, entry.role, entry.period, entry.meeting,
        entry.attendance.present, entry.attendance.sick, entry.attendance.permit, entry.attendance.absent,
        entry.stages.join('; '), entry.atmosphere.join('; '), entry.activities, entry.observation,
        entry.challenges, entry.reflection, entry.followUp
      ].map(escapeCsv).join(',');
    });
    const blob = new Blob(['\uFEFF' + [headers.map(escapeCsv).join(',')].concat(rows).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'jurnal-kelas-sabdakelas-' + localDate() + '.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    setStatus('CSV jurnal berhasil disiapkan sebagai cadangan lokal.', 'success');
  }

  function printJournal() {
    if (!getFilteredEntries().length) {
      setStatus('Tidak ada catatan pada filter ini untuk dicetak.', 'error');
      return;
    }
    document.body.classList.add('jurnal-printing');
    window.print();
  }

  function bindEvents() {
    byId('journal-entry-form').addEventListener('submit', saveEntry);
    byId('journal-cancel-btn').addEventListener('click', clearForm);
    byId('journal-duplicate-btn').addEventListener('click', duplicateEntry);
    byId('journal-level').addEventListener('change', function () {
      fillGradeSelect(byId('journal-grade'), byId('journal-level').value, false);
      updateLevelGuidance();
    });
    ['journal-search', 'journal-filter-grade', 'journal-filter-topic', 'journal-filter-from', 'journal-filter-to'].forEach(function (id) {
      byId(id).addEventListener('input', renderEntries);
      byId(id).addEventListener('change', renderEntries);
    });
    byId('journal-copy-btn').addEventListener('click', copyText);
    byId('journal-csv-btn').addEventListener('click', downloadCsv);
    byId('journal-print-btn').addEventListener('click', printJournal);
    byId('journal-activities').addEventListener('input', updateCharacterCount);
    document.querySelectorAll('.journal-tag').forEach(function (button) {
      button.addEventListener('click', function () {
        const field = byId(button.getAttribute('data-journal-field'));
        const tag = button.getAttribute('data-tag');
        const value = field.value.trim();
        const appended = value ? value + (value.indexOf(tag) !== -1 ? '' : ' · ' + tag) : tag;
        if (appended.length <= Number(field.getAttribute('maxlength'))) field.value = appended;
        else setStatus('Tag tidak ditambahkan karena batas 400 karakter akan terlampaui.', 'error');
      });
    });
    document.querySelectorAll('a[href="#jurnal-kelas"]').forEach(function (link) {
      link.addEventListener('click', function () {
        window.setTimeout(function () { byId('journal-topic').focus({ preventScroll: true }); }, 250);
      });
    });
    window.addEventListener('sabdakelas:contextchange', function () {
      if (!state.editing) syncContext(false);
    });
    window.addEventListener('afterprint', function () {
      document.body.classList.remove('jurnal-printing');
    });
  }

  function init() {
    state.entries = loadEntries();
    fillGradeSelect(byId('journal-grade'), 'SD', false);
    fillAllGradeFilter();
    bindEvents();
    byId('journal-date').value = localDate();
    syncContext(true);
    renderEntries();
    if (state.readOnly) {
      byId('journal-entry-form').querySelectorAll('input, select, textarea, button').forEach(function (control) {
        control.disabled = true;
      });
      byId('journal-duplicate-btn').disabled = true;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
