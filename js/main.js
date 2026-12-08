/* =========================================================
   Farnosť Šaľa – interaktivita
   Program týždňa sa načítava z data/program.json, ktorý vytvára
   skript scripts/update_program.py z oznamov na farnostsala.sk.
   Ak sa súbor nepodarí načítať, použije sa záložný program nižšie.
   ========================================================= */

const PROGRAM_URL = "data/program.json";

// ---------- Záložný program (keď data/program.json nie je dostupný) ----------
// type: "omsa" = svätá omša (počíta sa do odpočtu), "ine" = iné podujatie
const FARSKY = "Farský kostol sv. Margity Antiochijskej";
let WEEK = [
  { date: "2026-12-06", feast: "2. adventná nedeľa", solemn: true, events: [
    { t: "08:00", l: "SK", p: FARSKY, type: "omsa", txt: "Za členov spolku svätého ruženca" },
    { t: "09:30", l: "SK", p: FARSKY, type: "omsa", txt: "† Emil a Sidónia Ďurfinoví a † Jozef a Vilma Meloví" },
    { t: "11:00", l: "H",  p: FARSKY, type: "omsa", txt: "Hálából a megélt 80 évért és a család élő és elhunyt tagjaiért" },
    { t: "15:00", l: "SK", p: FARSKY, type: "ine",  txt: "<strong>Večeradlo</strong>" },
    { t: "18:00", l: "SK", p: FARSKY, type: "omsa", txt: "† Štefan Bora (10. výr.) a rodičia z oboch strán" },
  ]},
  { date: "2026-12-07", feast: "Spomienka sv. Ambróza, biskupa a učiteľa Cirkvi", events: [
    { t: "06:15", l: "SK", p: FARSKY, type: "omsa", txt: "Poďakovanie Panne Márii za pomoc" },
    { t: "14:30", l: "SK", p: "Kancelária", type: "ine", txt: "<strong>Úradné hodiny</strong>" },
    { t: "18:00", l: "SK", p: FARSKY, type: "omsa", txt: "† Rozália Blahová" },
  ]},
  { date: "2026-12-08", feast: "Slávnosť Nepoškvrneného počatia Panny Márie", solemn: true, events: [
    { t: "06:15", l: "SK", p: FARSKY, type: "omsa", txt: "† rodičia a starí rodičia z oboch strán" },
    { t: "16:30", l: "H",  p: FARSKY, type: "omsa", txt: "† szülőkért valamint a család többi elhunyt tagjáért és a jó Isten áldásáért" },
    { t: "18:00", l: "SK", p: FARSKY, type: "omsa", txt: "Za Božiu pomoc v chorobe pre Katarínu a Ilonku" },
  ]},
  { date: "2026-12-09", feast: "Streda po 2. adventnej nedeli", events: [
    { t: "06:15", l: "SK", p: FARSKY, type: "omsa", txt: "<em>voľný úmysel</em>" },
    { t: "14:30", l: "SK", p: "Kancelária", type: "ine", txt: "<strong>Úradné hodiny</strong>" },
    { t: "17:30", l: "SK", p: FARSKY, type: "ine", txt: "<strong>Príležitosť k sviatosti zmierenia</strong>" },
    { t: "18:00", l: "SK", p: FARSKY, type: "omsa", txt: "Za zdravie a Božiu pomoc, ochranu Panny Márie pre Moniku, deti a vnúčatá" },
    { t: "18:45", l: "SK", p: FARSKY, type: "ine", txt: "<strong>Stretnutie rodičov prvoprijímajúcich detí</strong>" },
  ]},
  { date: "2026-12-10", feast: "Preblahoslavenej Panny Márie Loretánskej", events: [
    { t: "06:15", l: "SK", p: FARSKY, type: "omsa", txt: "<em>voľný úmysel</em>" },
    { t: "16:30", l: "SK", p: "Konferenčná miestnosť", type: "ine", txt: "<strong>Krstná náuka</strong>" },
    { t: "18:00", l: "SK", p: FARSKY, type: "omsa", txt: "Za zdravie a Božie požehnanie pre Alžbetu a Václava" },
  ]},
  { date: "2026-12-11", feast: "Sv. Damaza I., pápeža", events: [
    { t: "06:15", l: "SK", p: FARSKY, type: "omsa", txt: "<em>voľný úmysel</em>" },
    { t: "09:00", l: "SK", p: "Kancelária", type: "ine", txt: "<strong>Úradné hodiny</strong>" },
    { t: "16:45", l: "H",  p: FARSKY, type: "omsa", txt: "† Jóba Alajos, neje Erzsébet és a család többi † tagjaiért" },
    { t: "18:00", l: "SK", p: FARSKY, type: "omsa", txt: "† Vojtech Rucz" },
    { t: "18:45", l: "SK", p: FARSKY, type: "ine", txt: "<strong>Katechéza pre birmovancov</strong> · pre mládež" },
  ]},
  { date: "2026-12-12", feast: "Preblahoslavenej Panny Márie Guadalupskej", events: [
    { t: "06:15", l: "SK", p: FARSKY, type: "omsa", txt: "<strong>Birmovanecká rorátna</strong> · † Alexander Kelemen, manželka Mária a rodičia" },
    { t: "14:00", l: "SK", p: "Pastoračné centrum", type: "ine", txt: "<strong>Stretnutie seniorov</strong>" },
    { t: "18:00", l: "SK", p: FARSKY, type: "omsa", txt: "† Juraj Kubla a syn Juraj" },
  ]},
  { date: "2026-12-13", feast: "3. adventná nedeľa (Gaudete)", solemn: true, events: [
    { t: "08:00", l: "SK", p: FARSKY, type: "omsa", txt: "† Zitka Tóthová (2. výr.)" },
    { t: "09:30", l: "SK", p: FARSKY, type: "omsa", txt: "† rodina Hradilová a Sokolová" },
    { t: "11:00", l: "H",  p: FARSKY, type: "omsa", txt: "† szülőkért Csulák Szilveszter és Veronika, Celeng József és Ilona valamint az élő családtagokért" },
    { t: "18:00", l: "SK", p: FARSKY, type: "omsa", txt: "† Ferdinand Galbavý, manželka Mária a rodičia" },
  ]},
];

