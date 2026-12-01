// Ortak yardımcılar. Notlar tarayıcıda (localStorage / IndexedDB) saklanır.
const STORE_KEY = "kahire-fabrika-notlari-v1";
function loadNotes() { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; } }
function saveNotes(n) { try { localStorage.setItem(STORE_KEY, JSON.stringify(n)); } catch (e) {} }
function lsGet(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function esc(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function telHref(p) { return "tel:" + p.replace(/\(.*?\)/g, "").replace(/[^\d+]/g, ""); }
function isMobile(p) { return /^\+20\s?1[0125]/.test(p); }
function waHref(p, text) { return "https://wa.me/" + p.replace(/\(.*?\)/g, "").replace(/\D/g, "") + (text ? "?text=" + encodeURIComponent(text) : ""); }
function mapQ(f) { return f.mapQuery || (f.name.split(" – ")[0].split(" (")[0] + ", " + f.address); }
// Google Maps'te firma adı + adresle aranır (koordinatlarımız yaklaşık olduğu için)
function mapsHref(f) { return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(mapQ(f)); }
const METAL_LABEL = { aluminyum: "Alüminyum", bakir: "Bakır", pirinc: "Pirinç", plastik: "Kablo compound" };
const STATUS_LABEL = { "": "Planlanmadı", plan: "Ziyaret planlandı", randevu: "Randevu alındı", gidildi: "Ziyaret edildi", teklif: "Teklif alındı", elendi: "Uygun değil" };
const TIER_LABEL = { A: "A · Hedef – bakır tel / filmaşin / çubuk", B: "B · Orta – bara, alaşım külçe, profil, döküm", C: "C · Referans – büyük / pahalı" };
const OURS_LABEL = { evet: "✔ Bizim ürünleri üretiyor", kismen: "◐ Kısmen bizim ürünler", dogrulanamadi: "? Ürünler doğrulanamadı" };
const SOURCE_LABEL = { hurda: "Hurdadan üretim", katot: "Katottan üretim", karisik: "Hurda + katot", birincil: "Birincil (cevherden)", bilinmiyor: "Kaynak bilinmiyor" };
const DAYS = { 5: "İskenderiye (Kahire'den önce)", 1: "Pazar 29 Kasım", 2: "Pazartesi 30 Kasım", 3: "Salı 1 Aralık", 4: "Çarşamba 2 Aralık", 0: "Telefonla" };
const SENDER = { name: "Emirhan Durmuşkaya", company: "Valmeto İç ve Dış Ticaret Limited Şirketi", email: "info@valmeto.com", companyEn: "Valmeto Domestic and Foreign Trade Ltd.", phone: "+90 552 433 26 53" };
function senderPhone() { return lsGet("valmeto-phone", "") || SENDER.phone; }
function signature() { return [SENDER.name, SENDER.company].join("\n"); }  // e-postada telefon/WhatsApp yok

// Güncel referans fiyatlar (kullanıcının girdiği değer > data.js varsayılanı)
function refs() {
  const r = lsGet("valmeto-refs", {});
  return {
    cu: +r.cu || (window.LME_REF ? LME_REF.copper : 11660),
    al: +r.al || (window.LME_REF ? LME_REF.aluminium : 2800),
    fx: +r.fx || (window.FX_REF ? FX_REF.usdEgp : 53.8)
  };
}
function saveRefs(r) { lsSet("valmeto-refs", r); }

// Ortak menü
const NAV = [
  ["index.html", "Mısır Üreticileri", "Üreticiler", "🏭"], ["lojistik.html", "Lojistik", "Lojistik", "🚢"], ["gezi.html", "Gezi Planı", "Gezi", "📅"],
  ["ziyaret.html", "Ziyaret Formu", "Ziyaret", "📝"], ["hesap.html", "Fiyat Hesabı", "Fiyat", "🧮"], ["arapca.html", "Arapça Kart", "Arapça", "🗣️"],
  ["musteriler.html", "Müşteriler", "Müşteriler", "🤝"], ["harita.html", "Harita", "Harita", "🗺️"]
];
function renderNav() {
  const here = location.pathname.split("/").pop() || "index.html";
  const cur = NAV.find(n => n[0] === here);
  const h1 = document.querySelector(".top h1");
  if (h1 && !h1.querySelector(".logo")) {
    // Başlık: logo + sayfa adı (marka logoda zaten var)
    h1.innerHTML = '<img src="logo-header-v2.png" class="logo" alt="Valmeto Global Trade"><span class="ptitle">' + esc(cur ? cur[1] : h1.textContent.replace(/^Valmeto Tool\s*·\s*/, "")) + "</span>";
  }
  const el = document.getElementById("nav"); if (!el) return;
  el.innerHTML = NAV.map(([h, l, sh, ic]) => `<a href="${h}"${h === here ? ' class="active" aria-current="page"' : ""}><span class="ni">${ic}</span><span class="nl">${l}</span><span class="ns">${sh}</span></a>`).join("");
  const a = el.querySelector(".active"); if (a && el.scrollWidth > el.clientWidth) el.scrollLeft = a.offsetLeft - el.clientWidth / 2 + a.offsetWidth / 2;
}
document.addEventListener("DOMContentLoaded", renderNav);

// Çevrimdışı kullanım (Mısır'da internet zayıfsa)
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}

function rfq(f) {
  const subject = "Request for quotation & factory visit – copper and aluminium products";
  const body = `Dear ${f.name.split(" – ")[0]} team,

My name is ${SENDER.name} from ${SENDER.company} (${SENDER.companyEn}), Türkiye. I will be in Cairo from Sunday 29 November to Wednesday 2 December. We supply copper and aluminium products to cable and metal manufacturers in Türkiye and the Balkans, and we are looking for reliable producers in Egypt.

We are interested in:
- Copper: wire rod (8 mm), drawn and annealed wire, stranded / bunched wire
- Aluminium: wire rod and wire
Products made from recycled material are also welcome.

Could you please send me:
- Your product list with specifications (purity, conductivity, dimensions, packaging)
- Price per ton (EXW / FOB Alexandria), minimum order quantity and lead time
- Payment terms and whether you can issue an EUR.1 certificate of origin

I would also like to visit your factory during my stay. Please let me know a suitable date and time.

Best regards,
`;  // imza yok: Outlook'taki info@valmeto.com imzası kullanılır
  return { to: f.emails[0] || "", subject, body };
}
// Outlook mobil/masaüstü uygulaması (iPhone, iPad, Android) – gönderen: uygulamadaki info@valmeto.com hesabı
function outlookAppHref(f) { const r = rfq(f); return `ms-outlook://compose?to=${encodeURIComponent(r.to)}&subject=${encodeURIComponent(r.subject)}&body=${encodeURIComponent(r.body)}`; }
// Outlook Web (Microsoft 365) – info@valmeto.com ile giriş yapılmış tarayıcıda açılır
function outlookWebHref(f) { const r = rfq(f); return `https://outlook.office.com/mail/deeplink/compose?to=${encodeURIComponent(r.to)}&subject=${encodeURIComponent(r.subject)}&body=${encodeURIComponent(r.body)}`; }
function mailtoRFQ(f) { const r = rfq(f); return `mailto:${r.to}?subject=${encodeURIComponent(r.subject)}&body=${encodeURIComponent(r.body)}`; }

// "Ana ekrana ekle" (Android/Chrome) – iOS'ta Safari > Paylaş > Ana Ekrana Ekle
let installEvt = null;
window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault(); installEvt = e;
  const nav = document.getElementById("nav"); if (!nav || document.getElementById("installBtn")) return;
  nav.insertAdjacentHTML("beforeend", '<a href="#" id="installBtn" class="install">📲 Uygulamayı yükle</a>');
  document.getElementById("installBtn").onclick = async ev => { ev.preventDefault(); installEvt.prompt(); await installEvt.userChoice; installEvt = null; ev.target.remove(); };
});

