/* =====================================================================
   AUTO SU MISURA — logica della pagina
   Un'unica "richiesta" (S) condivisa da tutta la pagina: la hero, le auto,
   le formule, il riepilogo fisso e il percorso guidato la leggono e la
   aggiornano. Nessuna scelta riporta l'utente in cima alla pagina.
   ===================================================================== */

/* ====== DA CONFIGURARE (versione dimostrativa: lasciare vuoti) ====== */
// 1) Indirizzo di un modulo Formspree (es. https://formspree.io/f/abcdwxyz). Vuoto = modalità anteprima, nessun invio.
const FORM_ENDPOINT = "";
// 2) Facoltativo: numero WhatsApp con prefisso, senza + né spazi (es. 393331234567).
const WHATSAPP = "";
// 3) Facoltativo: ragione sociale e P.IVA da mostrare in fondo alla pagina.
const COMPANY = "";
/* ==================================================================== */

(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- dati ---------- */
const FORMULE = [
  { nome: "Noleggio a lungo termine", breve: "Noleggio", breve2: "Un canone fisso al mese, con molti servizi spesso inclusi.",
    come: "Paghi un canone per una durata e un chilometraggio stabiliti. Spesso include assicurazione e manutenzione, ma dipende dall'offerta. A fine contratto la restituisci.",
    chi: "Chi vuole una spesa prevedibile e pochi pensieri." },
  { nome: "Acquisto", breve: "Acquisto", breve2: "Paghi l'auto e diventa subito tua.",
    come: "Nessuna rata e nessun vincolo di durata o di chilometri. Puoi anche indicare un'auto da dare in permuta.",
    chi: "Chi ha la cifra disponibile e vuole la massima libertà." },
  { nome: "Finanziamento", breve: "Finanziamento", breve2: "L'auto è tua, la paghi a rate.",
    come: "Scegli anticipo e durata: l'importo viene suddiviso in rate mensili, secondo le condizioni scritte nella proposta.",
    chi: "Chi vuole l'auto di proprietà senza pagarla tutta subito." },
  { nome: "Leasing", breve: "Leasing", breve2: "Canone mensile, a fine contratto decidi tu.",
    come: "Usi l'auto pagando un canone. Alla scadenza puoi riscattarla, restituirla o cambiarla con un'altra.",
    chi: "Spesso scelto da professionisti con Partita IVA e da aziende." }
];
const TIPI = [
  { k: "Qualsiasi tipo", d: "Va bene qualsiasi carrozzeria", v: "c-suv" },
  { k: "Utilitaria", d: "Agile in città, facile da parcheggiare", v: "c-utilitaria" },
  { k: "Berlina", d: "Comfort per i viaggi lunghi", v: "c-berlina" },
  { k: "SUV", d: "Seduta alta, spazio e versatilità", v: "c-suv" },
  { k: "Sportiva", d: "Linea bassa e carattere", v: "c-sportiva" },
  { k: "Monovolume", d: "Spazio per tutta la famiglia", v: "c-monovolume" }
];  // gli stessi 5 gruppi dello spot (Utilitaria, Berlina, SUV, Sportiva, Monovolume) + "Qualsiasi"
const MARCHE = ["Alfa Romeo", "Audi", "BMW", "BYD", "Citroën", "Cupra", "Dacia", "DS", "Fiat", "Ford", "Honda", "Hyundai", "Jeep", "Kia", "Lancia", "Land Rover", "Lexus", "Mazda", "Mercedes", "MG", "Mini", "Nissan", "Opel", "Peugeot", "Porsche", "Renault", "Seat", "Skoda", "Smart", "Suzuki", "Tesla", "Toyota", "Volkswagen", "Volvo"];
const RATE = ["fino a 250 € al mese", "250–350 € al mese", "350–500 € al mese", "500–700 € al mese", "oltre 700 € al mese"];
const TOT = ["fino a 10.000 €", "10.000–20.000 €", "20.000–30.000 €", "30.000–45.000 €", "oltre 45.000 €"];
const GROUPS = {
  alimentazione: ["Indifferente", "Benzina", "Diesel", "Ibrida", "Ibrida plug-in", "Elettrica", "GPL o metano"],
  stato: ["Indifferente", "Nuova", "Km 0", "Usata"],
  durata: ["24 mesi", "36 mesi", "48 mesi", "60 mesi", "Non so"],
  km: ["Fino a 10.000", "10.000–20.000", "20.000–30.000", "Oltre 30.000"],
  anticipo: ["Nessuno", "Fino a 2.000 €", "2.000–5.000 €", "Oltre 5.000 €"],
  permuta: ["No", "Sì"]
};
const DEF = { alimentazione: "Indifferente", stato: "Indifferente", durata: "36 mesi", km: "10.000–20.000", anticipo: "Nessuno", permuta: "No" };

/* ---------- la richiesta ---------- */
const S = { f: 0, t: 0, b: "Qualsiasi marca", p: 1 };
const isAcq = () => S.f === 1;
const budgets = () => isAcq() ? TOT : RATE;
const budgetLabel = () => isAcq() ? "Budget totale" : "Budget mensile";
const tipoLabel = () => S.t === 0 ? "Qualsiasi tipo" : TIPI[S.t].k;

/* ---------- avvisi brevi ---------- */
const toastEl = $("#toast"); let toastT;
function toast(msg) { toastEl.textContent = msg; toastEl.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("on"), 2200); }