// Pravidelný program – použije sa, keď WEEK nepokrýva daný deň (odpočet, „Dnes“)
const REGULAR = {
  0: [["08:00","SK"],["09:30","SK"],["11:00","H"],["18:00","SK"]],
  1: [["06:15","SK"],["18:00","SK"]],
  2: [["06:15","SK"],["18:00","SK"]],
  3: [["06:15","SK"],["18:00","SK"]],
  4: [["06:15","SK"],["18:00","SK"]],
  5: [["06:15","SK"],["16:45","H"],["18:00","SK"]],
  6: [["06:15","SK"],["18:00","SK"]],
};

// Úradné hodiny: deň v týždni → [od, do]
const OFFICE = { 1: ["14:30","16:30"], 3: ["14:30","16:30"], 5: ["09:00","12:00"] };

const DAY_NAMES = ["nedeľa","pondelok","utorok","streda","štvrtok","piatok","sobota"];
const DAY_SHORT = ["ne","po","ut","st","št","pi","so"];
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const at = (dateStr, t) => new Date(`${dateStr}T${t}:00`);
const toMin = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const strip = s => String(s || "").replace(/<[^>]+>/g, "");
const esc = s => String(s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- liturgické obdobie → farba akcentu ---------- */
function easterSunday(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, month - 1, day);
}
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

function liturgicalSeason(now = new Date()) {
  const y = now.getFullYear();
  const today = new Date(y, now.getMonth(), now.getDate());
  const xmas = new Date(y, 11, 25);
  const advent1 = addDays(xmas, -((xmas.getDay() || 7) + 21));
  // Krst Krista Pána – nedeľa po 6. januári
  const jan6 = new Date(y, 0, 6);
  const baptism = addDays(jan6, 7 - jan6.getDay() || 7);
  const easter = easterSunday(y);
  const ashWed = addDays(easter, -46);
  const pentecost = addDays(easter, 49);

  if (today >= advent1 && today < xmas) return "advent";
  if (today >= xmas || today <= baptism) return "christmas";
  if (today >= ashWed && today < easter) return "lent";
  if (today >= easter && today <= pentecost) return "easter";
  return "ordinary";
}

const SEASONS = {
  advent:    { name: "Adventné obdobie",       c: "#5b3f7a", soft: "#efe9f5", dot: "#b897dd" },
  christmas: { name: "Vianočné obdobie",       c: "#9a7535", soft: "#f6efe2", dot: "#f6e7c3" },
  lent:      { name: "Pôstne obdobie",         c: "#4f3768", soft: "#ede8f2", dot: "#a98bc9" },
  easter:    { name: "Veľkonočné obdobie",     c: "#a5782a", soft: "#f7efdf", dot: "#fff4d6" },
  ordinary:  { name: "Cezročné obdobie",       c: "#2f6148", soft: "#e6f0ea", dot: "#7cc59b" },
};

