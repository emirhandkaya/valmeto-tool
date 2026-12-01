// Cihazlar arası eşitleme (Supabase). Veriler önce cihazda (localStorage) tutulur,
// giriş yapılmışsa her değişiklik buluta gönderilir ve diğer cihazdaki değişiklikler alınır.
(function () {
  const URL_ = "https://jamgzbguessbwdrmohlj.supabase.co";
  const KEY = "sb_publishable_MDqvLwbnt1BhJFVkFNJDfw_9IDWZngS";
  const EMAIL = "app@valmeto.com";
  const AUTH_K = "valmeto-sync-auth", META_K = "valmeto-sync-meta";
  // Yalnızca görünüm tercihleri eşitlenmez (her cihazın kendi ayarı)
  const PDEL_K = "valmeto-sync-photodel", PLAST_K = "valmeto-sync-photolast";
  const LOCAL_ONLY = new Set(["valmeto-mapmode", "valmeto-map-day", "valmeto-lastvisit", AUTH_K, META_K, PDEL_K, PLAST_K]);
  const synced = k => !LOCAL_ONLY.has(k) && (k.startsWith("valmeto-") || k === "musteri-takip-v1" || k === "kahire-fabrika-notlari-v1");

  const ls = window.localStorage;
  const rawSet = Storage.prototype.setItem, rawRemove = Storage.prototype.removeItem;
  const rget = k => { try { return ls.getItem(k); } catch (e) { return null; } };
  const rjson = (k, d) => { try { return JSON.parse(rget(k)) ?? d; } catch (e) { return d; } };
  const wjson = (k, v) => { try { rawSet.call(ls, k, JSON.stringify(v)); } catch (e) {} };
  const meta = () => Object.assign({ dirty: {}, last: null, first: true }, rjson(META_K, {}));
  const saveMeta = m => wjson(META_K, m);

  let pushTimer = null, busy = false, state = "off", lastOk = null, pendingReload = false;

  // Her yazmayı yakala: eşitlenen anahtar değişince "gönderilecek" olarak işaretle
  Storage.prototype.setItem = function (k, v) {
    rawSet.call(this, k, v);
    if (this === ls && synced(k)) markDirty(k);
  };
  Storage.prototype.removeItem = function (k) {
    rawRemove.call(this, k);
    if (this === ls && synced(k)) markDirty(k);
  };
  function markDirty(k) {
    const m = meta(); m.dirty[k] = Date.now(); saveMeta(m);
    if (auth()) { clearTimeout(pushTimer); pushTimer = setTimeout(syncNow, 300); setState("pending"); }
  }

  // ---- Oturum ----
  const auth = () => rjson(AUTH_K, null);
  async function login(password) {
    const r = await fetch(URL_ + "/auth/v1/token?grant_type=password", {
      method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ email: EMAIL, password })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.access_token) throw new Error(r.status === 400 ? "Şifre yanlış" : "Bağlanılamadı");
    storeSession(j); const m = meta(); m.first = true; m.last = null; saveMeta(m); rawRemove.call(ls, PLAST_K);
  }
  function storeSession(j) {
    let uid = j.user && j.user.id;
    if (!uid) { try { uid = JSON.parse(atob(j.access_token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).sub; } catch (e) {} }
    wjson(AUTH_K, { at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, uid });
  }
  async function token() {
    const a = auth(); if (!a) return null;
    if (a.exp - Date.now() > 60000) return a.at;
    const r = await fetch(URL_ + "/auth/v1/token?grant_type=refresh_token", {
      method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ refresh_token: a.rt })
    });
    if (r.status === 400 || r.status === 401) { logout(); return null; }
    if (!r.ok) throw new Error("net");
    const j = await r.json(); storeSession(j); return j.access_token;
  }
  function logout() { rawRemove.call(ls, AUTH_K); setState("off"); lock(); }

  async function api(path, opt = {}) {
    const t = await token(); if (!t) throw new Error("noauth");
    const r = await fetch(URL_ + "/rest/v1/" + path, Object.assign({}, opt, {
      headers: Object.assign({ apikey: KEY, Authorization: "Bearer " + t, "Content-Type": "application/json" }, opt.headers || {})
    }));
    if (!r.ok) throw new Error("http " + r.status);
    return r.status === 204 ? null : r.json();
  }

  const isObj = x => x && typeof x === "object" && !Array.isArray(x);
  const parse = s => { if (s == null) return null; try { return JSON.parse(s); } catch (e) { return s; } };

  // ---- Eşitleme: önce buluttakini al, sonra bekleyenleri gönder ----
  let again = false;
  async function syncNow(strict) {
    if (!auth()) return;
    if (busy) { again = true; return; }
    busy = true; setState("busy");
    try {
      const m = meta();
      const q = "valmeto_kv?select=k,v,updated_at&order=updated_at.asc" + (m.last && !m.first ? "&updated_at=gt." + encodeURIComponent(m.last) : "");
      const rows = await api(q);
      let changed = false;
      for (const row of rows) {
        if (!synced(row.k)) continue;
        const localStr = rget(row.k);
        if (m.first) {
          // İlk girişte iki cihazın verisini kaybetmeden birleştir
          const lv = parse(localStr);
          let nv = row.v;
          if (isObj(lv) && isObj(row.v)) nv = Object.assign({}, row.v, lv);
          else if (localStr != null && row.v == null) nv = lv;
          const ns = nv == null ? null : JSON.stringify(nv);
          if (ns !== JSON.stringify(row.v)) m.dirty[row.k] = Date.now();
          if (ns !== localStr) { ns == null ? rawRemove.call(ls, row.k) : rawSet.call(ls, row.k, ns); changed = true; }
        } else if (!m.dirty[row.k]) {
          const ns = row.v == null ? null : JSON.stringify(row.v);
          if (ns !== localStr) { ns == null ? rawRemove.call(ls, row.k) : rawSet.call(ls, row.k, ns); changed = true; }
        }
        if (!m.last || row.updated_at > m.last) m.last = row.updated_at;
      }
      if (m.first) {
        const remoteKeys = new Set(rows.map(r => r.k));
        for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (synced(k) && !remoteKeys.has(k)) m.dirty[k] = Date.now(); }
        m.first = false;
      }
      saveMeta(m);
      // Bekleyen değişiklikleri gönder
      const keys = Object.keys(m.dirty);
      if (keys.length) {
        const stamp = Object.assign({}, m.dirty);
        const body = keys.map(k => ({ k, v: parse(rget(k)) }));
        const res = await api("valmeto_kv?on_conflict=owner,k", {
          method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=representation" }, body: JSON.stringify(body)
        });
        const m2 = meta();
        for (const k of keys) if (m2.dirty[k] === stamp[k]) delete m2.dirty[k]; // gönderimden sonra yeniden değiştiyse işaret kalsın
        saveMeta(m2);
      }
      await syncPhotos().catch(() => {});
      lastOk = new Date(); setState(Object.keys(meta().dirty).length ? "pending" : "ok");
      if (changed) onRemoteChange();
    } catch (e) {
      setState(e.message === "noauth" ? "off" : "err");
      if (strict) throw e;
    } finally { busy = false; if (again) { again = false; setTimeout(syncNow, 50); } }
  }


  // ---- Fotoğraflar: cihazda IndexedDB, bulutta Supabase Storage (küçültülmüş JPEG) ----
  let idbp;
  function idb() {
    return idbp ||= new Promise((res, rej) => {
      const r = indexedDB.open("valmeto", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("photos", { keyPath: "id", autoIncrement: true }).createIndex("visit", "visit");
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
  }
  const idbAll = d => new Promise((res, rej) => { const q = d.transaction("photos").objectStore("photos").getAll(); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
  const idbPut = (d, rec) => new Promise((res, rej) => { const t = d.transaction("photos", "readwrite"); t.objectStore("photos").put(rec); t.oncomplete = res; t.onerror = () => rej(t.error); });
  const idbDel = (d, id) => new Promise((res, rej) => { const t = d.transaction("photos", "readwrite"); t.objectStore("photos").delete(id); t.oncomplete = res; t.onerror = () => rej(t.error); });
  const newId = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  // Buluta gitmeden önce: uzun kenar en fazla 1280 px, JPEG kalite 0.7 (fotoğraf başına ~150–250 KB)
  async function compact(blob) {
    try {
      const bmp = await createImageBitmap(blob);
      const s = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas"); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      const out = await new Promise(r => c.toBlob(r, "image/jpeg", 0.7));
      return out && out.size < blob.size ? out : blob;
    } catch (e) { return blob; }
  }
  async function storage(method, path, body) {
    const t = await token(); if (!t) throw new Error("noauth");
    const h = { apikey: KEY, Authorization: "Bearer " + t };
    if (body) { h["Content-Type"] = "image/jpeg"; h["x-upsert"] = "true"; }
    const r = await fetch(URL_ + "/storage/v1/object/" + (method === "GET" ? "authenticated/" : "") + "photos/" + path, { method, headers: h, body });
    if (!r.ok) throw new Error("storage " + r.status);
    return method === "GET" ? r.blob() : null;
  }
  let photoChanged = false;
  async function syncPhotos() {
    const a = auth(); if (!a || !a.uid || !window.indexedDB) return;
    const d = await idb();
    // 1) Silinenleri bildir
    const dels = rjson(PDEL_K, []);
    if (dels.length) {
      await api("valmeto_photos?on_conflict=owner,id", { method: "POST", headers: { Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify(dels.map(x => ({ id: x.uid, visit: x.visit || "", at: x.at || 0, path: a.uid + "/" + x.uid + ".jpg", deleted: true }))) });
      dels.forEach(x => storage("DELETE", a.uid + "/" + x.uid + ".jpg").catch(() => {}));
      wjson(PDEL_K, []);
    }
    // 2) Yeni fotoğrafları yükle
    for (const rec of await idbAll(d)) {
      if (rec.synced) continue;
      if (!rec.uid) rec.uid = newId();
      const small = await compact(rec.blob);
      const path = a.uid + "/" + rec.uid + ".jpg";
      await storage("POST", path, small);
      await api("valmeto_photos?on_conflict=owner,id", { method: "POST", headers: { Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify([{ id: rec.uid, visit: rec.visit, at: rec.at || Date.now(), path, deleted: false }]) });
      rec.blob = small; rec.synced = true; await idbPut(d, rec);
    }
    // 3) Diğer cihazdan gelenleri indir / silinenleri kaldır
    const last = rget(PLAST_K);
    const rows = await api("valmeto_photos?select=id,visit,at,path,deleted,updated_at&order=updated_at.asc" + (last ? "&updated_at=gt." + encodeURIComponent(last) : ""));
    if (rows.length) {
      const local = await idbAll(d), byUid = new Map(local.filter(x => x.uid).map(x => [x.uid, x]));
      let newest = last;
      for (const row of rows) {
        const have = byUid.get(row.id);
        if (row.deleted) { if (have) { await idbDel(d, have.id); photoChanged = true; } }
        else if (!have) {
          const blob = await storage("GET", row.path);
          await idbPut(d, { visit: row.visit, at: row.at, blob, uid: row.id, synced: true }); photoChanged = true;
        }
        if (!newest || row.updated_at > newest) newest = row.updated_at;
      }
      rawSet.call(ls, PLAST_K, newest);
    }
    if (photoChanged) { photoChanged = false; if (typeof window.onPhotosSynced === "function") window.onPhotosSynced(); }
  }
  // Ziyaret formu bir fotoğrafı silince çağırır
  function photoDeleted(rec) {
    if (!rec || !rec.uid || !rec.synced) return;
    const dels = rjson(PDEL_K, []); dels.push({ uid: rec.uid, visit: rec.visit, at: rec.at }); wjson(PDEL_K, dels);
    if (auth()) { clearTimeout(pushTimer); pushTimer = setTimeout(syncNow, 200); }
  }
  function photoAdded() { if (auth()) { clearTimeout(pushTimer); pushTimer = setTimeout(syncNow, 200); setState("pending"); } }

  function editing() { const a = document.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== "checkbox"; }
  // Diğer cihazdan gelen veri sayfayı yenilemeden ekrana yansıtılır (yazarken beklenir)
  function onRemoteChange() {
    if (editing()) { pendingReload = true; return; }
    pendingReload = false;
    try { if (typeof window.onSyncData === "function") window.onSyncData(); } catch (e) {}
  }
  document.addEventListener("focusout", () => setTimeout(() => { if (pendingReload && !editing()) onRemoteChange(); }, 300));

  // ---- Kilit ekranı: şifre girilmeden uygulama açılmaz ----
  const LOCK_CSS = "html.vlocked body>*:not(#vlock){visibility:hidden!important}" +
    "#vlock{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:24px;background:var(--bg,#f6f4ef);color:var(--text,#1f2328)}" +
    "#vlock .box{width:100%;max-width:340px;text-align:center}#vlock img{height:64px;margin-bottom:14px}" +
    "#vlock h2{margin:0 0 4px;font-size:1.3rem}#vlock p{margin:0 0 18px;color:var(--muted,#5f6670);font-size:.95rem}" +
    "#vlock input{width:100%;font-size:18px;padding:14px;border-radius:12px;border:1px solid var(--border,#e2ded4);background:var(--surface,#fff);color:inherit;text-align:center;letter-spacing:.1em}" +
    "#vlock button{width:100%;margin-top:10px;font-size:1.05rem;padding:14px;border-radius:12px;border:0;background:var(--accent,#84601f);color:#fff;font-weight:600}" +
    "#vlock .err{color:#b3261e;min-height:1.3em;margin-top:10px;font-size:.92rem}";
  function lock() {
    document.documentElement.classList.add("vlocked");
    const show = () => {
      if (document.getElementById("vlock")) return;
      document.body.insertAdjacentHTML("beforeend", `<div id="vlock"><form class="box" autocomplete="on">
        <img src="logo-header-v2.png" alt="Valmeto"><h2>Valmeto Tool</h2><p>Devam etmek için şifreyi gir.</p>
        <input type="password" id="vlockPw" placeholder="Şifre" autocomplete="current-password" required>
        <button>Giriş</button><div class="err" id="vlockErr"></div></form></div>`);
      const f = document.querySelector("#vlock form"), err = document.getElementById("vlockErr");
      f.onsubmit = async e => {
        e.preventDefault(); err.style.color = "var(--muted,#5f6670)"; err.textContent = "Açılıyor…";
        try {
          await login(document.getElementById("vlockPw").value);
          await syncNow(true);
          document.getElementById("vlock").remove(); document.documentElement.classList.remove("vlocked");
          try { if (typeof window.onSyncData === "function") window.onSyncData(); } catch (e) {}
        } catch (x) { err.style.color = ""; err.textContent = x.message === "Şifre yanlış" ? "Şifre yanlış." : "Bağlanılamadı. İnternet bağlantını kontrol et."; }
      };
      setTimeout(() => document.getElementById("vlockPw").focus(), 50);
    };
    if (document.body) show(); else document.addEventListener("DOMContentLoaded", show);
  }

  function setState(s) { state = s; }

  // Sayfa kapanırken / arka plana geçerken bekleyen değişiklikleri hemen gönder
  function flushNow() {
    const a = auth(), m = meta(), keys = Object.keys(m.dirty);
    if (!a || !keys.length || a.exp - Date.now() < 30000) { if (keys.length) syncNow(); return; }
    try {
      fetch(URL_ + "/rest/v1/valmeto_kv?on_conflict=owner,k", { method: "POST", keepalive: true,
        headers: { apikey: KEY, Authorization: "Bearer " + a.at, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify(keys.map(k => ({ k, v: parse(rget(k)) }))) }).then(r => { if (r.ok) { const m2 = meta(); keys.forEach(k => delete m2.dirty[k]); saveMeta(m2); } }).catch(() => {});
    } catch (e) {}
  }

  const style = document.createElement("style"); style.textContent = LOCK_CSS; (document.head || document.documentElement).appendChild(style);
  if (!auth()) lock();
  function start() { if (auth()) syncNow(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(start, 0)); else setTimeout(start, 0);
  // Diğer cihazın verisi yalnızca uygulama açılınca / uzun süre sonra geri dönülünce alınır (sürekli çekme yok)
  let hiddenAt = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") { hiddenAt = Date.now(); flushNow(); }
    else if (hiddenAt && Date.now() - hiddenAt > 60000) syncNow();
    else if (Object.keys(meta().dirty).length) syncNow();
  });
  window.addEventListener("pagehide", flushNow);
  window.addEventListener("online", () => { if (Object.keys(meta().dirty).length) syncNow(); });
  // Bir ziyaret formu silinince o forma ait fotoğrafları da sil (cihaz + bulut)
  async function deleteVisitPhotos(visit) {
    if (!window.indexedDB) return 0;
    const d = await idb(), recs = (await idbAll(d)).filter(r => r.visit === visit);
    for (const r of recs) { await idbDel(d, r.id); photoDeleted(r); }
    return recs.length;
  }
  window.valmetoSync = { syncNow, photoDeleted, photoAdded, deleteVisitPhotos };
})();
