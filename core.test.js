/* KALENDAR MALAYSIA core tests — run: node tests/core.test.js */
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const ctx = vm.createContext({ console, Intl, Date, JSON, Math });
for (const f of ['js/data.js', 'js/core.js', 'js/prayer.js'])
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
const run = code => vm.runInContext(code, ctx);
let pass = 0, fail = 0;
function eq(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log(`${ok ? '✓' : '✗ FAIL'} ${name}${ok ? '' : ` — got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`}`);
  ok ? pass++ : fail++;
}
eq('16 states/FTs', run('KM_STATES.length'), 16);
eq('60 JAKIM zones', run('KM_ZONES.length'), 60);
eq('WLY01 exists', run("!!kmZone('WLY01') && kmZone('WLY01')[2].includes('Kuala Lumpur')"), true);
eq('Johor Sat-Sun + Group B', run("kmState('JHR').slice(3)"), ['SS', 'B']);
eq('Group A = Kedah/Kelantan/Terengganu',
   run("KM_STATES.filter(s=>s[4]==='A').map(s=>s[0])"), ['KDH', 'KTN', 'TRG']);
eq('Thaipusam 2026 not in Kedah', run("kmEventsOn('2026-02-01','KDH').some(e=>/Thaipusam/.test(e.titleMs))"), false);
eq('Thaipusam 2026 in KL', run("kmEventsOn('2026-02-01','KUL').some(e=>/Thaipusam/.test(e.titleMs))"), true);
eq('Deepavali 2026 not in Sarawak', run("kmEventsOn('2026-11-08','SWK').some(e=>/Deepavali/.test(e.titleMs))"), false);
eq('New Year 2026 not in Johor', run("kmEventsOn('2026-01-01','JHR').some(e=>e.titleMs==='Tahun Baharu')"), false);
const repl = (iso, st) => run(`kmEventsOn('${iso}','${st}').some(e=>e.type==='replacement')`);
eq('KL Thaipusam/FT replacement Mon 2 Feb 2026', repl('2026-02-02', 'KUL'), true);
eq('Johor Aidilfitri replacement Tue 24 Mar 2026', repl('2026-03-24', 'JHR'), true);
eq('Melaka Aidilfitri replacement Tue 24 Mar 2026', repl('2026-03-24', 'MLK'), true);
eq('Terengganu Israk replacement Sun 18 Jan 2026', repl('2026-01-18', 'TRG'), true);
eq('Kedah no Saturday replacement 18 Jan 2026', repl('2026-01-18', 'KDH'), false);
eq('Kedah Labour replacement Sun 3 May 2026 (expected)',
   run("kmEventsOn('2026-05-03','KDH').some(e=>e.type==='replacement'&&e.expected)"), true);
eq('Kelantan Nuzul replacement Sun 8 Mar 2026', repl('2026-03-08', 'KTN'), true);
eq('Kedah Christmas replacement Sun 27 Dec 2026', repl('2026-12-27', 'KDH'), true);
eq('KL Wesak replacement Tue 2 Jun 2026 (Mon = Agong)', repl('2026-06-02', 'KUL'), true);
eq('KL Deepavali replacement Mon 9 Nov 2026', repl('2026-11-09', 'KUL'), true);
eq('Selangor Jubilee replacement Mon 26 Oct 2026', repl('2026-10-26', 'SGR'), true);
eq('KL CNY replacement Mon 8 Feb 2027', repl('2027-02-08', 'KUL'), true);
eq('Johor CNY replacement Tue 9 Feb 2027 (Mon = Awal Ramadan)', repl('2027-02-09', 'JHR'), true);
eq('Kedah no CNY replacement Feb 2027', repl('2027-02-08', 'KDH'), false);
eq('KL Awal Muharram replacement Tue 8 Jun 2027', repl('2027-06-08', 'KUL'), true);
eq('Sabah Kaamatan replacement Tue 1 Jun 2027', repl('2027-06-01', 'SBH'), true);
eq('School 2026 start Johor (B) 12 Jan',
   run("kmEventsOn('2026-01-12','JHR').some(e=>e.type==='school'&&/Bermula/.test(e.titleMs))"), true);
eq('School 2026 start Kedah (A) 11 Jan',
   run("kmEventsOn('2026-01-11','KDH').some(e=>e.type==='school'&&/Bermula/.test(e.titleMs))"), true);
eq('Sarawak Deepavali school break 28 Oct 2027',
   run("kmEventsOn('2027-10-28','SWK').some(e=>e.type==='school')"), true);
eq('Hijri 21 Mar 2026 = 1 Syawal 1447', run("(()=>{const h=kmHijri('2026-03-21');return [h.d,h.m,h.y]})()"), [1, 10, 1447]);
eq('Hijri 19 Feb 2026 = 1 Ramadan 1447', run("(()=>{const h=kmHijri('2026-02-19');return [h.d,h.m,h.y]})()"), [1, 9, 1447]);
eq('Hijri 17 Jun 2026 = 1 Muharam 1448', run("(()=>{const h=kmHijri('2026-06-17');return [h.d,h.m,h.y]})()"), [1, 1, 1448]);
eq('e-Solat normalise + zone validation', run(`(()=>{
  const ok=kmNormalisePrayer({status:'OK!',zone:'WLY01',prayerTime:[{date:'20-Dis-2026',hijri:'1448-07-10',
    imsak:'05:51',fajr:'06:01',syuruk:'07:16',dhuha:'07:42',dhuhr:'13:10',asr:'16:32',maghrib:'19:08',isha:'20:24'}]},'WLY01');
  let threw=false; try{kmNormalisePrayer({status:'OK!',zone:'JHR02',prayerTime:[{}]},'WLY01')}catch(e){threw=true}
  return [ok.days['2026-12-20'].fajr, ok.days['2026-12-20'].hijri, threw];})()`),
  ['06:01', '1448-07-10', true]);
eq('Next prayer after Isyak = tomorrow Subuh', run(`(()=>{
  const today={date:'2026-12-20',fajr:'06:01',dhuhr:'13:10',asr:'16:32',maghrib:'19:08',isha:'20:24'};
  const tmr={date:'2026-12-21',fajr:'06:02'};
  const np=kmNextPrayer(today,tmr,Date.UTC(2026,11,20,21,0,0));
  return [np.current.key,np.next.key,np.next.date,np.next.time];})()`),
  ['isha', 'fajr', '2026-12-21', '06:02']);
eq('Next prayer before Subuh', run(`(()=>{
  const today={date:'2026-12-20',fajr:'06:01',dhuhr:'13:10',asr:'16:32',maghrib:'19:08',isha:'20:24'};
  const np=kmNextPrayer(today,null,Date.UTC(2026,11,20,5,0,0));
  return [np.current,np.next.key];})()`), [null, 'fajr']);
eq('Weekly personal expansion', run(
  "kmPersonalOccurrences({id:'x',title:'T',start:'2026-01-05',end:'2026-01-05',repeat:'weekly'},'2026-01-01','2026-01-31').length"), 4);
eq('Search thaipusam (KL)', run("kmSearch('thaipusam','KUL',[]).length>0"), true);
eq('Search by date 31/08/2026', run("kmSearch('31/08/2026','KUL',[]).some(e=>/Kebangsaan/.test(e.titleMs))"), true);
eq('MYT conversion', run("kmNowMYT(new Date('2026-12-19T17:00:00Z')).iso"), '2026-12-20');
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
