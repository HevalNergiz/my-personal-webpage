// iPhone widget and inbox for hevalnergiz.com, run by the free Scriptable app.
// Home Screen / Lock Screen: the latest messages. Opened: every message, and the visits.
// The key comes from scripts/inbox-key.mjs and stays in the iPhone's Keychain.

const URL_INBOX = "https://www.hevalnergiz.com/api/inbox";
const KEY = "heval-inbox-key";
const SEEN = "heval-inbox-seen";
const NOTIFIED = "heval-inbox-notified";
const CACHE = "heval-inbox-cache";

const INK = new Color("#f3f1ec");
const MUTED = new Color("#a3a4a8");
const BRASS = new Color("#ebd4a2");
const PAPER = new Color("#0b0d12");

const get = (key) => (Keychain.contains(key) ? Keychain.get(key) : null);
const who = (m) => m.name || "İsimsiz";
const plural = (n) => (n === 1 ? "1 yeni" : `${n} yeni`);

async function askForKey() {
  const alert = new Alert();
  alert.title = "Anahtar";
  alert.message = "Mac'te kopyaladığın anahtarı yapıştır.";
  alert.addSecureTextField("Anahtar");
  alert.addAction("Kaydet");
  alert.addCancelAction("Vazgeç");
  if ((await alert.presentAlert()) === -1) return false;
  const value = alert.textFieldValue(0).trim();
  if (value) Keychain.set(KEY, value);
  return !!value;
}

/** Fresh data, or the last saved copy when offline. `error` says why when there is neither. */
async function load() {
  const key = get(KEY);
  if (!key) return { error: "Anahtar yok" };
  try {
    const request = new Request(URL_INBOX);
    request.headers = { Authorization: `Bearer ${key}` };
    request.timeoutInterval = 15;
    const data = await request.loadJSON();
    if (request.response.statusCode === 401) return { error: "Anahtar geçersiz", denied: true };
    if (!data.messages) return { error: "Site yanıt vermedi" };
    Keychain.set(CACHE, JSON.stringify({ messages: data.messages.slice(0, 8) }));
    return data;
  } catch (e) {
    const saved = get(CACHE);
    return saved ? { ...JSON.parse(saved), offline: true } : { error: "Bağlantı yok" };
  }
}

/** One notification for whatever arrived since the last time this ran */
async function notifyNew(messages) {
  const latest = messages.length ? messages[0].id : 0;
  const before = get(NOTIFIED);
  Keychain.set(NOTIFIED, String(latest));
  if (before === null) return;
  const fresh = messages.filter((m) => m.id > Number(before));
  if (!fresh.length) return;
  const n = new Notification();
  n.identifier = `heval-inbox-${latest}`;
  n.title = fresh.length === 1 ? who(fresh[0]) : `${fresh.length} yeni mesaj`;
  n.body = fresh[0].message;
  n.sound = "default";
  n.openURL = URLScheme.forRunningScript();
  await n.schedule();
}

function text(stack, value, font, color, lines = 1) {
  const t = stack.addText(value);
  t.font = font;
  t.textColor = color;
  t.lineLimit = lines;
  return t;
}

function buildWidget(data) {
  const family = config.widgetFamily || "medium";
  const w = new ListWidget();
  w.url = URLScheme.forRunningScript();
  w.refreshAfterDate = new Date(Date.now() + 10 * 60 * 1000);
  const messages = data.messages || [];
  const seen = Number(get(SEEN) || 0);
  const fresh = messages.filter((m) => m.id > seen).length;

  if (family.startsWith("accessory")) {
    if (family === "accessoryCircular") {
      w.addAccessoryWidgetBackground = true;
      const n = text(w, data.error ? "!" : String(fresh), Font.boldSystemFont(22), Color.white());
      n.centerAlignText();
      text(w, "yeni", Font.systemFont(10), Color.white()).centerAlignText();
      return w;
    }
    const m = messages[0];
    const line = data.error || (m ? `${who(m)}: ${m.message}` : "Henüz mesaj yok");
    if (family === "accessoryInline") {
      w.addText(line);
      return w;
    }
    text(w, fresh ? `Mesajlar, ${plural(fresh)}` : "Mesajlar", Font.semiboldSystemFont(13), Color.white());
    text(w, line, Font.systemFont(13), Color.white(), 2);
    return w;
  }

  w.backgroundColor = PAPER;
  w.setPadding(15, 16, 14, 16);
  const head = w.addStack();
  text(head, "Mesajlar", Font.semiboldSystemFont(13), MUTED);
  head.addSpacer();
  if (fresh) text(head, plural(fresh), Font.semiboldSystemFont(13), BRASS);
  else if (data.offline) text(head, "çevrimdışı", Font.systemFont(12), MUTED);

  if (data.error || !messages.length) {
    w.addSpacer();
    text(w, data.error || "Henüz mesaj yok", Font.systemFont(15), INK, 2);
    w.addSpacer();
    return w;
  }

  const count = { small: 1, medium: 2, large: 5, extraLarge: 5 }[family] || 2;
  for (const m of messages.slice(0, count)) {
    w.addSpacer(family === "small" ? 8 : 9);
    const row = w.addStack();
    row.centerAlignContent();
    text(row, who(m), Font.semiboldSystemFont(14), m.id > seen ? BRASS : INK);
    if (family !== "small") {
      row.addSpacer();
      const when = row.addDate(new Date(m.at));
      when.applyRelativeStyle();
      when.font = Font.systemFont(11);
      when.textColor = MUTED;
      when.rightAlignText();
    }
    w.addSpacer(2);
    text(w, m.message, Font.systemFont(14), INK, { small: 4, medium: 1 }[family] || 2);
  }
  w.addSpacer();
  return w;
}

