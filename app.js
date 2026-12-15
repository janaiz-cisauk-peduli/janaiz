if("serviceWorker" in navigator){ addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{})); }
(async function(){
let MODUL,BABS,GROUPS,TILES,VERIF,SYN,STEPIMG,HOME_SIT,IMGS,LOGO_FULL;
try{ ({MODUL,BABS,GROUPS,TILES,VERIF,SYN,STEPIMG,HOME_SIT,IMGS,LOGO_FULL} = await (await fetch("data/content.json")).json()); }
catch(e){ document.getElementById("app").innerHTML = "<p style=\"padding:1rem\">Konten gagal dimuat. Periksa sambungan, lalu muat ulang halaman.</p>"; return; }

/* ---------- DATA (sumber: Kitab Janaiz v6, arsip markdown; BELUM di-diff terhadap janaiz.json) ---------- */







/* Status per bagian, DIAMBIL dari catatan editorial 20 Okt 2026 (belum diverifikasi ulang). Bagian tanpa entri sengaja tanpa badge: tidak ada catatan status, jadi tidak diklaim apa pun. Tidak ada yang berlabel "telah ditinjau" karena peninjauan reviewer belum tercatat. */


/* Sinonim dasar untuk pencarian. USULAN, perlu dikurasi tim dan pemilik konten. */


/* ---------- LOGIKA ---------- */
const FLAT = []; BABS.forEach(b => b.sections.forEach(s => FLAT.push({...s, bab:b.name, ch:b.id})));
const IDX = Object.fromEntries(FLAT.map((s,i)=>[s.id,i]));
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const plain = s => String(s).replace(/\*\*/g,"");
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
function xrefId(num){
  const s = FLAT.find(x => x.num === num); if(s) return s.id;
  if(/^\d+$/.test(num)){ const b = BABS.find(b => b.id === +num); if(b) return b.sections[0].id; }
  return null;
}
const inl = s => esc(s).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>")
  .replace(/\bBab (\d+(?:\.\d+)?(?: [AB]\b)?)(?! sampai)/g, (m,n) => { const id = xrefId(n); return id ? `<a class="xref" href="#s-${id}">Bab ${n}</a>` : m; });

/* penyimpanan lokal: tetap berfungsi di memori bila localStorage tidak tersedia */
const MEM = {};
function sget(k){ try{ const v = localStorage.getItem(k); if(v !== null) return v; }catch(e){} return MEM[k] ?? null; }
function sset(k,v){ MEM[k] = v; try{ localStorage.setItem(k,v); }catch(e){} }
function sdel(k){ delete MEM[k]; try{ localStorage.removeItem(k); }catch(e){} }
function load(k){ try{ return JSON.parse(sget(k) || "{}"); }catch(e){ return {}; } }
function save(k,o){ sset(k, JSON.stringify(o)); }

function blockHTML(b, sid){
  switch(b.t){
    case "p": return `<p>${inl(b.x)}</p>`;
    case "ul": return `<ul>${b.items.map(i=>`<li>${inl(i)}</li>`).join("")}</ul>`;
    case "ol": return `<ol>${b.items.map(i=>`<li>${inl(i)}</li>`).join("")}</ol>`;
    case "steps": return (b.guided && sid ? `<a class="btn" style="text-decoration:none;text-align:center;display:block" href="#langkah-${sid}-1">Ikuti satu per satu</a>` : "") + `<ol class="steps">${b.items.map(i=>`<li><div>${inl(i)}</div></li>`).join("")}</ol>`;
    case "table": return `<div class="tablewrap" tabindex="0" role="region" aria-label="Tabel, dapat digeser ke samping"><table><thead><tr>${b.head.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${b.rows.map(r=>`<tr>${r.map(c=>`<td>${inl(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    case "note": case "warn": return `<div class="${b.t}"><span class="tag ${b.t === "warn" ? "alert" : "warm"}">${b.t === "warn" ? "Perhatian" : "Catatan"}</span><strong>${esc(b.h)}.</strong> ${inl(b.x)}</div>`;
    case "img": if(b.src) return imgFig(b.src, b.cap); return `<figure><div class="ph" role="img" aria-label="Tempat gambar, belum dipasang"><div><b>Gambar belum dipasang</b>${esc(b.slot)}</div></div><figcaption>${esc(b.cap)}</figcaption></figure>`;
    case "check": { const on = (load("fp-check")[b.id] || []);
      return `<div class="cl" data-cl="${b.id}"><div class="clh">${esc(b.h)}</div>${b.items.map((it,k)=>`<label class="cli"><input type="checkbox" data-k="${k}"${on.includes(k)?" checked":""}><span>${inl(it)}</span></label>`).join("")}<p class="clnote">Alat bantu mengingat, bukan penentu sah atau tidaknya ibadah. Tersimpan hanya di perangkat ini.</p></div>`; }
    case "cta": return `<button class="btn" data-nav="${b.nav}">${esc(b.label)}</button>`;
  }
  return "";
}
function blockText(b){
  if(b.items) return (b.h ? b.h+" " : "") + b.items.map(plain).join(" ");
  if(b.rows) return b.head.join(" ")+" "+b.rows.flat().map(plain).join(" ");
  return plain((b.h||"")+" "+(b.x||"")+" "+(b.cap||""));
}
/* normalisasi pencarian: huruf kecil, tanpa diakritik dan tanda apostrof */
const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[’'`ʼʻ]/g,"");
FLAT.forEach(s => { s.ntitle = norm(s.bab+" "+s.num+" "+s.title); s.nbody = norm(s.blocks.map(blockText).join(" ")); });




function imgFig(key, cap){
  const m = IMGS[key]; if(!m) return "";
  return `<figure class="pic"><button type="button" class="zoomb" data-zoom="${key}" aria-label="Perbesar gambar"><img${m.svg ? ' class="svgimg"' : ""} src="${m.src}" alt="${esc(m.alt)}" width="${m.w}" height="${m.h}" loading="lazy" decoding="async"></button>${cap ? `<figcaption>${esc(cap)}</figcaption>` : ""}</figure>`;
}
function openLB(key){
  const m = IMGS[key]; if(!m) return;
  const prev = document.activeElement;
  const d = document.createElement("div"); d.id = "lb"; d.setAttribute("role","dialog"); d.setAttribute("aria-modal","true"); d.setAttribute("aria-label","Gambar diperbesar");
  const x = document.createElement("button"); x.type = "button"; x.className = "lbx"; x.textContent = "Tutup ✕"; x.setAttribute("aria-label","Tutup gambar");
  const wrap = document.createElement("div"); wrap.className = "lbw";
  const im = document.createElement("img"); im.src = m.src; im.alt = m.alt; wrap.appendChild(im);
  d.appendChild(x); d.appendChild(wrap); document.body.appendChild(d); x.focus();
  const close = () => { d.remove(); document.removeEventListener("keydown", k); if(prev && prev.focus) prev.focus(); };
  const k = e => { if(e.key === "Escape") close(); };
  x.addEventListener("click", close); d.addEventListener("click", e => { if(e.target === d) close(); }); document.addEventListener("keydown", k);
}
/* ---------- ROUTER ---------- */
let lastTop = "materi", searchQ = "", resetArm = {}, prevHash = "", curHash = "", wzOrigin = "";
function goto(id){ location.hash = id ? "s-"+id : ""; }
function chrome(kind, tab, ctx){
  $("top").hidden = kind !== "top";
  $("tabs").hidden = kind !== "top";
  $("bar").hidden = kind === "top";
  document.querySelectorAll(".tabs a").forEach(a => { if(a.dataset.tab === tab) a.setAttribute("aria-current","page"); else a.removeAttribute("aria-current"); });
  if(kind === "top" || ctx) lastTop = location.hash.replace(/^#/,"");
}
function done(focus){ window.scrollTo(0,0); if(focus !== false) $("app").focus({preventScroll:true}); }
function guidedSteps(id){ const s = FLAT[IDX[id]]; return s ? s.blocks.find(b => b.t === "steps" && b.guided) : null; }
function labelFor(h){
  if(h === "") return ["#","Beranda"];
  if(h.startsWith("s-")){ const s = FLAT[IDX[h.slice(2)]]; return ["#"+h, s ? "Bagian "+s.num : "Kembali"]; }
  const m = {situasi:"Daftar situasi", cari:"Hasil pencarian", koordinator:"Mode koordinator", rujukan:"Rujukan", tentang:"Tentang", ustadz:"Bertanya ke ustadz", setelan:"Setelan", materi:"Daftar isi"};
  if(m[h]) return ["#"+h, m[h]];
  if(h.startsWith("bab-")) return ["#"+h, "Daftar isi"];
  if(h.startsWith("langkah-")) return ["#"+h, "Panduan langkah"];
  return ["#materi","Daftar isi"];
}
function route(){
  prevHash = curHash; curHash = location.hash.replace(/^#/,"");
  const h = curHash; let m;
  if(h.startsWith("s-") && IDX[h.slice(2)] !== undefined) return renderReader(IDX[h.slice(2)]);
  if(h.startsWith("bab-") && BABS.some(b => b.id === +h.slice(4))) return renderMateri(+h.slice(4));
  if((m = h.match(/^langkah-(.+)-(\d+)$/)) && guidedSteps(m[1])) return renderWizard(m[1], +m[2]);
  switch(h){
    case "situasi": return renderSituasi();
    case "materi": return renderMateri(null);
    case "cari": return renderCari();
    case "setelan": return renderSetelan();
    case "rujukan": return renderRujukan();
    case "tentang": return renderTentang();
    case "ustadz": return renderUstadz();
    case "koordinator": return renderKoordinator(false);
    default: return renderHome();
  }
}
function markSeen(id){ const d = load("fp-seen"); if(!d[id]){ d[id] = 1; save("fp-seen", d); } sset("fp-last", id); }
function setBar(o){
  $("prev").textContent = o.p; $("next").textContent = o.n; $("count").textContent = o.c;
  $("prev").disabled = !!o.pd; $("next").disabled = !!o.nd; $("prev").onclick = o.pf; $("next").onclick = o.nf;
}
const nt = s => s.num === "0" ? s.title : s.num+" "+s.title;
const fullLabel = s => s.num === "0" ? "Baca penjelasan lengkap: "+s.title : "Baca Bab "+s.num+" – "+s.title;
const ENOTE = `<p class="enote" role="status">Mode darurat aktif: huruf besar, elemen sekunder disembunyikan. Tekan Darurat lagi untuk mematikan.</p>`;
const toolsHTML = extra => `<span class="fs">${extra || ""}<button class="ibtn" data-act="emerg" aria-pressed="${emerg}" aria-label="Mode darurat: huruf lebih besar, elemen sekunder disembunyikan">Darurat</button><button class="ibtn" data-act="fminus" aria-label="Perkecil huruf">A−</button><button class="ibtn" data-act="fplus" aria-label="Perbesar huruf">A+</button></span>`;

/* ---------- LAYAR ---------- */
 /* USULAN mengikuti urutan contoh di review desainer; "paling umum" belum berdasarkan data pengguna */
const sitLabel = id => GROUPS.flatMap(g => g[1]).find(s => s[1] === id);
function renderHome(){
  chrome("top","home");
  const nSit = GROUPS.reduce((n,g) => n+g[1].length, 0);
  const last = sget("fp-last"), ls = last && IDX[last] !== undefined ? FLAT[IDX[last]] : null;
  const nSeen = Object.keys(load("fp-seen")).filter(k => IDX[k] !== undefined).length;
  const pct = Math.round(nSeen / FLAT.length * 100);
  const nums = ["01","02","03","04"];
  let wzN = 1; const wzT = guidedSteps("b0").items.length;
  try{ const w = JSON.parse(sget("fp-wz") || "null"); if(w && w.id === "b0" && w.n > 1 && w.n <= wzT) wzN = w.n; }catch(e){}
  $("app").innerHTML = `
    <section class="screen">
      <div class="eyebrow">Modul 1 · Janaiz</div>
      <h1>${esc(MODUL.title)}</h1>
      <p class="lead">${esc(MODUL.subtitle)}</p>
      <button class="emerg" data-nav="langkah-b0-${wzN}"><span><span class="e0">Mulai di sini</span><span class="e1">Baru saja ada yang wafat?</span><span class="e2">${wzN > 1 ? "Lanjutkan panduan: langkah "+wzN+" dari "+wzT+"." : "Ikuti panduan tindakan awal secara bertahap."}</span></span><span class="arr" aria-hidden="true">→</span></button>
      ${ls ? `<button class="lanjut" data-go="${ls.id}"><span class="l0">Lanjutkan membaca</span><b>${esc(nt(ls))}</b><small>${nSeen} dari ${FLAT.length} bagian sudah dibuka (${pct}%)</small></button>` : ""}
      <h2 class="sec">Pilih situasi Anda</h2>
      <div class="sit">${HOME_SIT.map(id => { const s = sitLabel(id); return `<button data-go="${s[1]}"><span>${esc(s[0])}</span><span class="go">${esc(s[2])}</span></button>`; }).join("")}</div>
      <button class="card-btn" data-nav="situasi"><span><b>Lihat semua ${nSit} situasi</b></span><span class="arr" aria-hidden="true">›</span></button>
      <button class="card-btn" data-nav="cari"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><span><b>Cari di modul</b><span class="s">Contoh: kafan, tayamum, kiblat, "tidak ada air"</span></span></button>
      <h2 class="sec">Tahapan pengurusan</h2>
      <div class="tiles">${TILES.map(([l,to],i) => {
        const n = to.startsWith("bab-") ? BABS.find(b => b.id === +to.slice(4)).sections.length+" bagian" : "Bagi tugas";
        return `<button class="tile" data-nav="${to}">${i < 4 ? `<span class="no">${nums[i]}</span>` : `<span class="no">Lainnya</span>`}<b>${esc(l)}</b><span>${n}</span></button>`; }).join("")}</div>
      <p style="color:var(--muted);font-size:.9rem;margin:.7rem 0 0">${inl("Gali kubur sejak awal, paralel dengan proses memandikan (Bab 7.3). Nomor di atas bukan urutan yang kaku.")}</p>
      <div class="ref soft"><span class="tag">Rujukan</span><br>${esc(MODUL.ref.split(/(?<=\.) /)[0])} <a href="#rujukan">Baca rujukan dan metodologi</a></div>
      <button class="card-btn" data-nav="ustadz"><span><b>Ragu atau kasusnya tidak biasa?</b><span class="s">Kapan perlu bertanya ke ustadz</span></span><span class="arr" aria-hidden="true">›</span></button>
      <details class="ref"><summary><b>Apa itu fardhu kifayah?</b></summary><p>${inl(MODUL.fardhu)}</p></details>
      <p class="foot">Ringkasan praktis, bukan pengganti ustadz. Kasus yang meragukan: hubungi ustadz rujukan setempat.</p>
      <a href="#tentang" aria-label="Tentang Kami"><img class="logofull logofoot" src="${LOGO_FULL}" alt="Logo Cisauk Peduli. Meraih Maslahat Untuk Pahala Akhirat." width="640" height="288"></a>
    </section>`;
  done();
}
function renderSituasi(){
  chrome("top","home");
  $("app").innerHTML = `<section class="screen">
    <a class="back" href="#" style="padding-left:0">‹ Beranda</a>
    <h1>Pilih situasi Anda</h1><p class="lead">Ketuk situasi yang paling mendekati. Anda akan dibawa ke bagian yang tepat.</p>
    ${GROUPS.map(g=>`<div class="gt">${esc(g[0])}</div><div class="sit">${g[1].map(s=>`<button data-go="${s[1]}"><span>${esc(s[0])}</span><span class="go">${esc(s[2])}</span></button>`).join("")}</div>`).join("")}
  </section>`;
  done();
}
function renderMateri(open){
  chrome("top","materi");
  const seen = load("fp-seen"), bm = load("fp-bm"), bms = FLAT.filter(s => bm[s.id]);
  const isOpen = id => open === null ? id === 1 : id === open;
  $("app").innerHTML = `<section class="screen"><h1>Daftar isi</h1><p class="lead">${FLAT.length} bagian dalam 9 kelompok.</p>
    <div class="row" style="margin-top:1rem"><button class="btn" data-go="${FLAT[1].id}">Mulai dari Bab 1</button></div>
    ${bms.length ? `<h2 class="sec">Tersimpan</h2><div class="sit">${bms.map(s => `<button data-go="${s.id}"><span>${esc(s.num)} · ${esc(s.title)}</span><span class="go">★</span></button>`).join("")}</div>` : ""}
    <h2 class="sec">Semua bab</h2>
    <div class="toc">${BABS.map(b => { const k = b.sections.filter(s => seen[s.id]).length;
      return `<details id="ch-${b.id}"${isOpen(b.id)?" open":""}><summary>${b.id===0?"Mulai":"Bab "+b.id+" · "+esc(b.name)}<i>${k ? k+" dari "+b.sections.length+" dibuka" : b.sections.length+" bagian"}</i></summary><ul>${b.sections.map(s => `<li><button data-go="${s.id}"><span class="n">${esc(s.num)}</span><span>${esc(s.title)}${seen[s.id] ? ' <span aria-label="sudah dibuka" style="color:var(--accent)">✓</span>' : ""}</span></button></li>`).join("")}</ul></details>`; }).join("")}</div>
  </section>`;
  done();
  if(open !== null){ const el = $("ch-"+open); if(el) el.scrollIntoView({block:"start"}); }
}

/* pencarian */
const STOP = new Set(["bagaimana","gimana","jika","kalau","bila","apa","apakah","yang","di","ke","dari","untuk","dengan","dan","atau","saya","ada","itu","ini","harus","kapan","cara","tidak"]);
const SITLAB = {}; GROUPS.forEach(g => g[1].forEach(s => { SITLAB[s[1]] = (SITLAB[s[1]] || "") + " " + norm(s[0]); }));
function expand(tok){
  const alts = new Set([tok]);
  if(tok.length >= 3) for(const g of SYN) if(g.some(w => w.includes(tok) || tok.includes(w))) g.forEach(w => alts.add(norm(w)));
  return [...alts];
}
function queryTokens(q){
  const all = norm(q).replace(/[?!.,;:()"]/g," ").split(/\s+/).filter(t => t.length >= 2);
  const core = all.filter(t => !STOP.has(t));
  return core.length ? core : all;
}
function runSearch(q){
  const nq = norm(q).trim();
  const bm = nq.match(/^bab\s*(\d+(?:\.\d+)?(?:\s*[ab])?)$/);
  if(bm){
    const num = bm[1].replace(/\s*([ab])$/, (x,l) => " "+l.toUpperCase());
    const hits = /^\d+$/.test(num) ? FLAT.filter(s => s.ch === +num) : FLAT.filter(s => s.num === num);
    return {toks:[], alts:[], hits: hits.map(s => ({s, score:9}))};
  }
  const toks = queryTokens(q);
  if(!toks.length) return null;
  const out = [];
  for(const s of FLAT){
    let score = 0, ok = true;
    for(const t of toks){
      const alts = expand(t), inT = alts.some(a => s.ntitle.includes(a)), inB = alts.some(a => s.nbody.includes(a));
      if(!inT && !inB){ ok = false; break; }
      score += inT ? 3 : 1;
      if(s.ntitle.includes(t) || s.nbody.includes(t)) score += 2; /* kata persis lebih diutamakan daripada sinonim */
      score += alts.filter(a => s.ntitle.includes(a) || s.nbody.includes(a)).length * .3; /* makin banyak istilah terkait yang muncul, makin relevan */
    }
    const sitHit = !!SITLAB[s.id] && toks.every(t => expand(t).some(a => SITLAB[s.id].includes(a)));
    if(sitHit) score += 4; /* cocok dengan label situasi */
    if(ok || sitHit) out.push({s, score});
  }
  out.sort((a,b) => b.score - a.score || IDX[a.s.id] - IDX[b.s.id]);
  return {toks, alts: toks.flatMap(expand), hits: out};
}
function hl(text, alts){
  if(!alts.length) return esc(text);
  const re = new RegExp("("+[...new Set(alts)].sort((a,b) => b.length-a.length).map(reEsc).join("|")+")","gi");
  return text.split(re).map((p,i) => i % 2 ? `<mark>${esc(p)}</mark>` : esc(p)).join("");
}
function snippet(s, alts){
  for(const b of s.blocks){
    const txt = blockText(b), nt = norm(txt); let best = -1;
    for(const a of alts){ const i = nt.indexOf(a); if(i >= 0 && (best < 0 || i < best)) best = i; }
    if(best >= 0){ const a0 = Math.max(0, best-45); return txt.slice(a0, a0+150); }
  }
  return s.title;
}
function drawResults(){
  const el = $("res"); if(!el) return;
  const r = runSearch(searchQ);
  if(!r){ el.innerHTML = searchQ.trim() ? `<p style="color:var(--muted)">Ketik minimal 2 huruf.</p>` : ""; return; }
  el.innerHTML = r.hits.length
    ? `<p style="margin:0;color:var(--muted)">${r.hits.length} bagian ditemukan</p>` + r.hits.map(({s}) => `<button class="res" data-go="${s.id}"><b>${esc(s.num)} · ${esc(s.title)}</b><span>${r.alts.length ? "…"+hl(snippet(s, r.alts), r.alts)+"…" : esc(s.bab)}</span></button>`).join("")
    : `<p style="color:var(--muted)">Tidak ada bagian yang memuat "${esc(searchQ.trim())}". Istilah ini mungkin belum dibahas di modul. Coba kata lain, <a href="#situasi">pilih situasi Anda</a>, atau lihat <a href="#ustadz">kapan perlu bertanya ke ustadz</a>.</p>`;
}
function renderCari(){
  chrome("top","cari");
  $("app").innerHTML = `<section class="screen"><h1>Cari</h1>
    <div class="search"><input id="q" type="search" placeholder="Cari: kafan, tayamum, bab 6, tidak ada air…" aria-label="Cari di modul" autocomplete="off" value="${esc(searchQ)}"></div>
    <div class="chips" aria-label="Contoh kata kunci">${["kafan","tayamum","kiblat","janin","wabah","surat","tidak ada air","bab 6"].map(w => `<button class="chip" data-q="${w}">${w}</button>`).join("")}</div>
    <div class="results" id="res" aria-live="polite"></div>
    <p class="foot">Pencarian memahami variasi kata (sholat, salat, shalat), istilah terkait (keguguran untuk janin), kalimat pendek, dan nomor bab. Daftar sinonim ini masih usulan.</p>
  </section>`;
  done(false); drawResults();
  if(!searchQ) $("q").focus({preventScroll:true});
  $("q").addEventListener("input", e => { searchQ = e.target.value; drawResults(); });
}

/* setelan, rujukan, ustadz */
function renderSetelan(){
  chrome("top","setelan");
  const pct = Math.round(scale*100);
  $("app").innerHTML = `<section class="screen"><h1>Setelan</h1>
    <div class="set"><h3>Tampilan</h3>
      <div class="row" style="align-items:center"><span>Ukuran huruf: <b id="pct">${pct}%</b></span><span class="fs" style="margin-left:auto"><button class="ibtn" data-act="fminus" aria-label="Perkecil huruf">A−</button><button class="ibtn" data-act="fplus" aria-label="Perbesar huruf">A+</button></span></div>
      <div class="seg" role="group" aria-label="Tema">${[["auto","Otomatis"],["light","Terang"],["dark","Gelap"]].map(([m,l]) => `<button data-mode="${m}" aria-pressed="${mode===m}">${l}</button>`).join("")}</div>
      <div class="row" style="align-items:center"><span style="flex:1">Mode darurat<br><small style="color:var(--muted)">Huruf lebih besar, gambar dan catatan kaki disembunyikan. Teks tidak diringkas, dan catatan serta peringatan tetap tampil.</small></span><button class="ibtn" data-act="emerg" aria-pressed="${emerg}" aria-label="Mode darurat">${emerg ? "Aktif" : "Mati"}</button></div>
    </div>
    <div class="set"><h3>Rujukan dan bantuan</h3>
      <button class="card-btn" data-nav="tentang" style="margin:0"><span><b>Tentang Kami</b><span class="s">Cisauk Peduli dan tujuan aplikasi ini</span></span><span class="arr" aria-hidden="true">›</span></button>
      <button class="card-btn" data-nav="rujukan" style="margin:0"><span><b>Rujukan dan metodologi</b><span class="s">Landasan kitab, perbedaan pendapat, status verifikasi</span></span><span class="arr" aria-hidden="true">›</span></button>
      <button class="card-btn" data-nav="ustadz" style="margin:0"><span><b>Kapan perlu bertanya ke ustadz</b></span><span class="arr" aria-hidden="true">›</span></button>
    </div>
    <div class="set"><h3>Data di perangkat ini</h3>
      <p>Checklist, mode koordinator, riwayat baca, dan bagian tersimpan hanya ada di perangkat ini. Tidak ada akun, analitik, atau pengiriman data.</p>
      <button class="danger" data-act="reset" data-scope="all" id="rst">${resetArm.set ? "Ketuk lagi untuk menghapus" : "Hapus semua data di perangkat ini"}</button>
    </div>
    <div class="set"><h3>Tentang prototipe ini</h3>
      <p>Web app v0.1 (turunan prototipe v15), 15 Des 2026. Belum ditinjau reviewer.</p>
      <ul><li>Data dimuat dari data/content.json (${FLAT.length} bagian), lalu disimpan di perangkat oleh service worker.</li><li>Isi belum di-diff terhadap janaiz.json atau arsip markdown.</li><li>Offline diuji di Chromium tanpa jaringan. Belum diuji di iOS Safari atau di HP sungguhan.</li><li>Font dimuat dari Google Fonts. Tanpa internet, tampilan memakai font sistem.</li></ul>
    </div>
  </section>`;
  done();
}
function renderTentang(){
  chrome("top", null);
  $("app").innerHTML = `<section class="screen">
    <a class="back" href="#setelan" style="padding-left:0">‹ Setelan</a>
    <h1>Tentang Kami</h1>
    <img class="logofull logobig" src="${LOGO_FULL}" alt="Logo Cisauk Peduli: bulan sabit hijau dan emas melingkupi kubah masjid, tiga orang, dan tangan yang menopang. Tulisan: Cisauk Peduli, Meraih Maslahat Untuk Pahala Akhirat." width="640" height="288">
    <div class="set"><p><b>Cisauk Peduli</b> adalah inisiatif sosial warga Cisauk Suradita untuk masyarakat Cisauk dan sekitarnya.</p>
      <p>Aplikasi ini gratis, sebagai bentuk kontribusi Cisauk Peduli dalam mengedukasi masyarakat tentang ahkam janaiz. Silakan dibagikan kepada siapa pun yang membutuhkan.</p></div>
    <h2>Tentang Fikih Praktis</h2>
    <div class="set"><p>Panduan ringkas untuk membantu memahami dan menjalankan tuntunan fikih dalam situasi sehari-hari, dengan langkah praktis yang membantu pengambilan keputusan.</p>
      <p>${esc(MODUL.ref.split(/(?<=\.) /)[0])} Modul 1 membahas fikih jenazah.</p>
      <p>Ringkasan praktis ini bukan pengganti bimbingan ustadz. Kasus khusus perlu dikonsultasikan kepada ahli ilmu.</p>
      <p><a href="#rujukan">Rujukan dan metodologi</a> · <a href="#ustadz">Kapan perlu bertanya ke ustadz</a></p></div>
  </section>`;
}
function renderRujukan(){
  chrome("top", null);
  const [s1, s2] = MODUL.ref.split(/(?<=\.) /);
  $("app").innerHTML = `<section class="screen">
    <a class="back" href="#" style="padding-left:0">‹ Beranda</a>
    <h1>Rujukan dan metodologi</h1>
    <div class="set"><h3>Landasan kitab</h3><p>${esc(s1)}</p></div>
    <div class="set"><h3>Perbedaan pendapat</h3><p>${esc(s2 || "")}</p></div>
    <div class="set"><h3>Status verifikasi materi</h3>
      <p>Diambil dari catatan editorial project (20 Okt 2026) dan belum diverifikasi ulang untuk prototipe ini. Peninjauan oleh reviewer fikih belum tercatat, jadi tidak ada bagian yang berlabel "telah ditinjau". Bagian yang tidak disebut di bawah tidak punya catatan status.</p>
      <ul>
        <li>${inl("Bab 4.4: hadits larangan menyemen kubur dicek ke Sahih Muslim 970a. Catatan khilaf menunggu keputusan pemilik konten.")}</li>
        <li>${inl("Bab 6.1: Al-Majmu' dan Al-Hawi dicek lewat Syamela.")}</li>
        <li>${inl("Bab 6.2 B: mengikuti teks Fatwa MUI No. 18/2020 sebagai model.")}</li>
        <li>${inl("Bab 1.4: ilustrasi perlengkapan dan langkah 1, 2, 3, 5, 6 belum ditinjau reviewer, dan sumber serta lisensinya belum dicatat. Yang perlu dicek: arah panah air (langkah 5) dan ikon wudhu (langkah 3). Diagram urutan gosok (langkah 4) sudah diganti dengan diagram baru yang label kanan dan kirinya konsisten, tetapi belum ditinjau reviewer.")}</li>
        <li>${inl("Ilustrasi Bab 3.2 (empat takbir), 4.1 (kedalaman liang), dan 4.2 (memasukkan jenazah) belum ditinjau reviewer. Posisi tangan (diangkat setinggi bahu di tiap takbir) mengikuti al-Umm dan al-Bayan, perlu dikonfirmasi ustadz. Bab 4.2 sebelumnya sengaja tanpa gambar menurut catatan editorial, jadi keputusan memasangnya ada di pemilik konten. Gambar Bab 0 (setelah wafat) hanya menunjukkan kain penutup dan dipan; gambar sumber lain tentang posisi sakaratul maut (1A), mengikat kafan (7C), memikul jenazah (22A) dan kafan perempuan (7B) belum dipasang karena modul belum punya bagiannya atau pilihan qaulnya belum diputuskan. Teks pada gambar sumber yang tidak ada di modul (lebar liang, bacaan saat memasukkan jenazah, pengecualian ihram pada urutan basuhan) sengaja tidak dipasang.")}</li>
        <li>${inl("Bab 7.1: surat kematian dan KUHAP Pasal 133 terkonfirmasi. Kewajiban lapor sebelum dimakamkan adalah praktik umum, dan tenggat dokumen berbeda tiap daerah.")}</li>
        <li>${inl("Bab 6.3: angka bulan janin masih terbuka, belum dicek ke syarah Safinatun Najah.")}</li>
        <li>Satu gambar (Lahd vs Syaq, Bab 4.3) masih berupa tempat kosong.</li>
      </ul></div>
    <div class="set"><h3>Batasan penggunaan</h3><p>Modul ini ringkasan praktis, bukan pengganti ustadz. Untuk kasus yang meragukan, hubungi ustadz rujukan setempat.</p><a href="#ustadz">Kapan perlu bertanya ke ustadz</a></div>
    <p class="foot">Catatan prototipe: bagian "Pendekatan penyusunan" yang diusulkan desainer belum ada karena isinya perlu ditulis pemilik konten.</p>
  </section>`;
  done();
}
function renderUstadz(){
  chrome("top", null);
  const item = (h, x, id) => `<div class="set"><span class="tag warm">Kondisi khusus</span><h3>${esc(h)}</h3><p>${esc(x)}</p><a href="#s-${id}">Buka Bab ${esc(FLAT[IDX[id]].num)}</a></div>`;
  $("app").innerHTML = `<section class="screen">
    <a class="back" href="#" style="padding-left:0">‹ Beranda</a>
    <h1>Kapan perlu bertanya ke ustadz</h1>
    <p class="lead">Halaman ini hanya mengumpulkan titik yang sudah ditandai di modul. Aplikasi ini tidak memuat nomor kontak ustadz.</p>
    ${item("Kasus bayi atau janin yang meragukan", "Untuk kasus yang meragukan, hubungi ustadz rujukan sebelum memutuskan. Presisi angka bulan belum tuntas diverifikasi.", "b6-3")}
    ${item("Wabah dengan situasi berbeda dari model fatwa", "Bagian wabah mengikuti Fatwa MUI No. 18 Tahun 2020 sebagai model, bukan hukum baku. Jika situasinya berbeda, ikuti fatwa atau arahan resmi yang berlaku saat itu.", "b6-2b")}
    ${item("Kasus yang tidak dibahas modul", "Siapkan ustadz rujukan setempat lebih dulu untuk kasus yang tidak dibahas modul ini.", "b7-2")}
    ${item("Wafat tidak wajar", "Sebaiknya dilaporkan ke polisi atau pihak medis setempat sebelum dimandikan. Ini jalur pihak berwenang, bukan pertanyaan fikih.", "b7-1")}
    <p class="foot">Siapa ustadz rujukan di tempat Anda tidak bisa ditentukan dari aplikasi. Siapkan sebelum dibutuhkan.</p>
  </section>`;
  done();
}

/* panduan satu langkah per layar (hanya bagian bertanda guided: urutan benar-benar berurutan) */
function renderWizard(id, n){
  const s = FLAT[IDX[id]], items = guidedSteps(id).items, N = items.length;
  if(!prevHash.startsWith("langkah-")) wzOrigin = prevHash;
  chrome("reader", null, true);
  markSeen(id);
  n = Math.max(1, Math.min(n, N+1));
  const [bh, bl] = labelFor(wzOrigin), end = n > N, on = (load("fp-check")["wz-"+id] || []);
  const head = `<div class="backrow"><a class="back" href="${bh}">‹ ${esc(bl)}</a>${toolsHTML()}</div>${ENOTE}`;
  if(!end){
    sset("fp-wz", JSON.stringify({id, n}));
    $("app").innerHTML = `${head}
      <div class="prog" role="progressbar" aria-label="Langkah" aria-valuemin="1" aria-valuemax="${N}" aria-valuenow="${n}"><i style="width:${(n/N*100).toFixed(1)}%"></i></div>
      <article class="wz"><div><div class="eyebrow">${esc(nt(s))}</div><div class="wn" style="margin-top:.3rem"><span class="tag">${id === "b0" ? "Langkah awal" : "Panduan"}</span> Langkah ${n} dari ${N}</div></div>
        ${(() => { const si = STEPIMG[id] && STEPIMG[id][n-1]; return si ? [].concat(si).map(k => imgFig(k)).join("") : ""; })()}
        <div class="wt">${inl(items[n-1])}</div>
        <div class="cl" data-cl="wz-${id}"><label class="cli"><input type="checkbox" data-k="${n-1}"${on.includes(n-1) ? " checked" : ""}><span>Langkah ini sudah dikerjakan</span></label><p class="clnote">Alat bantu mengingat, bukan penentu sah atau tidaknya ibadah. Tersimpan hanya di perangkat ini.</p></div>
        <a href="#s-${id}">${esc(fullLabel(s))}</a>
      </article>`;
    setBar({p:"‹ Sebelumnya", n: n === N ? "Selesai ›" : "Berikutnya ›", c: n+" / "+N, pd: n === 1, nd: false,
      pf: () => { location.hash = "langkah-"+id+"-"+(n-1); }, nf: () => { location.hash = "langkah-"+id+"-"+(n+1); }});
  } else {
    const nxt = FLAT[IDX[id]+1];
    sdel("fp-wz");
    const lead = t => esc((t.match(/\*\*(.+?)\*\*/) || [null, t])[1]);
    const nDone = items.filter((_, i) => on.includes(i)).length;
    $("app").innerHTML = `${head}
      <article class="wz"><div class="eyebrow">${esc(nt(s))}</div>
        <h1 style="margin:0">Selesai</h1>
        <p>${nDone} dari ${N} langkah sudah Anda tandai. Tanda ini hanya pengingat di perangkat ini, bukan penentu sah atau tidaknya ibadah.</p>
        <ul class="sum">${items.map((t, i) => `<li class="${on.includes(i) ? "ok" : ""}"><span class="mk" aria-hidden="true">${on.includes(i) ? "✓" : "○"}</span><span><b>${on.includes(i) ? "Sudah dikerjakan:" : "Belum ditandai:"}</b> ${lead(t)}</span></li>`).join("")}</ul>
        <h2 class="sec" style="margin:.8rem 0 0">Selanjutnya</h2>
        <div class="sit">
          <button data-go="${id}"><span>${esc(fullLabel(s))}</span></button>
          ${id === "b0" ? `<button data-go="b1-1"><span>Lanjut ke Bab 1: Memandikan</span></button><button data-nav="situasi"><span>Pilih situasi Anda</span></button><button data-nav="koordinator"><span>Bagi tugas (mode koordinator)</span></button>` : (nxt ? `<button data-go="${nxt.id}"><span>Bagian berikutnya: ${esc(nxt.num)} ${esc(nxt.title)}</span></button>` : "")}
          <button data-nav="ustadz"><span>Ragu? Kapan perlu bertanya ke ustadz</span></button>
        </div>
      </article>`;
    setBar({p:"‹ Sebelumnya", n:"Ke beranda", c:"Selesai", pd:false, nd:false,
      pf: () => { location.hash = "langkah-"+id+"-"+N; }, nf: () => { location.hash = ""; }});
  }
  done();
}
const ST = ["Belum","Dikerjakan","Selesai ✓"];
const tblRows = id => FLAT[IDX[id]].blocks.find(b => b.t === "table").rows;
function renderKoordinator(keep){
  chrome("top","home");
  const y = window.scrollY, d = load("fp-coord"), s = d.s || {}, nm = d.n || {}, c = d.c || {};
  const roles = tblRows("b8"), contacts = tblRows("b7-2");
  const nDone = roles.filter((_,i) => s[i] === 2).length;
  $("app").innerHTML = `<section class="screen">
    <a class="back" href="#" style="padding-left:0">‹ Beranda</a>
    <h1>Mode koordinator</h1>
    <p class="lead">Bagi tugas, tandai kemajuan, dan pastikan tidak ada yang terlewat. Isi tugas diambil dari Bab 8.</p>
    <div class="note" style="margin-top:1rem"><strong>Catatan.</strong> Ini alat bantu mengingat, bukan penentu sah atau tidaknya ibadah. Data hanya tersimpan di perangkat ini. Jangan menulis nama almarhum atau data pribadi lain.</div>
    <div class="sum"><span>${nDone} dari ${roles.length} tugas selesai</span></div>
    <div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="${roles.length}" aria-valuenow="${nDone}" aria-label="Kemajuan tugas"><i style="width:${(nDone/roles.length*100).toFixed(1)}%"></i></div>
    <h2 class="sec">Pembagian tugas</h2>
    <div class="sit" style="gap:.7rem">${roles.map((r,i)=>`<div class="task"><b>${esc(plain(r[0]))}</b><p>${inl(r[1])}</p>
      <div class="seg" role="group" aria-label="Status: ${esc(plain(r[0]))}">${ST.map((l,k)=>`<button data-role="${i}" data-st="${k}" aria-pressed="${(s[i]||0)===k}">${l}</button>`).join("")}</div>
      <input type="text" data-name="${i}" maxlength="40" placeholder="Siapa yang bertugas (opsional)" aria-label="Petugas: ${esc(plain(r[0]))}" autocomplete="off" value="${esc(nm[i]||"")}"></div>`).join("")}</div>
    <h2 class="sec">Kontak yang perlu dihubungi</h2>
    <div class="cl"><div class="clh">Centang bila sudah dihubungi</div>${contacts.map((r,i)=>`<label class="cli"><input type="checkbox" data-contact="${i}"${c[i]?" checked":""}><span><b>${esc(plain(r[0]))}</b><br><span style="color:var(--muted);font-size:.9rem">${inl(r[1])}</span></span></label>`).join("")}</div>
    <div style="margin-top:1.2rem"><button class="danger" data-act="reset" data-scope="coord" id="rst">${resetArm.set ? "Ketuk lagi untuk menghapus" : "Reset mode koordinator"}</button></div>
    <p class="foot">Tabel tugas dan kontak ini sama dengan <a href="#s-b8">Bab 8</a> dan <a href="#s-b7-2">Bab 7.2</a>. Bila isi bab berubah, daftar di sini ikut berubah.</p>
  </section>`;
  if(keep){ window.scrollTo(0,y); } else done();
}

/* pembaca */
function renderReader(i){
  chrome("reader", null);
  const s = FLAT[i], n = FLAT.length, ch = BABS.find(b => b.id === s.ch);
  const pos = ch.sections.findIndex(x => x.id === s.id) + 1, tot = ch.sections.length;
  markSeen(s.id);
  const [bh, bl] = labelFor(lastTop), v = VERIF[s.id], saved = !!load("fp-bm")[s.id];
  const chLabel = ch.id === 0 ? "Mulai" : "Bab "+ch.id;
  const star = `<button class="ibtn star" data-act="bm" data-id="${s.id}" aria-pressed="${saved}" aria-label="Simpan bagian ini">${saved ? "★" : "☆"}</button>`;
  $("app").innerHTML = `
    <div class="backrow"><a class="back" href="${bh}">‹ ${esc(bl)}</a>${toolsHTML(star)}</div>${ENOTE}
    <div class="prog" role="progressbar" aria-label="Kemajuan dalam ${esc(chLabel)}" aria-valuemin="1" aria-valuemax="${tot}" aria-valuenow="${pos}"><i style="width:${(pos/tot*100).toFixed(1)}%"></i></div>
    <article class="card">
      <div class="eyebrow">${ch.id===0 ? "Mulai" : "Bab "+ch.id+" · "+esc(ch.name)}</div>
      <h1>${esc(nt(s))}</h1>
      ${v ? `<details class="vf ${v[0]==="w"?"w":""}"><summary><span aria-hidden="true">${v[0]==="ok"?"✓":"!"}</span> ${esc(v[1])}</summary><p>${esc(v[2])}</p></details>` : ""}
      ${s.blocks.map(b => blockHTML(b, s.id)).join("")}
    </article>
    <p class="foot">Ringkasan praktis, bukan pengganti ustadz. Ragu? <a href="#ustadz">Kapan perlu bertanya ke ustadz</a>.</p>`;
  setBar({p:"‹ Sebelumnya", n:"Lanjut ›", c: chLabel+" · "+pos+"/"+tot, pd: i === 0, nd: i === n-1,
    pf: () => goto(FLAT[i-1].id), nf: () => goto(FLAT[i+1].id)});
  done();
}

/* ---------- EVENT ---------- */
function arm(scope){
  if(resetArm.set){
    if(scope === "coord") sdel("fp-coord"); else ["fp-check","fp-coord","fp-seen","fp-last","fp-bm","fp-wz"].forEach(sdel);
    resetArm = {};
  } else {
    resetArm = {set:true};
    setTimeout(() => { resetArm = {}; const b = $("rst"); if(b) b.textContent = b.dataset.scope === "coord" ? "Reset mode koordinator" : "Hapus semua data di perangkat ini"; }, 4000);
  }
}
document.addEventListener("click", e => {
  let b;
  if((b = e.target.closest("[data-go]"))) return goto(b.dataset.go);
  if((b = e.target.closest("[data-nav]"))){ const to = b.dataset.nav; if(location.hash.replace(/^#/,"") === to) return route(); location.hash = to; return; }
  if((b = e.target.closest("[data-q]"))){ searchQ = b.dataset.q; const q = $("q"); if(q) q.value = searchQ; return drawResults(); }
  if((b = e.target.closest("[data-mode]"))){ mode = b.dataset.mode; applyMode(); sset("fp-theme", mode); document.querySelectorAll("[data-mode]").forEach(x => x.setAttribute("aria-pressed", x.dataset.mode === mode)); return; }
  if((b = e.target.closest("[data-role]"))){ const d = load("fp-coord"); d.s = d.s || {}; d.s[b.dataset.role] = +b.dataset.st; save("fp-coord", d); return renderKoordinator(true); }
  if((b = e.target.closest("[data-act]"))){
    const a = b.dataset.act, pc = () => { const p = $("pct"); if(p) p.textContent = Math.round(scale*100)+"%"; };
    if(a === "fplus"){ scale = Math.min(1.5, +(scale+.1).toFixed(2)); applyScale(); sset("fp-scale", scale); pc(); }
    if(a === "fminus"){ scale = Math.max(.85, +(scale-.1).toFixed(2)); applyScale(); sset("fp-scale", scale); pc(); }
    if(a === "emerg"){ emerg = !emerg; sset("fp-emerg", emerg ? "1" : "0"); applyEmerg(); const st = document.querySelector('.set [data-act="emerg"]'); if(st) st.textContent = emerg ? "Aktif" : "Mati"; }
    if(a === "bm"){ const d = load("fp-bm"), id = b.dataset.id; if(d[id]) delete d[id]; else d[id] = 1; save("fp-bm", d); const on = !!d[id]; b.setAttribute("aria-pressed", on); b.textContent = on ? "★" : "☆"; }
    if(a === "reset"){ const sc = b.dataset.scope || "all", wasSet = resetArm.set; arm(sc); if(wasSet) return route(); b.textContent = "Ketuk lagi untuk menghapus"; }
  }
});
document.addEventListener("change", e => {
  const t = e.target;
  if(t.matches(".cl[data-cl] input")){ const id = t.closest(".cl").dataset.cl, d = load("fp-check"), a = new Set(d[id] || []), k = +t.dataset.k; t.checked ? a.add(k) : a.delete(k); d[id] = [...a]; save("fp-check", d); }
  if(t.matches("[data-contact]")){ const d = load("fp-coord"); d.c = d.c || {}; d.c[t.dataset.contact] = t.checked; save("fp-coord", d); }
});
document.addEventListener("input", e => {
  const t = e.target;
  if(t.matches("[data-name]")){ const d = load("fp-coord"); d.n = d.n || {}; d.n[t.dataset.name] = t.value; save("fp-coord", d); }
});
$("home").onclick = () => { if(location.hash) location.hash = ""; else route(); };
window.addEventListener("hashchange", route);
document.addEventListener("keydown", e => {
  if($("bar").hidden || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
  if(e.key === "ArrowRight" && !$("next").disabled) $("next").click();
  if(e.key === "ArrowLeft" && !$("prev").disabled) $("prev").click();
});

/* tema, ukuran huruf, mode darurat (tampilan saja) */
let scale = parseFloat(sget("fp-scale")) || 1;
let mode = sget("fp-theme") || "auto";
let emerg = sget("fp-emerg") === "1";
const applyScale = () => document.documentElement.style.setProperty("--scale", emerg ? Math.max(scale, 1.25) : scale);
function applyMode(){ const r = document.documentElement; if(mode === "auto") r.removeAttribute("data-theme"); else r.setAttribute("data-theme", mode); }
function applyEmerg(){ const r = document.documentElement; if(emerg) r.setAttribute("data-emerg","1"); else r.removeAttribute("data-emerg"); applyScale(); document.querySelectorAll('[data-act="emerg"]').forEach(b => b.setAttribute("aria-pressed", emerg)); }
applyScale(); applyMode(); applyEmerg(); route();
document.addEventListener("click", e => { const z = e.target.closest("[data-zoom]"); if(z) openLB(z.dataset.zoom); });

})();