/* ---------- aggiorna tutto ciò che mostra la richiesta ---------- */
function sync(changed) {
  if (S.p >= budgets().length) S.p = 1;
  const out = { formula: FORMULE[S.f].nome, marca: S.b, budget: budgets()[S.p], budgetLabel: budgetLabel() };
  $$("[data-out]").forEach(el => {
    const v = out[el.dataset.out]; if (el.textContent === v) return;
    el.textContent = v;
    if (changed && !reduce && el.classList.contains("cfg-v")) { el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); }
  });
  $$(".cfg[data-pick]").forEach(b => {
    const k = b.dataset.pick, lab = k === "f" ? "Come la vuoi" : k === "b" ? "Marca" : budgetLabel();
    b.setAttribute("aria-label", `${lab}: ${k === "f" ? out.formula : k === "b" ? out.marca : out.budget}. Cambia`);
  });
  $("#dockV").textContent = [FORMULE[S.f].breve, tipoLabel(), S.b, budgets()[S.p]].join(" · ");
  // le auto
  $$(".type").forEach(b => b.setAttribute("aria-checked", String(+b.dataset.t === S.t)));
  // le formule
  $$(".fx-i").forEach((it, i) => {
    it.classList.toggle("sel", i === S.f);
    const p = $(".fx-pick", it); p.setAttribute("aria-pressed", String(i === S.f));
    $("span", p).textContent = i === S.f ? "Formula scelta" : "Scegli " + FORMULE[i].breve.toLowerCase();
  });
  syncWizardFromState();
}

/* =====================================================================
   MENU DI SCELTA (hero)
   ===================================================================== */
