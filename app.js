/* KALENDAR MALAYSIA — UI application */
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem('km_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('km_' + k, JSON.stringify(v)); } catch (e) {} },
};
const S = Object.assign({ state: 'KUL', zone: 'WLY01', lang: 'ms', theme: 'system',
  notify: { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false },
  installDismissedAt: 0 }, store.get('settings', {}));
let personal = store.get('events', []);
let view = 'home', calMode = 'month';
const todayMYT = () => kmNowMYT().iso;
let selectedDate = todayMYT();
let calCursor = { y: +selectedDate.slice(0, 4), m: +selectedDate.slice(5, 7) - 1 };
let prayerCursor = { ...calCursor };
const filters = new Set(['federal','state','school','islamic','cultural','personal']);
const prayerMem = {}; // zone|y-m -> {days,bearing,serverTime,fetchedAt,source,error}
let deferredInstall = null, lastTickDate = todayMYT(), firedNotify = store.get('fired', {});

const I18N = {
  ms: { offline:'Anda luar talian — data tersimpan dipaparkan.', settings:'Tetapan', state:'Negeri / Wilayah',
    zone:'Zon Waktu Solat JAKIM', gps:'Kesan zon terdekat (GPS)', gpsNote:'GPS hanya digunakan selepas kebenaran anda dan zon tidak ditukar tanpa pengesahan.',
    language:'Bahasa / Language', theme:'Tema', prayerNotify:'Peringatan Waktu Solat',
    notifyNote:'Peringatan berfungsi semasa aplikasi dibuka / di latar belakang PWA yang disokong. Azan tidak dimainkan secara automatik.',
    install:'Pasang Aplikasi', about:'Perihal & Sumber Data', openCalendar:'Buka Kalendar', upcoming:'Akan Datang',
    seeAll:'Lihat Semua', today:'Hari Ini', month:'Bulan', year:'Tahun', agenda:'Agenda', addEvent:'Acara',
    holidays:'Cuti Umum', school:'Kalendar Sekolah KPM', monthlySchedule:'Jadual Bulanan', myEvents:'Acara Saya',
    eventsNote:'Acara peribadi disimpan dalam peranti ini sahaja dan tidak bercampur dengan data rasmi.',
    evTitle:'Tajuk', evDesc:'Penerangan', evStart:'Tarikh Mula', evEnd:'Tarikh Tamat', evAllDay:'Sepanjang hari',
    evStartTime:'Masa Mula', evEndTime:'Masa Tamat', evCategory:'Kategori', evRepeat:'Ulang', evReminder:'Peringatan',
    delete:'Padam', cancel:'Batal', save:'Simpan', installTitle:'Pasang KALENDAR MALAYSIA',
    installDesc:'Akses pantas dari skrin utama, berfungsi luar talian, waktu solat JAKIM sentiasa di tangan.', later:'Nanti',
    home:'Utama', calendar:'Kalendar', prayer:'Waktu Solat', ramadan:'Ramadan', events:'Acara Saya',
    nextPrayer:'SOLAT SETERUSNYA', countdown:'Baki masa', nowPrayer:'Waktu semasa', dailyTimes:'Waktu Solat Harian',
    sourceJakim:'Sumber rasmi: JAKIM e-Solat', updated:'Dikemas kini', cached:'Data tersimpan (cache)',
    retry:'Cuba Semula', prayerFail:'Waktu solat rasmi tidak dapat diambil buat masa ini.',
    prayerFailNote:'Tiada waktu anggaran dipaparkan. Semak sambungan internet dan cuba semula, atau semak e-solat.gov.my.',
    nextHoliday:'Cuti Umum Seterusnya', nextSchool:'Cuti Sekolah Seterusnya', nextFestival:'Perayaan / Hari Islam Seterusnya',
    schoolToday:'Status Sekolah Hari Ini', inDays:n=>n===0?'Hari ini':n===1?'Esok':`Lagi ${n} hari`, ongoing:'Sedang berlangsung',
    daysLeft:n=>`${n} hari lagi`, schoolOn:'Hari persekolahan', schoolOff:'Cuti sekolah',
    federal:'Persekutuan', stateH:'Negeri', special:'Cuti Khas', replacement:'Cuti Ganti', schoolT:'Sekolah',
    festival:'Perayaan', personal:'Peribadi', islamic:'Islam', cultural:'Budaya', all:'Semua',
    provisional:'Tertakluk pengisytiharan', expected:'Dijangka', hijriApprox:'Hijri kiraan — tertakluk pengisytiharan rasmi',
    hijriOfficial:'Hijri rasmi JAKIM', noEvents:'Tiada acara pada tarikh ini.', searchPh:'Cari cuti, perayaan, acara atau tarikh (cth 31/08/2026)…',
    noResults:'Tiada hasil ditemui.', loading:'Memuatkan data rasmi JAKIM…', notProvided:'—',
    ramadanDay:n=>`Ramadan Hari ke-${n}`, toImsak:'Baki ke Imsak', toBerbuka:'Baki ke Berbuka (Maghrib)',
    ramadanStarts:'Ramadan bermula', search:'Cari', addEvTitle:'Tambah Acara', editEvTitle:'Sunting Acara',
    saved:'Disimpan ✓', deleted:'Dipadam', confirmDelete:'Padam acara ini?', gpsFail:'Lokasi tidak dapat dikesan.',
    gpsConfirm:(z,a)=>`Zon terdekat dikesan: ${z} — ${a}. Tukar zon waktu solat?`,
    manualInstall:'Pada pelayar ini: buka menu ⋮ / Kongsi, kemudian pilih “Tambah ke Skrin Utama / Install app”.',
    dataNote:(y,s)=>`Senarai cuti umum ${y} untuk ${s} (persekutuan + negeri + cuti khas + cuti ganti).`,
    group:'Kumpulan', sessionStart:'Sesi bermula', lastDay:'Hari terakhir', breaks:'Cuti penggal & perayaan',
    date:'Tarikh', hijri:'Hijri', obligatory:'Solat fardu', extra:'Tambahan',
    outsideData:'Data rasmi tersedia untuk 2026–2027. Tahun lain akan ditambah apabila jadual rasmi diterbitkan.',
    upcomingEmpty:'Tiada acara akan datang dalam tempoh ini.', edit:'Sunting',
    notifyOn:'Peringatan diaktifkan', notifyDenied:'Kebenaran notifikasi ditolak oleh pelayar.',
  },
  en: { offline:'You are offline — showing saved data.', settings:'Settings', state:'State / Territory',
    zone:'JAKIM Prayer Zone', gps:'Detect nearest zone (GPS)', gpsNote:'GPS is used only with your permission and your zone is never changed without confirmation.',
    language:'Bahasa / Language', theme:'Theme', prayerNotify:'Prayer Reminders',
    notifyNote:'Reminders work while the app is open / in supported PWA background. Azan is not played automatically.',
    install:'Install App', about:'About & Data Sources', openCalendar:'Open Calendar', upcoming:'Upcoming',
    seeAll:'See All', today:'Today', month:'Month', year:'Year', agenda:'Agenda', addEvent:'Event',
    holidays:'Public Holidays', school:'KPM School Calendar', monthlySchedule:'Monthly Schedule', myEvents:'My Events',
    eventsNote:'Personal events are stored only on this device and never mixed with official data.',
    evTitle:'Title', evDesc:'Description', evStart:'Start Date', evEnd:'End Date', evAllDay:'All day',
    evStartTime:'Start Time', evEndTime:'End Time', evCategory:'Category', evRepeat:'Repeat', evReminder:'Reminder',
    delete:'Delete', cancel:'Cancel', save:'Save', installTitle:'Install KALENDAR MALAYSIA',
    installDesc:'Quick access from your home screen, works offline, official JAKIM prayer times always at hand.', later:'Later',
    home:'Home', calendar:'Calendar', prayer:'Prayer Times', ramadan:'Ramadan', events:'My Events',
    nextPrayer:'NEXT PRAYER', countdown:'Time remaining', nowPrayer:'Current time', dailyTimes:'Daily Prayer Times',
    sourceJakim:'Official source: JAKIM e-Solat', updated:'Updated', cached:'Cached data',
    retry:'Retry', prayerFail:'Official prayer times could not be retrieved right now.',
    prayerFailNote:'No estimated times are shown. Check your connection and retry, or check e-solat.gov.my.',
    nextHoliday:'Next Public Holiday', nextSchool:'Next School Break', nextFestival:'Next Festival / Islamic Day',
    schoolToday:'School Status Today', inDays:n=>n===0?'Today':n===1?'Tomorrow':`In ${n} days`, ongoing:'Ongoing now',
    daysLeft:n=>`${n} days to go`, schoolOn:'School day', schoolOff:'School holiday',
    federal:'Federal', stateH:'State', special:'Special Holiday', replacement:'Replacement', schoolT:'School',
    festival:'Festival', personal:'Personal', islamic:'Islamic', cultural:'Cultural', all:'All',
    provisional:'Subject to announcement', expected:'Expected', hijriApprox:'Calculated Hijri — subject to official announcement',
    hijriOfficial:'Official JAKIM Hijri', noEvents:'No events on this date.', searchPh:'Search holidays, festivals, events or a date (e.g. 31/08/2026)…',
    noResults:'No results found.', loading:'Loading official JAKIM data…', notProvided:'—',
    ramadanDay:n=>`Ramadan Day ${n}`, toImsak:'Until Imsak', toBerbuka:'Until Berbuka (Maghrib)',
    ramadanStarts:'Ramadan begins', search:'Search', addEvTitle:'Add Event', editEvTitle:'Edit Event',
    saved:'Saved ✓', deleted:'Deleted', confirmDelete:'Delete this event?', gpsFail:'Could not detect location.',
    gpsConfirm:(z,a)=>`Nearest zone detected: ${z} — ${a}. Switch prayer zone?`,
    manualInstall:'In this browser: open the ⋮ / Share menu, then choose “Add to Home Screen / Install app”.',
    dataNote:(y,s)=>`${y} public holidays for ${s} (federal + state + special + replacement).`,
    group:'Group', sessionStart:'Session begins', lastDay:'Last school day', breaks:'Term & festive breaks',
    date:'Date', hijri:'Hijri', obligatory:'Obligatory prayers', extra:'Additional',
    outsideData:'Official data covers 2026–2027. Further years will be added when official schedules are published.',
    upcomingEmpty:'No upcoming events in this period.', edit:'Edit',
    notifyOn:'Reminders enabled', notifyDenied:'Notification permission was denied by the browser.',
  },
};
const t = k => I18N[S.lang][k] ?? I18N.ms[k] ?? k;
const MONTHS = { ms:['Januari','Februari','Mac','April','Mei','Jun','Julai','Ogos','September','Oktober','November','Disember'],
  en:['January','February','March','April','May','June','July','August','September','October','November','December'] };