const DO = {
  section: (d) => `${{ "part-of": "Part of", about: "About", writings: "Writings" }[d] || d} bölümünü gördü`,
  click: (d) => `Bastı: ${d}`,
  link: (d) => `Linke gitti: ${d}`,
  play: (d) => `Çaldı: ${d}`,
  swipe: (d) => (d === "right" ? "Seni sağa kaydırdı" : "Seni sola kaydırmayı denedi"),
  lights: (d) => `Lights Out: ${d}`,
  message: () => "Mesaj yazdı",
};

const time = (iso) => {
  const f = new DateFormatter();
  f.locale = "tr_TR";
  f.dateFormat = "d MMM HH:mm";
  return f.string(new Date(iso));
};
const clock = (iso) => {
  const f = new DateFormatter();
  f.dateFormat = "HH:mm:ss";
  return f.string(new Date(iso));
};
const spent = (s) => (s < 60 ? `${s} sn` : `${Math.floor(s / 60)} dk ${s % 60} sn`);
const place = (v) => [v.city, v.country].filter(Boolean).join(", ") || "Yer bilinmiyor";
const device = (v) => [v.device, v.browser].filter(Boolean).join(", ") || "Cihaz bilinmiyor";
const source = (v) => {
  const tagged = (v.landing || "").match(/utm_source=([^&]+)/);
  if (tagged) return decodeURIComponent(tagged[1]);
  return v.referrer ? v.referrer.replace(/^https?:\/\/(www\.)?/, "").split("/")[0] : "Doğrudan";
};

function addRow(table, title, subtitle, onSelect, color = INK) {
  const row = new UITableRow();
  const lines = Math.ceil(title.length / 36) + Math.ceil((subtitle || "").length / 46);
  row.height = Math.max(46, 20 + lines * 21);
  const cell = row.addText(title, subtitle || undefined);
  cell.titleFont = Font.systemFont(16);
  cell.titleColor = color;
  cell.subtitleFont = Font.systemFont(13);
  cell.subtitleColor = MUTED;
  row.backgroundColor = PAPER;
  row.dismissOnSelect = false;
  if (onSelect) row.onSelect = onSelect;
  table.addRow(row);
}

function addHeading(table, title) {
  const row = new UITableRow();
  row.height = 48;
  const cell = row.addText(title);
  cell.titleFont = Font.boldSystemFont(20);
  cell.titleColor = BRASS;
  row.backgroundColor = PAPER;
  table.addRow(row);
}

async function showVisit(visit, message) {
  const t = new UITable();
  t.showSeparators = true;
  if (message) {
    addHeading(t, who(message));
    addRow(t, message.message, time(message.at));
  }
  if (!visit) {
    addRow(t, "Ziyaret kaydı yok", "Bu mesaj kayıt başlamadan önce ya da kayıt engelliyken yazılmış");
    return t.present();
  }
  addHeading(t, message ? "Ziyareti" : visit.name || "Ziyaretçi");
  addRow(t, place(visit), [visit.region, visit.timezone].filter(Boolean).join(", "));
  addRow(t, device(visit), [visit.os, visit.screen, visit.language].filter(Boolean).join(", "));
  addRow(t, `Geldiği yer: ${source(visit)}`, visit.referrer || visit.landing);
  addRow(t, `${spent(visit.seconds)} kaldı`, `${time(visit.at)}, ${visit.nth}. ziyareti`);
  addHeading(t, "Ne yaptı");
  if (!visit.events.length) addRow(t, "Hiçbir şeye basmadı");
  for (const e of visit.events) {
    addRow(t, (DO[e.name] || ((d) => `${e.name} ${d || ""}`))(e.detail), clock(e.at));
  }
  return t.present();
}

async function showInbox(data) {
  const seen = Number(get(SEEN) || 0);
  const visits = data.visits || [];
  const t = new UITable();
  t.showSeparators = true;
  addHeading(t, data.offline ? "Mesajlar (çevrimdışı)" : "Mesajlar");
  if (!data.messages.length) addRow(t, "Henüz mesaj yok");
  for (const m of data.messages) {
    const visit = visits.find((v) => v.id === m.visit);
    addRow(
      t,
      m.message,
      [who(m), time(m.at), visit && place(visit)].filter(Boolean).join(", "),
      () => showVisit(visit, m),
      m.id > seen ? BRASS : INK
    );
  }
  addHeading(t, "Ziyaretler");
  if (!visits.length) addRow(t, "Henüz ziyaret yok");
  for (const v of visits) {
    addRow(
      t,
      [v.name, place(v)].filter(Boolean).join(", "),
      `${time(v.at)}, ${device(v)}, ${spent(v.seconds)}`,
      () => showVisit(v)
    );
  }
  if (data.messages.length) Keychain.set(SEEN, String(data.messages[0].id));
  await t.present(true);
}

let data = {};
if (config.runsInApp && !get(KEY)) await askForKey();
data = await load();
if (data.denied && config.runsInApp && (await askForKey())) data = await load();
if (data.messages && !data.offline) await notifyNew(data.messages);

if (config.runsInWidget) {
  Script.setWidget(buildWidget(data));
} else if (data.error) {
  const alert = new Alert();
  alert.title = data.error;
  alert.addAction("Tamam");
  await alert.presentAlert();
} else {
  await showInbox(data);
}
Script.complete();