const pk = $("#pk"), pkL = $("#pkL"), pkBox = $("#pkBox");
let pkFrom = null;
function pkItems(kind) {
  if (kind === "f") return FORMULE.map((o, i) => ({ v: i, m: o.nome, s: o.breve2, sel: i === S.f })).concat([{ link: 1, m: "Non so ancora", s: "Confronta le quattro formule" }]);
  if (kind === "b") return [{ v: "Qualsiasi marca", m: "Qualsiasi marca", wide: 1 }].concat(MARCHE.map(m => ({ v: m, m })), [{ v: "Altra marca", m: "Altra marca", wide: 1 }]).map(o => Object.assign(o, { sel: o.v === S.b }));
  return budgets().map((o, i) => ({ v: i, m: o, sel: i === S.p }));
}
function pkOpen(kind, btn) {
  pkFrom = btn;
  $("#pkT").textContent = kind === "f" ? "Come la vuoi" : kind === "b" ? "Che marca" : budgetLabel();
  const items = pkItems(kind);
  pkL.className = "pk-l" + (kind === "b" ? " grid" : "");
  pkL.innerHTML = items.map((o, i) => `<button type="button" class="po${o.wide ? " wide" : ""}" role="option" data-i="${i}" aria-selected="${!!o.sel}"><span><span class="m">${esc(o.m)}</span>${o.s ? `<span class="s">${esc(o.s)}</span>` : ""}</span><span class="ck" aria-hidden="true"></span></button>`).join("");
  pkL._k = kind; pkL._items = items;
  pk.hidden = false; btn.setAttribute("aria-expanded", "true");
  const st = pkBox.style; st.left = st.top = st.bottom = st.width = st.maxHeight = "";
  if (matchMedia("(min-width:760px)").matches) {
    const r = btn.getBoundingClientRect(), w = kind === "b" ? 520 : 440, gap = 10;
    const below = innerHeight - r.bottom - gap - 16, above = r.top - gap - 16;
    st.width = w + "px"; st.left = Math.max(16, Math.min(r.left, innerWidth - w - 16)) + "px";
    if (below >= 320 || below >= above) { st.top = (r.bottom + gap) + "px"; st.maxHeight = Math.min(560, below) + "px"; }
    else { st.bottom = (innerHeight - r.top + gap) + "px"; st.maxHeight = Math.min(560, above) + "px"; }
  } else document.documentElement.classList.add("lock");
  dock();
  const cur = $('[aria-selected="true"]', pkL) || pkL.firstElementChild;
  setTimeout(() => { cur.focus({ preventScroll: true }); cur.scrollIntoView({ block: "nearest" }); }, 30);
}
function pkClose(refocus = true) {
  if (pk.hidden) return;
  pk.hidden = true; if (!req.open) document.documentElement.classList.remove("lock");
  if (pkFrom) { pkFrom.setAttribute("aria-expanded", "false"); if (refocus) pkFrom.focus({ preventScroll: true }); }
  dock();
}
pkL.addEventListener("click", e => {
  const o = e.target.closest(".po"); if (!o) return;
  const it = pkL._items[+o.dataset.i], k = pkL._k;
  if (it.link) { pkClose(false); $("#formule").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); return; }
  if (k === "f") S.f = it.v; else if (k === "b") S.b = it.v; else S.p = it.v;
  sync(true); pkClose();
});
pkL.addEventListener("keydown", e => {
  const os = $$(".po", pkL), i = os.indexOf(document.activeElement), g = pkL.classList.contains("grid") ? (matchMedia("(min-width:760px)").matches ? 3 : 2) : 1;
  const step = { ArrowDown: g, ArrowUp: -g, ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (step) { e.preventDefault(); os[Math.max(0, Math.min(os.length - 1, i + step))].focus(); }
  if (e.key === "Home") { e.preventDefault(); os[0].focus(); }
  if (e.key === "End") { e.preventDefault(); os[os.length - 1].focus(); }
});
pkBox.addEventListener("keydown", e => {
  if (e.key !== "Tab") return;
  const b = $$("button", pkBox), first = b[0], last = b[b.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});
$("#pkBg").addEventListener("click", () => pkClose());
$("#pkX").addEventListener("click", () => pkClose());
document.addEventListener("keydown", e => { if (e.key === "Escape" && !pk.hidden) { e.preventDefault(); pkClose(); } });
addEventListener("scroll", () => { if (!pk.hidden && matchMedia("(min-width:760px)").matches) pkClose(false); }, { passive: true });
$$(".cfg[data-pick]").forEach(b => b.addEventListener("click", () => pkOpen(b.dataset.pick, b)));

/* =====================================================================
   LE AUTO: esploratore selezionabile
   ===================================================================== */
const order = [1, 2, 3, 4, 5, 0];
$("#types").innerHTML = order.map((t, n) => {
  const it = TIPI[t], num = t === 0 ? "—" : String(n + 1).padStart(2, "0");
  return `<button type="button" class="type${t === 0 ? " any" : ""}" role="radio" aria-checked="false" data-t="${t}"><span class="type-n" aria-hidden="true">${num}</span><span><span class="type-t">${esc(it.k)}</span><span class="type-d">${esc(it.d)}</span></span><span class="type-c" aria-hidden="true"></span></button>`;
}).join("");
const stageV = $("#stageV"); let stageCur = null, stageReady = false;
function preview(t) {
  const it = TIPI[t]; if (stageCur === t) return; stageCur = t;
  $("#stageN").textContent = t === 0 ? "—" : String(order.indexOf(t) + 1).padStart(2, "0");
  $("#stageT").textContent = it.k;
  if (!stageReady) { stageV.poster = `media/${it.v}.jpg`; return; }
  const go = () => { stageV.poster = `media/${it.v}.jpg`; stageV.src = `media/${it.v}.mp4`; if (!reduce) stageV.play().catch(() => {}); stageV.classList.remove("fade"); };
  if (reduce) go(); else { stageV.classList.add("fade"); setTimeout(go, 220); }
}
$("#types").addEventListener("click", e => {
  const b = e.target.closest(".type"); if (!b) return;
  S.t = +b.dataset.t; preview(S.t); sync(true);
  toast(S.t === 0 ? "Tipo di auto: qualsiasi" : `Aggiunto alla richiesta: ${TIPI[S.t].k}`);
});
$("#types").addEventListener("keydown", e => {
  const bs = $$(".type"), i = bs.indexOf(document.activeElement);
  const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d || i < 0) return;
  e.preventDefault(); const n = bs[(i + d + bs.length) % bs.length]; n.focus(); n.click();
});
if (matchMedia("(hover:hover)").matches) $("#types").addEventListener("pointerover", e => { const b = e.target.closest(".type"); if (b) preview(+b.dataset.t); });
// radio group: solo l'elemento scelto entra nel giro del tasto Tab
function rovingTypes() { $$(".type").forEach(b => b.tabIndex = +b.dataset.t === S.t ? 0 : -1); }

/* =====================================================================
   LE FORMULE: schede su PC, fisarmonica accessibile su telefono
   ===================================================================== */
$("#fx").innerHTML = FORMULE.map((o, i) => `
<article class="fx-i">
  <h3 class="fx-h"><button type="button" class="fx-btn" id="fxb${i}" aria-expanded="false" aria-controls="fxp${i}">
    <span class="fx-n" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
    <span><span class="fx-t">${esc(o.nome)}<span class="fx-badge">scelta</span></span><span class="fx-k">${esc(o.breve2)}</span></span>
    <span class="fx-ico" aria-hidden="true"></span></button></h3>
  <div class="fx-p" id="fxp${i}" role="region" aria-labelledby="fxb${i}" hidden>
    <dl><div class="fx-row"><dt>Come funziona</dt><dd>${esc(o.come)}</dd></div><div class="fx-row"><dt>A chi interessa</dt><dd>${esc(o.chi)}</dd></div></dl>
    <button type="button" class="btn btn-ink fx-pick" data-f="${i}" aria-pressed="false"><span>Scegli</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg></button>
  </div>
</article>`).join("");
const wide = matchMedia("(min-width:1200px)");
function fxLayout() {
  $$(".fx-i").forEach((it, i) => {
    const b = $(".fx-btn", it), p = $(".fx-p", it);
    if (wide.matches) { b.setAttribute("aria-expanded", "true"); b.tabIndex = -1; p.hidden = false; }
    else { b.tabIndex = 0; const open = it.dataset.open === "1" || (it.dataset.open === undefined && i === S.f); b.setAttribute("aria-expanded", String(open)); p.hidden = !open; }
  });
}
$("#fx").addEventListener("click", e => {
  const pick = e.target.closest(".fx-pick");
  if (pick) { S.f = +pick.dataset.f; sync(true); toast(`Formula scelta: ${FORMULE[S.f].nome}`); return; } // nessuno spostamento della pagina
  const b = e.target.closest(".fx-btn"); if (!b || wide.matches) return;
  const it = b.closest(".fx-i"), open = b.getAttribute("aria-expanded") !== "true";
  it.dataset.open = open ? "1" : "0"; b.setAttribute("aria-expanded", String(open)); $(".fx-p", it).hidden = !open;
});
wide.addEventListener ? wide.addEventListener("change", fxLayout) : wide.addListener(fxLayout);

/* =====================================================================
   PERCORSO GUIDATO DELLA RICHIESTA
   ===================================================================== */
const req = $("#req"), f = $("#f");
let step = 1;
const REF = new URLSearchParams(location.search).get("rif") || "";
$("#rif").value = REF;

// opzioni del passo 1
$("#oFormula").innerHTML = FORMULE.map((o, i) => `<input type="radio" name="formula" id="fo${i}" value="${i}"><label class="opt" for="fo${i}"><b>${esc(o.nome)}</b><span>${esc(o.breve2)}</span></label>`).join("");
$("#oTipo").innerHTML = TIPI.map((o, i) => `<input type="radio" name="tipologia" id="ti${i}" value="${i}"><label for="ti${i}">${esc(o.k)}</label>`).join("");
$("#marca").innerHTML = ["Qualsiasi marca"].concat(MARCHE, ["Altra marca"]).map(m => `<option>${esc(m)}</option>`).join("");
function renderBudget() {
  $("#lBudget").textContent = budgetLabel();
  $("#oBudget").innerHTML = budgets().map((o, i) => `<input type="radio" name="budget" id="bu${i}" value="${i}"${i === S.p ? " checked" : ""}><label for="bu${i}">${esc(o)}</label>`).join("");
}
// dettagli
$$("[data-g]").forEach(el => { const g = el.dataset.g;
  el.innerHTML = GROUPS[g].map((o, i) => `<input type="radio" name="${g}" id="${g}${i}" value="${esc(o)}"${o === DEF[g] ? " checked" : ""}><label for="${g}${i}">${esc(o)}</label>`).join(""); });

function syncWizardFromState() {
  const fo = $(`#fo${S.f}`); if (fo) fo.checked = true;
  const ti = $(`#ti${S.t}`); if (ti) ti.checked = true;
  $("#marca").value = S.b;
  renderBudget();
  $("#rateBox").hidden = isAcq(); $$("#rateBox input").forEach(i => i.disabled = isAcq());
  rovingTypes();
}
f.addEventListener("change", e => {
  const n = e.target.name;
  if (n === "formula") { S.f = +e.target.value; sync(); }
  else if (n === "tipologia") { S.t = +e.target.value; sync(); }
  else if (n === "budget") { S.p = +e.target.value; sync(); }
  else if (e.target.id === "marca") { S.b = e.target.value; sync(); }
  else if (n === "permuta") $("#permBox").hidden = f.permuta.value !== "Sì";
  else if (n === "canale") channel();
});
function channel() { const wa = f.canale.value === "WhatsApp"; $("#bT").hidden = !wa; $("#bE").hidden = wa; }

// passi
function showStep(n, focus = true) {
  step = n;
  $$(".pane").forEach(p => p.hidden = +p.dataset.step !== n);
  $$("#stepper li").forEach(li => { const s = +li.dataset.s; li.classList.toggle("on", s === n); li.classList.toggle("done", s < n); li.toggleAttribute("aria-current", s === n); if (s === n) li.setAttribute("aria-current", "step"); });
  $("#meterI").style.width = (n / 4 * 100) + "%";
  $("#back").hidden = n === 1;
  const nx = $("#next");
  nx.innerHTML = n === 4 ? `Invia la richiesta <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>` : `Avanti <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>`;
  $("#err").textContent = "";
  if (n === 4) renderSummary($("#sum"), true);
  $("#f").scrollTop = 0;
  if (focus) setTimeout(() => $(`.pane[data-step="${n}"] .pane-t`).focus({ preventScroll: true }), 40);
}
$$(".pane-t").forEach(h => h.tabIndex = -1);

// validazione del contatto
const RX_MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function setErr(input, box, msg) { $(box).textContent = msg || ""; if (input) input.setAttribute("aria-invalid", msg ? "true" : "false"); return !msg; }
function validContact(show = true) {
  const nome = $("#nome"), wa = f.canale.value === "WhatsApp";
  const okN = nome.value.trim().length >= 2;
  const okC = wa ? ($("#tel").value.match(/\d/g) || []).length >= 8 : RX_MAIL.test($("#email").value.trim());
  const okP = $("#privacy").checked;
  if (show) {
    setErr(nome, "#eNome", okN ? "" : "Scrivi il tuo nome.");
    if (wa) setErr($("#tel"), "#eTel", okC ? "" : "Controlla il numero: sembra incompleto.");
    else setErr($("#email"), "#eEmail", okC ? "" : "Controlla l'email: sembra incompleta.");
    $("#ePriv").textContent = okP ? "" : "Serve il consenso per poter preparare le proposte.";
  }
  if (!okN) return "#nome"; if (!okC) return wa ? "#tel" : "#email"; if (!okP) return "#privacy";
  return null;
}
["#nome", "#email", "#tel"].forEach(s => $(s).addEventListener("input", () => { if ($(s).getAttribute("aria-invalid") === "true") validContact(true); }));
$("#privacy").addEventListener("change", () => { if ($("#ePriv").textContent) validContact(true); });

// dati della richiesta
function data() {
  const fd = new FormData(f), d = {};
  d.formula = FORMULE[S.f].nome; d.tipologia = tipoLabel(); d.marca = S.b;
  d.modello = (fd.get("modello") || "").trim(); d.budget = budgets()[S.p];
  d.alimentazione = fd.get("alimentazione"); d.stato = fd.get("stato");
  if (!isAcq()) { d.durata = fd.get("durata"); d.km_anno = fd.get("km"); d.anticipo = fd.get("anticipo"); }
  d.permuta = fd.get("permuta"); if (d.permuta === "Sì") d.auto_permuta = (fd.get("auto_permuta") || "").trim();
  d.note = (fd.get("note") || "").trim();
  d.nome = (fd.get("nome") || "").trim(); d.canale = fd.get("canale");
  if (d.canale === "WhatsApp") d.telefono = (fd.get("telefono") || "").trim(); else d.email = (fd.get("email") || "").trim();
  d.tipo_cliente = fd.get("tipo_cliente"); d.rif = fd.get("rif") || ""; d.data_richiesta = new Date().toLocaleString("it-IT");
  return d;
}
function renderSummary(box, editable) {
  const d = data(), row = (k, v) => v ? `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>` : "";
  const g = (t, s, rows) => `<div class="sum-g"><div class="sum-h"><h3>${t}</h3>${editable ? `<button type="button" class="sum-e" data-go="${s}">Modifica</button>` : ""}</div><dl>${rows}</dl></div>`;
  box.innerHTML =
    g("L'auto", 1, row("Formula", d.formula) + row("Tipo di auto", d.tipologia) + row("Marca", d.marca) + row("Modello", d.modello) + row(budgetLabel(), d.budget)) +
    g("Dettagli", 2, row("Alimentazione", d.alimentazione) + row("Condizione", d.stato) + row("Durata", d.durata) + row("Km all'anno", d.km_anno) + row("Anticipo", d.anticipo) + row("Permuta", d.permuta + (d.auto_permuta ? ` – ${d.auto_permuta}` : "")) + row("Note", d.note)) +
    g("Contatto", 3, row("Nome", d.nome) + row("Canale", d.canale) + row(d.canale === "WhatsApp" ? "WhatsApp" : "Email", d.telefono || d.email) + row("Per chi", d.tipo_cliente) + row("Telefonate", "Solo se le chiedi tu"));
}
$("#sum").addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) showStep(+b.dataset.go); });

