// Zaman çizelgesi — görünüm kodu. Verileri data.js'de düzenle.
(() => {
  "use strict";

  const DAY_MS = 86400000;
  const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  const AY_KISA = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
  const GUN_KISA = ["Pz", "Pt", "Sa", "Ça", "Pe", "Cu", "Ct"];
  const GUN_UZUN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  const ZOOMS = [4, 6, 9, 12, 16, 22, 28, 36, 48];
  let LABEL_W = 150; // soldaki isim sütunu; gerçek değer style.css'teki --label-w'den okunur
  const LANE_H = 34, ROW_PAD = 8, BAR_H = 26;
  const labelWOku = () => {
    const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--label-w"));
    LABEL_W = v > 0 ? v : 150;
  };

  const ayar = Object.assign({ baslik: "Zaman Çizelgesi", baslangic: "", bitis: "" },
    typeof AYARLAR !== "undefined" ? AYARLAR : {});
  const satirlar = typeof SATIRLAR !== "undefined" ? SATIRLAR : [];
  const olaylar = typeof OLAYLAR !== "undefined" ? OLAYLAR : [];

  const $ = (id) => document.getElementById(id);
  const scroller = $("scroller"), canvas = $("canvas"), tip = $("tooltip");

  // ---------- tarih yardımcıları ----------
  function parse(s) {
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s || "").trim());
    if (!m) return null;
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    return d.getMonth() === +m[2] - 1 ? d : null;
  }
  const dn = (d) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY_MS);
  const fromDn = (n) => { const d = new Date(n * DAY_MS); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
  const nowDn = () => { const n = new Date(); return dn(n) + (n - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / DAY_MS; };
  const fmt = (n) => { const d = fromDn(n); return `${d.getDate()} ${AYLAR[d.getMonth()]} ${d.getFullYear()}, ${GUN_UZUN[d.getDay()]}`; };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function sure(gun) { // kalan süre metni
    if (gun < 1) return `${Math.max(1, Math.round(gun * 24))}s`;
    const g = Math.floor(gun), s = Math.floor((gun - g) * 24);
    return g >= 10 || s === 0 ? `${g}g` + (g < 30 && s ? ` ${s}s` : "") : `${g}g ${s}s`;
  }

  // ---------- veriyi hazırla ----------
  const hatalar = [];
  const rows = [];
  const rowMap = new Map();
  satirlar.forEach((s) => {
    if (!s || !s.id) { hatalar.push("Bir satırın <b>id</b> değeri eksik."); return; }
    if (rowMap.has(s.id)) { hatalar.push(`"${esc(s.id)}" id'si iki kez kullanılmış.`); return; }
    const r = { id: s.id, ad: s.ad || s.id, renk: s.renk || "#9fb3d9", items: [] };
    rows.push(r); rowMap.set(s.id, r);
  });

  const items = [];
  olaylar.forEach((o, i) => {
    const etiket = `${i + 1}. olay ("${esc(o && o.yazi)}")`;
    if (!o || o.gizle) return; // gizle: true → dosyada durur, sayfada görünmez
    const b = parse(o.basla), e = o.bitis ? parse(o.bitis) : b;
    if (!b) { hatalar.push(`${etiket}: <b>basla</b> tarihi okunamadı → "${esc(o.basla)}"`); return; }
    if (!e) { hatalar.push(`${etiket}: <b>bitis</b> tarihi okunamadı → "${esc(o.bitis)}"`); return; }
    let row = rowMap.get(o.satir);
    if (!row) {
      hatalar.push(`${etiket}: "${esc(o.satir)}" diye bir satır yok, "Diğer" satırına kondu.`);
      row = rowMap.get("__diger");
      if (!row) { row = { id: "__diger", ad: "Diğer", renk: "#c9c9d6", items: [] }; rows.push(row); rowMap.set(row.id, row); }
    }
    let s = dn(b), en = dn(e);
    if (en < s) { hatalar.push(`${etiket}: bitiş başlangıçtan önce, yer değiştirildi.`); [s, en] = [en, s]; }
    const it = { ...o, s, e: en, tek: !o.bitis, row, idx: items.length };
    items.push(it); row.items.push(it);
  });

  // görünen aralık
  const today = Math.floor(nowDn());
  const allS = items.map((x) => x.s), allE = items.map((x) => x.e);
  let start = parse(ayar.baslangic) ? dn(parse(ayar.baslangic)) : Math.min(today, ...allS) - 14;
  let end = parse(ayar.bitis) ? dn(parse(ayar.bitis)) : Math.max(today, ...allE) + 30;
  if (end <= start) end = start + 60;

  document.title = ayar.baslik;
  $("baslik").textContent = ayar.baslik;

  // son güncelleme (data.js → AYARLAR.guncelleme)
  const gunc = parse(ayar.guncelleme);
  if (gunc) {
    const el = $("guncelleme");
    el.textContent = `Son güncelleme: ${gunc.getDate()} ${AYLAR[gunc.getMonth()]} ${gunc.getFullYear()}`;
    el.hidden = false;
  }

  if (hatalar.length) {
    const el = $("hatalar");
    el.hidden = false;
    el.innerHTML = "<b>data.js uyarıları:</b><br>" + hatalar.join("<br>");
  }

  // ---------- durum ----------
  const VARSAYILAN_W = 28; // "varsayılan" düğmesinin döndüğü yakınlık
  let W;
  try { W = +localStorage.getItem("tl-zoom") || VARSAYILAN_W; } catch { W = VARSAYILAN_W; }
  if (!ZOOMS.includes(W)) W = VARSAYILAN_W;

  const meas = document.createElement("canvas").getContext("2d");
  const textW = (t, weight = 600) => { meas.font = `${weight} 13px Poppins, "Segoe UI", system-ui, sans-serif`; return meas.measureText(t).width; };

  // ---------- çizim ----------
  function render() {
    const now = nowDn();
    const days = end - start + 1;
    const trackW = days * W;
    const x = (d) => (d - start) * W;
    canvas.style.width = LABEL_W + trackW + "px";

    // başlık: aylar
    let monthsHtml = "", daysHtml = "";
    for (let d = start; d <= end;) {
      const dt = fromDn(d);
      const next = dn(new Date(dt.getFullYear(), dt.getMonth() + 1, 1));
      const to = Math.min(next, end + 1);
      const ad = (to - d) * W > 90 ? `${AYLAR[dt.getMonth()]} ${dt.getFullYear()}` : AY_KISA[dt.getMonth()];
      monthsHtml += `<div class="month" style="left:${x(d)}px;width:${(to - d) * W}px"><span>${ad}</span></div>`;
      d = to;
    }
    // başlık: günler
    for (let d = start; d <= end; d++) {
      const dt = fromDn(d), wd = dt.getDay();
      const we = wd === 0 || wd === 6;
      let show = W >= 16 || (W >= 9 && wd === 1) || (W < 9 && dt.getDate() === 1);
      if (!show) continue;
      const cls = `day${we ? " we" : ""}${d === today ? " today" : ""}`;
      const w = W >= 16 ? W : W * 7;
      daysHtml += `<div class="${cls}" style="left:${x(d)}px;width:${w}px">${W >= 22 ? `<small>${GUN_KISA[wd]}</small>` : "<small>&nbsp;</small>"}${dt.getDate()}</div>`;
    }

    // ızgara
    let gridHtml = "";
    for (let d = start; d <= end; d++) {
      const dt = fromDn(d), wd = dt.getDay();
      if (W >= 9 && (wd === 0 || wd === 6)) gridHtml += `<div class="we" style="left:${x(d)}px;width:${W}px"></div>`;
      if (dt.getDate() === 1) gridHtml += `<div class="ml" style="left:${x(d)}px"></div>`;
      else if (W >= 16 || (W >= 9 && wd === 1)) gridHtml += `<div class="wl" style="left:${x(d)}px"></div>`;
    }

    // satırlar
    let rowsHtml = "";
    for (const r of rows) {
      const lanes = [], altLanes = []; // altLanes: "alt: true" olaylar için satırın en altındaki şeritler
      const placed = [...r.items].sort((a, b) => a.s - b.s || b.e - a.e).map((it) => {
        const tw = textW(it.yazi || "", it.tek && (it.stil === "acik" || it.stil === "kesikli") ? 500 : it.tek ? 700 : 600);
        const ongoing = !it.tek ? now >= it.s && now < it.e + 1 : Math.floor(now) === it.s;
        const badge = ongoing ? (it.tek ? "Bugün" : sure(it.e + 1 - now)) : "";
        const badgeW = badge ? textW(badge, 700) * 0.85 + 22 : 0;
        let x0, x1, inside = true, left, width;
        if (it.tek) {
          const cx = x(it.s) + W / 2;
          left = cx - 7; x0 = left - 2;
          x1 = cx + 7 + 9 + tw + (badge ? badgeW + 8 : 0) + 10;
        } else {
          left = x(it.s) + 1; width = (it.e - it.s + 1) * W - 2;
          inside = tw + 18 + (badge ? badgeW + 8 : 0) <= width;
          x0 = left;
          x1 = left + width + (inside ? 0 : tw + 10 + (badge ? badgeW + 8 : 0)) + 8;
        }
        return { it, x0, x1, left, width, inside, badge, ongoing, lane: -1 };
      });

      // şerit yerleşimi
      // grup: aynı "grup" değerine sahip olaylar blok halinde, "grupSira" sırasıyla alt alta durur
      const serbestMi = (L, i, x0) => i >= L.length || L[i] <= x0;
      // serit: sabit şerit numarası verilen olaylar önce yerleşir (çakışma kontrolü yok)
      for (const p of placed) {
        if (p.it.serit == null) continue;
        const L = p.it.alt ? altLanes : lanes, n = Math.max(0, +p.it.serit || 0);
        while (L.length <= n) L.push(0);
        L[n] = Math.max(L[n], p.x1);
        p.lane = n;
      }
      for (const p of placed) {
        if (p.lane >= 0) continue;
        const L = p.it.alt ? altLanes : lanes;
        if (p.it.grup != null) {
          const uyeler = placed.filter((q) => q.it.grup === p.it.grup && !!q.it.alt === !!p.it.alt);
          // her grupSira kendi içinde çakışmayan alt şeritlere dağıtılır, sonra sırayla alt alta dizilir
          const siralar = [...new Set(uyeler.map((q) => +q.it.grupSira || 0))].sort((a, b) => a - b);
          let ofset = 0;
          for (const j of siralar) {
            const alt = [];
            uyeler.filter((q) => (+q.it.grupSira || 0) === j).sort((a, b) => a.x0 - b.x0).forEach((q) => {
              let i = alt.findIndex((end) => end - 16 <= q.x0); // çubuğun hemen ardındaki ◆ aynı şeritte kalabilsin
              if (i < 0) { i = alt.length; alt.push(0); }
              alt[i] = q.x1;
              q.grupLane = ofset + i;
            });
            ofset += alt.length;
          }
          const k = ofset;
          const gx0 = Math.min(...uyeler.map((q) => q.x0)), gx1 = Math.max(...uyeler.map((q) => q.x1));
          let base = 0;
          while (![...Array(k).keys()].every((j) => serbestMi(L, base + j, gx0))) base++;
          for (let j = 0; j < k; j++) L[base + j] = gx1;
          uyeler.forEach((q) => (q.lane = base + q.grupLane));
        } else {
          let lane = L.findIndex((end) => end <= p.x0);
          if (lane < 0) { lane = L.length; L.push(0); }
          L[lane] = p.x1;
          p.lane = lane;
        }
      }
      placed.forEach((p) => { if (p.it.alt) p.lane += lanes.length; });
      const toplam = lanes.length + altLanes.length;
      const h = Math.max(1, toplam) * LANE_H + ROW_PAD * 2 - (LANE_H - BAR_H);

      let evHtml = "";
      for (const p of placed) {
        const { it } = p;
        const renk = it.renk || r.renk;
        const past = now >= it.e + 1 ? " past" : "";
        const stil = it.stil === "acik" || it.stil === "kesikli" ? " " + it.stil : "";
        const top = ROW_PAD + p.lane * LANE_H;
        const badge = p.badge ? `<span class="badge">${esc(p.badge)}</span>` : "";
        if (it.tek) {
          evHtml += `<div class="ev ms${stil}${past}" data-i="${it.idx}" style="left:${p.left}px;top:${top}px">` +
            `<span class="diamond" style="background:${renk};border-color:${renk}"></span>` +
            `<span class="txt">${esc(it.yazi)}</span>${badge}</div>`;
        } else {
          const txt = `<span class="txt">${esc(it.yazi)}</span>`;
          evHtml += `<div class="ev bar${stil}${past}${p.inside ? "" : " outside"}" data-i="${it.idx}" ` +
            `style="left:${p.left}px;top:${top}px;width:${p.width}px;background:${renk}">` +
            (p.inside ? `<span class="in">${txt}${badge}</span>` : `<span class="after">${txt}${badge}</span>`) + `</div>`;
        }
      }
      rowsHtml += `<div class="row" style="height:${h}px">` +
        `<div class="row-label"><span class="dot" style="background:${r.renk}"></span>${esc(r.ad)}</div>` +
        `<div class="row-track" style="width:${trackW}px">${evHtml}</div></div>`;
    }

    // bugün çizgisi
    let nowHtml = "", headNow = "";
    nowX = null;
    if (now >= start && now <= end + 1) {
      const n = new Date();
      const saat = `${String(n.getHours()).padStart(2, "0")}:${String(n.getMinutes()).padStart(2, "0")}`;
      const nx = LABEL_W + (now - start) * W;
      const hx = (now - start) * W;
      nowHtml = `<div class="now-line" style="left:${nx}px"></div>`;
      nowX = nx;
      headNow = `<div class="now-line" style="left:${hx}px"></div>` +
        `<div class="now-pill" style="left:${hx}px">${n.getDate()} ${AY_KISA[n.getMonth()]} · ${saat}</div>`;
    }

    canvas.innerHTML =
      `<div class="head"><div class="corner"></div><div class="head-track" style="width:${trackW}px">${monthsHtml}${daysHtml}${headNow}</div></div>` +
      `<div class="body"><div class="grid" style="left:${LABEL_W}px;width:${trackW}px">${gridHtml}</div>${rowsHtml}${nowHtml}</div>`;
    syncNow();

    renderUpcoming(now);
  }

  // bugün çizgisi soldaki isim sütununun altına kaçınca gizle
  let nowX = null;
  function syncNow() {
    const hide = nowX === null || nowX - scroller.scrollLeft < LABEL_W + 2;
    canvas.querySelectorAll(".now-line, .now-pill").forEach((el) => (el.style.visibility = hide ? "hidden" : ""));
  }
  scroller.addEventListener("scroll", syncNow, { passive: true });

  // ---------- yaklaşanlar ----------
  function renderUpcoming(now) {
    const list = items
      .filter((it) => it.s + 1 > now && it.siradaki !== false) // henüz başlamamış olaylar; siradaki:false olanlar hariç
      .sort((a, b) => a.s - b.s)
      .slice(0, 6);
    if (!list.length) { $("yaklasanlar").innerHTML = ""; return; }
    $("yaklasanlar").innerHTML = `<span class="lbl">Sıradakiler:</span>` + list.map((it) => {
      const kalan = it.s - Math.floor(now);
      const ne = kalan <= 0 ? "şu an" : kalan === 1 ? "yarın" : `${kalan} gün`;
      const ad = it.row.ad === it.yazi || String(it.yazi).startsWith(it.row.ad) ? it.yazi : `${it.row.ad} · ${it.yazi}`;
      return `<span class="chip" data-i="${it.idx}"><span class="dot" style="background:${it.renk || it.row.renk}"></span>` +
        `<b>${esc(ad)}</b><span class="cnt">${ne}</span></span>`;
    }).join("");
  }

  // ---------- gezinme ----------
  function scrollToDay(d, ratio = 0.25) {
    scroller.scrollLeft = Math.max(0, (d - start) * W - (scroller.clientWidth - LABEL_W) * ratio);
  }
  function zoomaGit(yeniW) {
    if (!ZOOMS.includes(yeniW) || yeniW === W) { zoomGoster(); return; }
    const center = start + (scroller.scrollLeft + (scroller.clientWidth - LABEL_W) / 2) / W;
    W = yeniW;
    try { localStorage.setItem("tl-zoom", W); } catch { /* yoksay */ }
    render();
    scrollToDay(center, 0.5);
    zoomGoster();
  }
  function setZoom(dir) {
    const i = ZOOMS.indexOf(W) + dir;
    if (i >= 0 && i < ZOOMS.length) zoomaGit(ZOOMS[i]);
  }
  // ortadaki düğme: "seviye / en yüksek" gösterir, tıklayınca varsayılana döner
  function zoomGoster() {
    const i = ZOOMS.indexOf(W);
    const btn = $("btnVarsayilan");
    btn.textContent = `${i + 1} / ${ZOOMS.length}`;
    btn.title = `Yakınlık ${i + 1} / ${ZOOMS.length} · tıkla: varsayılana dön (${ZOOMS.indexOf(VARSAYILAN_W) + 1})`;
    btn.classList.toggle("varsayilan", W === VARSAYILAN_W);
    $("btnUzak").disabled = i === 0;
    $("btnYakin").disabled = i === ZOOMS.length - 1;
  }
  $("btnYakin").onclick = () => setZoom(1);
  $("btnUzak").onclick = () => setZoom(-1);
  $("btnVarsayilan").onclick = () => zoomaGit(VARSAYILAN_W);
  $("btnBugun").onclick = () => scrollToDay(nowDn());
  $("yaklasanlar").addEventListener("click", (e) => {
    const c = e.target.closest(".chip");
    if (c) scrollToDay(items[+c.dataset.i].s, 0.35);
  });

  // sürükleyerek kaydırma
  let drag = null;
  scroller.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest(".ev, button")) return;
    drag = { x: e.clientX, y: e.clientY, l: scroller.scrollLeft, t: scroller.scrollTop };
    scroller.classList.add("dragging");
  });
  window.addEventListener("pointermove", (e) => {
    if (!drag) return;
    scroller.scrollLeft = drag.l - (e.clientX - drag.x);
    scroller.scrollTop = drag.t - (e.clientY - drag.y);
  });
  window.addEventListener("pointerup", () => { drag = null; scroller.classList.remove("dragging"); });

  // fare tekerleği: tekerlek hep sağa-sola kaydırır · Shift + tekerlek: yukarı-aşağı · Ctrl + tekerlek: yakınlaştır
  // (touchpad'de iki parmakla yana kaydırma olduğu gibi çalışır)
  scroller.addEventListener("wheel", (e) => {
    if (e.ctrlKey) { e.preventDefault(); setZoom(e.deltaY < 0 ? 1 : -1); return; }
    const carpan = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? scroller.clientHeight : 1; // satır / sayfa birimini piksele çevir
    if (e.shiftKey) {
      // bazı tarayıcılar Shift'li tekerleği zaten yatay (deltaX) gönderir
      e.preventDefault();
      scroller.scrollTop += (e.deltaY || e.deltaX) * carpan;
      return;
    }
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      scroller.scrollLeft += e.deltaY * carpan;
    }
  }, { passive: false });

  // ---------- ipucu ----------
  scroller.addEventListener("mousemove", (e) => {
    const ev = e.target.closest(".ev");
    if (!ev || drag) { tip.hidden = true; return; }
    const it = items[+ev.dataset.i];
    const now = nowDn();
    const tarih = it.tek ? fmt(it.s) : `${fmt(it.s)}<br>→ ${fmt(it.e)} <span class="m">(${it.e - it.s + 1} gün)</span>`;
    let durum;
    if (now >= it.e + 1) durum = `${Math.floor(now - (it.e + 1)) + 1} gün önce bitti`;
    else if (now >= it.s) durum = it.tek ? "Bugün" : `Devam ediyor · ${sure(it.e + 1 - now)} kaldı`;
    else { const k = it.s - Math.floor(now); durum = k === 1 ? "Yarın" : `${k} gün sonra`; }
    tip.innerHTML = `<b>${esc(it.yazi)}</b><span class="m">${esc(it.row.ad)}</span><br>${tarih}<br><span class="m">${durum}</span>` +
      (it.not ? `<div class="n">${esc(it.not)}</div>` : "");
    tip.hidden = false;
    const r = tip.getBoundingClientRect();
    let lx = e.clientX + 14, ly = e.clientY + 16;
    if (lx + r.width > innerWidth - 8) lx = e.clientX - r.width - 14;
    if (ly + r.height > innerHeight - 8) ly = e.clientY - r.height - 12;
    tip.style.left = lx + "px"; tip.style.top = ly + "px";
  });
  scroller.addEventListener("mouseleave", () => (tip.hidden = true));

  // ---------- başlat ----------
  // kısayol satırı: önce uzun yazı, sığmazsa kısa yazı, o da sığmazsa gizle
  const KISAYOL_UZUN = "Tekerlek: yatay · Shift + tekerlek: dikey · Ctrl + tekerlek: yakınlaştır";
  const KISAYOL_KISA = "Tekerlek: yatay · Shift: dikey · Ctrl: yakınlaştır";
  function kisayolSigdir() {
    const el = $("kisayol");
    if (!el) return;
    el.classList.remove("sigmiyor");
    for (const yazi of [KISAYOL_UZUN, KISAYOL_KISA]) {
      el.textContent = yazi;
      if (el.scrollWidth <= el.clientWidth + 1) return;
    }
    el.classList.add("sigmiyor");
  }

  labelWOku();
  render();
  zoomGoster();
  kisayolSigdir();
  if (document.fonts) document.fonts.ready.then(kisayolSigdir); // font yüklenince genişlikler değişebilir
  scrollToDay(nowDn());

  // ekran genişliği değişip sol sütun daralır/genişlerse yeniden çiz
  window.addEventListener("resize", () => {
    kisayolSigdir();
    const eski = LABEL_W;
    labelWOku();
    if (LABEL_W === eski) return;
    const center = start + (scroller.scrollLeft + (scroller.clientWidth - eski) / 2) / W;
    render();
    scrollToDay(center, 0.5);
  });
  setInterval(() => { const l = scroller.scrollLeft, t = scroller.scrollTop; render(); scroller.scrollLeft = l; scroller.scrollTop = t; }, 60000);
})();