const DOW = { ms:['Ahad','Isnin','Selasa','Rabu','Khamis','Jumaat','Sabtu'],
  en:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'] };
const DOW_S = { ms:['Ahd','Isn','Sel','Rab','Kha','Jum','Sab'], en:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'] };
function fmtDate(iso, long) {
  const d = kmParseISO(iso);
  return `${long ? DOW[S.lang][d.getUTCDay()] + ', ' : ''}${d.getUTCDate()} ${MONTHS[S.lang][d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
function evTitle(e) { return S.lang === 'en' ? e.titleEn : e.titleMs; }
function evDesc(e) { return S.lang === 'en' ? e.descEn : e.descMs; }
function stateName(code) { const s = kmState(code); return S.lang === 'en' ? s[2] : s[1]; }
function saveSettings() { store.set('settings', S); }
function toast(msg) { const el = $('toast'); el.textContent = msg; el.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => el.hidden = true, 2600); }

/* ---------- filtering ---------- */
function typeDim(e) {
  if (e.type === 'federal') return 'federal';
  if (['state','special','replacement'].includes(e.type)) return 'state';
  if (e.type === 'school') return 'school';
  if (e.type === 'personal') return 'personal';
  return null; // festival -> category dimension only
}
function catDim(e) {
  if (e.cat === 'islamic') return 'islamic';
  if (['chinese','hindu','christian','buddhist','harvest'].includes(e.cat)) return 'cultural';
  return null;
}
function passFilter(e) {
  const td = typeDim(e), cd = catDim(e);
  if (td && !filters.has(td)) return false;
  if (cd && !filters.has(cd)) return false;
  if (!td && !cd) return true;
  return true;
}
function dotClass(e) {
  if (e.type === 'federal') return 'federal';
  if (['state','special','replacement'].includes(e.type)) return 'state';
  if (e.type === 'school') return 'school';
  if (e.type === 'personal') return 'personal';
  return e.cat === 'islamic' ? 'islamic' : 'cultural';
}
function tagHtml(e) {
  const map = { federal:['federal',t('federal')], state:['state',t('stateH')], special:['state',t('special')],
    replacement:['state',t('replacement')], school:['school',t('schoolT')], festival:[e.cat==='islamic'?'islamic':'cultural',t('festival')],
    personal:['personal',t('personal')] };
  const [cls, label] = map[e.type] || ['personal', e.type];
  let h = `<span class="tag ${cls}">${label}</span>`;
  if (e.cat === 'islamic' && e.type !== 'festival') h += `<span class="tag islamic">${t('islamic')}</span>`;
  if (catDim(e) === 'cultural' && e.type !== 'festival') h += `<span class="tag cultural">${t('cultural')}</span>`;
  if (e.prov) h += `<span class="tag prov">* ${t('provisional')}</span>`;
  if (e.expected) h += `<span class="tag prov">${t('expected')}</span>`;
  return h;
}
function personalBetween(a, b) {
  return personal.flatMap(ev => kmPersonalOccurrences(ev, a, b));
}
function allEventsBetween(a, b) {
  return kmEventsBetween(a, b, S.state).concat(personalBetween(a, b))
    .filter(passFilter).sort((x, y) => x.date.localeCompare(y.date));
}
function eventRow(e, showYear) {
  const d = kmParseISO(e.date);
  const range = e.end && e.end !== e.date ? ` – ${fmtDate(e.end)}` : '';
  const time = e.type === 'personal' && !e.allDay ? ` · ${e.startTime}–${e.endTime}` : '';
  return `<button class="event-row" data-date="${e.date}">
    <span class="date-badge"><span class="d">${d.getUTCDate()}</span><br>
    <span class="m">${MONTHS[S.lang][d.getUTCMonth()].slice(0,3)}${showYear ? ' ' + d.getUTCFullYear() : ''}</span></span>
    <span class="event-main"><span class="event-title">${esc(evTitle(e))}</span>
    <span class="event-sub" style="display:block">${tagHtml(e)}${fmtDate(e.date)}${range}${time}</span>
    ${e.type === 'personal' && e.desc ? `<span class="event-sub" style="display:block">${esc(e.desc)}</span>` : ''}
    </span></button>`;
}
function legendHtml() {
  return [['federal',t('federal')],['state',t('stateH')],['school',t('schoolT')],
    ['islamic',t('islamic')],['cultural',t('cultural')],['personal',t('personal')]]
    .map(([c,l]) => `<span><i class="dot ${c}"></i>${l}</span>`).join('');
}
function chipsHtml() {
  return [['federal',t('federal')],['state',t('stateH')],['school',t('schoolT')],
    ['islamic',t('islamic')],['cultural',t('cultural')],['personal',t('personal')]]
    .map(([c,l]) => `<button class="chip ${filters.has(c)?'on':''}" data-filter="${c}">${l}</button>`).join('');
}

/* ---------- prayer data ---------- */
async function loadPrayerMonth(zone, y, m, force) {
  const key = `${zone}|${y}-${m}`;
  if (!force && prayerMem[key]) return prayerMem[key];
  const cacheKey = `prayer_${zone}_${y}-${String(m+1).padStart(2,'0')}`;
  const cached = store.get(cacheKey, null);
  try {
    const data = await kmFetchPrayerMonth(zone, y, m);
    const rec = { ...data, fetchedAt: new Date().toISOString(), source: 'live', error: null };
    store.set(cacheKey, rec); prayerMem[key] = rec; return rec;
  } catch (err) {
    if (cached && cached.days) {
      const rec = { ...cached, source: 'cache', error: String(err.message || err) };
      prayerMem[key] = rec; return rec;
    }
    const rec = { days: {}, fetchedAt: null, source: 'error', error: String(err.message || err) };
    prayerMem[key] = rec; return rec;
  }
}
async function prayerDay(iso) {
  const y = +iso.slice(0,4), m = +iso.slice(5,7) - 1;
  const rec = await loadPrayerMonth(S.zone, y, m);
  return { day: rec.days[iso] || null, rec };
}
function zoneLabel() {
  const z = kmZone(S.zone);
  const place = S.zone === 'WLY01' ? 'Kuala Lumpur' : z[2].split(',')[0];
  return `${place} · ${S.zone}`;
}
function prayerCellsHtml(day, nextKey) {
  const h = day.hijri ? kmHijriFromJakim(day.hijri) : kmHijri(day.date);
  const ramadan = h && h.m === 9;
  return KM_PRAYER_FIELDS.map(([key, ms, en, oblig]) => {
    const keyCls = ramadan && ['imsak','fajr','maghrib'].includes(key) ? ' ramadan-key' : '';
    return `<div class="prayer-cell ${key===nextKey?'next':''}${keyCls}">
      <div class="pn">${S.lang==='en'?en:ms}${oblig?'':' ·'}</div>
      <div class="pt">${day[key] || t('notProvided')}</div></div>`;
  }).join('');
}
async function renderPrayerWidget(el, big) {
  if (!el) return;
  el.innerHTML = `<div class="prayer-error"><b>🕌 ${zoneLabel()}</b><p class="muted">${t('loading')}</p></div>`;
  const now = kmNowMYT();
  const { day, rec } = await prayerDay(now.iso);
  const tomorrow = await prayerDay(kmAddDays(now.iso, 1));
  if (!day) {
    el.innerHTML = `<div class="prayer-error"><b>🕌 ${zoneLabel()}</b>
      <p>${t('prayerFail')}</p><p class="muted small">${t('prayerFailNote')}</p>
      <button class="btn btn-primary btn-sm" data-retry-prayer>${t('retry')}</button></div>`;
    return;
  }
  const np = kmNextPrayer(day, tomorrow.day, now.pseudo);
  const h = kmHijriFromJakim(day.hijri) || kmHijri(now.iso);
  el.innerHTML = `<div class="prayer-hero">
    <div class="loc">🕌 ${esc(zoneLabel())}</div>
    <div class="small" style="opacity:.9">${fmtDate(now.iso, true)} · ${kmHijriLabel(h, S.lang)}${h && h.official ? '' : ' *'}</div>
    <div class="next-label">${t('nextPrayer')}</div>
    <div class="next-name" id="nextPrayerName">${np.next ? (S.lang==='en'?np.next.en:np.next.ms) : '—'}</div>
    <div class="next-time" id="nextPrayerTime">${np.next ? np.next.time : ''}</div>
    <div class="countdown">${t('countdown')}: <span id="prayerCountdown">--:--:--</span></div>
    ${np.current ? `<div class="cur">${t('nowPrayer')}: ${S.lang==='en'?np.current.en:np.current.ms} (${np.current.time})</div>` : ''}
    <div class="prayer-grid">${prayerCellsHtml(day, np.next && np.next.date === now.iso ? np.next.key : null)}</div>
    <div class="prayer-foot">${t('dailyTimes')} · ${t('sourceJakim')} (${S.zone}) ·
      ${rec.source === 'cache' ? `${t('cached')} · ` : ''}${t('updated')}: ${rec.fetchedAt ? new Date(rec.fetchedAt).toLocaleString(S.lang==='en'?'en-MY':'ms-MY') : '—'}
      <br><span style="opacity:.85">· = ${t('extra')} (Imsak, Syuruk, Dhuha)</span></div>
  </div>`;
  tickCountdown();
}
function tickCountdown() {
  const el = $('prayerCountdown'); if (!el) return;
  const now = kmNowMYT();
  const y = +now.iso.slice(0,4), m = +now.iso.slice(5,7) - 1;
  const rec = prayerMem[`${S.zone}|${y}-${m}`];
  const day = rec && rec.days[now.iso];
  if (!day) return;
  const tIso = kmAddDays(now.iso, 1);
  const rec2 = prayerMem[`${S.zone}|${+tIso.slice(0,4)}-${+tIso.slice(5,7)-1}`];
  const np = kmNextPrayer(day, rec2 && rec2.days[tIso], now.pseudo);
  if (!np.next) { el.textContent = '--:--:--'; return; }
  let s = Math.max(0, Math.floor((np.next.at - now.pseudo) / 1000));
  const hh = String(Math.floor(s/3600)).padStart(2,'0'), mm = String(Math.floor(s%3600/60)).padStart(2,'0'), ss = String(s%60).padStart(2,'0');
  el.textContent = `${hh}:${mm}:${ss}`;
  const nameEl = $('nextPrayerName'), timeEl = $('nextPrayerTime');
  if (nameEl) nameEl.textContent = S.lang === 'en' ? np.next.en : np.next.ms;
  if (timeEl) timeEl.textContent = np.next.time;
  const rEl = $('ramadanCountdown');
  if (rEl) rEl.textContent = `${hh}:${mm}:${ss}`;
}

/* ---------- calendar rendering ---------- */
function monthGridHtml(y, m, compact) {
  const first = new Date(Date.UTC(y, m, 1));
  const startOffset = first.getUTCDay();
  const daysIn = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const gridStart = kmAddDays(kmISO(first), -startOffset);
  const gridEnd = kmAddDays(gridStart, 41);
  const events = allEventsBetween(gridStart, gridEnd);
  const byDate = {};
  for (const e of events) {
    let d = e.date < gridStart ? gridStart : e.date;
    const end = e.end > gridEnd ? gridEnd : e.end;
    while (d <= end) { (byDate[d] ||= []).push(e); d = kmAddDays(d, 1); }
  }
  const weekend = kmState(S.state)[3];
  let h = '<div class="cal-grid">' + DOW_S[S.lang].map((d, i) => {
    const we = weekend === 'SS' ? (i === 0 || i === 6) : (i === 5 || i === 6);
    return `<div class="cal-dow ${we?'we':''}">${d}</div>`;
  }).join('');
  for (let i = 0; i < 42; i++) {
    const iso = kmAddDays(gridStart, i);
    const d = kmParseISO(iso);
    const evs = byDate[iso] || [];
    const isHoliday = evs.some(e => ['federal','state','special','replacement'].includes(e.type));
    const isSchool = evs.some(e => e.type === 'school' && e.end !== e.date || (e.type==='school' && /Cuti|Break/.test(e.titleMs+e.titleEn)));
    const hijri = kmHijri(iso);
    const dots = [...new Set(evs.map(dotClass))].slice(0, 4)
      .map(c => `<i class="dot ${c}"></i>`).join('');
    h += `<button class="cal-cell ${d.getUTCMonth()!==m?'out':''} ${isHoliday?'holiday':''} ${isSchool?'school':''}
      ${iso===todayMYT()?'today':''} ${iso===selectedDate?'selected':''}" data-date="${iso}"
      aria-label="${fmtDate(iso, true)}">
      <span class="g">${d.getUTCDate()}</span>
      ${compact ? '' : `<span class="h">${hijri ? hijri.d + ' ' + (S.lang==='en'?KM_HIJRI_MONTHS_EN:KM_HIJRI_MONTHS_MS)[hijri.m-1].slice(0,3) : ''}</span>`}
      <span class="dots">${dots}</span></button>`;
    if (i >= startOffset + daysIn - 1 && (i + 1) % 7 === 0) break;
  }
  return h + '</div>';
}
function renderCalendar() {
  const { y, m } = calCursor;
  $('calTitle').textContent = `${MONTHS[S.lang][m]} ${y}`;
  const h1 = kmHijri(kmISO(new Date(Date.UTC(y, m, 1))));
  const h2 = kmHijri(kmISO(new Date(Date.UTC(y, m + 1, 0))));
  $('calHijriTitle').textContent = h1 && h2
    ? `${kmHijriLabel(h1, S.lang)} – ${kmHijriLabel(h2, S.lang)}` : '';
  $('filterChips').innerHTML = chipsHtml();
  $('legendCal').innerHTML = legendHtml();
  $('monthCalendar').hidden = calMode !== 'month';
  $('yearCalendar').hidden = calMode !== 'year';
  if (calMode === 'month') {
    $('monthCalendar').innerHTML = (y < 2026 || y > 2027)
      ? `<p class="muted small">${t('outsideData')}</p>` : '';
    $('monthCalendar').innerHTML += monthGridHtml(y, m, false);
  } else {
    $('yearCalendar').innerHTML = '<div class="year-grid">' + Array.from({length:12}, (_, mm) => {
      const first = new Date(Date.UTC(y, mm, 1));
      const off = first.getUTCDay(), dim = new Date(Date.UTC(y, mm+1, 0)).getUTCDate();
      const evs = kmEventsBetween(kmISO(first), kmISO(new Date(Date.UTC(y, mm, dim))), S.state);
      const hol = new Set(), sch = new Set();
      for (const e of evs) { let d = e.date; while (d <= e.end) {
        if (['federal','state','special','replacement'].includes(e.type)) hol.add(d);
        if (e.type === 'school') sch.add(d); d = kmAddDays(d, 1); } }
      let cells = '<i></i>'.repeat(off);
      for (let d = 1; d <= dim; d++) {
        const iso = kmISO(new Date(Date.UTC(y, mm, d)));
        cells += `<i class="${hol.has(iso)?'hol':''} ${sch.has(iso)?'sch':''} ${iso===todayMYT()?'tod':''}">${d}</i>`;
      }
      return `<button class="mini-month" data-month="${mm}"><b>${MONTHS[S.lang][mm]}</b>
        <span class="mini-grid">${cells}</span></button>`;
    }).join('') + '</div>';
  }
  renderDayDetail();
}
async function renderDayDetail() {
  const el = $('dayDetail'); if (!el) return;
  const evs = kmEventsOn(selectedDate, S.state).concat(personalBetween(selectedDate, selectedDate))
    .filter(passFilter);
  const { day, rec } = await prayerDay(selectedDate);
  const h = (day && kmHijriFromJakim(day.hijri)) || kmHijri(selectedDate);
  el.innerHTML = `<div class="card-head"><h2>${fmtDate(selectedDate, true)}</h2>
      <button class="btn btn-ghost btn-sm" id="btnAddEventDay">＋ ${t('addEvent')}</button></div>
    <p class="muted" style="margin:0 0 8px">☪ ${kmHijriLabel(h, S.lang)}
      <span class="small">(${h && h.official ? t('hijriOfficial') : t('hijriApprox')})</span></p>
    ${evs.length ? evs.map(e => `<div style="padding:8px 0;border-bottom:1px solid var(--line)">
        <b>${esc(evTitle(e))}</b><div class="event-sub">${tagHtml(e)}${esc(evDesc(e) || e.desc || '')}</div>
        <div class="event-sub">${e.states && e.states.length < 16
          ? e.states.map(stateName).join(', ') : (S.lang==='en'?'All states & Federal Territories':'Semua negeri & Wilayah Persekutuan')}</div>
      </div>`).join('') : `<p class="muted">${t('noEvents')}</p>`}
    <h3>🕌 ${t('dailyTimes')} — ${esc(zoneLabel())}</h3>
    ${day ? `<div class="day-prayer">${prayerCellsHtml(day, null)}</div>
      <p class="muted small">${t('sourceJakim')} · ${rec.source==='cache' ? t('cached')+' · ' : ''}${t('updated')}: ${rec.fetchedAt ? new Date(rec.fetchedAt).toLocaleString() : '—'}</p>`
      : `<p class="muted">${t('prayerFail')}</p><button class="btn btn-primary btn-sm" data-retry-prayer>${t('retry')}</button>`}`;
  const b = $('btnAddEventDay');
  if (b) b.onclick = () => openEventForm(null, selectedDate);
}

/* ---------- dashboard ---------- */
function nextOf(pred) {
  const today = todayMYT();
  return kmAllOfficial().filter(e => e.states.includes(S.state) && e.end >= today && pred(e))
    .sort((a, b) => a.date.localeCompare(b.date))[0] || null;
}
function statCard(label, e, extra) {
  if (!e && !extra) return `<div class="stat-card"><div class="stat-label">${label}</div>
    <div class="stat-value">—</div></div>`;
  if (extra) return `<div class="stat-card"><div class="stat-label">${label}</div>${extra}</div>`;
  const today = todayMYT();
  const n = Math.max(0, kmDiffDays(today, e.date));
  const pill = (e.date < today && today <= e.end) ? t('ongoing') : t('inDays')(n);
  return `<div class="stat-card"><div class="stat-label">${label}</div>
    <div class="stat-value">${esc(evTitle(e))}</div>
    <div class="stat-sub">${fmtDate(e.date)}${e.end !== e.date ? ' – ' + fmtDate(e.end) : ''}</div>
    <span class="count-pill">${pill}</span></div>`;
}
async function renderHome() {
  const today = todayMYT();
  const { day } = await prayerDay(today);
  const h = (day && kmHijriFromJakim(day.hijri)) || kmHijri(today);
  $('heroDate').textContent = fmtDate(today, true);
  $('heroHijri').textContent = '☪ ' + kmHijriLabel(h, S.lang) + (h && h.official ? '' : ' *');
  $('heroMeta').textContent = `${stateName(S.state)} · ${t('group')} ${kmState(S.state)[4]} · ${zoneLabel()}`;
  const todays = kmEventsOn(today, S.state).filter(e => e.type !== 'school');
  $('heroBadge').textContent = todays.length ? evTitle(todays[0]) : t('today');
  $('headerSub').textContent = `${fmtDate(today)} · ${kmHijriLabel(h, S.lang)}`;
  await renderPrayerWidget($('prayerWidget'));
  const nextHol = nextOf(e => ['federal','state','special','replacement'].includes(e.type));
  const nextSch = nextOf(e => e.type === 'school' && /Cuti|Break/.test(e.titleMs + e.titleEn));
  const nextFest = nextOf(e => e.type === 'festival' || e.cat === 'islamic');
  const schoolToday = kmEventsOn(today, S.state).some(e => e.type === 'school' && /Cuti|Break/.test(e.titleMs + e.titleEn));
  $('dashCards').innerHTML =
    statCard(t('nextHoliday'), nextHol) + statCard(t('nextSchool'), nextSch) +
    statCard(t('nextFestival'), nextFest) +
    statCard(t('schoolToday'), null, `<div class="stat-value">${schoolToday ? '🏖️ ' + t('schoolOff') : '🎒 ' + t('schoolOn')}</div>
      <div class="stat-sub">${stateName(S.state)} · ${t('group')} ${kmState(S.state)[4]}</div>`);
  const now = kmParseISO(today);
  $('dashMonthTitle').textContent = `${MONTHS[S.lang][now.getUTCMonth()]} ${now.getUTCFullYear()}`;
  $('dashCalendar').innerHTML = monthGridHtml(now.getUTCFullYear(), now.getUTCMonth(), true);
  $('legendHome').innerHTML = legendHtml();
  const upcoming = allEventsBetween(today, kmAddDays(today, 60)).slice(0, 8);
  $('dashUpcoming').innerHTML = upcoming.length ? upcoming.map(e => eventRow(e)).join('')
    : `<p class="empty">${t('upcomingEmpty')}</p>`;
}

/* ---------- other views ---------- */
function renderAgenda() {
  $('agendaChips').innerHTML = chipsHtml();
  const today = todayMYT();
  const evs = allEventsBetween(today, kmAddDays(today, 180));
  if (!evs.length) { $('agendaList').innerHTML = `<p class="empty">${t('upcomingEmpty')}</p>`; return; }
  let h = '', curMonth = '';
  for (const e of evs) {
    const mk = e.date.slice(0, 7);
    if (mk !== curMonth) { curMonth = mk;
      h += `<div class="agenda-head">${MONTHS[S.lang][+mk.slice(5,7)-1]} ${mk.slice(0,4)}</div>`; }
    h += eventRow(e);
  }
  $('agendaList').innerHTML = h;
}
function renderHolidays() {
  const y = +$('selHolidayYear').value;
  $('holidayNote').textContent = t('dataNote')(y, stateName(S.state));
  const evs = kmExpandHolidays().filter(e => e.states.includes(S.state) && e.date.startsWith(String(y)));
  $('holidayList').innerHTML = evs.map(e => eventRow(e)).join('');
}
function renderSchool() {
  const y = +$('selSchoolYear').value;
  const g = kmState(S.state)[4];
  const data = KM_SCHOOL[y];
  const evs = kmExpandSchool().filter(e => e.states.includes(S.state) && e.date.startsWith(String(y)));
  $('schoolBox').innerHTML = `
    <div class="kv"><span>${stateName(S.state)}</span><b>${t('group')} ${g}</b></div>
    <div class="kv"><span>${t('sessionStart')}</span><b>${fmtDate(data.start[g], true)}</b></div>
    <div class="kv"><span>${t('lastDay')}</span><b>${fmtDate(data.lastDay[g], true)}</b></div>
    <p class="muted small">${esc(data.source)} · ${g === 'A'
      ? (S.lang==='en'?'Group A: Kedah, Kelantan, Terengganu':'Kumpulan A: Kedah, Kelantan, Terengganu')
      : (S.lang==='en'?'Group B: all other states incl. Johor':'Kumpulan B: negeri lain termasuk Johor')}</p>
    <h3>${t('breaks')}</h3>${evs.map(e => eventRow(e)).join('')}`;
}
async function renderPrayerPage() {
  await renderPrayerWidget($('prayerPage'), true);
  const { y, m } = prayerCursor;
  $('prayerMonthTitle').textContent = `${MONTHS[S.lang][m]} ${y} · ${zoneLabel()}`;
  const rec = await loadPrayerMonth(S.zone, y, m);
  const days = Object.values(rec.days).sort((a, b) => a.date.localeCompare(b.date));
  if (!days.length) {
    $('prayerTable').innerHTML = `<tr><td>${t('prayerFail')}</td></tr>`;
  } else {
    $('prayerTable').innerHTML = `<tr><th>${t('date')}</th><th>${t('hijri')}</th>${
      KM_PRAYER_FIELDS.map(p => `<th>${S.lang==='en'?p[2].split(' ')[0]:p[1]}</th>`).join('')}</tr>` +
      days.map(d => { const h = kmHijriFromJakim(d.hijri) || kmHijri(d.date);
        return `<tr class="${d.date===todayMYT()?'today-row':''}"><td>${+d.date.slice(8)} ${DOW_S[S.lang][kmDow(d.date)]}</td>
        <td>${h ? h.d + '/' + h.m : '—'}</td>${KM_PRAYER_FIELDS.map(p => `<td>${d[p[0]] || '—'}</td>`).join('')}</tr>`;
      }).join('');
  }
  $('prayerSourceNote').textContent = `${t('sourceJakim')} (${S.zone}) · ${rec.source==='cache' ? t('cached')+' · ' : ''}${t('updated')}: ${rec.fetchedAt ? new Date(rec.fetchedAt).toLocaleString() : '—'}`;
}
async function renderRamadan() {
  const today = todayMYT();
  let start = null, dayNum = null;
  for (let i = -40; i <= 400; i++) {
    const iso = kmAddDays(today, i), h = kmHijri(iso);
    if (h && h.m === 9 && h.d === 1) {
      if (i <= 0) { start = iso; dayNum = -i + 1; }
      else if (!start) { start = iso; dayNum = null; }
      if (i > 0) break;
    }
  }
  const inRamadan = dayNum !== null && dayNum <= 30;
  const { day } = await prayerDay(today);
  const h = (day && kmHijriFromJakim(day.hijri)) || kmHijri(today);
  let countdownHtml = '';
  if (day) {
    const now = kmNowMYT();
    const toPseudo = hhmm => { const [a,b] = hhmm.split(':').map(Number);
      const d = kmParseISO(today); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), a, b); };
    let label, target;
    if (day.imsak && toPseudo(day.imsak) > now.pseudo) { label = t('toImsak'); target = toPseudo(day.imsak); }
    else if (toPseudo(day.maghrib) > now.pseudo) { label = t('toBerbuka'); target = toPseudo(day.maghrib); }
    if (target) {
      let s = Math.floor((target - now.pseudo) / 1000);
      countdownHtml = `<div class="countdown">${label}: <span id="ramadanCountdown">${
        String(Math.floor(s/3600)).padStart(2,'0')}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}</span></div>`;
    }
  }
  $('ramadanBox').innerHTML = `<div class="prayer-hero">
    <div class="loc">🌙 ${t('ramadan')} · ${esc(zoneLabel())}</div>
    <div class="next-name">${inRamadan ? t('ramadanDay')(dayNum) : t('ramadan')}</div>
    <div>${fmtDate(today, true)} · ${kmHijriLabel(h, S.lang)}${h && h.official ? '' : ' *'}</div>
    ${!inRamadan && start ? `<div class="cur">${t('ramadanStarts')}: ${fmtDate(start, true)} (${t('inDays')(kmDiffDays(today, start))}) *</div>` : ''}
    ${inRamadan ? `<div class="progress"><i style="width:${Math.min(100, dayNum/30*100)}%"></i></div>` : ''}
    ${countdownHtml}
    ${day ? `<div class="prayer-grid">${prayerCellsHtml(day, null)}</div>
      <div class="prayer-foot">${t('sourceJakim')} (${S.zone})</div>`
      : `<p>${t('prayerFail')}</p><button class="btn btn-primary btn-sm" data-retry-prayer>${t('retry')}</button>`}
  </div>
  <div class="card"><h2>${t('upcoming')}</h2>${
    kmEventsBetween(today, kmAddDays(today, 90), S.state).filter(e => e.cat === 'islamic')
      .slice(0, 8).map(e => eventRow(e)).join('') || `<p class="empty">${t('upcomingEmpty')}</p>`}</div>`;
}
function renderEvents() {
  const today = todayMYT();
  const occ = personalBetween(kmAddDays(today, -30), kmAddDays(today, 365))
    .sort((a, b) => a.date.localeCompare(b.date));
  $('eventList').innerHTML = occ.length ? occ.map(e =>
    `<div class="event-row" style="cursor:default">${eventRow(e, true).replace(/^<button[^>]*>|<\/button>$/g,'')}
     <button class="btn btn-ghost btn-sm" data-edit-event="${e.id}">${t('edit')}</button></div>`).join('')
    : `<p class="empty">${t('noEvents')}</p>`;
}

/* ---------- navigation / drawers ---------- */
const NAV = [['home','🏠'],['calendar','📅'],['agenda','🗓️'],['holidays','🎉'],['school','🎒'],
  ['prayer','🕌'],['ramadan','🌙'],['events','⭐']];
function renderNav() {
  $('navList').innerHTML = NAV.map(([v, icon]) =>
    `<button class="nav-item ${view===v?'on':''}" data-go="${v}"><span class="ni">${icon}</span>${t(v)}</button>`).join('');
  $('bottomNav').innerHTML = NAV.slice(0, 5).map(([v, icon]) =>
    `<button class="${view===v?'on':''}" data-go="${v}"><span class="ni">${icon}</span>${t(v)}</button>`).join('') +
    `<button data-open-left><span class="ni">☰</span>${S.lang==='en'?'More':'Lagi'}</button>`;
  $('drawerStateLabel').textContent = `${stateName(S.state)} · ${zoneLabel()}`;
  $('drawerFoot').textContent = `${KM_META.app} v${KM_META.version} · ${t('updated')} ${KM_META.dataUpdated}`;
}
function go(v, keepDrawer) {
  view = v;
  for (const [name] of NAV) $('view-' + name).hidden = name !== v;
  renderNav(); if (!keepDrawer) closeDrawers();
  window.scrollTo({ top: 0 });
  ({ home: renderHome, calendar: renderCalendar, agenda: renderAgenda, holidays: renderHolidays,
     school: renderSchool, prayer: renderPrayerPage, ramadan: renderRamadan, events: renderEvents })[v]();
}
function openDrawer(side) {
  closeDrawers();
  $(side === 'left' ? 'drawerLeft' : 'drawerRight').classList.add('open');
  $('scrim').hidden = false;
}
function closeDrawers() {
  $('drawerLeft').classList.remove('open'); $('drawerRight').classList.remove('open');
  $('scrim').hidden = true;
}

/* ---------- settings ---------- */
function applyTheme() {
  const dark = S.theme === 'dark' || (S.theme === 'system' &&
    window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]').content = dark ? '#070d21' : '#0b2a6b';
}
function applyLang() {
  document.documentElement.lang = S.lang;
  document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
  $('searchInput').placeholder = t('searchPh');
  $('selLang').value = S.lang; $('selTheme').value = S.theme;
  $('aboutBox').innerHTML = KM_META.sources.map(([a, b]) => `<div><b>${esc(a)}:</b> ${esc(b)}</div>`).join('') +
    `<div style="margin-top:6px">${KM_META.app} v${KM_META.version} · ${t('outsideData')}</div>`;
  renderNav();
}
function buildSettings() {
  $('selState').innerHTML = KM_STATES.map(s =>
    `<option value="${s[0]}" ${s[0]===S.state?'selected':''}>${S.lang==='en'?s[2]:s[1]}</option>`).join('');
  $('selZone').innerHTML = KM_STATES.map(s => {
    const zones = KM_ZONES.filter(z => z[1] === s[0] || (s[0] === 'PJY' && z[0] === 'WLY01'));
    if (!zones.length) return '';
    return `<optgroup label="${S.lang==='en'?s[2]:s[1]}">${zones.map(z =>
      `<option value="${z[0]}" ${z[0]===S.zone?'selected':''}>${z[0]} — ${esc(z[2])}</option>`).join('')}</optgroup>`;
  }).join('');
  $('notifyToggles').innerHTML = KM_PRAYER_FIELDS.filter(p => p[3]).map(([key, ms, en]) =>
    `<label class="toggle-row"><span>${S.lang==='en'?en:ms}</span>
     <input type="checkbox" data-notify="${key}" ${S.notify[key]?'checked':''}></label>`).join('');
  for (const id of ['selHolidayYear','selSchoolYear'])
    $(id).innerHTML = KM_META.years.map(y => `<option ${y===2026?'selected':''}>${y}</option>`).join('');
}

/* ---------- personal event form ---------- */
function openEventForm(ev, presetDate) {
  $('eventFormTitle').textContent = ev ? t('editEvTitle') : t('addEvTitle');
  $('evId').value = ev ? ev.id : '';
  $('evTitle').value = ev ? ev.title : '';
  $('evDesc').value = ev ? (ev.desc || '') : '';
  $('evStart').value = ev ? ev.start : (presetDate || todayMYT());
  $('evEnd').value = ev ? ev.end : (presetDate || todayMYT());
  $('evAllDay').checked = ev ? ev.allDay : true;
  $('evTimes').hidden = $('evAllDay').checked;
  $('evStartTime').value = ev ? (ev.startTime || '09:00') : '09:00';
  $('evEndTime').value = ev ? (ev.endTime || '10:00') : '10:00';
  $('evCategory').value = ev ? ev.category : 'personal';
  $('evRepeat').value = ev ? ev.repeat : 'none';
  $('evReminder').value = ev ? String(ev.reminder) : '-1';
  $('btnDeleteEvent').hidden = !ev;
  $('eventOverlay').hidden = false;
}
function closeEventForm() { $('eventOverlay').hidden = true; }

/* ---------- notifications (app-open / supported PWA background only) ---------- */
async function ensureNotifyPermission() {
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') { toast(t('notifyDenied')); return false; }
  return (await Notification.requestPermission()) === 'granted';
}
function notify(title, body) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  if (navigator.serviceWorker && navigator.serviceWorker.controller) {
    navigator.serviceWorker.ready.then(reg => reg.showNotification(title,
      { body, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png' })).catch(() => new Notification(title, { body }));
  } else new Notification(title, { body });
}
async function checkReminders() {
  const now = kmNowMYT();
  const { day } = await prayerDay(now.iso);
  if (day) for (const [key, ms, en, oblig] of KM_PRAYER_FIELDS) {
    if (!oblig || !S.notify[key]) continue;
    const fireKey = `${now.iso}|${key}`;
    if (day[key] === now.hhmmss.slice(0, 5) && !firedNotify[fireKey]) {
      firedNotify[fireKey] = 1; store.set('fired', firedNotify);
      notify(`🕌 ${S.lang==='en'?en:ms} ${day[key]}`, `${zoneLabel()} · ${t('sourceJakim')}`);
    }
  }
  for (const ev of personal) {
    if (ev.reminder < 0) continue;
    for (const occ of kmPersonalOccurrences(ev, now.iso, kmAddDays(now.iso, 2))) {
      const startPseudo = (() => { const d = kmParseISO(occ.date);
        const [hh, mm] = (ev.allDay ? '09:00' : ev.startTime).split(':').map(Number);
        return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), hh, mm); })();
      const fireAt = startPseudo - ev.reminder * 60000;
      const fireKey = `ev|${ev.id}|${occ.date}|${ev.reminder}`;
      if (Math.abs(now.pseudo - fireAt) < 30000 && !firedNotify[fireKey]) {
        firedNotify[fireKey] = 1; store.set('fired', firedNotify);
        notify(`⭐ ${ev.title}`, fmtDate(occ.date, true));
      }
    }
  }
}

/* ---------- install / PWA ---------- */
function maybeShowInstall() {
  const installed = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const dismissedRecently = Date.now() - (S.installDismissedAt || 0) < 30 * KM_DAY;
  $('installBanner').hidden = installed || dismissedRecently;
  $('installManual').hidden = !!deferredInstall;
  if (!deferredInstall) $('installManual').textContent = t('manualInstall');
  $('btnInstall2').hidden = installed;
}
async function doInstall() {
  if (deferredInstall) {
    deferredInstall.prompt();
    const choice = await deferredInstall.userChoice;
    if (choice.outcome === 'accepted') $('installBanner').hidden = true;
    deferredInstall = null;
  } else {
    $('installManual').hidden = false;
    $('installManual').textContent = t('manualInstall');
    $('installBanner').hidden = false;
  }
}

/* ---------- wiring ---------- */
function init() {
  buildSettings(); applyTheme(); applyLang();
  $('btnMenu').onclick = () => openDrawer('left');
  $('btnSettings').onclick = () => openDrawer('right');
  $('scrim').onclick = closeDrawers;
  document.querySelectorAll('[data-close]').forEach(b => b.onclick = closeDrawers);
  document.addEventListener('click', e => {
    const goBtn = e.target.closest('[data-go]');
    if (goBtn) { go(goBtn.dataset.go); return; }
    if (e.target.closest('[data-open-left]')) { openDrawer('left'); return; }
    const cell = e.target.closest('[data-date]');
    if (cell && !e.target.closest('[data-edit-event]')) {
      selectedDate = cell.dataset.date;
      calCursor = { y: +selectedDate.slice(0,4), m: +selectedDate.slice(5,7) - 1 };
      if (view !== 'calendar') go('calendar'); else renderCalendar();
      $('dayDetailCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const chip = e.target.closest('[data-filter]');
    if (chip) {
      const f = chip.dataset.filter;
      filters.has(f) ? filters.delete(f) : filters.add(f);
      if (view === 'calendar') renderCalendar();
      if (view === 'agenda') renderAgenda();
      if (view === 'home') renderHome();
      return;
    }
    const mm = e.target.closest('[data-month]');
    if (mm) { calCursor.m = +mm.dataset.month; calMode = 'month';
      document.querySelectorAll('#calModeSeg button').forEach(b => b.classList.toggle('on', b.dataset.mode === 'month'));
      renderCalendar(); return; }
    if (e.target.closest('[data-retry-prayer]')) {
      for (const k of Object.keys(prayerMem)) delete prayerMem[k];
      go(view); return;
    }
    const editBtn = e.target.closest('[data-edit-event]');
    if (editBtn) { openEventForm(personal.find(p => p.id === editBtn.dataset.editEvent)); return; }
  });
  $('btnPrevMonth').onclick = () => { calCursor.m--; if (calCursor.m < 0) { calCursor.m = 11; calCursor.y--; } renderCalendar(); };
  $('btnNextMonth').onclick = () => { calCursor.m++; if (calCursor.m > 11) { calCursor.m = 0; calCursor.y++; } renderCalendar(); };
  $('btnToday').onclick = () => { selectedDate = todayMYT();
    calCursor = { y: +selectedDate.slice(0,4), m: +selectedDate.slice(5,7) - 1 }; renderCalendar(); };
  document.querySelectorAll('#calModeSeg button').forEach(b => b.onclick = () => {
    calMode = b.dataset.mode;
    document.querySelectorAll('#calModeSeg button').forEach(x => x.classList.toggle('on', x === b));
    renderCalendar();
  });
  $('selHolidayYear').onchange = renderHolidays;
  $('selSchoolYear').onchange = renderSchool;
  $('btnPrevPrayerMonth').onclick = () => { prayerCursor.m--; if (prayerCursor.m < 0) { prayerCursor.m = 11; prayerCursor.y--; } renderPrayerPage(); };
  $('btnNextPrayerMonth').onclick = () => { prayerCursor.m++; if (prayerCursor.m > 11) { prayerCursor.m = 0; prayerCursor.y++; } renderPrayerPage(); };
  $('selState').onchange = e => { S.state = e.target.value; saveSettings(); buildSettings(); go(view, true); };
  $('selZone').onchange = e => { S.zone = e.target.value; saveSettings(); go(view, true); };
  $('selLang').onchange = e => { S.lang = e.target.value; saveSettings(); buildSettings(); applyLang(); go(view, true); };
  $('selTheme').onchange = e => { S.theme = e.target.value; saveSettings(); applyTheme(); };
  if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)')
    .addEventListener?.('change', applyTheme);
  $('notifyToggles').addEventListener('change', async e => {
    const key = e.target.dataset.notify; if (!key) return;
    if (e.target.checked && !(await ensureNotifyPermission())) { e.target.checked = false; return; }
    S.notify[key] = e.target.checked; saveSettings();
    if (e.target.checked) toast(t('notifyOn'));
  });
  $('btnGps').onclick = () => {
    if (!navigator.geolocation) { toast(t('gpsFail')); return; }
    navigator.geolocation.getCurrentPosition(pos => {
      const { latitude: la, longitude: lo } = pos.coords;
      let best = null, bestD = 1e9;
      for (const z of KM_ZONES) {
        const d = (z[3]-la)**2 + (z[4]-lo)**2;
        if (d < bestD) { bestD = d; best = z; }
      }
      if (best && confirm(t('gpsConfirm')(best[0], best[2]))) {
        S.zone = best[0]; saveSettings(); buildSettings(); go(view);
      }
    }, () => toast(t('gpsFail')), { timeout: 10000 });
  };
  /* search */
  $('btnSearch').onclick = () => { $('searchOverlay').hidden = false;
    setTimeout(() => $('searchInput').focus(), 50); };
  document.querySelector('[data-close-search]').onclick = () => $('searchOverlay').hidden = true;
  $('searchOverlay').addEventListener('click', e => { if (e.target.id === 'searchOverlay') e.target.hidden = true; });
  $('searchInput').addEventListener('input', e => {
    const q = e.target.value;
    if (!q.trim()) { $('searchResults').innerHTML = ''; return; }
    const res = kmSearch(q, S.state, personal);
    $('searchResults').innerHTML = res.length ? res.map(x => eventRow(x, true)).join('')
      : `<p class="empty">${t('noResults')}</p>`;
  });
  $('searchResults').addEventListener('click', () => $('searchOverlay').hidden = true);
  /* events */
  $('btnAddEvent').onclick = () => openEventForm(null);
  $('btnAddEvent2').onclick = () => openEventForm(null);
  document.querySelectorAll('[data-close-event]').forEach(b => b.onclick = closeEventForm);
  $('evAllDay').onchange = e => $('evTimes').hidden = e.target.checked;
  $('evStart').onchange = e => { if ($('evEnd').value < e.target.value) $('evEnd').value = e.target.value; };
  $('eventForm').onsubmit = e => {
    e.preventDefault();
    const ev = { id: $('evId').value || 'ev' + Date.now(),
      title: $('evTitle').value.trim(), desc: $('evDesc').value.trim(),
      start: $('evStart').value, end: $('evEnd').value < $('evStart').value ? $('evStart').value : $('evEnd').value,
      allDay: $('evAllDay').checked, startTime: $('evStartTime').value, endTime: $('evEndTime').value,
      category: $('evCategory').value, repeat: $('evRepeat').value, reminder: +$('evReminder').value };
    const i = personal.findIndex(p => p.id === ev.id);
    if (i >= 0) personal[i] = ev; else personal.push(ev);
    store.set('events', personal); closeEventForm(); toast(t('saved')); go(view);
  };
  $('btnDeleteEvent').onclick = () => {
    if (!confirm(t('confirmDelete'))) return;
    personal = personal.filter(p => p.id !== $('evId').value);
    store.set('events', personal); closeEventForm(); toast(t('deleted')); go(view);
  };
  /* install + offline */
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; maybeShowInstall(); });
  window.addEventListener('appinstalled', () => $('installBanner').hidden = true);
  $('btnInstall').onclick = doInstall;
  $('btnInstall2').onclick = doInstall;
  $('btnInstallLater').onclick = () => { S.installDismissedAt = Date.now(); saveSettings();
    $('installBanner').hidden = true; };
  const setOffline = () => $('offlineBar').hidden = navigator.onLine;
  window.addEventListener('online', setOffline); window.addEventListener('offline', setOffline);
  setOffline(); maybeShowInstall();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  /* timers: 1s countdown, midnight rollover, reminders */
  setInterval(() => {
    tickCountdown();
    const today = todayMYT();
    if (today !== lastTickDate) { lastTickDate = today; selectedDate = today; go(view); }
  }, 1000);
  setInterval(checkReminders, 20000);
  go('home');
}
if (typeof document !== 'undefined' && document.getElementById('appMain')) {
  document.addEventListener('DOMContentLoaded', init);
}
