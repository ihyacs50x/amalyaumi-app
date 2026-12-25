const CACHE_NAME = 'amalyaumi-app-v12';
const CONFIG_CACHE = 'amalyaumi-config-v1';
const CONFIG_KEY = '/amalyaumi-app/__notif_config__';
const APP_URL = '/amalyaumi-app/';
const ASSETS = [
  '/amalyaumi-app/',
  '/amalyaumi-app/index.html',
  '/amalyaumi-app/manifest.json',
  '/amalyaumi-app/icon-192.png',
  '/amalyaumi-app/icon-512.png'
];

const HIJRI_YEARS = [1448, 1449, 1450, 1451, 1452, 1453];
const HIJRI_MONTH_NAMES = [
  'Muharram', 'Safar', "Rabi'ul Awal", "Rabi'ul Akhir",
  'Jumadil Awal', 'Jumadil Akhir', 'Rajab', "Sya'ban",
  'Ramadhan', 'Syawal', 'Dzulqaidah', 'Dzulhijjah'
];
const DAY_FULL = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const HIJRI_TABLE = {
  1448: [
    ['2026-06-16', 29], ['2026-07-15', 30], ['2026-08-14', 29], ['2026-09-12', 30],
    ['2026-10-12', 30], ['2026-11-11', 29], ['2026-12-10', 30], ['2027-01-09', 30],
    ['2027-02-08', 29], ['2027-03-09', 30], ['2027-04-08', 29], ['2027-05-07', 30]
  ],
  1449: [
    ['2027-06-06', 29], ['2027-07-05', 29], ['2027-08-03', 30], ['2027-09-02', 29],
    ['2027-10-01', 30], ['2027-10-31', 29], ['2027-11-29', 30], ['2027-12-29', 30],
    ['2028-01-28', 29], ['2028-02-26', 30], ['2028-03-27', 30], ['2028-04-26', 29]
  ],
  1450: [
    ['2028-05-25', 30], ['2028-06-24', 29], ['2028-07-23', 30], ['2028-08-22', 29],
    ['2028-09-20', 29], ['2028-10-19', 30], ['2028-11-18', 29], ['2028-12-17', 30],
    ['2029-01-16', 29], ['2029-02-14', 30], ['2029-03-16', 30], ['2029-04-15', 29]
  ],
  1451: [
    ['2029-05-14', 30], ['2029-06-13', 30], ['2029-07-13', 30], ['2029-08-12', 29],
    ['2029-09-10', 29], ['2029-10-09', 30], ['2029-11-08', 29], ['2029-12-07', 29],
    ['2030-01-05', 30], ['2030-02-04', 30], ['2030-03-06', 29], ['2030-04-04', 30]
  ],
  1452: [
    ['2030-05-04', 30], ['2030-06-03', 29], ['2030-07-02', 30], ['2030-08-01', 30],
    ['2030-08-31', 29], ['2030-09-29', 29], ['2030-10-28', 30], ['2030-11-27', 29],
    ['2030-12-26', 29], ['2031-01-24', 30], ['2031-02-23', 29], ['2031-03-24', 30]
  ],
  1453: [
    ['2031-04-23', 30], ['2031-05-23', 29], ['2031-06-21', 30], ['2031-07-21', 30],
    ['2031-08-20', 29], ['2031-09-18', 30], ['2031-10-18', 29], ['2031-11-16', 30],
    ['2031-12-16', 29], ['2032-01-14', 29], ['2032-02-12', 30], ['2032-03-13', 29]
  ]
};

function pad2(n) {
  return n < 10 ? '0' + n : String(n);
}

function parseMaghribTime(raw) {
  const m = /^(\d{2}):(\d{2})$/.exec(String(raw || ''));
  if (!m) return { hour: 18, minute: 0, value: '18:00' };
  const hh = Number(m[1]);
  const mm = Number(m[2]);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return { hour: 18, minute: 0, value: '18:00' };
  return { hour: hh, minute: mm, value: m[1] + ':' + m[2] };
}