// iPhone / iPad: Safari'de yükleme düğmesi yok; bir kez ipucu göster
(function () {
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone = window.navigator.standalone || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
  if (!ios || standalone || lsGet("valmeto-ios-hint", false)) return;
  document.addEventListener("DOMContentLoaded", () => {
    const main = document.querySelector("main"); if (!main) return;
    main.insertAdjacentHTML("afterbegin", '<div class="hint" id="iosHint">📲 Safari\'de <b>Paylaş ⬆️ → Ana Ekrana Ekle</b> ile uygulama olarak kullan. <a href="#" id="iosHintX" aria-label="Kapat">✕</a></div>');
    lsSet("valmeto-ios-hint", true); // yalnızca bir kez gösterilir
    document.getElementById("iosHintX").onclick = e => { e.preventDefault(); lsSet("valmeto-ios-hint", true); document.getElementById("iosHint").remove(); };
  });
})();

// ---- İletişim takibi (e-posta, telefon, WhatsApp). Anahtar: firmanın e-postası; yoksa firma kimliği.
const MAIL_KEY = "valmeto-mail";
const MAIL_STATUS = { "": "İletişim yok", atildi: "📤 Mail atıldı", tel: "📞 Telefonla arandı", wa: "💬 WhatsApp yazıldı",
  cevap: "📥 Cevap geldi", gorusme: "🤝 Görüşülüyor", teklif: "💰 Teklif alındı", olumsuz: "✖ Olumsuz / cevap yok" };