function applySeason() {
  const s = SEASONS[liturgicalSeason()];
  const root = document.documentElement.style;
  root.setProperty("--season", s.c);
  root.setProperty("--season-soft", document.documentElement.dataset.theme === "dark" ? "" : s.soft);
  root.setProperty("--season-dot", s.dot);
  $("#seasonPill span").textContent = s.name;
}

/* ---------- udalosti: konkrétny týždeň + pravidelný program ---------- */
function eventsForDate(d) {
  const key = iso(d);
  const day = WEEK.find(x => x.date === key);
  if (day) return day.events.map(e => ({ ...e, start: at(key, e.t), feast: day.feast }));
  return (REGULAR[d.getDay()] || []).map(([t, l]) => ({ t, l, p: FARSKY, type: "omsa", txt: "", start: at(key, t) }));
}

function nextMass(now = new Date()) {
  for (let i = 0; i < 14; i++) {
    const d = addDays(now, i);
    const hit = eventsForDate(d).filter(e => e.type === "omsa" && e.start > now).sort((a, b) => a.start - b.start)[0];
    if (hit) return hit;
  }
  return null;
}

/* ---------- hero: odpočet + dnes ---------- */
let target = null;
function renderNext() {
  const now = new Date();
  target = nextMass(now);
  if (!target) return;
  const d = target.start;
  const sameDay = iso(d) === iso(now);
  const tomorrow = iso(d) === iso(addDays(now, 1));
  const when = sameDay ? "Dnes" : tomorrow ? "Zajtra" : `${DAY_NAMES[d.getDay()][0].toUpperCase() + DAY_NAMES[d.getDay()].slice(1)} ${d.getDate()}. ${d.getMonth()+1}.`;
  $("#nextTitle").textContent = `${when} o ${target.t}`;
  $("#nextMeta").textContent = `${target.p} · ${target.l === "H" ? "v maďarskom jazyku" : "v slovenskom jazyku"}`;

  const list = $("#todayList");
  const today = eventsForDate(now).sort((a, b) => a.start - b.start);
  list.innerHTML = today.length
    ? today.map(e => `<li class="${e.start < now ? "is-past" : ""}"><b>${e.t}</b><span>${e.type === "omsa" ? "Svätá omša" : esc(strip(e.txt))} <small>${e.l === "H" ? "· maď." : ""}</small></span></li>`).join("")
    : "<li>Dnes nie je naplánovaná žiadna udalosť.</li>";
}

function tick() {
  if (!target) return;
  let diff = Math.max(0, target.start - new Date());
  if (diff === 0) { renderNext(); renderDay(activeDay); return; }
  const s = Math.floor(diff / 1000);
  const parts = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
  for (const k in parts) {
    const el = $(`[data-cd="${k}"]`);
    const v = k === "d" ? String(parts[k]) : String(parts[k]).padStart(2, "0");
    if (el.textContent !== v) el.textContent = v;
  }
}

/* ---------- týždenný program ---------- */
let activeDay = null;
let langFilter = "all";

function renderTabs() {
  const todayKey = iso(new Date());
  activeDay = WEEK.some(d => d.date === todayKey) ? todayKey : WEEK[0].date;
  const first = new Date(WEEK[0].date), last = new Date(WEEK.at(-1).date);
  $("#weekRange").textContent = `${first.getDate()}. ${first.getMonth()+1}. – ${last.getDate()}. ${last.getMonth()+1}. ${last.getFullYear()}`;

  $("#dayTabs").innerHTML = WEEK.map(day => {
    const d = new Date(day.date + "T12:00");
    return `<button class="day-tab" role="tab" data-date="${day.date}" aria-selected="false">
      <span class="d-num">${d.getDate()}</span>
      <span class="d-name">${DAY_NAMES[d.getDay()]}</span>
      <span class="d-feast">${esc(day.feast)}</span>
      ${day.date === todayKey ? '<span class="today-badge">dnes</span>' : ""}
    </button>`;
  }).join("");

  $$(".day-tab").forEach(b => b.addEventListener("click", () => renderDay(b.dataset.date)));
}