function getLocalTodayIso(maghribValue, referenceDate) {
  const now = referenceDate || new Date();
  const cutoff = parseMaghribTime(maghribValue);
  const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const cutoffMinutes = cutoff.hour * 60 + cutoff.minute;
  if (nowMinutes >= cutoffMinutes) dt.setDate(dt.getDate() + 1);
  return dt.getFullYear() + '-' + pad2(dt.getMonth() + 1) + '-' + pad2(dt.getDate());
}

function findHijriDay(iso) {
  const parts = iso.split('-');
  const targetUtc = Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  for (let yIdx = 0; yIdx < HIJRI_YEARS.length; yIdx++) {
    const yr = HIJRI_YEARS[yIdx];
    const list = HIJRI_TABLE[yr];
    for (let mIdx = 0; mIdx < list.length; mIdx++) {
      const sp = list[mIdx][0].split('-');
      const startUtc = Date.UTC(Number(sp[0]), Number(sp[1]) - 1, Number(sp[2]));
      const endUtc = startUtc + (list[mIdx][1] - 1) * 86400000;
      if (targetUtc >= startUtc && targetUtc <= endUtc) {
        const diffDays = Math.round((targetUtc - startUtc) / 86400000);
        const dt = new Date(targetUtc);
        return {
          year: yr,
          month: mIdx + 1,
          hijriDay: diffDays + 1,
          hijriMonth: HIJRI_MONTH_NAMES[mIdx],
          dayFull: DAY_FULL[dt.getUTCDay()]
        };
      }
    }
  }
  const dt = new Date(targetUtc);
  return {
    year: 1448,
    month: 7,
    hijriDay: dt.getUTCDate(),
    hijriMonth: HIJRI_MONTH_NAMES[6],
    dayFull: DAY_FULL[dt.getUTCDay()]
  };
}

function normalizeMinutes(m) {
  const v = m % 1440;
  return v < 0 ? v + 1440 : v;
}

function isInMinuteRange(nowMins, startMins, endMins) {
  const s = normalizeMinutes(startMins);
  const e = normalizeMinutes(endMins);
  if (s <= e) return nowMins >= s && nowMins <= e;
  return nowMins >= s || nowMins <= e;
}