function contactKey(f) { return f.emails && f.emails[0] ? f.emails[0] : "firma:" + f.id; }
function mailState(key) { return (lsGet(MAIL_KEY, {})[key]) || {}; }
function setMailState(key, patch) { const all = lsGet(MAIL_KEY, {}); all[key] = { ...(all[key] || {}), ...patch }; lsSet(MAIL_KEY, all); }
function daysSince(d) { return d ? Math.floor((Date.now() - new Date(d).getTime()) / 864e5) : null; }
function trackerHtml(key) {
  const m = mailState(key), d = daysSince(m.date);
  const warn = ["atildi", "tel", "wa"].includes(m.status) && d >= 3 ? `<span class="tag unv">⏰ ${d} gündür cevap yok – tekrar ulaş</span>` : "";
  return `<div class="mailtrack" data-mail="${esc(key)}">
    <label>İletişim durumu <select data-mk="status">${Object.entries(MAIL_STATUS).map(([k, v]) => `<option value="${k}" ${(m.status || "") === k ? "selected" : ""}>${v}</option>`).join("")}</select></label>
    <label>Tarih <input type="date" data-mk="date" value="${esc(m.date || "")}"></label>
    <label class="wide">Not (kiminle konuşuldu, ne dediler) <input data-mk="note" value="${esc(m.note || "")}"></label>
    ${warn}
  </div>`;
}
function mailTracker(f) { return trackerHtml(contactKey(f)); }
function refreshTrackers(key, except) {
  document.querySelectorAll(`[data-mail="${CSS.escape(key)}"]`).forEach(o => { if (o !== except) o.outerHTML = trackerHtml(key); });
  if (typeof onMailChange === "function") onMailChange();
}
document.addEventListener("change", e => {
  const box = e.target.closest("[data-mail]"); const k = e.target.dataset.mk; if (!box || !k) return;
  const key = box.dataset.mail, patch = { [k]: e.target.value };
  if (k === "status" && e.target.value && !box.querySelector('[data-mk="date"]').value) patch.date = new Date().toISOString().slice(0, 10);
  setMailState(key, patch);
  if (k === "note") { document.querySelectorAll(`[data-mail="${CSS.escape(key)}"] [data-mk="note"]`).forEach(o => { if (o !== e.target) o.value = e.target.value; }); return; }
  refreshTrackers(key, null);
});
document.addEventListener("input", e => {
  if (e.target.dataset && e.target.dataset.mk === "note") { const box = e.target.closest("[data-mail]"); if (box) setMailState(box.dataset.mail, { note: e.target.value }); }
});
// Uygulama kapatılırken / arka plana alınırken açık kutudaki yazıyı kaydet
function flushActive() { const a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) { a.dispatchEvent(new Event("change", { bubbles: true })); } }
window.addEventListener("pagehide", flushActive);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flushActive(); });
// Tarayıcıdan verilerin silinmemesini iste (destekleyen cihazlarda)
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
// Outlook / telefon / WhatsApp düğmesine basınca: dönüşte "yaptın mı?" diye sor
let pendingAct = null;
document.addEventListener("click", e => {
  const a = e.target.closest("a[data-send], a[data-call], a[data-wa]"); if (!a) return;
  pendingAct = a.dataset.send ? { key: a.dataset.send, st: "atildi", q: "maili gönderdin mi" } : a.dataset.call ? { key: a.dataset.call, st: "tel", q: "telefonla görüştün mü" } : { key: a.dataset.wa, st: "wa", q: "WhatsApp'tan yazdın mı" };
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible" || !pendingAct) return;
  const p = pendingAct; pendingAct = null;
  if (mailState(p.key).status) return;
  setTimeout(() => { if (confirm(`Bu firmaya ${p.q}? “${MAIL_STATUS[p.st]}” olarak işaretleyeyim mi?`)) {
    setMailState(p.key, { status: p.st, date: new Date().toISOString().slice(0, 10) }); refreshTrackers(p.key, null);
  } }, 400);
});

