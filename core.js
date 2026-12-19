/* KALENDAR MALAYSIA — core calendar logic (pure, testable) */
'use strict';

const KM_DAY = 86400000;
function kmISO(d) { return d.toISOString().slice(0, 10); }
function kmParseISO(iso) { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); }
function kmAddDays(iso, n) { return kmISO(new Date(kmParseISO(iso).getTime() + n * KM_DAY)); }
function kmDow(iso) { return kmParseISO(iso).getUTCDay(); } // 0 Sun .. 6 Sat
function kmDiffDays(a, b) { return Math.round((kmParseISO(b) - kmParseISO(a)) / KM_DAY); }
function kmState(code) { return KM_STATES.find(s => s[0] === code) || KM_STATES[13]; }
function kmZone(code) { return KM_ZONES.find(z => z[0] === code) || KM_ZONES.find(z => z[0] === 'WLY01'); }

function kmStatesOf(spec) {
  if (spec === 'ALL') return KM_ALL_STATES.slice();
  if (spec.startsWith('EXC:')) { const ex = spec.slice(4).split(','); return KM_ALL_STATES.filter(c => !ex.includes(c)); }
  return spec.split(',');
}
function kmSchoolStatesOf(spec) {
  if (spec === 'A') return KM_STATES.filter(s => s[4] === 'A').map(s => s[0]);
  if (spec === 'B') return KM_STATES.filter(s => s[4] === 'B').map(s => s[0]);
  if (spec.startsWith('B-EXC:')) { const ex = spec.slice(6).split(',');
    return KM_STATES.filter(s => s[4] === 'B' && !ex.includes(s[0])).map(s => s[0]); }
  return spec.split(',');
}

const KM_CAT_DESC = {
  islamic: ['Perayaan / hari kebesaran Islam yang diiktiraf di Malaysia.', 'Islamic festival / observance recognised in Malaysia.'],
  chinese: ['Perayaan masyarakat Cina di Malaysia.', 'Chinese community festival in Malaysia.'],
  hindu: ['Perayaan masyarakat Hindu di Malaysia.', 'Hindu community festival in Malaysia.'],
  christian: ['Perayaan masyarakat Kristian di Malaysia.', 'Christian community festival in Malaysia.'],
  buddhist: ['Hari Wesak — perayaan masyarakat Buddha.', 'Wesak Day — Buddhist festival.'],
  harvest: ['Pesta menuai masyarakat Sabah / Sarawak.', 'Harvest festival of Sabah / Sarawak communities.'],
  national: ['Hari kelepasan am peringkat kebangsaan / persekutuan.', 'National / federal public holiday.'],
  state: ['Hari kelepasan am negeri.', 'State public holiday.'],
};

/* Expand base holidays + computed replacement holidays (cuti ganti).
   Rules: Sat–Sun states — Sunday holiday replaced next working day (Holidays
   Act 1951 s.3 / Sabah & Sarawak ordinances). Kedah — Friday holiday replaced
   Sunday, Saturday not replaced (Kedah state notice). Kelantan/Terengganu —
   Friday/Saturday holiday replaced next working day. Fri–Sat replacements are
   labelled 'expected' pending state announcement, except where already
   announced as special holidays in the dataset. */
function kmExpandHolidays() {
  const base = KM_HOLIDAYS.map(([date, ms, en, scope, spec, cat, prov]) => ({
    date, end: date, titleMs: ms, titleEn: en, type: scope, cat,
    states: kmStatesOf(spec), prov: !!prov,
    descMs: KM_CAT_DESC[cat][0], descEn: KM_CAT_DESC[cat][1],
  }));
  const byStateDate = {}; // code -> Set of base holiday dates
  for (const h of base) for (const c of h.states) (byStateDate[c] ||= new Set()).add(h.date);
  const specialDates = {}; // code -> Set of special-holiday dates (serve as announced replacements)
  for (const h of base) if (h.type === 'special')
    for (const c of h.states) (specialDates[c] ||= new Set()).add(h.date);

  const replacements = [];
  for (const [code, , , weekend] of KM_STATES) {
    const triggers = {}; // sourceDate -> [holidays]
    for (const h of base) {
      if (!h.states.includes(code)) continue;
      const dow = kmDow(h.date);
      let trigger = false;
      if (weekend === 'SS') trigger = (dow === 0);
      else if (code === 'KDH') trigger = (dow === 5);
      else trigger = (dow === 5 || dow === 6); // KTN, TRG
      if (trigger) (triggers[h.date] ||= []).push(h);
    }
    const used = new Set();
    for (const src of Object.keys(triggers).sort()) {
      let cand = kmAddDays(src, 1);
      // advance to next working day that is not already a base holiday
      for (let guard = 0; guard < 10; guard++) {
        const dow = kmDow(cand);
        const isWeekend = weekend === 'SS' ? (dow === 0 || dow === 6) : (dow === 5 || dow === 6);
        if (isWeekend) { cand = kmAddDays(cand, 1); continue; }
        if (specialDates[code] && specialDates[code].has(cand)) { cand = null; break; } // announced special serves
        if (byStateDate[code].has(cand)) { cand = kmAddDays(cand, 1); continue; }
        break;
      }
      if (!cand || used.has(cand)) continue;
      used.add(cand);
      const names = triggers[src];
      replacements.push({
        date: cand, end: cand, type: 'replacement', cat: names[0].cat, states: [code],
        prov: names.some(h => h.prov),
        expected: weekend !== 'SS',
        titleMs: 'Cuti Ganti — ' + names.map(h => h.titleMs).join(' / '),
        titleEn: 'Replacement Holiday — ' + names.map(h => h.titleEn).join(' / '),
        descMs: weekend === 'SS'
          ? 'Cuti ganti kerana hari kelepasan jatuh pada hari Ahad (Akta Hari Kelepasan 1951 / ordinan negeri).'
          : 'Cuti ganti dijangka kerana hari kelepasan jatuh pada hujung minggu negeri ini; tertakluk kepada pengumuman kerajaan negeri.',
        descEn: weekend === 'SS'
          ? 'Replacement day because the holiday falls on a Sunday (Holidays Act 1951 / state ordinance).'
          : 'Expected replacement day because the holiday falls on this state’s weekend; subject to state government announcement.',
      });
    }
  }
  return base.concat(replacements).sort((a, b) => a.date.localeCompare(b.date));
}

