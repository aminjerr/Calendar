# DATA_SOURCES — KALENDAR MALAYSIA

Verified 20 December 2026. Official sources are the source of truth; nothing
below was invented. Provisional dates are flagged in-app.

## Public holidays (2026 & 2027)

- **BKPP, Jabatan Perdana Menteri** — *Jadual Hari Kelepasan Am Persekutuan
  dan Negeri 2026* and *…2027* (kabinet.gov.my). Federal list + state table
  transcribed per state; states do **not** all observe the same holidays
  (e.g. Thaipusam 7 states/FTs, Nuzul Al-Quran 10, Deepavali all except
  Sarawak, CNY day 2 federal except Kelantan/Terengganu where it is a state
  holiday, Aidiladha day 2 federal only Kelantan/Terengganu + state in
  Kedah/Perlis, New Year not in Johor/Kedah/Kelantan/Perlis/Terengganu).
- **Additional/special 2026:** Federal Gazette P.U.(B)111/112 — additional
  Aidilfitri holiday Fri 20 Mar 2026 (all states/FTs incl. Sarawak);
  Kelantan & Terengganu special Thu 19 Mar; Kedah special Mon 23 Mar;
  Johor 25 May (JDT) & 13 Jul (state election); Negeri Sembilan 3 Aug
  (state election); Selangor 1 Sep (SUKMA) & 25 Oct Silver Jubilee
  (replacement Mon 26 Oct).
- **2027 Islamic dates** (Aidilfitri 10–11 Mar, Aidiladha 17 May, Awal
  Ramadan 8 Feb, Nuzul 24 Feb, Deepavali 28 Oct) are BKPP `*` dates —
  subject to moon sighting / official confirmation, flagged in-app.
- **Cuti ganti rules:** Holidays Act 1951 s.3 (Sunday → next working day,
  skipping further holidays, e.g. Wesak Sun 31 May 2026 → Tue 2 Jun because
  Mon 1 Jun is Agong's Birthday; Johor/Melaka Aidilfitri replacement Tue
  24 Mar 2026). Kedah state notice: Friday holiday replaced Sunday, Saturday
  holiday not replaced. Kelantan/Terengganu: Saturday (and Friday) →
  next working day, labelled *expected* until announced.
- **Weekends:** Fri–Sat = Kedah, Kelantan, Terengganu. Sat–Sun = all others
  including Johor (since 1 Jan 2025) and Perlis/Negeri Sembilan.

## School calendar (KPM)

- **2026:** Surat Siaran Bil. 3/2025. **2027:** Surat Siaran Bil. 1/2026.
- **Group A = Kedah, Kelantan, Terengganu. Group B = all others incl.
  Johor** (Johor moved to Group B with its Sat–Sun weekend).
- Term breaks, session start/last day, and festive extra breaks (CNY,
  Aidilfitri/Aidiladha, Wesak, Deepavali — incl. Sarawak exceptions) are
  transcribed from KPM Lampiran A/B/C. Festive-break ranges are shown as
  published (they may include adjacent weekends/public holidays).

## Prayer times (JAKIM e-Solat)

- Primary source: **https://www.e-solat.gov.my/** — zone schedules via the
  endpoint the official site itself uses
  (`index.php?r=esolatApi/TakwimSolat&period=duration&zone=XXXXX`,
  POST `datestart`/`dateend`). Response validated (status, zone, dates,
  obligatory times) in `js/prayer.js`. This endpoint is not a documented
  guaranteed public API; the adapter isolates it and an optional free
  Cloudflare Worker proxy is provided for CORS-blocked origins.
- **60 zones**, incl. recent changes: NGS03 (Port Dickson/Seremban split),
  PHG07 (Rompin), KTN02 (formerly KTN03), WLY01 = Kuala Lumpur + Putrajaya,
  WLY02 = Labuan. Default zone **WLY01**.
- Fields shown: Imsak, Subuh, Syuruk, Dhuha, Zohor, Asar, Maghrib, Isyak.
  Only Subuh/Zohor/Asar/Maghrib/Isyak are treated as obligatory.

## Hijri calendar

- When prayer data is loaded, the JAKIM `hijri` field is shown as the
  official Hijri date. Otherwise month starts anchored to Malaysia's
  gazetted Islamic dates are used (1 Ramadan 1447H = 19 Feb 2026, 1 Syawal
  = 21 Mar 2026, 1 Muharam 1448H = 17 Jun 2026, 20 Dec 2026 = 10 Rejab
  1448H per JAKIM) and labelled as subject to official announcement,
  because Malaysia's dates follow moon sighting / JAKIM determination and
  no purely tabular calendar matches every gazetted date.

## Festivals (non-holiday layer)

- Chap Goh Mei, Mid-Autumn Festival, 1 Ramadan markers — shown as festivals,
  clearly distinguished from gazetted public holidays.