// ---- Gidilecek fabrikalar (🚩). Kayıtlı seçim yoksa data.js'teki go:true varsayılanı geçerli.
const GO_KEY = "valmeto-go";
function isGo(f) { const g = lsGet(GO_KEY, {}); return f.id in g ? !!g[f.id] : !!f.go; }
function setGo(id, v) { const g = lsGet(GO_KEY, {}); g[id] = !!v; lsSet(GO_KEY, g); }
function goToggle(f) { return `<label class="gochk"><input type="checkbox" data-go="${f.id}" ${isGo(f) ? "checked" : ""}> 🚩 Gidilecek</label>`; }
document.addEventListener("change", e => {
  const id = e.target.dataset && e.target.dataset.go; if (!id) return;
  setGo(id, e.target.checked);
  document.querySelectorAll(`[data-go="${id}"]`).forEach(c => { if (c !== e.target) c.checked = e.target.checked; });
  if (typeof onGoChange === "function") onGoChange();
});

// ---- Mısır üreticileri için WhatsApp konuşması (3 mesaj, sırayla)
function producerName(f) { return f ? f.name.split(" – ")[0].split(" (")[0] : "[company name]"; }
function producerWaMessages(f) {
  return [
    { tr: "1 · Tanışma", text: `Hello, good day. Is this ${producerName(f)}?
My name is ${SENDER.name} from ${SENDER.companyEn} (${SENDER.company}), a trading company based in Türkiye.` },
    { tr: "2 · Ne yapıyoruz", text: `We trade copper and aluminium products and supply cable and metal manufacturers in Türkiye and the Balkans.
We are now looking for reliable producers in Egypt for regular purchases.` },
    { tr: "3 · Ürünler ve sorular", text: `We are interested in:
• Copper: wire rod (8 mm) and drawn wire
• Aluminium: wire rod and wire
Products made from recycled material are also welcome.

Could you please tell me:
1. Which of these products you produce and your monthly capacity
2. Price per ton (EXW or FOB Alexandria) and minimum order quantity
3. Quality: electrolytic (ETP) or oxygen-free (OF)? Made from scrap or cathode?

I'm not in Egypt at the moment, but I'll be in Alexandria and Cairo soon and would like to visit your factory. Thank you.` }
  ];
}
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-copypw]"); if (!b) return;
  const i = +b.dataset.copypw;
  try { await navigator.clipboard.writeText(producerWaMessages(null)[i].text); b.textContent = "Kopyalandı ✓"; setTimeout(() => b.textContent = `📋 ${i + 1}. mesajı kopyala`, 2000); }
  catch (err) { alert("Kopyalanamadı; metni basılı tutup kopyala."); }
});