function renderDay(date) {
  activeDay = date;
  $$(".day-tab").forEach(b => {
    const on = b.dataset.date === date;
    b.classList.toggle("is-active", on);
    b.setAttribute("aria-selected", on);
    // na mobile posunúť vodorovný pás dní tak, aby bol vybraný deň viditeľný
    if (on) { const c = b.parentElement; c.scrollLeft = b.offsetLeft - (c.clientWidth - b.offsetWidth) / 2; }
  });
  const day = WEEK.find(d => d.date === date);
  const d = new Date(date + "T12:00");
  const now = new Date();
  const next = nextMass(now);

  const evs = day.events.filter(e => langFilter === "all" || e.l === langFilter);
  const byPlace = {};
  evs.sort((a, b) => toMin(a.t) - toMin(b.t)).forEach(e => (byPlace[e.p] ||= []).push(e));

  let html = `<div class="panel-head">
    <h3>${DAY_NAMES[d.getDay()]} ${d.getDate()}. ${d.getMonth()+1}.</h3>
    <span class="feast ${day.solemn ? "is-solemn" : ""}">${esc(day.feast)}</span>
  </div>`;

  if (!evs.length) html += `<p class="empty">Pre zvolený filter nie sú v tento deň žiadne udalosti.</p>`;
  let i = 0;
  for (const [place, list] of Object.entries(byPlace)) {
    html += `<p class="place">${place}</p>`;
    html += list.map(e => {
      const start = at(date, e.t);
      const isNext = next && next.start.getTime() === start.getTime() && e.type === "omsa";
      const txt = esc(strip(e.txt));
      const body = e.type === "omsa"
        ? `<strong>Svätá omša</strong> · ${txt || "<em>voľný úmysel</em>"}`
        : `<strong>${txt}</strong>`;
      return `<div class="ev ${start < now ? "is-past" : ""} ${isNext ? "is-next" : ""}" style="animation-delay:${(i++) * 40}ms">
        <span class="ev__time">${e.t}</span>
        <span class="ev__lang ev__lang--${e.l}" title="${e.l === "H" ? "maďarsky" : "slovensky"}">${e.l === "H" ? "HU" : "SK"}</span>
        <span class="ev__text">${body}</span>
      </div>`;
    }).join("");
  }
  $("#dayPanel").innerHTML = html;
}

function initFilters() {
  $$(".filter .chip").forEach(btn => btn.addEventListener("click", () => {
    $$(".filter .chip").forEach(b => b.classList.toggle("is-active", b === btn));
    langFilter = btn.dataset.lang;
    renderDay(activeDay);
  }));
}

/* ---------- kancelária otvorená? ---------- */
function officeStatus() {
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  const today = OFFICE[now.getDay()];
  const open = today && mins >= toMin(today[0]) && mins < toMin(today[1]);
  let text;
  if (open) text = `Kancelária je otvorená do ${today[1]}`;
  else {
    for (let i = 0; i < 8; i++) {
      const d = addDays(now, i), o = OFFICE[d.getDay()];
      if (!o || (i === 0 && mins >= toMin(o[0]))) continue;
      text = `Zatvorené · otvárame ${i === 0 ? "dnes" : i === 1 ? "zajtra" : DAY_NAMES[d.getDay()]} o ${o[0]}`;
      break;
    }
  }
  const el = $("#officeStatus");
  el.classList.toggle("is-open", !!open);
  el.lastElementChild.textContent = text;
  $("#officeStatusMini").textContent = open ? "Kancelária otvorená" : "Adresa a hodiny";
}

/* ---------- služby vo farnosti ---------- */
function initMinistries() {
  const show = g => $$("#ministries .min").forEach(m => (m.hidden = m.dataset.group !== g));
  $$(".ministry-tabs .chip").forEach(btn => btn.addEventListener("click", () => {
    $$(".ministry-tabs .chip").forEach(b => b.classList.toggle("is-active", b === btn));
    show(btn.dataset.group);
  }));
  show("liturgia");
}

/* ---------- navigácia ---------- */
function initNav() {
  const header = $("#header"), nav = $("#nav"), burger = $("#burger");
  const onScroll = () => header.classList.toggle("is-scrolled", scrollY > 10);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  burger.addEventListener("click", () => {
    nav.style.setProperty("--nav-top", header.getBoundingClientRect().bottom + "px");
    const open = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : "";
  });

  $$(".has-mega > .nav__link").forEach(btn => btn.addEventListener("click", e => {
    const item = btn.parentElement;
    const wasOpen = item.classList.contains("is-open");
    $$(".nav__item.is-open").forEach(i => { i.classList.remove("is-open"); i.firstElementChild.setAttribute("aria-expanded", false); });
    if (!wasOpen) { item.classList.add("is-open"); btn.setAttribute("aria-expanded", true); }
    e.stopPropagation();
  }));
  document.addEventListener("click", e => {
    if (!e.target.closest(".nav__item")) $$(".nav__item.is-open").forEach(i => i.classList.remove("is-open"));
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") $$(".nav__item.is-open").forEach(i => i.classList.remove("is-open"));
  });
  // zatvoriť mobilné menu po kliknutí na odkaz
  $$("#nav a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("is-open"); burger.setAttribute("aria-expanded", false); document.body.style.overflow = "";
    $$(".nav__item.is-open").forEach(i => i.classList.remove("is-open"));
  }));
}