// apertura / chiusura
function openReq(n = 1) {
  pkClose(false);
  syncWizardFromState(); channel();
  $("#permBox").hidden = f.permuta.value !== "Sì";
  f.hidden = false; $("#reqFoot").hidden = false; $("#done").hidden = true;
  $("#demoNote").hidden = !!FORM_ENDPOINT;
  if (req.showModal) { if (!req.open) req.showModal(); } else req.setAttribute("open", "");
  document.documentElement.classList.add("lock");
  showStep(n);
  dock();
}
function closeReq() { if (req.close) req.close(); else req.removeAttribute("open"); }
req.addEventListener("close", () => { document.documentElement.classList.remove("lock"); dock(); });
req.addEventListener("click", e => { if (e.target === req) closeReq(); });
$("#reqX").addEventListener("click", closeReq);
$$("[data-start]").forEach(b => b.addEventListener("click", () => openReq(1)));

$("#back").addEventListener("click", () => showStep(Math.max(1, step - 1)));
$("#next").addEventListener("click", async () => {
  if (step < 3) return showStep(step + 1);
  if (step === 3) { const bad = validContact(true); if (bad) { $("#err").textContent = "Controlla i campi evidenziati."; $(bad).focus(); return; } return showStep(4); }
  // passo 4: invio (o anteprima)
  if (f.sito_web.value) return;
  const bad = validContact(true); if (bad) { showStep(3); return; }
  const d = data(), btn = $("#next");
  btn.disabled = true; $("#err").textContent = "";
  try {
    if (FORM_ENDPOINT) {
      btn.textContent = "Invio in corso…";
      const r = await fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(d) });
      if (!r.ok) throw new Error("invio");
      $("#doneK").textContent = "Fatto"; $("#doneT").textContent = "Richiesta inviata";
      $("#doneP").innerHTML = `Ti scriviamo su <strong>${esc(d.email || d.telefono)}</strong> quando le proposte sono pronte. Nessuna telefonata, a meno che non sia tu a chiederla.`;
      $("#doneSub").textContent = "La tua richiesta:";
    } else {
      $("#doneK").textContent = "Anteprima"; $("#doneT").textContent = "Anteprima completata";
      $("#doneP").innerHTML = "Questa è una versione dimostrativa del sito: la richiesta <strong>non è stata inviata</strong> e nessun dato è stato trasmesso.";
      $("#doneSub").textContent = "Ecco la richiesta che verrà inviata quando il modulo sarà collegato:";
    }
    renderSummary($("#doneSum"), false);
    $$("#stepper li").forEach(li => { li.classList.remove("on"); li.classList.add("done"); li.removeAttribute("aria-current"); });
    $("#meterI").style.width = "100%";
    f.hidden = true; $("#reqFoot").hidden = true; $("#done").hidden = false; $("#done").focus({ preventScroll: true });
  } catch (_) {
    $("#err").textContent = "Non siamo riusciti a inviare la richiesta. Controlla la connessione e riprova.";
  } finally { btn.disabled = false; if (step === 4) showStepButtonOnly(); }
});
function showStepButtonOnly() { $("#next").innerHTML = `Invia la richiesta <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>`; }
$("#doneClose").addEventListener("click", closeReq);
$("#doneEdit").addEventListener("click", () => { f.hidden = false; $("#reqFoot").hidden = false; $("#done").hidden = true; showStep(4); });
// Invio da tastiera nei campi: va avanti invece di inviare il modulo
f.addEventListener("submit", e => { e.preventDefault(); $("#next").click(); });