function kmExpandSchool() {
  const out = [];
  for (const year of Object.keys(KM_SCHOOL)) {
    const y = KM_SCHOOL[year];
    for (const g of ['A', 'B']) {
      const states = kmSchoolStatesOf(g);
      out.push({ date: y.start[g], end: y.start[g], type: 'school', cat: 'school', states, group: g,
        titleMs: `Sesi Persekolahan ${year} Bermula (Kumpulan ${g})`,
        titleEn: `${year} School Session Begins (Group ${g})`,
        descMs: y.source, descEn: y.source });
      out.push({ date: y.lastDay[g], end: y.lastDay[g], type: 'school', cat: 'school', states, group: g,
        titleMs: `Hari Terakhir Persekolahan ${year} (Kumpulan ${g})`,
        titleEn: `Last School Day ${year} (Group ${g})`,
        descMs: y.source, descEn: y.source });
      for (const [s, e, ms, en] of y.breaks[g])
        out.push({ date: s, end: e, type: 'school', cat: 'school', states, group: g,
          titleMs: `${ms} (Kumpulan ${g})`, titleEn: `${en} (Group ${g})`,
          descMs: y.source, descEn: y.source });
    }
    for (const [s, e, ms, en, spec] of y.festive)
      out.push({ date: s, end: e, type: 'school', cat: 'school', states: kmSchoolStatesOf(spec),
        titleMs: ms, titleEn: en, descMs: y.source, descEn: y.source });
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

function kmExpandFestivals() {
  return KM_FESTIVALS.map(([date, ms, en, cat, prov]) => ({
    date, end: date, titleMs: ms, titleEn: en, type: 'festival', cat,
    states: KM_ALL_STATES.slice(), prov: !!prov,
    descMs: KM_CAT_DESC[cat][0] + ' Bukan semestinya cuti umum.',
    descEn: KM_CAT_DESC[cat][1] + ' Not necessarily a public holiday.',
  }));
}

let _kmCache = null;
function kmAllOfficial() {
  if (!_kmCache) _kmCache = kmExpandHolidays().concat(kmExpandSchool(), kmExpandFestivals())
    .sort((a, b) => a.date.localeCompare(b.date));
  return _kmCache;
}
function kmEventsOn(iso, stateCode) {
  return kmAllOfficial().filter(e => e.states.includes(stateCode) && e.date <= iso && iso <= e.end);
}
function kmEventsBetween(startIso, endIso, stateCode) {
  return kmAllOfficial().filter(e => e.states.includes(stateCode) && e.date <= endIso && e.end >= startIso);
}

/* Hijri (tabular Islamic calendar via Intl). Malaysia's official dates are
   set by moon sighting / JAKIM; JAKIM e-Solat hijri field overrides when loaded. */
/* Month starts anchored to Malaysia's gazetted Islamic dates (1 Ramadan
   1447H = 19 Feb 2026, 1 Syawal = 21 Mar, Nuzul 17 Ramadan = 7 Mar, Arafah
   9 Zulhijah = 26 May, Aidiladha 10 Zulhijah = 27 May, 1 Muharam 1448H =
   17 Jun 2026, Maulidur 12 Rabiulawal = 25 Aug, Israk 27 Rejab = 17 Jan
   2026 / 6 Jan 2027, 20 Dec 2026 = 10 Rejab per JAKIM). Outside this range
   a civil tabular calculation is used. */
const KM_HIJRI_ANCHORS = [
  ['2025-11-22',1447,6],['2025-12-22',1447,7],['2026-01-20',1447,8],
  ['2026-02-19',1447,9],['2026-03-21',1447,10],['2026-04-19',1447,11],
  ['2026-05-18',1447,12],['2026-06-17',1448,1],['2026-07-16',1448,2],
  ['2026-08-14',1448,3],['2026-09-13',1448,4],['2026-10-12',1448,5],
  ['2026-11-11',1448,6],['2026-12-11',1448,7],['2027-01-09',1448,8],
  ['2027-02-08',1448,9],['2027-03-10',1448,10],['2027-04-08',1448,11],
  ['2027-05-08',1448,12],['2027-06-06',1449,1],['2027-07-05',1449,2],
  ['2027-08-04',1449,3],['2027-09-03',1449,4],['2027-10-02',1449,5],
  ['2027-11-01',1449,6],['2027-11-30',1449,7],['2027-12-29',1449,8],
];
const KM_HIJRI_MONTHS_MS = ['Muharam','Safar','Rabiulawal','Rabiulakhir','Jamadilawal','Jamadilakhir',
  'Rejab','Syaaban','Ramadan','Syawal','Zulkaedah','Zulhijah'];
const KM_HIJRI_MONTHS_EN = ['Muharram','Safar','Rabi al-Awwal','Rabi al-Thani','Jumada al-Ula','Jumada al-Akhirah',
  'Rajab','Shaaban','Ramadan','Shawwal','Dhul-Qadah','Dhul-Hijjah'];
let _hijriFmt = null;
function kmHijri(iso) {
  let anchor = null;
  for (const a of KM_HIJRI_ANCHORS) { if (a[0] <= iso) anchor = a; else break; }
  if (anchor) {
    const d = kmDiffDays(anchor[0], iso) + 1;
    if (d >= 1 && d <= 30) return { d, m: anchor[2], y: anchor[1], official: false };
  }
  try {
    if (!_hijriFmt) _hijriFmt = new Intl.DateTimeFormat('en-u-ca-islamic-civil',
      { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' });
    const parts = _hijriFmt.formatToParts(kmParseISO(iso));
    const get = t => +parts.find(p => p.type === t).value;
    return { d: get('day'), m: get('month'), y: get('year'), official: false };
  } catch (e) { return null; }
}
function kmHijriFromJakim(s) { // '1448-07-10'
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  return m ? { y: +m[1], m: +m[2], d: +m[3], official: true } : null;
}
function kmHijriLabel(h, lang) {
  if (!h) return '—';
  const months = lang === 'en' ? KM_HIJRI_MONTHS_EN : KM_HIJRI_MONTHS_MS;
  return `${h.d} ${months[h.m - 1]} ${h.y}H`;
}

/* Personal events: {id,title,desc,start,end,allDay,startTime,endTime,category,repeat,reminder} */
function kmPersonalOccurrences(ev, rangeStart, rangeEnd) {
  const out = [];
  const span = Math.max(0, kmDiffDays(ev.start, ev.end));
  let cur = ev.start, guard = 0;
  while (cur <= rangeEnd && guard++ < 400) {
    const occEnd = kmAddDays(cur, span);
    if (occEnd >= rangeStart) out.push({ ...ev, date: cur, end: occEnd, type: 'personal', cat: 'personal',
      titleMs: ev.title, titleEn: ev.title });
    if (ev.repeat === 'daily') cur = kmAddDays(cur, 1);
    else if (ev.repeat === 'weekly') cur = kmAddDays(cur, 7);
    else if (ev.repeat === 'monthly') { const d = kmParseISO(cur); d.setUTCMonth(d.getUTCMonth() + 1); cur = kmISO(d); }
    else if (ev.repeat === 'yearly') { const d = kmParseISO(cur); d.setUTCFullYear(d.getUTCFullYear() + 1); cur = kmISO(d); }
    else break;
    if (ev.repeat === 'daily' && guard > 370) break;
  }
  return out;
}

function kmSearch(query, stateCode, personal) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  const dateMatch = /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/.exec(q);
  let results = kmAllOfficial().filter(e => e.states.includes(stateCode));
  if (dateMatch) {
    const iso = `${dateMatch[3]}-${dateMatch[2].padStart(2,'0')}-${dateMatch[1].padStart(2,'0')}`;
    results = results.filter(e => e.date <= iso && iso <= e.end);
  } else {
    results = results.filter(e =>
      (e.titleMs + ' ' + e.titleEn + ' ' + e.descMs + ' ' + e.descEn + ' ' + e.date).toLowerCase().includes(q));
  }
  const pers = (personal || []).flatMap(ev =>
    kmPersonalOccurrences(ev, '2026-01-01', '2027-12-31'))
    .filter(e => (e.title + ' ' + (e.desc || '')).toLowerCase().includes(q));
  return results.concat(pers).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 60);
}

/* Current Malaysia time parts (Asia/Kuala_Lumpur) regardless of device timezone. */
function kmNowMYT(now) {
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuala_Lumpur',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const p = {};
  for (const part of fmt.formatToParts(now || new Date())) p[part.type] = part.value;
  const iso = `${p.year}-${p.month}-${p.day}`;
  const pseudo = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
  return { iso, pseudo, hhmmss: `${String(+p.hour % 24).padStart(2,'0')}:${p.minute}:${p.second}` };
}