/* ---------- tmavý režim ---------- */
function initTheme() {
  const saved = localStorage.getItem("theme");
  const prefersDark = matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.theme = saved || (prefersDark ? "dark" : "light");
  $("#themeToggle").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
    applySeason();
  });
}

/* ---------- IBAN ---------- */
function initIban() {
  $("#copyIban").addEventListener("click", async () => {
    const value = $("#iban").textContent.replace(/\s/g, "");
    try { await navigator.clipboard.writeText(value); $("#copyOk").textContent = "✓ IBAN skopírovaný"; }
    catch { $("#copyOk").textContent = "Označte IBAN a skopírujte ho ručne."; }
    setTimeout(() => ($("#copyOk").textContent = ""), 3000);
  });
}

/* ---------- reveal pri scrollovaní ---------- */
function initReveal() {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach(el => io.observe(el));
}

/* ---------- načítanie programu z data/program.json ---------- */
async function loadProgram() {
  try {
    const res = await fetch(`${PROGRAM_URL}?v=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    if (!Array.isArray(data.days) || !data.days.length) throw new Error("prázdny program");
    WEEK = data.days.filter(d => d.events);
    if (Array.isArray(data.notes) && data.notes.length) renderNotes(data.notes);
    if (data.updated) {
      const u = new Date(data.updated);
      const el = $("#syncInfo");
      el.textContent = `Načítané z farských oznamov · ${u.getDate()}. ${u.getMonth()+1}. o ${String(u.getHours()).padStart(2,"0")}:${String(u.getMinutes()).padStart(2,"0")}`;
      el.hidden = false;
    }
    return true;
  } catch (err) {
    console.info("Program: používam záložné údaje (", err.message || err, ")");
    return false;
  }
}

function noteHtml(n) {
  let text = esc(n.text);
  const hl = esc(n.highlight || "");
  // zvýrazniť len celé slová (nie časť slova)
  if (hl) {
    const i = text.indexOf(hl);
    const before = i > 0 ? text[i - 1] : " ";
    if (i >= 0 && !/\p{L}/u.test(before)) text = text.slice(0, i) + `<strong>${hl}</strong>` + text.slice(i + hl.length);
  }
  const tag = n.group === "pravidelne" ? "Pravidelne" : "Tento týždeň";
  return `<article class="note ${n.group === "pravidelne" ? "note--regular" : ""}"><span class="note__tag">${tag}</span><p>${text}</p></article>`;
}

function renderNotes(notes) {
  const VISIBLE = 4;
  const grid = $(".announce__grid");
  grid.innerHTML = notes.map((n, i) => noteHtml(n).replace("<article", `<article${i >= VISIBLE ? " hidden" : ""}`)).join("");
  const more = $("#notesMore");
  if (notes.length > VISIBLE) {
    more.hidden = false;
    more.textContent = `Zobraziť všetky oznamy (${notes.length})`;
    more.onclick = () => {
      const open = more.dataset.open !== "1";
      $$(".announce__grid .note").forEach((el, i) => (el.hidden = !open && i >= VISIBLE));
      more.dataset.open = open ? "1" : "0";
      more.textContent = open ? "Zobraziť menej" : `Zobraziť všetky oznamy (${notes.length})`;
    };
  }
}

/* ---------- štart ---------- */
initTheme();
applySeason();
initNav();
initFilters();
function renderProgram() {
  renderTabs();
  renderDay(activeDay);
  renderNext();
  tick();
}
renderProgram();                        // hneď so záložnými údajmi
loadProgram().then(ok => ok && renderProgram());  // potom s aktuálnymi z oznamov
setInterval(tick, 1000);
officeStatus();
setInterval(officeStatus, 60000);
initMinistries();
initIban();
initReveal();
$("#year").textContent = new Date().getFullYear();