/* =====================================================================
   RIEPILOGO SEMPRE PRESENTE
   ===================================================================== */
const dockEl = $("#dock"); let heroOn = true, finalOn = false;
function dock() {
  const on = !heroOn && !finalOn && !req.open && pk.hidden;
  dockEl.classList.toggle("show", on); dockEl.setAttribute("aria-hidden", String(!on));
  $(".btn", dockEl).tabIndex = on ? 0 : -1;
}

/* =====================================================================
   VIDEO: caricati solo quando servono
   ===================================================================== */
const heroV = $("#heroV");
heroV.src = heroV.dataset.src; if (!reduce) heroV.play().catch(() => {});
if ("IntersectionObserver" in window) {
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) {
      if (v === stageV) { if (!stageReady) { stageReady = true; const t = stageCur; stageCur = null; preview(t); } }
      else if (!v.src && v.dataset.src) { v.src = v.dataset.src; }
      if (!reduce || (v === filmV && !filmV.muted)) v.play().catch(() => {});
    } else v.pause();
  }), { rootMargin: "250px 0px", threshold: 0.1 });
  $$("video[data-src]").concat([stageV]).forEach(v => vio.observe(v));
} else { $$("video[data-src]").forEach(v => { v.src = v.dataset.src; }); stageReady = true; }