// ---- Ziyaret takvimi: her 🚩 yer için gün seçilir; gezi planı ve harita bu günlere göre rota çıkarır.
const PLAN_KEY = "valmeto-plan";
const CITY = { iskenderiye: [31.2001, 29.9187], kahire: [30.0444, 31.2357] };
function planDate(id) { return lsGet(PLAN_KEY, {})[id] || ""; }
function setPlanDate(id, d) { const p = lsGet(PLAN_KEY, {}); if (d) p[id] = d; else delete p[id]; lsSet(PLAN_KEY, p); }
function placeCity(f) { return f.region === "iskenderiye" ? "iskenderiye" : "kahire"; }
function allPlaces() { return FACTORIES.concat(window.LOGISTICS || []); }
function haversine(a, b) {
  const R = 6371, t = x => x * Math.PI / 180, dLat = t(b[0] - a[0]), dLng = t(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(t(a[0])) * Math.cos(t(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function nearestChain(list, start) {
  const rest = list.slice(), out = []; let cur = start;
  while (rest.length) { rest.sort((a, b) => haversine(cur, [a.lat, a.lng]) - haversine(cur, [b.lat, b.lng])); const n = rest.shift(); out.push(n); cur = [n.lat, n.lng]; }
  return out;
}
// Gezi programı: hangi gün hangi şehirde uyanılıyor, gece nerede kalınıyor
const TRIP = [
  { date: "2026-12-03", city: "iskenderiye", sleep: "iskenderiye", note: "Gece 00:30 uçuş, ~02:00 İskenderiye → otel. Gün içinde görüşmeler." },
  { date: "2026-12-04", city: "iskenderiye", sleep: "kahire", note: "Cuma (Mısır'da hafta sonu): görüşme olursa görüşme, yoksa gezi. Akşam Kahire'ye geçiş." },
  { date: "2026-12-05", city: "kahire", sleep: "kahire", note: "Cumartesi – Mısır'da tatil." },
  { date: "2026-12-06", city: "kahire", sleep: "kahire", note: "Görüşmeler." },
  { date: "2026-12-07", city: "kahire", sleep: "kahire", note: "Görüşmeler." },
  { date: "2026-12-08", city: "kahire", sleep: null, note: "Kalırsa görüşmeler, sonra dönüş." }
];
const CITY_TR = { iskenderiye: "İskenderiye", kahire: "Kahire" };
function tripDay(d) { return TRIP.find(t => t.date === d); }
function cityHotel(city) { return lsGet(city === "iskenderiye" ? "valmeto-hotel-alex" : "valmeto-hotel-cairo", ""); }
// Günün başladığı şehir: programdaki şehir; programda yoksa ilk durağın şehri
function dayCity(stops, date) { const t = date && tripDay(date); return t ? t.city : (stops.length && placeCity(stops[0]) === "iskenderiye" ? "iskenderiye" : "kahire"); }
// Aynı günde hem İskenderiye hem Kahire varsa önce İskenderiye, sonra Kahire; her şehirde en yakından uzağa.
function orderStops(list) {
  const alex = nearestChain(list.filter(f => placeCity(f) === "iskenderiye"), CITY.iskenderiye);
  const last = alex.length ? [alex[alex.length - 1].lat, alex[alex.length - 1].lng] : CITY.kahire;
  return alex.concat(nearestChain(list.filter(f => placeCity(f) !== "iskenderiye"), last));
}
function dayStart(stops, date) { return CITY[dayCity(stops, date)]; }
// Gün sonunda başka şehre geçiliyorsa (Cuma akşamı Kahire) rota o şehirdeki otelde biter
function dayEndCity(stops, date) { const t = date && tripDay(date), c = dayCity(stops, date); return t && t.sleep && t.sleep !== c ? t.sleep : null; }
function routeKm(stops, date) {
  let km = 0, cur = dayStart(stops, date); stops.forEach(s => { km += haversine(cur, [s.lat, s.lng]); cur = [s.lat, s.lng]; });
  const end = dayEndCity(stops, date); if (end) km += haversine(cur, CITY[end]);
  return Math.round(km);
}
function planDays() {
  const go = allPlaces().filter(f => isGo(f) && f.lat != null), by = {}, none = [];
  go.forEach(f => { const d = planDate(f.id); if (d) (by[d] = by[d] || []).push(f); else none.push(f); });
  return { days: Object.keys(by).sort().map(d => ({ date: d, stops: orderStops(by[d]) })), none };
}
function fmtDay(d, opts) { return new Date(d + "T12:00:00").toLocaleDateString("tr-TR", opts || { weekday: "long", day: "numeric", month: "long" }); }
const DAY_COLORS = ["#84601f", "#1a73e8", "#2e7d4f", "#b3261e", "#7b4fa0", "#00838f", "#ef6c00", "#5d4037"];
function hotelFor(stops, date) { return cityHotel(dayCity(stops, date)); }
function dayRouteUrl(stops, date) {
  if (!stops.length) return "";
  const pts = stops.map(mapQ), endCity = dayEndCity(stops, date), origin = hotelFor(stops, date);
  const dest = endCity ? (cityHotel(endCity) || (endCity === "kahire" ? "Cairo, Egypt" : "Alexandria, Egypt")) : pts.pop();
  let u = `https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${encodeURIComponent(dest)}`;
  if (origin) u += `&origin=${encodeURIComponent(origin)}`;
  if (pts.length) u += `&waypoints=${encodeURIComponent(pts.join("|"))}`;
  return u;
}
function planDateInput(f) {
  return isGo(f) ? `<label class="plandate">📅 Ziyaret günü <input type="date" data-plan="${f.id}" value="${esc(planDate(f.id))}" min="${TRIP[0].date}" max="${TRIP[TRIP.length - 1].date}"></label>` : "";
}
document.addEventListener("change", e => {
  const id = e.target.dataset && e.target.dataset.plan; if (!id) return;
  setPlanDate(id, e.target.value);
  document.querySelectorAll(`[data-plan="${id}"]`).forEach(c => { if (c !== e.target) c.value = e.target.value; });
  if (typeof onPlanChange === "function") onPlanChange();
});