function getCurrentWorshipContext(maghribValue, referenceDate) {
  const now = referenceDate || new Date();
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const timeLabel = pad2(now.getHours()) + ':' + pad2(now.getMinutes());
  const cutoff = parseMaghribTime(maghribValue);
  const maghribMins = cutoff.hour * 60 + cutoff.minute;
  const shift = maghribMins - 1080;

  const hijriIso = getLocalTodayIso(maghribValue, now);
  const hDay = findHijriDay(hijriIso);
  const hMonth = hDay.month;
  const hDate = hDay.hijriDay;
  const hDayName = hDay.dayFull;
  const isEvening = isInMinuteRange(nowMins, maghribMins, maghribMins + 419);

  const isRamadhan = hMonth === 9;
  const isIdulFitri = hMonth === 10 && hDate === 1;
  const isIdulAdha = hMonth === 12 && hDate === 10;
  const isTasyrik = hMonth === 12 && (hDate === 11 || hDate === 12 || hDate === 13);
  const isNoFastDay = isIdulFitri || isIdulAdha || isTasyrik;

  let primary = 'Istirahat & Dzikir';
  let windowId = 'rest';
  const extras = [];
  function addExtra(text) {
    if (text && extras.indexOf(text) === -1 && primary.indexOf(text) === -1) {
      extras.push(text);
    }
  }

  if (isInMinuteRange(nowMins, maghribMins, maghribMins + 69)) {
    windowId = 'maghrib';
    primary = "Sholat Maghrib, Ba'diyah & Tilawah Al-Qur'an";
  } else if (isInMinuteRange(nowMins, maghribMins + 70, 1289 + shift)) {
    windowId = 'isya';
    primary = "Sholat Isya & Ba'diyah";
    if (isRamadhan) addExtra('Sholat Tarawih');
    else addExtra('Persiapan Tidur Malam Lebih Awal & Wudhu Sebelum Tidur');
    addExtra('Kajian malam / ilmu agama');
  } else if (isInMinuteRange(nowMins, 1290 + shift, 59 + shift)) {
    windowId = 'sleep';
    primary = 'Wudhu Sebelum Tidur & Tidur Malam Lebih Awal';
    if (isRamadhan) addExtra('Sholat Tarawih / Witir');
    else addExtra('Witir bila khawatir tak terbangun');
  } else if (isInMinuteRange(nowMins, 60 + shift, 269 + shift)) {
    windowId = 'tahajud';
    primary = 'Tahajud, Witir & Istighfar';
    if (isRamadhan && isInMinuteRange(nowMins, 180 + shift, 269 + shift)) {
      addExtra('Waktu Sahur');
    }
  } else if (isInMinuteRange(nowMins, 270 + shift, 344 + shift)) {
    windowId = 'subuh';
    primary = 'Shalat Fajar, Shalat Subuh & Dzikir Pagi';
  } else if (isInMinuteRange(nowMins, 345 + shift, 359 + shift)) {
    windowId = 'syuruq';
    primary = 'Waktu Syuruq & Dzikir Pagi';
  } else if (isInMinuteRange(nowMins, 360 + shift, 719 + shift)) {
    windowId = 'dluha';
    primary = 'Sholat Dluha & Shodaqoh Pagi';
    if (hDayName === 'Ahad' || hDayName === 'Sabtu') {
      addExtra('Kajian pagi');
    }
  } else if (isInMinuteRange(nowMins, 780 + shift, 870 + shift)) {
    windowId = 'qailulah';
    primary = 'Qailulah (Tidur Siang Sejenak)';
    addExtra(hDayName === 'Jumat' ? 'Sholat Jumat' : "Sholat Zuhr & Qobliyah + Ba'diyah (Zuhr)");
  } else if (isInMinuteRange(nowMins, 720 + shift, 899 + shift)) {
    windowId = 'zuhr';
    if (hDayName === 'Jumat') {
      primary = 'Sholat Jumat';
    } else {
      primary = "Sholat Zuhr & Qobliyah + Ba'diyah (Zuhr)";
    }
  } else if (isInMinuteRange(nowMins, 960 + shift, 989 + shift)) {
    windowId = 'riyadhoh';
    primary = 'Riyadhoh (Olahraga Sore)';
    addExtra('Sholat Asar');
  } else if (isInMinuteRange(nowMins, 900 + shift, 959 + shift)) {
    windowId = 'asar';
    primary = 'Sholat Asar';
    addExtra('Riyadhoh');
  } else {
    windowId = 'petang';
    primary = 'Dzikir Petang';
    addExtra('Kajian sore');
    if (hDayName === 'Jumat') addExtra('Perbanyak doa waktu mustajab Jumat');
  }

  if (isIdulFitri) {
    addExtra('Hari Raya Idul Fitri');
  } else if (isIdulAdha) {
    addExtra('Hari Raya Idul Adha & Ibadah Qurban');
  } else if (isTasyrik) {
    addExtra('Hari Tasyrik — perbanyak takbir & dzikir');
  } else if (isRamadhan) {
    if (hDate >= 21 && isEvening) {
      addExtra('10 malam terakhir Ramadhan — buru Lailatul Qadar');
    } else {
      addExtra("Puasa Ramadhan & tadarus Al-Qur'an");
    }
  } else {
    if (hMonth === 12 && hDate >= 1 && hDate <= 9) {
      if (hDate === 9) addExtra('Puasa Arafah');
      addExtra('10 hari awal Dzulhijjah — perbanyak amal shalih');
    } else if (hMonth === 1 && hDate === 9) {
      addExtra("Puasa Tasu'a");
    } else if (hMonth === 1 && hDate === 10) {
      addExtra('Puasa Asyura');
    } else if (hMonth === 1) {
      addExtra('Bulan Muharram — anjuran puasa sunnah');
    } else if (hMonth === 10 && hDate >= 2) {
      addExtra('Puasa Sunnah 6 Hari Syawal');
    }
  }

  if (hDayName === 'Jumat') {
    addExtra('Surah Al-Kahfi & perbanyak Shalawat');
  }

  if (!isNoFastDay && !isRamadhan) {
    if (hDayName === 'Senin' || hDayName === 'Kamis') {
      addExtra((isEvening ? 'Niat Puasa Sunnah ' : 'Puasa Sunnah ') + hDayName);
    }
    if (hDate >= 13 && hDate <= 15) {
      addExtra('Puasa Ayyamul Bidh');
    }
  }

  if (hDate === 17 || hDate === 19 || hDate === 21) {
    addExtra('Rekomendasi Berbekam');
  }

  return {
    windowKey: hijriIso + ':' + windowId,
    timeLabel,
    hijriLabel: hDayName + ', ' + hDate + ' ' + hDay.hijriMonth,
    primary,
    extraText: extras.length > 0 ? 'Juga dianjurkan: ' + extras.join(' · ') : ''
  };
}