// il film: audio su richiesta
const filmV = $("#filmV");
$("#filmPlay").addEventListener("click", () => {
  if (!filmV.src) filmV.src = filmV.dataset.src;
  if (filmV.muted) { filmV.muted = false; filmV.currentTime = 0; filmV.controls = true; filmV.play().catch(() => {}); $("#filmPlayT").textContent = "Disattiva l'audio"; $("#film").classList.add("playing"); }
  else { filmV.muted = true; filmV.controls = false; $("#filmPlayT").textContent = "Guarda con l'audio"; $("#film").classList.remove("playing"); }
});

/* =====================================================================
   NAVIGAZIONE, AVANZAMENTO, COMPARSE
   ===================================================================== */
const nav = $("#nav"), prog = $("#prog"), links = $$(".links a"), secs = links.map(a => $(a.getAttribute("href")));
let tick = false;
function onScroll() {
  if (tick) return; tick = true;
  requestAnimationFrame(() => {
    nav.classList.toggle("solid", scrollY > 20);
    const max = document.documentElement.scrollHeight - innerHeight; prog.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    let cur = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
    links.forEach((a, i) => { a.classList.toggle("on", i === cur); if (i === cur) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    tick = false;
  });
}
addEventListener("scroll", onScroll, { passive: true }); onScroll();
if ("IntersectionObserver" in window) {
  new IntersectionObserver(e => { heroOn = e[0].isIntersecting; dock(); }, { threshold: 0.12 }).observe($(".hero .builder"));
  new IntersectionObserver(e => { finalOn = e[0].isIntersecting; dock(); }, { threshold: 0.25 }).observe($("#inizia"));
  const rio = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add("in"); rio.unobserve(x.target); } }), { threshold: 0.12, rootMargin: "0px 0px -40px" });
  $$(".rv").forEach((x, i) => { x.style.transitionDelay = (i % 4) * 70 + "ms"; rio.observe(x); });
} else { $$(".rv").forEach(x => x.classList.add("in")); heroOn = false; dock(); }

/* ---------- avvio ---------- */
if (WHATSAPP) { const wa = $("#waLink"); wa.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent("Ciao, ho inviato una richiesta per un'auto."); wa.hidden = false; }
if (COMPANY) { const c = $("#company"); c.textContent = COMPANY; c.hidden = false; }
preview(3);
fxLayout(); sync(); channel();

/* ---------- PWA: aggiornamento automatico ---------- */
if ("serviceWorker" in navigator) {
  let reloaded = false;
  navigator.serviceWorker.register("sw.js").then(r => { r.update(); setInterval(() => r.update(), 60 * 60 * 1000); }).catch(() => {});
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (reloaded || req.open) return; reloaded = true; if (navigator.serviceWorker.controller) location.reload(); });
}
})();