async function readNotifConfig() {
  try {
    const cache = await caches.open(CONFIG_CACHE);
    const res = await cache.match(CONFIG_KEY);
    if (!res) return { enabled: false, maghribTime: '18:00', lastWindowKey: '', lastNotifAt: 0 };
    const data = await res.json();
    return {
      enabled: Boolean(data.enabled),
      maghribTime: parseMaghribTime(data.maghribTime).value,
      lastWindowKey: String(data.lastWindowKey || ''),
      lastNotifAt: Number(data.lastNotifAt || 0)
    };
  } catch (_err) {
    return { enabled: false, maghribTime: '18:00', lastWindowKey: '', lastNotifAt: 0 };
  }
}

async function writeNotifConfig(next) {
  try {
    const cache = await caches.open(CONFIG_CACHE);
    await cache.put(
      CONFIG_KEY,
      new Response(JSON.stringify(next), {
        headers: { 'Content-Type': 'application/json' }
      })
    );
  } catch (_err) {}
}

async function showWorshipNotification(force) {
  const cfg = await readNotifConfig();
  if (!cfg.enabled) return;
  const ctx = getCurrentWorshipContext(cfg.maghribTime, new Date());
  const nowTs = Date.now();
  const minCooldownMs = 45 * 60 * 1000;
  if (!force && ctx.windowKey === cfg.lastWindowKey && nowTs - cfg.lastNotifAt < minCooldownMs) {
    return;
  }

  const lines = [ctx.timeLabel + ' · ' + ctx.hijriLabel];
  if (ctx.extraText) lines.push(ctx.extraText);

  await self.registration.showNotification(ctx.primary, {
    body: lines.join('\n'),
    icon: '/amalyaumi-app/icon-192.png',
    badge: '/amalyaumi-app/icon-192.png',
    tag: 'amalyaumi-worship',
    renotify: true,
    data: { url: APP_URL }
  });

  cfg.lastWindowKey = ctx.windowKey;
  cfg.lastNotifAt = nowTs;
  await writeNotifConfig(cfg);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== CONFIG_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

let notifQueue = Promise.resolve();

function enqueueNotifTask(task) {
  notifQueue = notifQueue.then(task, task);
  return notifQueue;
}

self.addEventListener('message', (event) => {
  const msg = event.data || {};
  if (msg.type === 'UPDATE_NOTIF_CONFIG') {
    event.waitUntil(
      enqueueNotifTask(() =>
        readNotifConfig().then((cfg) =>
          writeNotifConfig({
            enabled: Boolean(msg.enabled),
            maghribTime: parseMaghribTime(msg.maghribTime).value,
            lastWindowKey: cfg.lastWindowKey,
            lastNotifAt: cfg.lastNotifAt
          })
        )
      )
    );
  } else if (msg.type === 'SHOW_WORSHIP_NOTIFICATION_NOW') {
    event.waitUntil(enqueueNotifTask(() => showWorshipNotification(true)));
  } else if (msg.type === 'CHECK_WORSHIP_NOTIFICATION') {
    event.waitUntil(enqueueNotifTask(() => showWorshipNotification(false)));
  }
});

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'worship-reminder') {
    event.waitUntil(showWorshipNotification(false));
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || APP_URL;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if (client.url.indexOf('/amalyaumi-app/') !== -1 && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const isNavOrHtml =
    event.request.mode === 'navigate' ||
    event.request.destination === 'document' ||
    event.request.url.endsWith('.html') ||
    event.request.url.endsWith('/amalyaumi-app/');

  if (isNavOrHtml) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(event.request).then((c) => c || caches.match('/amalyaumi-app/index.html'))
        )
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
