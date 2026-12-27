// Versijos užrašas ekrane imamas iš APP_VERSION (duomenys.js) — rodoma tik
// trumpoji dalis (pvz. "V1.18"), be aprašymo skliaustuose.
const watermarkEl = document.getElementById('version-watermark');
watermarkEl.innerText = (typeof APP_VERSION !== 'undefined') ? APP_VERSION.split(' ')[0] : '';
watermarkEl.style.cssText = "position: absolute; bottom: 8px; right: 10px; font-size: 11px; color: #888; font-weight: normal; z-index: 100; pointer-events: none; font-family: sans-serif; opacity: 0.7;";

// V2.05: pardavėjo langas (index.html; ir įrankyje bei CRM rėmelyje). Jame ekrane nekartojama, kas jau matyti kitur (matmenys, kambario
// dydis). Klientų puslapyje ir pasiūlymo peržiūroje (?proposal=) viskas rodoma kaip anksčiau.
const PARDAVEJO_LANGAS = !window.HOUMY_KLIENTO_REZIMAS && !document.documentElement.classList.contains('houmy-proposal');
if (PARDAVEJO_LANGAS) document.documentElement.classList.add('pardavejo-langas');

let isGridOn = true;
function toggleGrid() {
    const ws = document.getElementById('workspace');
    ws.style.backgroundImage = (isGridOn = !isGridOn) ? 'radial-gradient(#d5d5d5 1px, transparent 1px)' : 'none';
}

let dimState = 1; 
function cycleDimensions() {
    dimState = (dimState + 1) % 3;
    const btn = document.getElementById('arrow-toggle-btn');
    const ind = document.getElementById('dim-state-indicator');
    if (dimState === 0) {
        btn.style.background = 'transparent';
        btn.style.borderColor = 'transparent';
        btn.style.filter = 'none';
        ind.innerText = '';
    } else if (dimState === 1) {
        btn.style.background = '#eef5ff';
        btn.style.borderColor = '#b8daff';
        btn.style.filter = 'drop-shadow(0px 0px 2px rgba(0,123,255,0.5))';
        ind.innerText = '1';
    } else if (dimState === 2) {
        btn.style.background = '#cce5ff';
        btn.style.borderColor = '#007bff';
        btn.style.filter = 'drop-shadow(0px 0px 3px rgba(0,123,255,0.8))';
        ind.innerText = '2';
    }
    updateDimensions();
}

let scale = window.innerWidth < 768 ? 0.8 : 1.5; 
const createSVG = (w, h, c) => `<svg width="100%" height="100%" viewBox="0 0 ${w} ${h}" style="position:absolute;overflow:visible;"><g stroke="#222" stroke-width="1.5" fill="#fff">${c}</g></svg>`;
const getPrice = (w, h) => Math.floor((w + h) * 1.8 / 5) * 5;

// Saugiai pašalina HTML iš vartotojo įvesto teksto (apsauga nuo XSS innerHTML laukuose)
// ===== „i" PAAIŠKINIMAI (V1.89) =====
// Ženklas bet kurioje vietoje: infoZenklas('tekstas') arba <button class="info-i" data-info="tekstas">i</button>.
// Tekstas rodomas užvedus pele; paspaudus (telefone, klaviatūra) — lieka, kol paspaudžiama kitur, dar kartą ar Esc.
// V1.90: tas pats burbulas — ir pagalvėlės vietai modulyje (.pagalve-vieta, meniu-breziniai.js pagalvesVietosVaizdas).
function infoZenklas(tekstas) {
    return `<button type="button" class="info-i" aria-label="Paaiškinimas" aria-expanded="false" data-info="${escapeHtml(tekstas)}">i</button>`;
}
(function () {
    let burbulas = null, rodomas = null, prisegtas = false;
    const zenklas = (e) => {
        const z = e.target instanceof Element ? e.target.closest('.info-i, .pagalve-vieta') : null;
        return z && z.matches('.pagalve-vieta') ? z.closest('.pagalve-item').querySelector('.pagalve-vieta') : z; // paveikslėlis ir pavadinimas — vienas ženklas
    };
    const turinys = (z) => (z.classList.contains('info-i') ? escapeHtml(z.dataset.info || '')
        : typeof pagalvesVietosVaizdas === 'function' ? pagalvesVietosVaizdas(z.dataset.vieta) : '');
    const burbule = (e) => !!burbulas && burbulas.contains(e.target);
    function slepti() {
        if (burbulas) burbulas.remove();
        if (rodomas && rodomas.matches('.info-i')) rodomas.setAttribute('aria-expanded', 'false');
        rodomas = null; prisegtas = false;
    }
    function rodyti(z) {
        const html = rodomas === z ? '' : turinys(z);
        if (!html) return;
        slepti();
        if (!burbulas) { burbulas = document.createElement('div'); burbulas.id = 'info-burbulas'; burbulas.setAttribute('role', 'tooltip'); }
        burbulas.innerHTML = html;
        document.body.appendChild(burbulas);
        rodomas = z;
        if (z.matches('.info-i')) z.setAttribute('aria-expanded', 'true');
        // Po ženklu, o jei netelpa — virš jo; šonuose — per 8 px nuo lango krašto
        const kortele = z.closest('.pagalve-item'); // pagalvėlės vieta — kortelės dešinėje, telefone — po ja, kad neuždengtų kiekio mygtukų
        const r = (kortele || z).getBoundingClientRect(), w = burbulas.offsetWidth, h = burbulas.offsetHeight;
        if (kortele && window.innerWidth > 768) {
            burbulas.style.left = Math.min(r.right + 8, window.innerWidth - w - 8) + 'px';
            burbulas.style.top = Math.max(8, Math.min(r.top + r.height / 2 - h / 2, window.innerHeight - h - 8)) + 'px';
            return;
        }
        burbulas.style.left = Math.max(8, Math.min(r.left - 12, window.innerWidth - w - 8)) + 'px';
        burbulas.style.top = (r.bottom + 6 + h <= window.innerHeight - 8 ? r.bottom + 6 : Math.max(8, r.top - h - 6)) + 'px';
    }
    document.addEventListener('mouseover', (e) => {
        const z = zenklas(e);
        if (z) rodyti(z);
        else if (rodomas && !prisegtas && !burbule(e)) slepti();
    });
    document.addEventListener('click', (e) => {
        const z = zenklas(e);
        if (!z) { if (rodomas && !burbule(e)) slepti(); return; }
        e.preventDefault();
        if (rodomas === z && prisegtas) { slepti(); return; }
        rodyti(z);
        prisegtas = rodomas === z;
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && rodomas) { e.stopPropagation(); slepti(); } }, true);
    document.addEventListener('scroll', (e) => { if (rodomas && !burbule(e)) slepti(); }, true);
    window.addEventListener('resize', () => { if (rodomas) slepti(); });
})();

function escapeHtml(str) {
    return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Saugus archyvo nuskaitymas iš localStorage (apsauga nuo sugadintų duomenų)
function getArchive() {
    try {
        return JSON.parse(localStorage.getItem('houmyArchive') || '{}') || {};
    } catch (e) {
        console.error('Sugadinti archyvo duomenys localStorage, naudojamas tuščias archyvas.', e);
        return {};
    }
}

// Normalizuoja archyvo įrašą: palaiko ir seną formatą (masyvas), ir naują ({modules, group})
function getArchiveEntry(archive, name) {
    let raw = archive[name];
    // spalva (V1.90): '' — spalva nepasirinkta, null — įrašas iki V1.90 (spalva nežinoma)
    if (Array.isArray(raw)) return { modules: raw, group: null, kambarys: null, spalva: null, audinys: null };          // senas formatas
    if (raw && Array.isArray(raw.modules)) return { modules: raw.modules, group: raw.group || null, kambarys: raw.kambarys || null, interjeras: raw.interjeras || null,
        spalva: typeof raw.spalva === 'string' ? raw.spalva : null, audinys: typeof raw.audinys === 'string' ? raw.audinys : null }; // audinys — nuo V2.04
    return { modules: [], group: null, kambarys: null, spalva: null, audinys: null };
}

// Audinio grupė įsimenama kartu su darbu (naršyklėje) — tik tam, kad automatiškai į archyvą dedamas ankstesnis darbas turėtų savo
// kainų grupę: atidarant nuorodą laukas jau rodo jos grupę. Perkrovus puslapį grupė, kaip ir iki šiol, pati neatkuriama.
const GRUPES_RAKTAS = atmintiesRaktas('houmyGrupe');
function irasytiGrupe() {
    try { localStorage.setItem(GRUPES_RAKTAS, document.getElementById('fabric-group-select').value || '1'); } catch (e) { /* atmintis neleidžiama */ }
}
function isimintaGrupe() {
    try { const g = localStorage.getItem(GRUPES_RAKTAS); return ['1', '2', '3', '4', '5'].includes(g) ? g : null; } catch (e) { return null; }
}
// V2.04: ir audinys — tam pačiam tikslui (ankstesnio darbo įrašui archyve)
const AUDINIO_RAKTAS = atmintiesRaktas('houmyAudinys');
function isimintasAudinys() {
    try { return (localStorage.getItem(AUDINIO_RAKTAS) || '').slice(0, 300); } catch (e) { return ''; }
}
// Ar archyve (irasas — getArchiveEntry) jau yra visas dabartinis darbas: moduliai, kambarys, kameros ir apdaila, grupė ir spalva.
// Senesniame įraše grupė ar spalva gali būti nežinoma: jei dabar ji žinoma, tas įrašas jos neišsaugotų — projektas kitas.
function tasPatsProjektas(irasas, dabar) {
    const tas = (x, y) => JSON.stringify(x || null) === JSON.stringify(y || null);
    return tas(irasas.modules, dabar.modules) && tas(irasas.kambarys, dabar.kambarys) && interjeroKodas(irasas.interjeras) === interjeroKodas(dabar.interjeras) &&
        (!dabar.group || irasas.group === dabar.group) && (irasas.spalva || '') === (dabar.spalva || '') &&
        (irasas.audinys || '') === (dabar.audinys || '');
}

// Randa laisvą pavadinimą su priesaga, pvz. „26/77" → „26/77 (2)" → „26/77 (3)"
function nextAvailableName(archive, base) {
    if (!archive[base]) return base;
    let n = 2;
    while (archive[`${base} (${n})`]) n++;
    return `${base} (${n})`;
}

// V2.06: du veidrodiniai to paties gaminio brėžiniai (DOVE ENS) turi vieną kainos raktą, kainyne — viena eilutė (be „kainaKaip“)
const kainosRaktas = (k, m) => k + '_' + (m.kainaKaip || m.id);
const kainynoEilutes = (k) => [...rawModels[k].filter(m => !m.kainaKaip), ...pagalviuKatalogas(k)];
const furnitureModels = {};
for(let k in rawModels) {
    furnitureModels[k] = rawModels[k].map(m => {
        let pKey = kainosRaktas(k, m);
        let p = appSettings.customPrices[pKey] !== undefined ? appSettings.customPrices[pKey] : (m.price || getPrice(m.w, m.h));
        let processedMod = { ...m, price: p, svg: createSVG(m.w, m.h, m.svg) };
        if(m.expandable && m.svgExpanded) processedMod.svgExpanded = createSVG(m.expW, m.expH, m.svgExpanded);
        return processedMod;
    });
}

const canvasArea = document.getElementById('canvas-area'), orderList = document.getElementById('order-list'), totalPriceEl = document.getElementById('total-price'), modelSelect = document.getElementById('model-select');
let zIndexCounter = 1, selectedModule = null, historyStack = [];

let isGlobalDragging = false, dragStartX = 0, dragStartY = 0, dragGroup = [], dragInitials = [], draggedModule = null;
let dragPajudejo = false; // ar tempiamas modulis tikrai pajudėjo (tik tada saugoma istorijoje)
let cachedOtherRects = [], initialDraggedRect = null;

let isPanning = false, panStartX = 0, panStartY = 0;
let currentPanX = 0, currentPanY = 0, initialPanX = 0, initialPanY = 0;

function getDisplayName(modData, isMixed) {
    return isMixed ? `${modData.collection.toUpperCase()} ${modData.name}` : modData.name;
}

// Sudėlioja modulius „skaitymo tvarka": iš viršaus į apačią eilutėmis,
// o kiekvienoje eilutėje iš kairės į dešinę. Taip L/U formų vertikalios dalys
// eina teisinga tvarka (viršus -> apačia), o ne pagal įdėjimo eiliškumą.
// Sudėlioja modulius sekant sofos grandinę: nuo kairiojo (o jei lygu – viršutinio)
// laisvo galo iki kito galo. Taip L/U/tiesios sofos skaitomos taip, kaip fiziškai eina
// moduliai. Jei išdėstymas ne paprasta grandinė (šakojasi, atsijungęs, žiedas) –
// grįžtama prie „eilučių" skaitymo (iš viršaus į apačią, kairė -> dešinė).
function orderModulesReadingOrder(mods) {
    let n = mods.length;
    if (n <= 1) return mods.slice();

    // Kiekvieno modulio ribos (įvertinant pasukimą) ir centras.
    let B = mods.map(m => {
        let w = parseFloat(m.style.width) || 0, h = parseFloat(m.style.height) || 0;
        let left = parseFloat(m.style.left) || 0, top = parseFloat(m.style.top) || 0;
        let ang = ((parseFloat(m.dataset.angle) || 0)) * Math.PI / 180;
        let cx = left + w / 2, cy = top + h / 2;
        let hw = Math.abs((w / 2) * Math.cos(ang)) + Math.abs((h / 2) * Math.sin(ang));
        let hh = Math.abs((w / 2) * Math.sin(ang)) + Math.abs((h / 2) * Math.cos(ang));
        return { m: m, cx: cx, cy: cy, left: cx - hw, right: cx + hw, top: cy - hh, bottom: cy + hh, w: hw * 2, h: hh * 2 };
    });

    // Du moduliai – kaimynai, jei jų kraštinės susiliečia (mažas tarpas) IR jie pakankamai
    // persidengia statmena ašimi (kad kampu besiliečiantys nebūtų laikomi kaimynais).
    function adjacent(a, b) {
        if (nuozulnus(a.m) || nuozulnus(b.m)) return moduliaiSujungti(...porosKonturai(a.m, b.m)); // V2.06: kaip baldai skaičiuojami ir CRM
        let ovX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        let ovY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        let hGap = Math.min(Math.abs(a.right - b.left), Math.abs(b.right - a.left));
        if (ovY > 0.25 * Math.min(a.h, b.h) && hGap <= 0.5 * Math.min(a.w, b.w)) return true;
        let vGap = Math.min(Math.abs(a.bottom - b.top), Math.abs(b.bottom - a.top));
        if (ovX > 0.25 * Math.min(a.w, b.w) && vGap <= 0.5 * Math.min(a.h, b.h)) return true;
        return false;
    }

    // Gretimumo grafas
    let adj = B.map(() => []);
    for (let i = 0; i < n; i++)
        for (let j = i + 1; j < n; j++)
            if (adjacent(B[i], B[j])) { adj[i].push(j); adj[j].push(i); }

    // Ar tai paprasta grandinė? (visi laipsniai <= 2, tiksliai 2 galai, viskas sujungta)
    let deg = adj.map(a => a.length);
    let endpoints = [], branched = false;
    for (let i = 0; i < n; i++) {
        if (deg[i] > 2) branched = true;
        if (deg[i] === 1) endpoints.push(i);
    }
    // Jungumo patikra (BFS)
    let seen = new Array(n).fill(false), stack = [0], cnt = 0;
    seen[0] = true;
    while (stack.length) { let x = stack.pop(); cnt++; adj[x].forEach(y => { if (!seen[y]) { seen[y] = true; stack.push(y); } }); }
    let connected = (cnt === n);

    if (!branched && endpoints.length === 2 && connected) {
        // Pradžia – kairiausias galas (jei lygu – viršutinis).
        let start = endpoints.sort((a, b) => (B[a].cx - B[b].cx) || (B[a].cy - B[b].cy))[0];
        let order = [], visited = new Set(), cur = start;
        while (cur !== undefined && !visited.has(cur)) {
            visited.add(cur);
            order.push(cur);
            cur = adj[cur].find(x => !visited.has(x));
        }
        if (order.length === n) return order.map(i => B[i].m);
    }

    // ATSARGINIS variantas: skaitymas eilutėmis (iš viršaus į apačią, kairė -> dešinė).
    let avgH = B.reduce((s, o) => s + o.h, 0) / n;
    let tol = Math.max(20, avgH * 0.5);
    let arr = B.slice().sort((a, b) => a.cy - b.cy);
    let rows = [], row = [arr[0]];
    for (let i = 1; i < arr.length; i++) {
        if (arr[i].cy - arr[i - 1].cy <= tol) row.push(arr[i]);
        else { rows.push(row); row = [arr[i]]; }
    }
    rows.push(row);
    let ordered = [];
    rows.forEach(r => { r.sort((a, b) => a.cx - b.cx); r.forEach(o => ordered.push(o.m)); });
    return ordered;
}

function generateModuleChainText(modules, isMixed) {
    if (!modules || modules.length === 0) return "";
    if (!isMixed) {
        let sorted = orderModulesReadingOrder(modules);
        return sorted.map(m => m.dataset.name).join(' + ');
    } else {
        let collections = {};
        [...modules].forEach(m => {
            let col = m.dataset.collection;
            if (!collections[col]) collections[col] = [];
            collections[col].push(m);
        });
        let chainParts = [];
        for (let col in collections) {
            let sorted = orderModulesReadingOrder(collections[col]);
            chainParts.push(sorted.map(m => `${col.toUpperCase()} ${m.dataset.name}`).join(' + '));
        }
        return chainParts.join('  |  ');
    }
}

// ===== BALDŲ TAISYKLĖ — PRADŽIA (V1.77, 2026-12-04) =====
// TIKSLI houmy-crm lib/baldu-taisykle.js kopija (be „export", be jokių pakeitimų) — PLANAS-2D-VIENAS-BALDAS.md 3a.
// Ta pati taisyklė CRM ir konfigūratoriuje, kad abi programos baldus suskaičiuotų vienodai, nepriklausomai nuo ekrano dydžio.
// Keičiant — keisti abiejose vietose (testai/baldai.test.js tikrina, kad kopija sutampa).
const BALDU_TARPAS_CM = 2;
const BALDU_KONTAKTAS_CM = 10;
const BALDU_PERSIDENGIMAS_CM = 2;
const BALDU_PAKLAIDA_CM = 0.15;

const RAD = Math.PI / 180;

// Suskleista modulio padėtis { l, t }. isskl — [išskleistas plotis, išskleistas gylis] arba null (nežinomi).
// nepatikrinta — išskleistas pasuktas modulis, kurio išskleistų matmenų nežinome (nepasuktam kampas = l, t ir be jų).
function suskleistaPadetis(m, isskl) {
  if (!m.exp) return { l: m.l, t: m.t, nepatikrinta: false };
  const a = (((Number(m.a) || 0) % 360) + 360) % 360;
  if (!isskl) return { l: m.l, t: m.t, nepatikrinta: a !== 0 };
  const [W, H] = isskl;
  const dw = m.w - W; const dh = m.h - H; const r = a * RAD;
  const rx = (dw / 2) * Math.cos(r) - (dh / 2) * Math.sin(r);
  const ry = (dw / 2) * Math.sin(r) + (dh / 2) * Math.cos(r);
  return { l: m.l - dw / 2 + rx, t: m.t - dh / 2 + ry, nepatikrinta: false };
}

// Suskleisto pasukto modulio kampai (cm). forma — tikras kontūras [[x, y], …] nuo modulio kairio viršutinio kampo (iškilusis daugiakampis,
// pvz. 120° kampas DOVE ENS); null — stačiakampis w × h.
function modulioKampai(m, isskl, forma) {
  const p = suskleistaPadetis(m, isskl);
  const r = (Number(m.a) || 0) * RAD; const c = Math.cos(r); const s = Math.sin(r);
  const cx = p.l + m.w / 2; const cy = p.t + m.h / 2;
  const konturas = forma ? forma.map(([x, y]) => [x - m.w / 2, y - m.h / 2])
    : [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [(x * m.w) / 2, (y * m.h) / 2]);
  const kampai = konturas.map(([dx, dy]) => ({ x: cx + dx * c - dy * s, y: cy + dx * s + dy * c }));
  return { kampai, nepatikrinta: p.nepatikrinta };
}

const projekcija = (kampai, ax) => {
  let min = Infinity; let max = -Infinity;
  for (const k of kampai) { const v = k.x * ax.x + k.y * ax.y; if (v < min) min = v; if (v > max) max = v; }
  return { min, max };
};
const asys = (kampai) => kampai.map((k, i) => {
  const kitas = kampai[(i + 1) % kampai.length]; const dx = kitas.x - k.x; const dy = kitas.y - k.y; const ilgis = Math.hypot(dx, dy) || 1;
  return { x: -dy / ilgis, y: dx / ilgis };
});

// Ar du moduliai (jų kampai) priklauso vienam baldui.
function moduliaiSujungti(A, B) {
  // Atskyrimo ašys (abiejų modulių kraštų normalės). Tarpas išilgai ašies: teigiamas — tarpas, neigiamas — persidengimas.
  let geriausia = null;
  for (const ax of [...asys(A), ...asys(B)]) {
    const a = projekcija(A, ax); const b = projekcija(B, ax);
    const tarpas = Math.max(b.min - a.max, a.min - b.max);
    if (!geriausia || tarpas > geriausia.tarpas + 1e-9) geriausia = { tarpas, ax, a, b };
  }
  if (geriausia.tarpas > BALDU_TARPAS_CM + BALDU_PAKLAIDA_CM) return false;
  if (geriausia.tarpas < -(BALDU_PERSIDENGIMAS_CM + BALDU_PAKLAIDA_CM)) return true;
  // Suglausti (ar vos persidengę): bendro krašto ilgis išilgai krašto. Imami kiekvieno modulio kampai prie kito modulio pusės —
  // kraštu atsisukusiam — du kampai (visas kraštas), kampu — vienas (ilgis 0).
  const { ax, a, b } = geriausia;
  const Akraste = b.min - a.max >= a.min - b.max ? a.max : a.min;
  const Bkraste = b.min - a.max >= a.min - b.max ? b.min : b.max;
  const liest = { x: -ax.y, y: ax.x };
  const intervalas = (kampai, kraste) => {
    const v = kampai.filter((k) => Math.abs(k.x * ax.x + k.y * ax.y - kraste) <= BALDU_TARPAS_CM + BALDU_PAKLAIDA_CM).map((k) => k.x * liest.x + k.y * liest.y);
    return { min: Math.min(...v), max: Math.max(...v) };
  };
  const ia = intervalas(A, Akraste); const ib = intervalas(B, Bkraste);
  return Math.min(ia.max, ib.max) - Math.max(ia.min, ib.min) >= BALDU_KONTAKTAS_CM - BALDU_PAKLAIDA_CM;
}

// Ar modulis pasuktas ne stačiu kampu (DOVE ENS, MUTO staliukas STKS).
const pasuktasKampu = (m) => (Number(m?.a) || 0) % 90 !== 0;

// moduliai: [{ w, h, l, t, a, c, exp, ... }]; isskleisti(m) → [išskleistas plotis, gylis] arba null; forma(m) → kontūras (žr. modulioKampai) arba null;
// forma(m, true) → kontūras lyginant su kampu pasuktu tos pačios kolekcijos moduliu (MUTO): du statūs moduliai visada lyginami kaip stačiakampiai.
// Grąžina { grupes: [[modulių indeksai]], nepatikrinta: [modulių indeksai], matmenys: [{ plotis, gylis }] — kiekvieno baldo, suskleisto }.
// Grupės — pagal viršutinį kairįjį kampą (kaip konfigūratoriaus „Baldo N išmatavimai").
function baldai(moduliai, isskleisti = () => null, forma = () => null) {
  const sar = Array.isArray(moduliai) ? moduliai : [];
  const kampai = sar.map((m) => modulioKampai(m, isskleisti(m), forma(m)));
  const priePasukto = sar.map((m) => modulioKampai(m, isskleisti(m), forma(m, true)));
  const sujungti = (i, k) => {
    const x = sar[i].c === sar[k].c && (pasuktasKampu(sar[i]) || pasuktasKampu(sar[k])) ? priePasukto : kampai;
    return moduliaiSujungti(x[i].kampai, x[k].kampai);
  };
  const aplankyta = new Set(); const grupes = [];
  for (let i = 0; i < sar.length; i++) {
    if (aplankyta.has(i)) continue;
    const g = [i]; aplankyta.add(i);
    for (let j = 0; j < g.length; j++) {
      for (let k = 0; k < sar.length; k++) {
        if (!aplankyta.has(k) && sujungti(g[j], k)) { aplankyta.add(k); g.push(k); }
      }
    }
    grupes.push(g.sort((x, y) => x - y));
  }
  const ribos = (g) => {
    const visi = g.flatMap((i) => kampai[i].kampai);
    const xs = visi.map((k) => k.x); const ys = visi.map((k) => k.y);
    return { minX: Math.min(...xs), minY: Math.min(...ys), maxX: Math.max(...xs), maxY: Math.max(...ys) };
  };
  const su = grupes.map((g) => ({ g, r: ribos(g) })).sort((p, q) => (p.r.minX + p.r.minY) - (q.r.minX + q.r.minY));
  return {
    grupes: su.map((x) => x.g),
    nepatikrinta: sar.map((_, i) => i).filter((i) => kampai[i].nepatikrinta),
    matmenys: su.map(({ r }) => ({ plotis: Math.round(r.maxX - r.minX), gylis: Math.round(r.maxY - r.minY) })),
  };
}
// ===== BALDŲ TAISYKLĖ — PABAIGA =====

// V1.77: darbo lauko moduliai centimetrais — TIE PATYS objektai, kurie siunčiami į CRM (crm-rezimas.js „moduliai"):
// l, t — nepasukto modulio kairysis viršutinis kampas, suapvalintas iki 0,1 cm; w, h — suskleisti matmenys; a — 0–359°.
// Iš jų skaičiuojami baldai (be ekrano taškų), todėl rezultatas nepriklauso nuo ekrano dydžio ir sutampa su CRM.
function moduliuDuomenysCm(modules) {
    return modules.map(m => ({
        id: m.dataset.id, n: m.dataset.name, c: m.dataset.collection,
        w: parseFloat(m.dataset.w), h: parseFloat(m.dataset.h),
        l: Math.round((parseFloat(m.style.left) || 0) / scale * 10) / 10,
        t: Math.round((parseFloat(m.style.top) || 0) / scale * 10) / 10,
        a: (((parseInt(m.dataset.angle) || 0) % 360) + 360) % 360,
        exp: m.dataset.isExpanded === 'true', j: m.dataset.jungtys || ''
    }));
}

// Išskleisto modulio (sofa-lova) išskleisti matmenys [plotis, gylis] iš duomenys.js; neišskleidžiamam — null.
function isskleistiMatmenys(m) {
    const d = (rawModels[m.c] || []).find(x => x.id === m.id);
    return d && d.expandable && d.expW && d.expH ? [d.expW, d.expH] : null;
}

// V2.06: tikras modulio kontūras (duomenys.js „forma“) — tik ne stačiakampiams moduliams (DOVE ENS, 120° kampas); kitiems — null.
// V2.07: „formaKampu“ (MUTO) — tikras kontūras kampu sudėtam baldui: galioja pasuktam moduliui ir jį lyginant su tos pačios kolekcijos moduliu
// (priePasukto). Du statūs moduliai lyginami ir matuojami kaip anksčiau — seni išdėstymai nesikeičia, kad ir kas dar stovėtų lauke.
const modulioIrasas = (m) => (rawModels[m.c] || []).find(x => x.id === m.id);
function modulioForma(m, priePasukto = false) { const d = modulioIrasas(m); return d?.forma || ((priePasukto || pasuktasKampu(m)) && d?.formaKampu) || null; }

// Modulis nuožulnus, kai pasuktas ne stačiu kampu arba turi savo kontūrą. Kol abu lyginami moduliai įprasti, persidengimas, grupės ir
// skaitymo tvarka skaičiuojami kaip iki šiol — pagal stačiakampius; nuožulniam — pagal tikrus kontūrus.
const elementoIrasas = (el) => ({ c: el.dataset.collection, id: el.dataset.id, a: parseInt(el.dataset.angle) || 0 });
const nuozulnus = (el) => pasuktasKampu(elementoIrasas(el)) || !!modulioForma(elementoIrasas(el));
function elementoKonturas(el, priePasukto) { // cm; išskleisto modulio — išskleisto dydžio
    const cm = (v) => (parseFloat(v) || 0) / scale;
    return modulioKampai({ w: cm(el.style.width), h: cm(el.style.height), l: cm(el.style.left), t: cm(el.style.top), a: parseInt(el.dataset.angle) || 0 },
        null, modulioForma(elementoIrasas(el), priePasukto)).kampai;
}
// Dviejų modulių kontūrai palyginti tarpusavyje — kaip bendroje baldų taisyklėje (baldai)
function porosKonturai(a, b) {
    const x = elementoIrasas(a), y = elementoIrasas(b), priePasukto = x.c === y.c && (pasuktasKampu(x) || pasuktasKampu(y));
    return [elementoKonturas(a, priePasukto), elementoKonturas(b, priePasukto)];
}
// Tarpas tarp dviejų kontūrų cm; neigiamas — tiek persidengia
function konturuTarpas(A, B) {
    return Math.max(...[...asys(A), ...asys(B)].map(ax => { const a = projekcija(A, ax), b = projekcija(B, ax); return Math.max(b.min - a.max, a.min - b.max); }));
}
const tikraiArti = (a, b, riba) => (!nuozulnus(a) && !nuozulnus(b)) || konturuTarpas(...porosKonturai(a, b)) <= riba;

// Baldai darbo lauke pagal bendrą taisyklę (žr. aukščiau). Grąžina:
//   grupes — modulių elementai pagal baldus; indeksai — tų pačių modulių numeriai „moduliai" sąraše;
//   matmenys — kiekvieno baldo suskleisti matmenys cm; moduliai — moduliuDuomenysCm.
// Tvarka — pagal viršutinį kairįjį kampą, kaip „Baldo N išmatavimai" (tie patys numeriai).
function balduSkaiciavimas(modules) {
    const moduliai = moduliuDuomenysCm(modules);
    const b = baldai(moduliai, isskleistiMatmenys, modulioForma);
    return { grupes: b.grupes.map(g => g.map(i => modules[i])), indeksai: b.grupes, matmenys: b.matmenys, moduliai };
}
function grupuotiBaldus(modules) { return balduSkaiciavimas(modules).grupes; }

// Specifikacija pagal baldus: [{ nr, kolekcijos, w, h, seka }]. Matmenys — kaip „Baldo N išmatavimai" (suskleisti).
// Jei viename balde kelių kolekcijų moduliai — prie jų rašoma kolekcija.
function specifikacijaPagalBaldus(modules) {
    if (!modules || !modules.length) return [];
    const b = balduSkaiciavimas(modules);
    return b.grupes.map((g, i) => {
        const kolekcijos = Array.from(new Set(g.map(m => m.dataset.collection.toUpperCase())));
        const misrus = kolekcijos.length > 1;
        const seka = orderModulesReadingOrder(g).map(m => (misrus ? m.dataset.collection.toUpperCase() + ' ' : '') + m.dataset.name).join(' + ');
        return { nr: i + 1, kolekcijos, w: b.matmenys[i].plotis, h: b.matmenys[i].gylis, seka };
    });
}

// Specifikacijos tekstas: šoninei juostai ir komerciniam pasiūlymui (lietuviškai),
// gamybos brėžiniui (angliškai — šablone jau yra „Specification (L➔R):", kolekcija ir matmenys).
// V1.79: pasirinktos pagalvėlės — atskira eilutė gale („Pagalvėlės: P1 + 2× P2 + volelis"; angliškai — gamintojo pavadinimai).
function specifikacijosTekstas(modules, angliskai) {
    const b = specifikacijaPagalBaldus(modules);
    const pagalves = [pagalviuTekstas(angliskai, kolekcijuSkaicius(modules) > 1), kojuTekstas(angliskai)].filter(Boolean).join('\n'); // V1.90: ir kojelės
    let tekstas = '';
    const antraste = x => `${x.kolekcijos.join(' + ')} · ${x.w} × ${x.h} cm`;
    if (!b.length) tekstas = '';
    else if (angliskai) tekstas = b.length === 1 ? b[0].seka : '\n' + b.map(x => `Item ${x.nr} · ${antraste(x)}\n${x.seka}`).join('\n\n');
    else tekstas = b.length === 1 ? `Specifikacija · ${antraste(b[0])}\n${b[0].seka}`
        : 'Specifikacija:\n\n' + b.map(x => `${x.nr} baldas · ${antraste(x)}\n${x.seka}`).join('\n\n');
    if (!pagalves) return tekstas;
    if (!tekstas) return pagalves;
    return tekstas + (b.length > 1 ? '\n\n' : '\n') + pagalves;
}

// V2.05: specifikacija pardavėjo ekrane (šoninė juosta) — be matmenų, jie prie matmenų linijų: „Specifikacija: B L + E1,5“, keli baldai —
// „1 baldas: …“; kolekcija — tik kai jų kelios. Grąžina [{ p: pavadinimas, t: tekstas }]. Dokumentams — specifikacijosTekstas().
function specifikacijaEkranui(modules) {
    const b = specifikacijaPagalBaldus(modules), kelios = new Set(b.flatMap(x => x.kolekcijos)).size > 1;
    const eil = b.length === 1 ? [{ p: 'Specifikacija', t: b[0].seka }]
        : b.map(x => ({ p: `${x.nr} baldas${kelios ? ' · ' + x.kolekcijos.join(' + ') : ''}`, t: x.seka }));
    [pagalviuTekstas(false, kolekcijuSkaicius(modules) > 1), kojuTekstas(false)].filter(Boolean).forEach(t => {
        const i = t.indexOf(': ');
        eil.push({ p: t.slice(0, i), t: t.slice(i + 2) });
    });
    return eil;
}

function updateLabels() {
    const modules = Array.from(document.querySelectorAll('.canvas-module'));
    const isMixed = new Set(modules.map(m => m.dataset.collection)).size > 1;
    modules.forEach(m => {
        const label = m.querySelector('.label');
        if(!label) return;
        const modBase = rawModels[m.dataset.collection]?.find(x => x.id === m.dataset.id);
        let expIcon = modBase && modBase.expandable ? ' <b style="color:#007bff; font-size:14px;">⇕</b>' : '';
        label.innerHTML = `${escapeHtml(getDisplayName({collection: m.dataset.collection, name: m.dataset.name}, isMixed))}${expIcon}<br><span class="dim-text">${modBase?.dim || (m.dataset.w + "x" + m.dataset.h)}</span>`;
    });
}

// Modulio arba (V1.79) pagalvėlės kaina pasirinktai audinio grupei — ta pati taisyklė ir tie patys kainų raktai (kolekcija_id).
// V2.13: grupe — neprivaloma (CRM gauna kainas visoms grupėms, kad pakeitus audinį kaina persiskaičiuotų pati); be jos — pasirinkta grupė, kaip anksčiau.
function getModulePrice(collectionKey, moduleId, grupe) {
    let modBase = rawModels[collectionKey]?.find(m => m.id === moduleId) || pagalvesIrasas(collectionKey, moduleId);
    if (!modBase) return 0;
    
    let group = Number.isInteger(grupe) && grupe >= 1 ? grupe : (parseInt(document.getElementById('fabric-group-select').value) || 1);
    let pKey = kainosRaktas(collectionKey, modBase);
    let specificGroupKey = group === 1 ? pKey : pKey + '_gr' + group;
    
    if (appSettings.customPrices[specificGroupKey] !== undefined) {
        return appSettings.customPrices[specificGroupKey];
    }
    
    let basePrice = appSettings.customPrices[pKey] !== undefined ? appSettings.customPrices[pKey] : (modBase.price || getPrice(modBase.w, modBase.h));
    let surcharge = modBase.prices && group > 1 ? (modBase.prices['gr' + group] || 0) : 0;
    
    return basePrice + surcharge;
}

// ===== PAGALVĖLĖS (V1.79) =====
// Atskiros pagalvėlės (duomenys.js rawPagalves) ant brėžinio nededamos: jos tik sąmatoje, kainoje, specifikacijoje,
// PDF, pasiūlyme ir CRM; matmenims, baldų skaičiavimui ir persidengimo patikrai įtakos neturi.
// Kiekiai — pagalviuKiekiai { 'lazy:p1': 2 }. Būsenoje (saveState, „Atšaukti", archyvas, pasiūlymai, nuorodos) kiekviena
// pagalvėlė — atskiras įrašas { id, n, p, c } BE padėties, po modulių: tinka esamos duomenų bazės taisyklės, o restoreState
// jų nepiešia. Seni išdėstymai, kuriuose LAZY pagalvėlės (p1 … walek) stovėjo brėžinyje, atkuriant tampa kiekiais.
var pagalviuKiekiai = {};
const PAGALVIU_RIBA = 50; // daugiausia vienos rūšies

function pagalviuKatalogas(c) {
    return (typeof rawPagalves !== 'undefined' && Object.prototype.hasOwnProperty.call(rawPagalves, c)) ? rawPagalves[c] : [];
}
function pagalvesIrasas(c, id) {
    return pagalviuKatalogas(c).find(p => p.id === id) || null;
}
// V1.82: viso piešinio dydis (cm) — gali būti didesnis už matmenis (IWC: priekis + storis, P4 — ir šonas);
// x, y — kur piešinyje prasideda priekinis vaizdas (w × h). Žr. duomenys.js (bw, bh, bx, by).
function pagalvesPiesinys(p) {
    return { w: p.bw || p.w, h: p.bh || p.h, x: p.bx || 0, y: p.by || 0 };
}
// V1.83: tik priekinis vaizdas (p.svg) — pagalvėlių eilei brėžinyje: viena pagalvėlė = vienas piešinys. Jis yra viso
// piešinio kairiajame viršutiniame kampe; pw — kai platesnis už pagalvėlę (P4: kyšantis volelis). Be kitų vaizdų — visas piešinys.
function pagalvesPriekis(p) {
    if (!p.vaizdai) return pagalvesPiesinys(p);
    const x = p.bx || 0, y = p.by || 0;
    return { w: p.pw || x + p.w, h: y + p.h, x, y };
}
// Pasirinktos pagalvėlės: [{ c, id, kiekis, irasas }] — kolekcijų ir katalogo tvarka (visur vienoda).
function pagalviuSarasas() {
    const sar = [];
    if (typeof rawPagalves === 'undefined') return sar;
    Object.keys(rawPagalves).forEach(c => rawPagalves[c].forEach(p => {
        const kiekis = pagalviuKiekiai[c + ':' + p.id] || 0;
        if (kiekis > 0) sar.push({ c, id: p.id, kiekis, irasas: p });
    }));
    return sar;
}
// Kiek skirtingų kolekcijų lauke ir tarp pagalvėlių (2+ — pavadinimuose rašoma kolekcija).
function kolekcijuSkaicius(modules) {
    return new Set([...modules.map(m => m.dataset.collection), ...pagalviuSarasas().map(x => x.c)]).size;
}
// Būsenos įrašai (dedami po modulių): kiekviena pagalvėlė — atskiras { id, n, p, c }.
function pagalviuBusena() {
    const sar = [];
    pagalviuSarasas().forEach(x => { for (let i = 0; i < x.kiekis; i++) sar.push({ id: x.id, n: x.irasas.name, p: String(x.irasas.price), c: x.c }); });
    return sar;
}
// Kiekiai iš būsenos (modulių sąrašo): pagalvėlių įrašai suskaičiuojami, kiti praleidžiami.
function nustatytiPagalves(data) {
    pagalviuKiekiai = {};
    (Array.isArray(data) ? data : []).forEach(d => {
        if (!d || !pagalvesIrasas(String(d.c), String(d.id))) return;
        const r = d.c + ':' + d.id;
        pagalviuKiekiai[r] = Math.min(PAGALVIU_RIBA, (pagalviuKiekiai[r] || 0) + 1);
    });
    atnaujintiPagalviuMeniu();
}
// ===== DIZY KOJELĖS (V1.90) =====
// Pasirinkimas priklauso DERINIUI, ne naršyklei (V1.89 — naršyklei: likdavo kitam klientui ir dingdavo archyve bei nuorodose).
// Būsenoje — atskiras įrašas { id, n, c } be padėties po modulių, kaip pagalvėlės: todėl keliauja visur kartu su deriniu (atmintis,
// „Atšaukti", archyvas, nuorodos, 📤, pasiūlymai), tinka esamos duomenų bazės taisyklės, o senesnės versijos jį tiesiog praleidžia.
// '' — nepasirinkta: 3D vaizde šviesios, specifikacijoje ir PDF neminima (kaip iki šiol).
const DIZY_KOJU_IRASAI = { sviesios: 'kojos_sviesios', juodos: 'kojos_juodos' };
const DIZY_KOJU_VARDAI = { sviesios: ['šviesios', 'light'], juodos: ['juodos', 'black'] };
var dizyKojuSpalva = '';
const yraDizy = () => !!document.querySelector('.canvas-module[data-collection="dizy"]');
const dizyKojosPasirinktos = () => (dizyKojuSpalva && yraDizy() ? dizyKojuSpalva : '');
function kojuBusena() {
    const k = dizyKojosPasirinktos();
    return k ? [{ id: DIZY_KOJU_IRASAI[k], n: 'DIZY kojelės: ' + DIZY_KOJU_VARDAI[k][0], c: 'dizy' }] : [];
}
function nustatytiKojas(data) {
    const id = (Array.isArray(data) ? data : []).filter(d => d && d.c === 'dizy').map(d => String(d.id));
    dizyKojuSpalva = Object.keys(DIZY_KOJU_IRASAI).find(k => id.includes(DIZY_KOJU_IRASAI[k])) || '';
}
// Pasirinkimas 3D ir pasiūlymo languose (dizyKojos('juodos')); be argumento — kokias rodyti 3D vaizde.
function dizyKojos(nauja) {
    if (nauja !== undefined) {
        const k = DIZY_KOJU_IRASAI[nauja] ? nauja : '';
        if (k !== dizyKojuSpalva) { dizyKojuSpalva = k; saveState(); }
    }
    return dizyKojuSpalva === 'juodos' ? 'juodos' : 'sviesios';
}
// Eilutė specifikacijai (PDF, gamybos brėžinys, šoninė juosta) — tik pasirinkus.
function kojuTekstas(angliskai) {
    const k = dizyKojosPasirinktos();
    return k ? (angliskai ? 'DIZY legs: ' : 'DIZY kojelės: ') + DIZY_KOJU_VARDAI[k][angliskai ? 1 : 0] : '';
}
try { localStorage.removeItem('houmyDizyKojos'); } catch (e) { /* V1.89 naršyklės pasirinkimas — nebenaudojamas */ }

// „− / +" meniu: keičia kiekį ir įrašo būseną (sąmata, „Atšaukti", naršyklės atmintis).
function keistiPagalve(c, id, pokytis) {
    if (!pagalvesIrasas(c, id)) return;
    const r = c + ':' + id;
    const kiekis = Math.max(0, Math.min(PAGALVIU_RIBA, (pagalviuKiekiai[r] || 0) + pokytis));
    if (kiekis) pagalviuKiekiai[r] = kiekis; else delete pagalviuKiekiai[r];
    saveState();
    atnaujintiPagalviuMeniu();
}
// Pagalvėlių eilutė specifikacijai. misrus — prie pavadinimo rašoma kolekcija.
function pagalviuTekstas(angliskai, misrus) {
    const sar = pagalviuSarasas();
    if (!sar.length) return '';
    return (angliskai ? 'Cushions: ' : 'Pagalvėlės: ') + sar.map(x => (x.kiekis > 1 ? x.kiekis + '× ' : '')
        + (misrus ? x.c.toUpperCase() + ' ' : '') + (angliskai ? x.irasas.gamykla : x.irasas.trumpas)).join(' + ');
}
// Šoninis meniu (modulių sąrašo gale): pasirinktos kolekcijos pagalvėlės su „− kiekis +".
// Kur pagalvėlės jau įeina į modulius (visos kolekcijos, išskyrus LAZY) — „Papildomos pagalvėlės": nuo V1.89 išskleidžiama
// skiltis (iš pradžių suskleista, pakeitus kolekciją — vėl), paaiškinimas — po „i". Kliento puslapyje — kaip iki šiol.
let pagalvesIsskleistos = ''; // kolekcija, kurios papildomos pagalvėlės dabar išskleistos
function pagalviuMeniu(modelKey) {
    const list = document.getElementById('module-list');
    const katalogas = pagalviuKatalogas(modelKey);
    if (!list || !katalogas.length) return;
    const atskirai = typeof PAGALVES_ATSKIRAI !== 'undefined' && PAGALVES_ATSKIRAI.includes(modelKey);
    const antraste = document.createElement('div');
    antraste.className = 'pagalves-antraste';
    const paaiskinimas = 'Su moduliais esančios pagalvėlės jau įskaičiuotos į jų kainą.';
    let vieta = list; // kur dedamos pagalvėlių eilutės
    if (atskirai) antraste.innerHTML = 'Pagalvėlės';
    else if (window.HOUMY_KLIENTO_REZIMAS) antraste.innerHTML = `Papildomos pagalvėlės<small>${paaiskinimas}</small>`;
    else {
        antraste.classList.add('isskleidziama');
        antraste.innerHTML = '<button type="button" class="pagalves-mygtukas">Papildomos pagalvėlės<span class="pagalves-viso"></span></button>' + infoZenklas(paaiskinimas);
        vieta = document.createElement('div');
        vieta.className = 'pagalves-sarasas';
        const mygtukas = antraste.querySelector('.pagalves-mygtukas');
        if (pagalvesIsskleistos !== modelKey) pagalvesIsskleistos = '';
        const rodyti = () => {
            mygtukas.setAttribute('aria-expanded', String(pagalvesIsskleistos === modelKey));
            vieta.classList.toggle('suskleista', pagalvesIsskleistos !== modelKey);
        };
        mygtukas.onclick = () => {
            pagalvesIsskleistos = pagalvesIsskleistos === modelKey ? '' : modelKey;
            rodyti();
            if (pagalvesIsskleistos) antraste.scrollIntoView({ block: 'start', inline: 'start', behavior: 'smooth' });
        };
        rodyti();
    }
    list.appendChild(antraste);
    if (vieta !== list) list.appendChild(vieta);
    katalogas.forEach(p => {
        const el = document.createElement('div');
        el.className = 'pagalve-item';
        el.dataset.c = modelKey; el.dataset.id = p.id;
        // V1.80: su brėžinuku (LAZY) — kortelė kaip modulio: piešinys (įdeda meniu-breziniai.js), pavadinimas, matmenys, kaina.
        el.innerHTML = p.svg
            ? `<div class="pagalve-brezinys"></div><span class="pagalve-vardas">${escapeHtml(p.trumpas.charAt(0).toUpperCase() + p.trumpas.slice(1))}`
                + `<small>${escapeHtml(matmenuTekstas(p))} cm</small><span class="menu-price">${getModulePrice(modelKey, p.id)}€</span></span>`
            : `<span class="pagalve-vardas">${escapeHtml(p.name)} <span class="menu-price">${getModulePrice(modelKey, p.id)}€</span></span>`;
        if (p.svg) el.classList.add('pagalve-kortele');
        el.innerHTML += `<span class="pagalve-kiekis"><button type="button" class="pagalve-mazinti" title="Mažiau">−</button><b>0</b>`
            + `<button type="button" class="pagalve-didinti" title="Daugiau">+</button></span>`;
        el.querySelector('.pagalve-mazinti').onclick = () => keistiPagalve(modelKey, p.id, -1);
        el.querySelector('.pagalve-didinti').onclick = () => keistiPagalve(modelKey, p.id, 1);
        vieta.appendChild(el);
    });
    atnaujintiPagalviuMeniu();
}
function atnaujintiPagalviuMeniu() {
    let viso = 0;
    document.querySelectorAll('#module-list .pagalve-item').forEach(el => {
        const kiekis = pagalviuKiekiai[el.dataset.c + ':' + el.dataset.id] || 0;
        viso += kiekis;
        el.querySelector('.pagalve-kiekis b').textContent = kiekis;
        el.classList.toggle('pasirinkta', kiekis > 0);
        el.querySelector('.pagalve-mazinti').disabled = kiekis === 0;
    });
    const zyma = document.querySelector('#module-list .pagalves-viso');
    if (zyma) zyma.textContent = viso || ''; // pasirinktų kiekis matomas ir suskleidus
    piestiPagalviuEile(); // V1.80: ir brėžinyje
}

// V1.80: PAGALVĖLIŲ EILĖ BRĖŽINYJE — tik vaizdas. Pagalvėlės su brėžinuku (LAZY, DREAM volelis) sudėliojamos eile,
// tuo pačiu masteliu, kiekviena atskirai; netelpa į nustatytą plotį — kita eilė. Tai ne .canvas-module, todėl
// neįeina į matmenis, baldų skaičiavimą, seką, persidengimų patikras ir būseną.
// V1.81: eilė ATSIETA nuo modulių — turi savo vietą (pagalviuEilesVieta, cm). Po baldu ji padedama automatiškai tik
// atsiradus (pirma pagalvėlė, naujas išdėstymas, „Išvalyti viską"; padėta tuščiame lauke — vėl, kai atsiranda baldų).
// Tempiant modulius eilė nejuda (iki V1.81 lygiavosi su kairiausiu moduliu, todėl „prilipdavo" prie atitraukto
// porankio); ją galima pastumti pačią (visą eilę). Nuotraukoms (PDF, gamybos brėžinys, CRM) pastumiama kartu su baldais.
// Pridėtas modulis uždengė automatiškai padėtą (vartotojo nestumtą) eilę — ji vėl padedama po baldu.
// cm: tarpas nuo baldo iki eilės linijos, tarp pagalvėlių; eilė gali būti iki 50 % platesnė už baldą (V1.83; iki tol — 10 %,
// ir eilė per greitai lūždavo į kelias), bet ne siauresnė nei minPlotis × plociau (kad pagalvėlės, pridėtos prie pirmo
// modulio, nesirikiuotų į stulpelį), paskui — nauja eilė; antraštė (užrašas „Pagalvėlės") — px.
const PAGALVIU_EILE = { tarpasNuoBaldo: 60, tarpas: 6, plociau: 1.5, minPlotis: 300, antraste: 24 };
// { x, y, plotis } cm — eilės linijos kairysis galas ir ilgis (baldo plotis, kai eilė buvo padėta);
// beBaldu — padėta, kai baldų nebuvo (atsiradus baldams padedama iš naujo); rankine — vartotojas ją pastūmė.
// null — padėti automatiškai.
let pagalviuEilesVieta = null;
let pagalviuEilesTempimas = null; // { x, y, vieta } — tempiant eilę pele / pirštu
function pagalviuEilesVienetai() {
    if (!pagalviuKiekiai) return []; // dar neįsikėlė
    const vienetai = [];
    pagalviuSarasas().forEach(x => { if (x.irasas.svg) for (let i = 0; i < x.kiekis; i++) vienetai.push(x); });
    return vienetai;
}
// Automatinė vieta: po visais baldais, lygiai su jų kairiuoju kraštu; baldų nėra — darbo lauko pradžioje.
function pagalviuEilesAutoVieta() {
    const r = baldoRibosCm();
    if (!r) return { x: 0, y: 0, plotis: 300, beBaldu: true };
    return { x: r.minX, y: r.maxY + PAGALVIU_EILE.tarpasNuoBaldo, plotis: r.maxX - r.minX, beBaldu: false };
}
function pagalviuEilesIsdestymas() {
    const vienetai = pagalviuEilesVienetai();
    if (!vienetai.length) return null;
    let vieta = pagalviuEilesVieta;
    if (!vieta || (vieta.beBaldu && document.querySelector('.canvas-module'))) vieta = pagalviuEilesAutoVieta();
    const tarpas = PAGALVIU_EILE.tarpas * scale;
    const riba = Math.max(Math.max(vieta.plotis, PAGALVIU_EILE.minPlotis) * PAGALVIU_EILE.plociau * scale, ...vienetai.map(v => pagalvesPriekis(v.irasas).w * scale));
    let x = 0, y = 0, eilesAukstis = 0, desine = vieta.plotis * scale;
    const daiktai = vienetai.map(v => {
        const pp = pagalvesPriekis(v.irasas), w = pp.w * scale, h = pp.h * scale; // V1.83: tik priekinis vaizdas
        if (x > 0 && x + w > riba + 0.5) { x = 0; y += eilesAukstis + tarpas; eilesAukstis = 0; }
        const d = { v, x, y, w, h };
        x += w + tarpas; eilesAukstis = Math.max(eilesAukstis, h); desine = Math.max(desine, d.x + w);
        return d;
    });
    const kaire = vieta.x * scale, linijaY = vieta.y * scale, aukstis = PAGALVIU_EILE.antraste + y + eilesAukstis;
    return { vieta, kaire, linijaY, plotis: desine, aukstis, daiktai,
        ribos: { minX: kaire, minY: linijaY, maxX: kaire + desine, maxY: linijaY + aukstis } };
}
// Eilės ribos (px) nuotraukoms ir centravimui — kaip kambarioRibosPx(); nėra pagalvėlių su brėžinuku — null.
function pagalviuEilesRibosPx() {
    const e = pagalviuEilesIsdestymas();
    return e ? e.ribos : null;
}
function piestiPagalviuEile() {
    const lauk = document.getElementById('canvas-area');
    let el = document.getElementById('pagalviu-eile');
    const e = lauk ? pagalviuEilesIsdestymas() : null;
    if (!e) { if (el) el.remove(); if (lauk) pagalviuEilesVieta = null; return; } // kitą kartą — vėl po baldu
    pagalviuEilesVieta = e.vieta; // nuo šiol eilė stovi savo vietoje (moduliai jos nebetampo)
    if (!el || el.parentNode !== lauk) {
        if (el) el.remove();
        el = document.createElement('div');
        el.id = 'pagalviu-eile';
        el.title = 'Pagalvėles galima pastumti';
        el.addEventListener('mousedown', pradetiTemptiPagalviuEile);
        el.addEventListener('touchstart', pradetiTemptiPagalviuEile, { passive: false });
        lauk.appendChild(el);
    }
    el.style.left = e.kaire + 'px'; el.style.top = e.linijaY + 'px';
    el.style.width = e.plotis + 'px'; el.style.height = e.aukstis + 'px';
    const raktas = JSON.stringify([scale, e.daiktai.map(d => [d.v.c, d.v.id, d.x, d.y])]);
    if (el.dataset.raktas === raktas) return; // tik pastumta — turinys tas pats
    el.dataset.raktas = raktas;
    el.innerHTML = '<div class="pagalviu-eile-antraste">Pagalvėlės</div>' + e.daiktai.map(d => {
        const p = d.v.irasas, pp = pagalvesPriekis(p); // V1.83: be storio ir P4 šono — tik priekis
        const vardas = p.trumpas.charAt(0).toUpperCase() + p.trumpas.slice(1);
        // V1.82: pavadinimas — pačios pagalvėlės viduryje (P4 priekis platesnis: abiejuose šonuose kyšo volelis)
        return `<div class="pagalviu-eile-vnt" style="left:${d.x}px; top:${PAGALVIU_EILE.antraste + d.y}px; width:${d.w}px; height:${d.h}px;">`
            + createSVG(pp.w, pp.h, p.svg)
            + `<div style="position:absolute; left:${pp.x * scale}px; top:${pp.y * scale}px; width:${p.w * scale}px; height:${p.h * scale}px; display:flex; align-items:center; justify-content:center;">`
            + `<span class="pagalve-zyma">${escapeHtml(vardas)}</span></div></div>`;
    }).join('');
}
// V1.81: eilė tempiama visa (be pritraukimo prie modulių); tęsiama globalDragOrPan, baigiama globalStopDragOrPan.
function pradetiTemptiPagalviuEile(e) {
    if ((e.touches && e.touches.length > 1) || !pagalviuEilesVieta) return; // du pirštai — priartinimas / stumdymas
    selectModule(null);
    pagalviuEilesTempimas = { x: getEventX(e), y: getEventY(e), vieta: pagalviuEilesVieta };
    e.currentTarget.classList.add('tempiama');
    if (e.cancelable && !e.type.includes('touch')) e.preventDefault();
}
// Ar eilė persidengia su kuriuo nors moduliu (su pasukimu)
function pagalviuEilePoModuliu() {
    const r = pagalviuEilesRibosPx();
    if (!r) return false;
    return Array.from(document.querySelectorAll('.canvas-module')).some(m => {
        const kampas = (parseInt(m.dataset.angle) || 0) * Math.PI / 180;
        const w = parseFloat(m.style.width), h = parseFloat(m.style.height);
        const cx = parseFloat(m.style.left) + w / 2, cy = parseFloat(m.style.top) + h / 2;
        const pw = Math.abs(w * Math.cos(kampas)) + Math.abs(h * Math.sin(kampas)), ph = Math.abs(w * Math.sin(kampas)) + Math.abs(h * Math.cos(kampas));
        return cx + pw / 2 > r.minX && cx - pw / 2 < r.maxX && cy + ph / 2 > r.minY && cy - ph / 2 < r.maxY;
    });
}
// Nuotraukai: perstumia eilę kartu su baldais (kaip perstumtiKambari); grąžina atstatymo funkciją.
// Kviečiama PRIEŠ pastumiant modulius (automatinė vieta skaičiuojama nuo nepastumtų baldų).
function perstumtiPagalviuEile(shiftX, shiftY) {
    const e = pagalviuEilesIsdestymas();
    if (!e) return null;
    const buvo = pagalviuEilesVieta;
    pagalviuEilesVieta = { ...e.vieta, x: e.vieta.x + shiftX / scale, y: e.vieta.y + shiftY / scale, beBaldu: false };
    piestiPagalviuEile();
    return () => { pagalviuEilesVieta = buvo; piestiPagalviuEile(); };
}

// Sąmata — šoninė juosta, pasiūlymo PDF ir nuoroda, kelių variantų PDF: eilutės pagal rodomą pavadinimą
// (pirma moduliai, po jų pagalvėlės) ir suma. Viena funkcija, kad visur būtų tas pats.
function samata(modules) {
    const isMixed = kolekcijuSkaicius(modules) > 1;
    const eil = {}; let total = 0;
    const prideti = (vardas, kaina, kiekis) => {
        if (!eil[vardas]) eil[vardas] = { name: vardas, qty: 0, unit: kaina };
        eil[vardas].qty += kiekis; total += kaina * kiekis;
    };
    modules.forEach(m => prideti(getDisplayName({ collection: m.dataset.collection, name: m.dataset.name }, isMixed), getModulePrice(m.dataset.collection, m.dataset.id), 1));
    pagalviuSarasas().forEach(x => prideti(getDisplayName({ collection: x.c, name: x.irasas.name }, isMixed), getModulePrice(x.c, x.id), x.kiekis));
    return { eilutes: Object.keys(eil).map(k => eil[k]), total };
}

function updateZoomText() { document.getElementById('zoom-level').innerText = Math.round((scale / 1.5) * 100) + '%'; }

function changeZoom(f, e = null) { 
    let oldScale = scale; 
    scale = Math.max(0.4, Math.min(2.5, scale + f)); 
    let ratio = scale / oldScale;
    
    let rect = document.getElementById('workspace').getBoundingClientRect();
    let mouseX = e ? (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left : rect.width / 2;
    let mouseY = e ? (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top : rect.height / 2;

    let relX = mouseX - currentPanX;
    let relY = mouseY - currentPanY;

    currentPanX = mouseX - relX * ratio;
    currentPanY = mouseY - relY * ratio;

    document.getElementById('canvas-wrapper').style.transform = `translate(${currentPanX}px, ${currentPanY}px)`;
    document.getElementById('workspace').style.backgroundPosition = `${currentPanX}px ${currentPanY}px`;

    document.querySelectorAll('.canvas-module').forEach(m => {
        m.style.width = (parseFloat(m.style.width) / oldScale * scale) + 'px';
        m.style.height = (parseFloat(m.style.height) / oldScale * scale) + 'px';
        m.style.left = (parseFloat(m.style.left) * ratio) + 'px';
        m.style.top = (parseFloat(m.style.top) * ratio) + 'px';
    });
    piestiKambari(); // kambario kontūras keičia dydį kartu su baldais
    updateZoomText();
    setTimeout(() => { updateDimensions(); }, 50);
}

let _centruojamaPoMastelio = false;
// Plano vaizdas pastumiamas dy px (kai virš jo atsiranda ar dingsta įrankio kamerų juosta — kad brėžinys ekrane nepajudėtų)
function pastumtiPlana(dy) {
    currentPanY += dy;
    document.getElementById('canvas-wrapper').style.transform = `translate(${currentPanX}px, ${currentPanY}px)`;
    document.getElementById('workspace').style.backgroundPosition = `${currentPanX}px ${currentPanY}px`;
}

function centerWorkspaceToModules() {
    const modules = Array.from(document.querySelectorAll('.canvas-module'));
    const _pagEile = pagalviuEilesRibosPx(); // V1.80
    if (modules.length === 0 && !kambarys && !_pagEile) return;

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    modules.forEach(m => {
        let angle = (parseInt(m.dataset.angle) || 0) * Math.PI / 180;
        let w = parseFloat(m.style.width), h = parseFloat(m.style.height);
        let cx = parseFloat(m.style.left) + w/2, cy = parseFloat(m.style.top) + h/2;
        let dx = w/2, dy = h/2;
        
        [ {x:-dx,y:-dy}, {x:dx,y:-dy}, {x:dx,y:dy}, {x:-dx,y:dy} ].forEach(c => {
            let rx = cx + c.x * Math.cos(angle) - c.y * Math.sin(angle);
            let ry = cy + c.x * Math.sin(angle) + c.y * Math.cos(angle);
            minX = Math.min(minX, rx); maxX = Math.max(maxX, rx);
            minY = Math.min(minY, ry); maxY = Math.max(maxY, ry);
        });
    });

    // Jei įjungtas kambarys — centruojam visą vaizdą kartu su juo
    const kr = kambarioRibosPx();
    if (kr) {
        minX = Math.min(minX, kr.minX); maxX = Math.max(maxX, kr.maxX);
        minY = Math.min(minY, kr.minY); maxY = Math.max(maxY, kr.maxY);
    }
    if (_pagEile) { // V1.80: ir pagalvėlių eilė po baldu
        minX = Math.min(minX, _pagEile.minX); maxX = Math.max(maxX, _pagEile.maxX);
        minY = Math.min(minY, _pagEile.minY); maxY = Math.max(maxY, _pagEile.maxY);
    }

    const wsRect = document.getElementById('workspace').getBoundingClientRect();

    // Vieta, kurią užima matmenų langelis: telefone jis viršuje, kompiuteryje apačioje,
    // o su kambariu būna 3 eilučių — jo neuždengiam (paliekam tikrą jo aukštį).
    const krastai = dimState > 0 ? 55 : 15;          // vieta matmenų linijoms šonuose
    let virsus = krastai, apacia = krastai;
    const dd = document.getElementById('dimension-display');
    const ddR = (dd && dd.offsetParent) ? dd.getBoundingClientRect() : null;
    if (ddR && ddR.height) {
        const ddUzima = ddR.height + 10 + (dimState > 0 ? 40 : 5); // langelis + tarpas + matmens linija
        if (ddR.top < wsRect.top + wsRect.height / 2) virsus = Math.max(virsus, ddR.bottom - wsRect.top + 10 + (dimState > 0 ? 40 : 5));
        else apacia = Math.max(apacia, ddUzima);
    }
    // Kliento pasiūlyme virš brėžinio stovi „2D | 3D“ (firebase-init.js) — baldas centruojamas po juo
    const perjungiklis = document.getElementById('pasiulymo-perjungiklis');
    if (perjungiklis) virsus = Math.max(virsus, perjungiklis.getBoundingClientRect().bottom - wsRect.top + 10 + (dimState > 0 ? 40 : 5));

    // Jei baldas kartu su matmenų linijomis netelpa (pvz. 4 m sofa siaurame
    // telefone) — mastelis sumažinamas, kad tilptų. Tik mažinama, ne didinama.
    if (!_centruojamaPoMastelio) {
        const telpaW = (wsRect.width - 2 * krastai) / (maxX - minX);
        const telpaH = (wsRect.height - virsus - apacia) / (maxY - minY);
        const k = Math.min(telpaW, telpaH);
        if (k < 1 && isFinite(k) && scale > 0.4) {
            const naujas = Math.max(0.4, scale * k);
            _centruojamaPoMastelio = true;
            changeZoom(naujas - scale);
            centerWorkspaceToModules();
            _centruojamaPoMastelio = false;
            return;
        }
    }

    let sofaCX = (minX + maxX) / 2;
    let sofaCY = (minY + maxY) / 2;

    currentPanX = (wsRect.width / 2) - sofaCX;
    // Vertikaliai — laisvos vietos (be matmenų langelio) centre
    currentPanY = (virsus + (wsRect.height - virsus - apacia) / 2) - sofaCY;

    document.getElementById('canvas-wrapper').style.transform = `translate(${currentPanX}px, ${currentPanY}px)`;
    document.getElementById('workspace').style.backgroundPosition = `${currentPanX}px ${currentPanY}px`;
}

// Randa darbo lauko problemas be jokių pranešimų:
//   { persidengia: ar yra užlipusių modulių, atsiskyre: ar yra atskirų baldų/modulių }
// Vidinė programa jas rodo per validateWorkspace (patvirtinimo langas),
// klientų puslapis — kaip pastabą užklausos formoje.
function rastiDarboProblemas() {
    const modules = Array.from(document.querySelectorAll('.canvas-module'));
    const rezultatas = { persidengia: false, atsiskyre: false };
    if (modules.length <= 1) return rezultatas;
    const tol = 2;
    for (let i = 0; i < modules.length && !rezultatas.persidengia; i++) {
        for (let j = i + 1; j < modules.length; j++) {
            const r1 = modules[i].getBoundingClientRect(), r2 = modules[j].getBoundingClientRect();
            if (!(r1.right - tol <= r2.left + tol || r1.left + tol >= r2.right - tol ||
                  r1.bottom - tol <= r2.top + tol || r1.top + tol >= r2.bottom - tol) && tikraiArti(modules[i], modules[j], -2 * tol / scale)) {
                rezultatas.persidengia = true; break;
            }
        }
    }
    rezultatas.atsiskyre = grupuotiBaldus(modules).length > 1; // V1.77: ta pati baldų taisyklė kaip CRM
    return rezultatas;
}

function validateWorkspace() {
    const modules = Array.from(document.querySelectorAll('.canvas-module'));
    if (modules.length <= 1) return true;

    let hasOverlap = false;
    const tol = 2;
    
    for (let i = 0; i < modules.length; i++) {
        for (let j = i + 1; j < modules.length; j++) {
            const r1 = modules[i].getBoundingClientRect();
            const r2 = modules[j].getBoundingClientRect();
            
            if (!(r1.right - tol <= r2.left + tol || 
                  r1.left + tol >= r2.right - tol || 
                  r1.bottom - tol <= r2.top + tol || 
                  r1.top + tol >= r2.bottom - tol) && tikraiArti(modules[i], modules[j], -2 * tol / scale)) {
                hasOverlap = true;
                break;
            }
        }
        if (hasOverlap) break;
    }

    if (hasOverlap) {
        if (!confirm("Dėmesio: Jūsų darbo lauke kai kurie moduliai persidengia (yra užlipę vienas ant kito). Ar tikrai norite tęsti?")) {
            return false;
        }
    }

    let groups = grupuotiBaldus(modules);

    if (groups.length > 1) {
        if (!confirm("Dėmesio: Darbo lauke yra atsiskyrusių modulių (galbūt netyčia paliktų nematomoje vietoje). Ar tikrai norite tęsti?")) {
            return false;
        }
    }

    return true; 
}

let saveStateTimeout = null;
// Dabartinė darbo lauko būsena (tekstu) — tas pats formatas visur.
// V1.79: po modulių — pagalvėlės (po vieną įrašą { id, n, p, c } be padėties, žr. pagalviuBusena); V1.90 — ir DIZY kojelės (kojuBusena).
function dabartineBusena() {
    return JSON.stringify(Array.from(document.querySelectorAll('.canvas-module')).map(m=>({
        id:m.dataset.id, n:m.dataset.name, p:m.dataset.price, c:m.dataset.collection, w:m.dataset.w, h:m.dataset.h,
        l: (parseFloat(m.style.left) || 0) / scale,
        t: (parseFloat(m.style.top) || 0) / scale,
        a:m.dataset.angle, z:m.style.zIndex, exp: m.dataset.isExpanded,
        j: m.dataset.jungtys || ''
    })).concat(pagalviuBusena(), kojuBusena()));
}
// Įrašo būseną į naršyklės atmintį (po 500 ms; jei atmintis neleidžiama — tyliai)
function issaugotiBusenaAtmintyje(stateStr) {
    if(saveStateTimeout) clearTimeout(saveStateTimeout);
    saveStateTimeout = setTimeout(() => {
        try { localStorage.setItem(atmintiesRaktas('sofaState'), stateStr); } catch (e) {}
        irasytiGrupe();
        irasytiAudini();
        if (typeof issaugotiKlientoDarba === 'function') issaugotiKlientoDarba(); // tik klientams.html (prekes.js)
    }, 500);
}
function saveState() {
    if (dizyKojuSpalva && !yraDizy()) dizyKojuSpalva = ''; // DIZY nebėra — kitam baldui kojelės renkamos iš naujo
    const stateStr = dabartineBusena();

    historyStack.push(stateStr);
    if(historyStack.length > 20) historyStack.shift();

    issaugotiBusenaAtmintyje(stateStr);
    updateOrderSummary(); updateLabels();
}

// „Atšaukti" istorija pradedama iš naujo nuo dabartinės būsenos (po puslapio
// užkrovimo, projekto iš archyvo ar nuorodos) — kad atšaukimas negrąžintų
// ankstesnio, visai kito projekto, o pirmą veiksmą būtų galima atšaukti.
function pradetiIstorijaIsNaujo() {
    historyStack = [dabartineBusena()];
    spalvaPriesIsvalyma = '';
}

function undo() {
    if(historyStack.length>1){
        const atsaukta = historyStack.pop();
        const ankstesne = historyStack[historyStack.length-1];
        if (atsaukta === '[]' && spalvaPriesIsvalyma && !derinioSpalva()) nustatytiDerinioSpalva(spalvaPriesIsvalyma); // atšauktas „Išvalyti viską"
        spalvaPriesIsvalyma = atsaukta === '[]' ? '' : spalvaPriesIsvalyma;
        const eilesVieta = pagalviuEilesVieta; // V1.81: pagalvėlių eilė lieka ten, kur buvo
        restoreState(JSON.parse(ankstesne), false);
        if (eilesVieta && pagalviuEilesVienetai().length) { pagalviuEilesVieta = eilesVieta; piestiPagalviuEile(); }
        issaugotiBusenaAtmintyje(ankstesne); // kad perkrovus atšauktas veiksmas negrįžtų
    }
}

function restoreState(data, centerView = false) {
    selectModule(null); // senas pažymėtas modulis išimamas iš lauko — jo nebelieka
    canvasArea.innerHTML='';
    piestiKambari(); // kambario kontūras gyvena tame pačiame lauke — atkuriam po valymo
    pagalviuEilesVieta = null; // V1.81: kitas išdėstymas — pagalvėlių eilė padedama po baldu iš naujo
    // V1.79: pagalvėlių įrašai — kiekiai (ne brėžinyje); seni LAZY p1 … walek moduliai tampa pagalvėlėmis.
    nustatytiPagalves(data);
    nustatytiKojas(data); // V1.90
    data.forEach(d=>{
        let modBase = furnitureModels[d.c]?.find(x=>x.id===d.id);
        if (!modBase) return;
        const el=document.createElement('div'); el.className='canvas-module';
        // SAUGUMAS: pavadinimas, kaina ir matmenys imami iš programos (modBase),
        // ne iš atkuriamų duomenų — pasiūlymų (?proposal=) duomenis gali įrašyti
        // bet kas, todėl juose gali būti įterpto kodo. Skaitinės reikšmės
        // priverstinai paverčiamos skaičiais.
        const kampas = parseInt(d.a) || 0;
        const zIndeksas = parseInt(d.z) || 1;
        // Nauji/tempiami moduliai turi atsidurti VIRŠ atkurtų (ne po jais)
        if (zIndeksas >= zIndexCounter) zIndexCounter = zIndeksas + 1;
        Object.assign(el.dataset,{id:modBase.id, name:modBase.name, price:modBase.price, collection:d.c, w:modBase.w, h:modBase.h, angle:kampas, isExpanded: d.exp === 'true' ? 'true' : 'false'});
        if (JUNGCIU_SEKA.includes(d.j) && d.j) el.dataset.jungtys = d.j;
        // Miegamos vietos duomenys (anksčiau atkuriant jų nebūdavo, todėl po
        // perkrovimo, „Atšaukti" ar pasiūlymo nuorodoje „Lova" rodydavo 0).
        if (modBase.expandable) { el.dataset.sleepw = modBase.sleepW; el.dataset.sleeph = modBase.sleepH; }
        if (modBase.isChaise) { el.dataset.isChaise = 'true'; el.dataset.sleepw = modBase.sleepW; el.dataset.sleeph = modBase.sleepH; }

        let leftVal = (typeof d.l === 'string' && d.l.includes('px')) ? parseFloat(d.l) : parseFloat(d.l) * scale;
        let topVal = (typeof d.t === 'string' && d.t.includes('px')) ? parseFloat(d.t) : parseFloat(d.t) * scale;
        leftVal = Number.isFinite(leftVal) ? leftVal : 0;
        topVal = Number.isFinite(topVal) ? topVal : 0;

        // Išskleistas modulis atkuriamas išskleisto dydžio (anksčiau — suskleisto,
        // todėl išskleistas brėžinys būdavo suspaustas ir matmenys klaidingi).
        const issk = d.exp === 'true' && modBase.expandable;
        const plotis = issk ? modBase.expW : modBase.w, gylis = issk ? modBase.expH : modBase.h;
        el.style.cssText=`width:${plotis*scale}px; height:${gylis*scale}px; left:${leftVal}px; top:${topVal}px; z-index:${zIndeksas}; transform:rotate(${kampas}deg)`;
        el.innerHTML= (d.exp === 'true' && modBase.expandable ? modBase.svgExpanded : modBase.svg) + `<span class="label" style="transform:rotate(${-kampas}deg)"></span>`;
        attachEvents(el); canvasArea.appendChild(el);
        atnaujintiJungtiesZymas(el);
    });
    updateOrderSummary(); updateLabels(); 
    setTimeout(() => { 
        updateDimensions(); 
        if (centerView) centerWorkspaceToModules(); 
    }, 50);
}

// ---------- SUJUNGIMAI (connectors) ----------
// Papildoma gamintojo galimybė: specialūs sujungimai, kuriais modulis
// (pvz., pufas) tvirtinasi prie sofos. Žymima dviem raudonomis juostelėmis
// ant pasirinkto modulio krašto. dataset.jungtys reikšmės:
// '' (nėra), 'v' (viršus), 'd' (dešinė), 'a' (apačia), 'k' (kairė).
const JUNGCIU_SEKA = ['', 'v', 'd', 'a', 'k'];
const JUNGCIU_PUSES = { v: 'viršuje', d: 'dešinėje', a: 'apačioje', k: 'kairėje' };

function atnaujintiJungtiesZymas(el) {
    el.querySelectorAll('.jungtis-zyma').forEach(z => z.remove());
    const krastas = el.dataset.jungtys;
    if (!krastas || !JUNGCIU_PUSES[krastas]) return;
    // V2.06: nuožulnus ENS kraštas — žymos ant jo: nuo atlošo kampo „galai“ iki žemiausio kontūro taško
    const irasas = modulioIrasas(elementoIrasas(el)), galas = irasas?.forma && irasas.galai[krastas];
    const apacia = galas && galas[2] && irasas.forma.reduce((p, q) => (q[1] > p[1] ? q : p));
    [33, 67].forEach(proc => {
        const z = document.createElement('div');
        z.className = 'jungtis-zyma';
        if (apacia) {
            const taskas = (i, dydis) => (galas[i] + (apacia[i] - galas[i]) * proc / 100) / dydis * 100;
            z.style.cssText = `left:calc(${taskas(0, irasas.w)}% - 8px); top:calc(${taskas(1, irasas.h)}% - 2px); width:16px; height:4px; transform:rotate(${galas[2]}deg);`;
            el.appendChild(z); return;
        }
        if (krastas === 'v') z.style.cssText = `left:calc(${proc}% - 2px); top:-8px; width:4px; height:16px;`;
        if (krastas === 'a') z.style.cssText = `left:calc(${proc}% - 2px); bottom:-8px; width:4px; height:16px;`;
        if (krastas === 'k') z.style.cssText = `top:calc(${proc}% - 2px); left:-8px; width:16px; height:4px;`;
        if (krastas === 'd') z.style.cssText = `top:calc(${proc}% - 2px); right:-8px; width:16px; height:4px;`;
        el.appendChild(z);
    });
}

// Mygtukas įrankių juostoje: kiekvienas paspaudimas perkelia žymas per
// pasirinkto modulio kraštus (viršus -> dešinė -> apačia -> kairė -> išjungta)
function cycleJungtys() {
    if (!selectedModule) {
        alert("Pirmiausia spustelėkite modulį, prie kurio montuojami sujungimai, tada spauskite šį mygtuką.");
        return;
    }
    const dabar = selectedModule.dataset.jungtys || '';
    const kitas = JUNGCIU_SEKA[(JUNGCIU_SEKA.indexOf(dabar) + 1) % JUNGCIU_SEKA.length];
    if (kitas) selectedModule.dataset.jungtys = kitas;
    else selectedModule.removeAttribute('data-jungtys');
    atnaujintiJungtiesZymas(selectedModule);
    saveState();
}
// ----------------------------------------------

// ---------- MANO KAMBARYS ----------
// Kambario kontūras darbo lauke: vartotojas įveda matmenis centimetrais,
// baldus dėlioja laisvai (išlindę už sienų paraudonuoja), o po baldu
// rodomi atstumai nuo baldo kraštų iki kiekvienos sienos.
// kambarys = { w, h, x, y } — viskas centimetrais (x,y — kairysis viršutinis kampas).
let kambarys = null;

function irasytiKambariAtmintin() {
    try {
        if (kambarys) localStorage.setItem(atmintiesRaktas('houmyKambarys'), JSON.stringify(kambarys));
        else localStorage.removeItem(atmintiesRaktas('houmyKambarys'));
    } catch (e) {}
}

// Visų baldų bendros ribos centimetrais (įvertinant pasukimą). null — jei tuščia.
function baldoRibosCm() {
    const modules = Array.from(document.querySelectorAll('.canvas-module'));
    if (modules.length === 0) return null;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    modules.forEach(m => {
        let angle = (parseInt(m.dataset.angle) || 0) * Math.PI / 180;
        let w = parseFloat(m.style.width), h = parseFloat(m.style.height);
        let cx = parseFloat(m.style.left) + w / 2, cy = parseFloat(m.style.top) + h / 2;
        let dx = w / 2, dy = h / 2, forma = modulioForma(elementoIrasas(m));
        (forma ? forma.map(([x, y]) => ({ x: x * scale - dx, y: y * scale - dy })) : [{x:-dx,y:-dy},{x:dx,y:-dy},{x:dx,y:dy},{x:-dx,y:dy}]).forEach(c => {
            let rx = cx + c.x * Math.cos(angle) - c.y * Math.sin(angle);
            let ry = cy + c.x * Math.sin(angle) + c.y * Math.cos(angle);
            minX = Math.min(minX, rx); maxX = Math.max(maxX, rx);
            minY = Math.min(minY, ry); maxY = Math.max(maxY, ry);
        });
    });
    return { minX: minX/scale, maxX: maxX/scale, minY: minY/scale, maxY: maxY/scale };
}

// Kambario ribos pikseliais (eksportui ir centravimui)
function kambarioRibosPx() {
    if (!kambarys) return null;
    return {
        minX: kambarys.x * scale, minY: kambarys.y * scale,
        maxX: (kambarys.x + kambarys.w) * scale, maxY: (kambarys.y + kambarys.h) * scale
    };
}

function piestiKambari() {
    let el = document.getElementById('kambario-plotas');
    if (!kambarys) { if (el) el.remove(); return; }
    if (!el) {
        el = document.createElement('div');
        el.id = 'kambario-plotas';
        canvasArea.appendChild(el);
    }
    el.style.left = (kambarys.x * scale) + 'px';
    el.style.top = (kambarys.y * scale) + 'px';
    el.style.width = (kambarys.w * scale) + 'px';
    el.style.height = (kambarys.h * scale) + 'px';
    el.innerHTML = `<span class="kambario-uzrasas">Kambarys ${kambarys.w} x ${kambarys.h} cm</span>`;
    if (window.piestiInterjera) window.piestiInterjera();
}

// ---------- Kambario interjeras tikroviškam vaizdui (tik pardavėjo įrankyje) ----------
// Kameros, langai, durys ir paveikslas 2D plane bei apdaila. Piešia ir naudoja 3d-perziura.js (ijungtiInterjera); čia — tik duomenys:
// įsimenami šiame kompiuteryje, saugomi archyve ir „Dalintis nuoroda“ (&int=). Svetainėje kamerų nėra ir niekas nerodoma: iš nuorodos
// gautas interjeras tik palaikomas, kad „📤 3D įrankyje“, „Dalintis nuoroda“ ir archyvas jo nepamestų. Klientų puslapyje — visada null.
// interjeras = { kameros: [{ x, y, pdf: false — jei vaizdo į PDF nedėti }], angos: [{ t: 'l' langas | 'd' durys | 'p' paveikslas, s: siena 'v'|'d'|'a'|'k', c: vidurys, w: plotis }],
//                apdaila: { grindys, sienos, uzuolaidos, kilimas } } — cm nuo kambario kairiojo viršutinio kampo; s: viršuje, dešinėje, apačioje, kairėje.
let interjeras = null;
const INTERJERO_RAKTAS = 'houmyInterjeras';
function tvarkingasInterjeras(i) {
    if (!i || typeof i !== 'object') return null;
    const sk = (x) => Number.isFinite(x) && Math.abs(x) <= 2000, zodis = (x) => (typeof x === 'string' && /^[a-z]{1,12}$/.test(x) ? x : '');
    const a = i.apdaila || {};
    const kameros = (Array.isArray(i.kameros) ? i.kameros : []).filter((k) => k && sk(k.x) && sk(k.y)).slice(0, 3)
            .map((k) => ({ x: Math.round(k.x), y: Math.round(k.y), ...(k.pdf === false ? { pdf: false } : {}) }));
    if (kameros.length && kameros.every((k) => k.pdf === false)) delete kameros[0].pdf; // į PDF visada dedama bent viena (pvz. pašalinus vienintelę pažymėtą)
    return {
        kameros,
        angos: (Array.isArray(i.angos) ? i.angos : []).filter((q) => q && ['l', 'd', 'p'].includes(q.t) && ['v', 'd', 'a', 'k'].includes(q.s) && sk(q.c) && sk(q.w) && q.w >= 30)
            .slice(0, 9).map((q) => ({ t: q.t, s: q.s, c: Math.round(q.c), w: Math.round(q.w) })),
        apdaila: { grindys: zodis(a.grindys), sienos: zodis(a.sienos), uzuolaidos: a.uzuolaidos !== false, kilimas: a.kilimas !== false },
    };
}
function nustatytiInterjera(i) {
    if (window.HOUMY_KLIENTO_REZIMAS) return;
    interjeras = tvarkingasInterjeras(i);
    if (!arVietinisIrankis()) return; // svetainėje naršyklės atmintyje nieko nepaliekam
    try {
        if (interjeras) localStorage.setItem(INTERJERO_RAKTAS, JSON.stringify(interjeras));
        else localStorage.removeItem(INTERJERO_RAKTAS);
    } catch (e) { /* atmintis neleidžiama */ }
    if (window.piestiInterjera) window.piestiInterjera();
}
// Nuorodai: „k470.375-l.k.120.240-a.riesutas.balta.1.1“ (kamera; k470.375.0 — be PDF; langas / durys / paveikslas, apdaila)
function interjeroKodas(i) {
    if (!i) return '';
    const d = i.apdaila;
    const dalys = i.kameros.map((k) => `k${k.x}.${k.y}${k.pdf === false ? '.0' : ''}`).concat(i.angos.map((q) => `${q.t}.${q.s}.${q.c}.${q.w}`));
    if (d.grindys || d.sienos || !d.uzuolaidos || !d.kilimas) dalys.push(`a.${d.grindys}.${d.sienos}.${+d.uzuolaidos}.${+d.kilimas}`);
    return dalys.join('-');
}
function interjerasIsKodo(kodas) {
    if (!/^[a-z0-9.-]{1,400}$/.test(kodas || '')) return null;
    const i = { kameros: [], angos: [], apdaila: {} };
    kodas.split('-').forEach((d) => {
        const v = d.split('.');
        if (/^k\d+$/.test(v[0])) i.kameros.push({ x: parseInt(v[0].slice(1)), y: parseInt(v[1]), pdf: v[2] !== '0' });
        else if (v[0] === 'a') i.apdaila = { grindys: v[1], sienos: v[2], uzuolaidos: v[3] !== '0', kilimas: v[4] !== '0' };
        else i.angos.push({ t: v[0], s: v[1], c: parseInt(v[2]), w: parseInt(v[3]) });
    });
    return tvarkingasInterjeras(i);
}

// Pažymi raudonai modulius, kurie kyšo už kambario ribų
function zymetiUzKambarioRibu() {
    document.querySelectorAll('.canvas-module').forEach(m => m.classList.remove('uz-kambario-ribu'));
    if (!kambarys) return;
    const tol = 0.5; // cm paklaida
    document.querySelectorAll('.canvas-module').forEach(m => {
        let angle = (parseInt(m.dataset.angle) || 0) * Math.PI / 180;
        let w = parseFloat(m.style.width), h = parseFloat(m.style.height);
        let cx = parseFloat(m.style.left) + w / 2, cy = parseFloat(m.style.top) + h / 2;
        let dx = w / 2, dy = h / 2, forma = modulioForma(elementoIrasas(m));
        let xs = [], ys = [];
        (forma ? forma.map(([x, y]) => ({ x: x * scale - dx, y: y * scale - dy })) : [{x:-dx,y:-dy},{x:dx,y:-dy},{x:dx,y:dy},{x:-dx,y:dy}]).forEach(c => {
            xs.push((cx + c.x * Math.cos(angle) - c.y * Math.sin(angle)) / scale);
            ys.push((cy + c.x * Math.sin(angle) + c.y * Math.cos(angle)) / scale);
        });
        if (Math.min(...xs) < kambarys.x - tol || Math.max(...xs) > kambarys.x + kambarys.w + tol ||
            Math.min(...ys) < kambarys.y - tol || Math.max(...ys) > kambarys.y + kambarys.h + tol) {
            m.classList.add('uz-kambario-ribu');
        }
    });
}

// Atstumai nuo baldų iki kambario k sienų, cm (neigiamas — baldas netelpa); null — baldų nėra
function baldoTarpai(k) {
    const r = baldoRibosCm();
    return r && {
        kaire: Math.round(r.minX - k.x), desine: Math.round((k.x + k.w) - r.maxX),
        virsus: Math.round(r.minY - k.y), apacia: Math.round((k.y + k.h) - r.maxY),
    };
}

// Eilutės matmenų juostai: kambario dydis ir atstumai iki sienų
function kambarioInfoEilutes() {
    if (!kambarys) return [];
    const eil = [`<b>Kambarys:</b> ${kambarys.w} x ${kambarys.h} cm`];
    const t = baldoTarpai(kambarys);
    if (!t) {
        eil.push(`<span style="color:#888;">Įdėkite baldus — matysite atstumus iki sienų.</span>`);
        return eil;
    }
    const { kaire, desine, virsus, apacia } = t;
    const f = v => v < 0 ? `<span style="color:#dc3545; font-weight:bold;">${v}</span>` : `<b>${v}</b>`;
    eil.push(`<b>Iki sienų:</b> kairė ${f(kaire)} · dešinė ${f(desine)} · viršuje ${f(virsus)} · apačioje ${f(apacia)} cm`);
    if ([kaire, desine, virsus, apacia].some(v => v < 0)) {
        eil.push(`<span style="color:#dc3545; font-weight:bold;">Dėmesio: baldas netelpa į kambarį</span>`);
    }
    return eil;
}

function atidarytiKambarioLanga() {
    document.getElementById('kambario-plotis').value = kambarys ? kambarys.w : '';
    document.getElementById('kambario-gylis').value = kambarys ? kambarys.h : '';
    const salinti = document.getElementById('kambario-salinti');
    if (salinti) salinti.hidden = !kambarys;
    kambarioKlaida('');
    document.getElementById('kambario-modal').style.display = 'flex';
}

// Klaida po matmenimis (dingsta taisant); klientų puslapio lange vietos jai nėra — ten iššokantis pranešimas, kaip ir buvo
function kambarioKlaida(tekstas, blogi) {
    const el = document.getElementById('kambario-klaida');
    if (!el) { if (tekstas) alert('Įveskite kambario matmenis centimetrais nuo 50 iki 2000 (pvz. 400 x 300).'); return; }
    document.querySelectorAll('#kambario-modal .kambario-klaida').forEach((k) => { k.textContent = ''; }); // ir kamerų (įrankyje)
    el.textContent = tekstas;
    ['kambario-plotis', 'kambario-gylis'].forEach((id) => {
        const l = document.getElementById(id);
        l.oninput = () => kambarioKlaida('');
        if (blogi && blogi.includes(l)) l.setAttribute('aria-invalid', 'true'); else l.removeAttribute('aria-invalid');
    });
    if (blogi && blogi.length) blogi[0].focus();
}

// Lange įvesti matmenys { w, h }; netinkami — null (klaida jau parodyta)
function ivestiKambarioMatmenys() {
    const laukai = ['kambario-plotis', 'kambario-gylis'].map((id) => document.getElementById(id)), v = laukai.map((l) => parseInt(l.value) || 0);
    const blogi = laukai.filter((l, i) => v[i] < 50 || v[i] > 2000);
    kambarioKlaida(!blogi.length ? '' : v.includes(0) ? 'Įveskite kambario plotį ir gylį.' : 'Matmenys turi būti nuo 50 iki 2000 cm.', blogi);
    return blogi.length ? null : { w: v[0], h: v[1] };
}

// Kambarys statomas aplink esamus baldus (arba matomo lauko centre, jei baldų nėra)
function kambarysAplinkBaldus({ w, h }) {
    let cx, cy;
    const r = baldoRibosCm();
    if (r) { cx = (r.minX + r.maxX) / 2; cy = (r.minY + r.maxY) / 2; }
    else {
        const ws = document.getElementById('workspace').getBoundingClientRect();
        cx = (ws.width / 2 - currentPanX) / scale;
        cy = (ws.height / 2 - currentPanY) / scale;
    }
    return { w: w, h: h, x: Math.round(cx - w / 2), y: Math.round(cy - h / 2) };
}

function issaugotiKambari() {
    const matmenys = ivestiKambarioMatmenys();
    if (!matmenys) return;
    kambarys = kambarysAplinkBaldus(matmenys);
    irasytiKambariAtmintin();
    piestiKambari();
    updateDimensions();
    centerWorkspaceToModules();
    document.getElementById('kambario-modal').style.display = 'none';
}

function pasalintiKambari() {
    kambarys = null;
    if (interjeras) nustatytiInterjera({ apdaila: interjeras.apdaila });
    irasytiKambariAtmintin();
    piestiKambari();
    updateDimensions();
    document.getElementById('kambario-modal').style.display = 'none';
}

// Kambario nustatymas iš išorinių duomenų (dalinimosi nuoroda, archyvas, pasiūlymas)
function nustatytiKambariIsDuomenu(k, irasyti) {
    kambarys = (k && k.w > 0 && k.h > 0)
        ? { w: parseInt(k.w), h: parseInt(k.h), x: parseInt(k.x) || 0, y: parseInt(k.y) || 0 }
        : null;
    if (irasyti) irasytiKambariAtmintin();
    piestiKambari();
    updateDimensions();
}

// Eksportui: perstumia kambarį kartu su baldais; grąžina atstatymo funkciją
function perstumtiKambari(shiftX, shiftY) {
    const el = document.getElementById('kambario-plotas');
    if (!el) return null;
    const orig = { left: el.style.left, top: el.style.top };
    el.style.left = ((parseFloat(el.style.left) || 0) + shiftX) + 'px';
    el.style.top = ((parseFloat(el.style.top) || 0) + shiftY) + 'px';
    return () => { el.style.left = orig.left; el.style.top = orig.top; };
}

// Užsikrovus atkuriam paskutinį kambarį (išskyrus kliento pasiūlymo peržiūrą —
// ten kambarys ateina kartu su pasiūlymu)
if (!new URLSearchParams(window.location.search).has('proposal')) {
    try {
        const issaugotas = localStorage.getItem(atmintiesRaktas('houmyKambarys'));
        if (issaugotas) { kambarys = JSON.parse(issaugotas); piestiKambari(); }
    } catch (e) {}
    try { // kameros ir langai — tik kartu su savo kambariu; be jo lieka tik apdaila
        const i = JSON.parse(localStorage.getItem(INTERJERO_RAKTAS));
        nustatytiInterjera(kambarys || !i ? i : { apdaila: i.apdaila });
    } catch (e) {}
}
// ----------------------------------------------

function clearWorkspace() {
    if(confirm("Išvalyti viską?")) {
        canvasArea.innerHTML = '';
        piestiKambari(); // kambarys lieka — išvalomi tik baldai
        nustatytiPagalves([]); // ir pagalvėlės
        nustatytiKojas([]);    // V1.90: naujas baldas — be ankstesnio kojelių ir spalvos
        spalvaPriesIsvalyma = derinioSpalva() || spalvaPriesIsvalyma;
        nustatytiDerinioSpalva('');
        currentPanX = 0; currentPanY = 0;
        document.getElementById('canvas-wrapper').style.transform = `translate(0px, 0px)`;
        document.getElementById('workspace').style.backgroundPosition = `0px 0px`;
        saveState(); updateDimensions(); 
    } 
}

function updateOrderSummary() {
    const modules = Array.from(document.querySelectorAll('.canvas-module'));
    if (tvarkytiGrupiuSarasa()) loadModel(modelSelect.value); // V2.15: vien DESO baldui — be V gr. (meniu kainos — pagal naują grupę)
    rodytiAudinioPastaba(); // V2.04: pasikeitus baldui audinys gali būti kito gamintojo
    const { eilutes, total } = samata(modules); // V1.79: kartu su pagalvėlėmis
    orderList.innerHTML = eilutes.length ? eilutes.map(e => `<div class="order-item"><span><b>${e.qty}x</b> ${escapeHtml(e.name)}</span><span>${e.unit * e.qty} €</span></div>`).join('') : '<div style="color:#888; text-align:center; padding: 20px 0;">Sofa tuščia</div>';
    
    // Pasiūlymo peržiūroje (?proposal=) šio elemento nėra — be patikros pasukus
    // telefoną nulūždavo perpiešimas ir dingdavo modulių užrašai.
    const chainEl = document.getElementById('module-chain-display');
    if (chainEl) chainEl.innerHTML = specifikacijaEkranui(modules).map(e => `<div><b>${escapeHtml(e.p)}:</b> ${escapeHtml(e.t)}</div>`).join('');
    
    totalPriceEl.innerText = total;
}

// Ar modulis yra porankis ar staliukas (kataloge isArmrest / isTable) — ne sėdima dalis.
function yraPriedas(m) {
    const base = (typeof rawModels !== 'undefined' && rawModels[m.dataset.collection])
        ? rawModels[m.dataset.collection].find(x => x.id === m.dataset.id) : null;
    return !!(base && (base.isArmrest || base.isTable));
}

// Nustato, kurios pusės yra sofos „nugara" (kur baldas statomas prie sienos).
// PAGRINDINIS būdas – geometrinis: L formos „įpjova" (tuščias gabaritinio stačiakampio
// kampas) rodo priekį/kambario pusę, o nugaros yra dvi priešingos pusės. Veikia
// nepriklausomai nuo to, ar moduliai pasukti. ATSARGINIS – pagal atlošų atsukimą (tiesioms
// sofoms be įpjovos). Jei nieko – numatytoji padėtis (viršus + dešinė), kad nesugriūtų.
function detectBackSides(groupModules) {
    if (!groupModules || groupModules.length === 0) return { widthOnTop: true, depthOnLeft: false, isLShape: false };

    // Modulių ašims lygiagretūs stačiakampiai (90° pasukimai duoda tikslų stačiakampį).
    let sc = (typeof scale !== 'undefined' && scale) ? scale : 1;
    let rects = groupModules.map(m => {
        let angle = (parseInt(m.dataset.angle) || 0) * Math.PI / 180;
        let dx = parseFloat(m.dataset.w) * sc / 2, dy = parseFloat(m.dataset.h) * sc / 2;
        let cx = parseFloat(m.style.left) + parseFloat(m.style.width) / 2;
        let cy = parseFloat(m.style.top) + parseFloat(m.style.height) / 2;
        let xs = [], ys = [];
        [{ x: -dx, y: -dy }, { x: dx, y: -dy }, { x: dx, y: dy }, { x: -dx, y: dy }].forEach(c => {
            xs.push(cx + c.x * Math.cos(angle) - c.y * Math.sin(angle));
            ys.push(cy + c.x * Math.sin(angle) + c.y * Math.cos(angle));
        });
        return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
    });
    // Formą (kampas / U) lemia SĖDIMI moduliai: porankiai ir staliukai neskaičiuojami,
    // kitaip trumpas porankis šezlongo pusėje „užpildo" kampą ir kampas neatpažįstamas.
    const sedimi = rects.filter((r, i) => !yraPriedas(groupModules[i]));
    if (sedimi.length >= 2) rects = sedimi;
    let bMinX = Math.min(...rects.map(r => r.minX)), bMaxX = Math.max(...rects.map(r => r.maxX));
    let bMinY = Math.min(...rects.map(r => r.minY)), bMaxY = Math.max(...rects.map(r => r.maxY));
    let w = bMaxX - bMinX, h = bMaxY - bMinY;
    let inset = Math.max(6, Math.min(w, h) * 0.15);
    let covered = (px, py) => rects.some(r => px >= r.minX - 1 && px <= r.maxX + 1 && py >= r.minY - 1 && py <= r.maxY + 1);
    let empty = {
        TL: !covered(bMinX + inset, bMinY + inset),
        TR: !covered(bMaxX - inset, bMinY + inset),
        BL: !covered(bMinX + inset, bMaxY - inset),
        BR: !covered(bMaxX - inset, bMaxY - inset)
    };
    let empties = Object.keys(empty).filter(k => empty[k]);
    if (empties.length === 1) {
        let e = empties[0];
        return {
            widthOnTop: (e === 'BL' || e === 'BR'),   // tuščias apačioje -> plotis viršuje (nugara)
            depthOnLeft: (e === 'TR' || e === 'BR'),    // tuščias dešinėje -> gylis kairėje (nugara)
            isLShape: true
        };
    }

    // U forma: kampai užimti, bet viena kraštinės vidurio anga („burna") tuščia.
    if (empties.length === 0) {
        let midX = (bMinX + bMaxX) / 2, midY = (bMinY + bMaxY) / 2;
        let openings = [];
        if (!covered(midX, bMinY + inset)) openings.push('top');
        if (!covered(midX, bMaxY - inset)) openings.push('bottom');
        if (!covered(bMinX + inset, midY)) openings.push('left');
        if (!covered(bMaxX - inset, midY)) openings.push('right');
        if (openings.length === 1) {
            let o = openings[0];
            return {
                widthOnTop: o !== 'top',      // anga viršuje -> plotis apačioje (nugara)
                depthOnLeft: o === 'right',    // anga dešinėje -> gylis kairėje
                isLShape: false
            };
        }
    }

    // ATSARGINIS: pagal atlošus (tiesioms sofoms). Atlošas bazėje (0,-1), pasukamas kampu.
    let up = 0, down = 0, left = 0, right = 0;
    groupModules.forEach(m => {
        let isPuff = /^pf/i.test(m.dataset.id || '') || /^pf/i.test(m.dataset.name || '');
        if (yraPriedas(m) || isPuff) return;
        let ang = (parseInt(m.dataset.angle) || 0) * Math.PI / 180;
        let bx = Math.sin(ang), by = -Math.cos(ang);
        if (Math.abs(bx) > Math.abs(by)) { if (bx > 0) right++; else left++; }
        else { if (by > 0) down++; else up++; }
    });
    return { widthOnTop: up >= down, depthOnLeft: left > right, isLShape: false };
}

// V2.05: pilnas matmenų tekstas — DOKUMENTAMS (PDF, gamybos brėžinys, kliento pasiūlymas, CRM). Ekrano langelis pardavėjo lange trumpesnis:
// kol matmenų linijos įjungtos, baldų matmenų jame nėra (jie prie linijų) — tik lova, kambarys, atstumai ir įspėjimai; nieko — langelio nėra.
let pilniMatmenys = '';
function rodytiMatmenis(eilutes, ekranui) {
    const kambario = kambarioInfoEilutes();
    pilniMatmenys = eilutes.concat(kambario).join('<br>');
    document.getElementById('dimension-display').innerHTML = PARDAVEJO_LANGAS ? ekranui.concat(kambario).join('<br>') : pilniMatmenys;
}

function updateDimensions() {
    piestiPagalviuEile(); // V1.80: pagalvėlių eilė seka paskui baldus (ir pastumtus nuotraukai)
    const modules = Array.from(document.querySelectorAll('.canvas-module'));
    const svgAr = document.getElementById('svg-arrows');
    
    svgAr.style.overflow = 'visible';
    
    if (modules.length === 0) {
        rodytiMatmenis(['Išmatavimai: <b>0 x 0 cm</b>'], []);
        svgAr.style.display = 'none';
        return;
    }
    
    // V1.77: baldai ir jų matmenys — bendra taisyklė (balduSkaiciavimas), tie patys baldai ir numeriai kaip specifikacijoje ir CRM.
    // Matmenų linijos — pagal SUSKLEISTŲ modulių kampus (išskleista sofa-lova baldo matmenų nekeičia; lova rodoma atskirai).
    const bald = balduSkaiciavimas(modules);
    let groups = bald.grupes;
    const modRibos = bald.moduliai.map(md => {
        const k = modulioKampai(md, isskleistiMatmenys(md), modulioForma(md)).kampai.map(p => ({ x: p.x * scale, y: p.y * scale }));
        const xs = k.map(p => p.x), ys = k.map(p => p.y);
        return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
    });

    let GMinX = Infinity, GMinY = Infinity, GMaxX = -Infinity, GMaxY = -Infinity;
    modRibos.forEach(r => {
        GMinX = Math.min(GMinX, r.minX); GMaxX = Math.max(GMaxX, r.maxX);
        GMinY = Math.min(GMinY, r.minY); GMaxY = Math.max(GMaxY, r.maxY);
    });
    let GCX = (GMinX + GMaxX) / 2, GCY = (GMinY + GMaxY) / 2;

    let svgContent = `<defs><marker id="tick" markerWidth="1.5" markerHeight="10" refX="0.75" refY="5" orient="auto"><rect x="0" y="0" width="1.5" height="10" fill="#555" /></marker></defs>`;
    svgAr.style.display = (dimState > 0) ? 'block' : 'none';
    
    let displayTexts = [], lovos = [];

    groups.forEach((g, index) => {
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        let sleepContributors = [];
        
        g.forEach((m, j) => {
            const r = modRibos[bald.indeksai[index][j]];
            minX = Math.min(minX, r.minX); maxX = Math.max(maxX, r.maxX); minY = Math.min(minY, r.minY); maxY = Math.max(maxY, r.maxY);
            if (m.dataset.isExpanded === 'true' || m.dataset.isChaise === 'true') sleepContributors.push(m);
        });

        let cx = (minX + maxX)/2, cy = (minY + maxY)/2;
        const totalW = bald.matmenys[index].plotis, totalH = bald.matmenys[index].gylis;
        
        let groupName = groups.length > 1 ? `Baldo ${index + 1} išmatavimai:` : `Išmatavimai:`;
        let textPart = `${groupName} <b style="color:#007bff">${totalW} x ${totalH} cm</b>`; 

        if (sleepContributors.length > 0) {
            let sGroups = [], sUnvisited = new Set(sleepContributors);
            while(sUnvisited.size > 0) {
                let sStart = sUnvisited.values().next().value, sg = new Set([sStart]), sAdded = true;
                while(sAdded) {
                    sAdded = false;
                    for(let other of sUnvisited) {
                        if(!sg.has(other)) {
                            for(let sm of sg) {
                                let r1 = sm.getBoundingClientRect(), r2 = other.getBoundingClientRect();
                                if(!(r1.right < r2.left-2 || r1.left > r2.right+2 || r1.bottom < r2.top-2 || r1.top > r2.bottom+2)) { sg.add(other); sAdded = true; break; }
                            }
                        }
                    }
                }
                sGroups.push(Array.from(sg)); sg.forEach(m => sUnvisited.delete(m));
            }
            let validSleepGroups = sGroups.filter(sg => sg.some(m => m.dataset.isExpanded === 'true'));
            if (validSleepGroups.length > 0) {
                let sleepTexts = validSleepGroups.map(sg => {
                    let sW = 0, maxH = 0;
                    sg.forEach(m => { sW += parseInt(m.dataset.sleepw)||0; maxH = Math.max(maxH, parseInt(m.dataset.sleeph)||0); });
                    return `<b style="color:#28a745">${sW} x ${maxH} cm</b>`;
                });
                textPart += ` | Lova: ${sleepTexts.join(' / ')}`;
                lovos.push(`${groups.length > 1 ? `${index + 1} baldo lova` : 'Lova'}: ${sleepTexts.join(' / ')}`);
            }
        }
        displayTexts.push(textPart);

        if (dimState > 0) {
            let offset = 28;
            let topY = minY - offset, bottomY = maxY + offset;
            let leftX = minX - offset, rightX = maxX + offset;

            let back = detectBackSides(g);
            let lineY = back.widthOnTop ? topY : bottomY;
            let textY = back.widthOnTop ? (lineY - 6) : (lineY + 16);
            let lineX = back.depthOnLeft ? leftX : rightX;
            let textX = back.depthOnLeft ? (lineX - 6) : (lineX + 16);
            let wAnchorY = back.widthOnTop ? minY : maxY;
            let dAnchorX = back.depthOnLeft ? minX : maxX;

            let extStyle = "stroke='#aaa' stroke-width='0.5' stroke-dasharray='4,4' fill='none'";
            svgContent += `<line x1="${minX}" y1="${wAnchorY}" x2="${minX}" y2="${lineY}" ${extStyle} />`;
            svgContent += `<line x1="${maxX}" y1="${wAnchorY}" x2="${maxX}" y2="${lineY}" ${extStyle} />`;
            svgContent += `<line x1="${dAnchorX}" y1="${minY}" x2="${lineX}" y2="${minY}" ${extStyle} />`;
            svgContent += `<line x1="${dAnchorX}" y1="${maxY}" x2="${lineX}" y2="${maxY}" ${extStyle} />`;

            svgContent += `<path d="M ${minX} ${lineY} L ${maxX} ${lineY}" stroke="#555" stroke-width="0.8" fill="none" marker-start="url(#tick)" marker-end="url(#tick)" />`;
            svgContent += `<text x="${cx}" y="${textY}" fill="#333" font-size="10" font-weight="500" text-anchor="middle" font-family="sans-serif" paint-order="stroke" stroke="#ffffff" stroke-width="3">${totalW} cm</text>`;
            
            svgContent += `<path d="M ${lineX} ${minY} L ${lineX} ${maxY}" stroke="#555" stroke-width="0.8" fill="none" marker-start="url(#tick)" marker-end="url(#tick)" />`;
            svgContent += `<text x="${textX}" y="${cy + 4}" transform="rotate(-90 ${textX} ${cy + 4})" fill="#333" font-size="10" font-weight="500" text-anchor="middle" font-family="sans-serif" paint-order="stroke" stroke="#ffffff" stroke-width="3">${totalH} cm</text>`;

            // --- Papildomas GYLIO matmuo (modulio gylis) L formoms, trumpojoje pusėje ---
            // Dedamas priešingoje pusėje nei aukščio linija, tolimajame gale, ir apima tik
            // ten esančio modulio storį (nugaros gylį), pvz. ~110 cm.
            if (back.isLShape) {
                let depthOnRight = back.depthOnLeft; // aukštis kairėje -> gylis dešinėje (ir atvirkščiai)
                let dRects = g.map((m, j) => modRibos[bald.indeksai[index][j]]); // suskleisti moduliai (V1.77)
                // Gylis matuojamas pagal kraštinį SĖDIMĄ modulį, ne pagal porankį ar
                // staliuką (jie dažnai trumpesni: pvz. PILLOVE porankis 96, sofa 102)
                let sedimi = dRects.filter((r, i) => !yraPriedas(g[i]));
                if (!sedimi.length) sedimi = dRects;
                // Sofa pasukta 90° (ilgoji pusė vertikali) — gylis matuojamas horizontaliai,
                // trumpojo galo viršuje arba apačioje (anksčiau čia matuodavo modulio plotį)
                let vertikali = (maxY - minY) > (maxX - minX);
                if (vertikali) {
                    let farOnBottom = back.widthOnTop; // plotis viršuje -> gylis apačioje (ir atvirkščiai)
                    let krastasY = farOnBottom ? Math.max(...sedimi.map(r => r.maxY)) : Math.min(...sedimi.map(r => r.minY));
                    let farY = farOnBottom ? sedimi.filter(r => r.maxY >= krastasY - 2) : sedimi.filter(r => r.minY <= krastasY + 2);
                    if (farY.length) {
                        let dMinX = Math.min(...farY.map(r => r.minX)), dMaxX = Math.max(...farY.map(r => r.maxX));
                        let depthCm = Math.round((dMaxX - dMinX) / scale);
                        let dOff = 20;
                        let dLineY = farOnBottom ? (maxY + dOff) : (minY - dOff);
                        let dEdgeY = farOnBottom ? maxY : minY;
                        let dTextY = farOnBottom ? (dLineY + 14) : (dLineY - 6);
                        let dExt = "stroke='#aaa' stroke-width='0.5' stroke-dasharray='4,4' fill='none'";
                        svgContent += `<line x1="${dMinX}" y1="${dEdgeY}" x2="${dMinX}" y2="${dLineY}" ${dExt} />`;
                        svgContent += `<line x1="${dMaxX}" y1="${dEdgeY}" x2="${dMaxX}" y2="${dLineY}" ${dExt} />`;
                        svgContent += `<path d="M ${dMinX} ${dLineY} L ${dMaxX} ${dLineY}" stroke="#555" stroke-width="0.8" fill="none" marker-start="url(#tick)" marker-end="url(#tick)" />`;
                        svgContent += `<text x="${(dMinX + dMaxX) / 2}" y="${dTextY}" fill="#333" font-size="10" font-weight="500" text-anchor="middle" font-family="sans-serif" paint-order="stroke" stroke="#ffffff" stroke-width="3">${depthCm} cm</text>`;
                    }
                }
                let krastas = depthOnRight ? Math.max(...sedimi.map(r => r.maxX)) : Math.min(...sedimi.map(r => r.minX));
                let far = vertikali ? [] : (depthOnRight ? sedimi.filter(r => r.maxX >= krastas - 2) : sedimi.filter(r => r.minX <= krastas + 2));
                if (far.length) {
                    let dMinY = Math.min(...far.map(r => r.minY)), dMaxY = Math.max(...far.map(r => r.maxY));
                    let depthCm = Math.round((dMaxY - dMinY) / scale);
                    let dOff = 20;
                    let dLineX = depthOnRight ? (maxX + dOff) : (minX - dOff);
                    let dEdgeX = depthOnRight ? maxX : minX;
                    let dTextX = depthOnRight ? (dLineX + 14) : (dLineX - 14);
                    let dExt = "stroke='#aaa' stroke-width='0.5' stroke-dasharray='4,4' fill='none'";
                    svgContent += `<line x1="${dEdgeX}" y1="${dMinY}" x2="${dLineX}" y2="${dMinY}" ${dExt} />`;
                    svgContent += `<line x1="${dEdgeX}" y1="${dMaxY}" x2="${dLineX}" y2="${dMaxY}" ${dExt} />`;
                    svgContent += `<path d="M ${dLineX} ${dMinY} L ${dLineX} ${dMaxY}" stroke="#555" stroke-width="0.8" fill="none" marker-start="url(#tick)" marker-end="url(#tick)" />`;
                    svgContent += `<text x="${dTextX}" y="${(dMinY + dMaxY) / 2 + 4}" transform="rotate(-90 ${dTextX} ${(dMinY + dMaxY) / 2 + 4})" fill="#333" font-size="10" font-weight="500" text-anchor="middle" font-family="sans-serif" paint-order="stroke" stroke="#ffffff" stroke-width="3">${depthCm} cm</text>`;
                }
            }
        }
    });

    if (dimState === 2 && groups.length > 1) {
        let offset = 65; 
        let totalW = Math.round((GMaxX - GMinX) / scale), totalH = Math.round((GMaxY - GMinY) / scale);
        
        let extStyle = "stroke='#007bff' stroke-width='0.5' stroke-dasharray='4,4' fill='none' opacity='0.5'";
        svgContent += `<line x1="${GMinX}" y1="${GMinY}" x2="${GMinX}" y2="${GMinY - offset}" ${extStyle} />`;
        svgContent += `<line x1="${GMaxX}" y1="${GMinY}" x2="${GMaxX}" y2="${GMinY - offset}" ${extStyle} />`;
        svgContent += `<line x1="${GMaxX}" y1="${GMinY}" x2="${GMaxX + offset}" y2="${GMinY}" ${extStyle} />`;
        svgContent += `<line x1="${GMaxX}" y1="${GMaxY}" x2="${GMaxX + offset}" y2="${GMaxY}" ${extStyle} />`;

        svgContent += `<path d="M ${GMinX} ${GMinY - offset} L ${GMaxX} ${GMinY - offset}" stroke="#007bff" stroke-width="1.2" fill="none" marker-start="url(#tick)" marker-end="url(#tick)" />`;
        svgContent += `<text x="${GCX}" y="${GMinY - offset - 6}" fill="#007bff" font-size="11" font-weight="bold" text-anchor="middle" font-family="sans-serif" paint-order="stroke" stroke="#ffffff" stroke-width="4">${totalW} cm (Viso)</text>`;
        
        svgContent += `<path d="M ${GMaxX + offset} ${GMinY} L ${GMaxX + offset} ${GMaxY}" stroke="#007bff" stroke-width="1.2" fill="none" marker-start="url(#tick)" marker-end="url(#tick)" />`;
        svgContent += `<text x="${GMaxX + offset + 18}" y="${GCY + 5}" transform="rotate(-90 ${GMaxX + offset + 18} ${GCY + 5})" fill="#007bff" font-size="11" font-weight="bold" text-anchor="middle" font-family="sans-serif" paint-order="stroke" stroke="#ffffff" stroke-width="4">${totalH} cm (Viso)</text>`;
        
        displayTexts.unshift(`<b>Bendri išmatavimai:</b> <b style="color:#007bff">${totalW} x ${totalH} cm</b>`); 
    }

    svgAr.innerHTML = svgContent;
    zymetiUzKambarioRibu();
    if (window.piestiInterjera) window.piestiInterjera(); // kameros žiūri į baldą — jam pajudėjus, pasisuka
    rodytiMatmenis(displayTexts, dimState > 0 ? lovos : displayTexts);
}

// Matmenų užrašas meniu. Paprastai "plotis x gylis", bet netaisyklingos formos
// moduliai (pvz. MUTO STKS trapecija) turi savo užrašą modulio lauke `dim`.
function matmenuTekstas(mod) {
    return mod.dim || (mod.w + "x" + mod.h);
}

// Gavus naujas kainas iš debesies (be puslapio perkrovimo; kviečia
// firebase-init.js) — perpiešiamas modulių meniu, sąmata ir užrašai.
function atnaujintiKainuRodyma() {
    try { loadModel(modelSelect.value); } catch (e) { console.warn(e); }
    updateOrderSummary(); updateLabels();
    Object.keys(pasiulymoLangai).forEach((l) => uzpildytiBendrais(l)); // pasiūlymo langas atvertas dar negavus bendrų tekstų
}

// V2.06: moduliai su „tikPardavejui“ (kaina dar įvertinta) klientų puslapio meniu nerodomi; gauta nuoroda su jais atsidaro kaip visada
const meniuModuliai = (k) => (furnitureModels[k] || []).filter(m => !(m.tikPardavejui && window.HOUMY_KLIENTO_REZIMAS));
function loadModel(modelKey) {
    const list = document.getElementById('module-list'); list.innerHTML = '';
    if(!furnitureModels[modelKey]) return;
    meniuModuliai(modelKey).forEach(mod => {
        const btn = document.createElement('div'); btn.className = 'menu-item';
        btn.innerHTML = `<span>${mod.name}${mod.expandable ? ' ⇕' : ''}<br><small>${matmenuTekstas(mod)} cm</small></span> <span class="menu-price">${getModulePrice(modelKey, mod.id)}€</span>`;
        btn.onclick = () => addModuleToWorkspace(mod, modelKey);
        list.appendChild(btn);
    });
    pagalviuMeniu(modelKey); // V1.79: modulių sąrašo gale — šios kolekcijos pagalvėlės
}

modelSelect.onchange = (e) => { tvarkytiGrupiuSarasa(); loadModel(e.target.value); rodytiAudinioPastaba(); };
document.getElementById('fabric-group-select').onchange = () => { audinysPagalGrupe(); loadModel(modelSelect.value); updateOrderSummary(); irasytiGrupe(); };

// ---- V2.04: audinys ir jo kainų grupė (Ramūnas, 2026-12-16; sąrašas — duomenys.js AUDINIAI) ----
// Audinio tekstas („Moly 05“) laikomas vienoje vietoje — pasiūlymo lango lauke #client-fabric: iš jo jį ima PDF, nuoroda klientui, 3D vaizdas,
// pardavėjo įrankis ir CRM. Kairės juostos „Audinys“ ir „Spalvos nr.“ rodo ir keičia tą patį tekstą (klientų puslapyje jų nėra).
// ŽMOGUI pasirinkus ar įrašius sąrašo audinį, grupė ir kaina nusistato pačios; grupę pakeitus ranka, kitos grupės audinys išvalomas (su „Grąžinti“).
// ATKURIANT darbą (archyvas, pasiūlymas, CRM, įrankis) grupė nekeičiama — jei ji skiriasi nuo audinio, parodoma pastaba su mygtuku. Taip pat ir kai
// lauke IWC ir Wersal (DESO) baldai kartu: grupė visiems viena, todėl vieno gamintojo audinys pats kito kainos nekeičia.
let audinioPranesimas = ''; // vienkartinis pranešimas po veiksmo („Grupė pakeista“)
let grazintinasAudinys = ''; // ranka pakeitus grupę išvalytas audinys — prie pranešimo mygtukas „Grąžinti“
let audinysKeiciaGrupe = false;
const audinioTekstas = () => (document.getElementById('client-fabric')?.value || '').trim(); // pasiūlymo peržiūroje lauko gali nebūti
const baldoKolekcijos = () => {
    const k = [...new Set(Array.from(document.querySelectorAll('.canvas-module'), (m) => m.dataset.collection))];
    return k.length ? k : [modelSelect.value];
};
const galimiAudiniai = () => audiniuSarasas(baldoKolekcijos());
// Ir IWC vardu įrašytas audinys („Polly 05“) — originalus („Moly 05“)
const dabartinisAudinys = (tekstas = audinioTekstas()) => atpazintiAudinioTeksta(originalusAudinys(tekstas, baldoKolekcijos()), galimiAudiniai());
const keliuGamintoju = () => new Set(baldoKolekcijos().map(audiniuGamintojas)).size > 1;
const audinioGrupe = () => Number(document.getElementById('fabric-group-select').value) || 1;
// V2.15 (Ramūnas, 2026-12-18): Wersal (DESO) turi tik I–IV audinių grupes, todėl vien iš jų sudėtam baldui V gr. nesiūloma (paslėpta ir
// nepasirenkama — ir CRM lange, kuris kainas siunčia tik rodomoms grupėms). Buvusi V (sena nuoroda, darbas) tampa IV: DESO V gr. kaina lygi IV,
// todėl suma nesikeičia. Sumaišytame IWC + DESO balde V lieka. Grąžina true, kai grupė pakeista.
// Pasiūlymo peržiūra (?proposal=) — klientui pateiktas dokumentas: grupė rodoma tokia, kokia įrašyta (Codex, 2026-12-18).
const PASIULYMO_PERZIURA = new URLSearchParams(location.search).has('proposal');
function tvarkytiGrupiuSarasa() {
    const sel = document.getElementById('fabric-group-select');
    if (!sel || PASIULYMO_PERZIURA) return false;
    const riba = kainuGrupiuRiba(baldoKolekcijos());
    for (const o of sel.options) { const virs = Number(o.value) > riba; o.hidden = virs; o.disabled = virs; }
    if (audinioGrupe() <= riba) return false;
    sel.value = String(riba);
    irasytiGrupe();
    return true;
}

// Kodėl audinys netinka kainai: { nera: kainos neturime, spalva: tokios spalvos nėra (V2.10, tik pardavėjui), taikyti: audinio grupė,
// laisvas: nėra sąraše, t: paaiškinimas }; tinka ar neįrašytas — null
function audinioNeatitikimas(tekstas, kolekcijos, grupe) {
    if (!tekstas) return null;
    const sarasas = audiniuSarasas(kolekcijos), a = atpazintiAudinioTeksta(originalusAudinys(tekstas, kolekcijos), sarasas)?.audinys;
    if (a && !a.kaina) return { nera: true, t: `${a.vardas} — ${a.grupe} gr.: kainos dar nėra.` };
    const sk = !window.HOUMY_KLIENTO_REZIMAS && spalvosKlaida(tekstas, kolekcijos); // klientų puslapyje spalva laisva, kaip iki šiol
    if (sk) return { spalva: true, t: sk.t };
    if (a) return a.grupe === grupe ? null : { taikyti: a.grupe, t: `${a.vardas} — ${a.grupe} gr., o kaina skaičiuojama pagal ${grupe} gr.` };
    if (sarasas.some((x) => `${audinioRaktas(tekstas)} `.startsWith(x.raktas + ' '))) return { t: 'Šio audinio grupė pas IWC ir Wersal skiriasi — patikrinkite grupę.' };
    return { laisvas: true, t: `${[...new Set(kolekcijos.map(audiniuGamintojas))].join(' ir ')} sąraše tokio audinio nėra — grupę pasirinkite patys.` };
}
// Prieš pasiūlymą klientui (PDF, nuoroda): 6–7 gr. audinys galėjo likti iš seno darbo — be kainos pasiūlymo nekuriame; V2.10: ir su Wersal spalva,
// kurios nėra kortelėje. (Į CRM perkelti galima: ten apie grupę ir spalvą perspėja pati CRM, o užsakymo su sutarta kaina išdėstymą turi būti galima keisti.)
function audinysBeKainos() {
    const n = audinioNeatitikimas(audinioTekstas(), baldoKolekcijos(), audinioGrupe());
    if (n?.nera) alert(`${n.t} Pasirinkite kitą audinį.`);
    else if (n?.spalva) alert(n.t);
    return !!(n?.nera || n?.spalva);
}

// Programiškai (ir po žmogaus pasirinkimo): tekstas visur vienodas, grupė — ne
function nustatytiAudinioTeksta(tekstas, pranesimas = '') {
    const laukas = document.getElementById('client-fabric');
    if (!laukas) return;
    laukas.value = String(tekstas || '').trim();
    rodytiAudinioLaukus();
    audinioPranesimas = pranesimas;
    grazintinasAudinys = '';
    if (pranesimas) setTimeout(() => { if (audinioPranesimas === pranesimas && !grazintinasAudinys) { audinioPranesimas = ''; rodytiAudinioPastaba(); } }, 8000);
    irasytiAudini();
    rodytiAudinioPastaba();
    laukas.dispatchEvent(new Event('audinys')); // tikroviško vaizdo paaiškinimas
}
function irasytiAudini() {
    try { localStorage.setItem(AUDINIO_RAKTAS, audinioTekstas()); } catch (e) { /* atmintis neleidžiama */ }
}
function rodytiAudinioLaukus() {
    const vardas = document.getElementById('audinio-paieska'), nr = document.getElementById('audinio-nr');
    if (!vardas) return;
    // V2.10: sumaišytame IWC + DESO balde audinys, kurio grupė pas gamintojus skiriasi („Bellagio“, „Whisper“), grupės neturi, bet spalva atskiriama
    const a = dabartinisAudinys() || audinioSpalvos(audinioTekstas(), baldoKolekcijos());
    vardas.value = a ? a.audinys.vardas : audinioTekstas();
    nr.value = a ? a.likutis : '';
}
// Žmogus baigė rašyti ar pasirinko iš sąrašo: atpažintas audinys — originaliu pavadinimu ir su savo grupe
function patvirtintiAudini(tekstas, { taikyti = false, pasiulymoLange = false } = {}) {
    const a = dabartinisAudinys(tekstas);
    if (!a) { // grupė nespėjama; Wersal spalvą vis tiek įrašome kaip kortelėje (V2.10)
        const as = audinioSpalvos(tekstas, baldoKolekcijos());
        return nustatytiAudinioTeksta(as ? as.audinys.vardas + (as.likutis ? ' ' + (kortelesKodas(tekstas, baldoKolekcijos()) || as.likutis) : '') : tekstas);
    }
    const { audinys } = a, likutis = kortelesKodas(tekstas, baldoKolekcijos()) || a.likutis; // V2.10: Wersal spalva — kaip kortelėje („Aragon 3“ → „03“)
    if (!audinys.kaina) {
        nustatytiAudinioTeksta('', `${audinys.vardas} — ${audinys.grupe} gr.: kainos dar nėra, pasirinkti negalima.`);
        if (pasiulymoLange) alert(audinioPranesimas); // kad iškart spaudžiant „Generuoti PDF“ pasiūlymas netyčia neliktų be audinio
        return;
    }
    const kitaGrupe = audinys.grupe !== audinioGrupe() && (taikyti || !keliuGamintoju());
    nustatytiAudinioTeksta(audinys.vardas + (likutis ? ' ' + likutis : ''), kitaGrupe ? `${audinys.vardas} — ${audinys.grupe} gr. Grupė pakeista.` : '');
    if (kitaGrupe) taikytiAudinioGrupe(audinys.grupe);
}
function taikytiAudinioGrupe(grupe) {
    const sel = document.getElementById('fabric-group-select');
    audinysKeiciaGrupe = true;
    try { sel.value = String(grupe); sel.dispatchEvent(new Event('change')); } finally { audinysKeiciaGrupe = false; }
}
// Grupė pakeista ranka
function audinysPagalGrupe() {
    if (audinysKeiciaGrupe) return;
    const a = dabartinisAudinys();
    if (!a || a.audinys.grupe === audinioGrupe()) { if (!grazintinasAudinys) audinioPranesimas = ''; return; }
    if (keliuGamintoju()) return; // grupė — ir kito gamintojo baldams: lieka pastaba
    const buves = audinioTekstas();
    nustatytiAudinioTeksta('', `${buves} — ${a.audinys.grupe} gr., todėl audinys išvalytas.`);
    grazintinasAudinys = buves;
    rodytiAudinioPastaba();
}
function rodytiAudinioPastaba() {
    const vietos = document.querySelectorAll('.audinio-pastaba');
    if (!vietos.length) return;
    if (!document.activeElement?.closest('#audinio-laukai')) rodytiAudinioLaukus(); // pasikeitė baldas — gal ir gamintojas
    const tekstas = audinioTekstas(), n = audinioNeatitikimas(tekstas, baldoKolekcijos(), audinioGrupe());
    const pastaba = n ? n.t : audinioPranesimas, taikyti = n?.taikyti;
    document.getElementById('audinio-nr')?.setAttribute('aria-invalid', String(!!n?.spalva)); // V2.10: tokios spalvos nėra — laukas raudonas
    vietos.forEach((d) => {
        d.hidden = !pastaba;
        d.classList.toggle('demesio', !!(taikyti || n?.nera || n?.spalva));
        d.textContent = pastaba;
        const grazinti = !tekstas && grazintinasAudinys;
        if (!taikyti && !grazinti) return;
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = taikyti ? `Taikyti ${taikyti} gr.` : 'Grąžinti';
        b.onclick = () => patvirtintiAudini(taikyti ? audinioTekstas() : grazinti, { taikyti: true });
        d.append(' ', b);
    });
}
(function audinioPasirinkimas() {
    const laukas = document.getElementById('client-fabric'), paieska = document.getElementById('audinio-paieska');
    if (!laukas || !paieska) return; // klientų puslapis
    const nr = document.getElementById('audinio-nr'), sarasas = document.getElementById('audinio-sarasas');
    let rodomi = [], zymeti = -1, rasyta = false;
    const uzdaryti = () => { sarasas.hidden = true; zymeti = -1; paieska.setAttribute('aria-expanded', 'false'); paieska.removeAttribute('aria-activedescendant'); };
    const pazymeti = (i) => {
        zymeti = i;
        Array.from(sarasas.children).forEach((el, j) => el.setAttribute('aria-selected', String(j === i)));
        const el = sarasas.children[i];
        if (el) { el.scrollIntoView({ block: 'nearest' }); paieska.setAttribute('aria-activedescendant', el.id); } else paieska.removeAttribute('aria-activedescendant');
    };
    const rodyti = (visi) => {
        const tinka = galimiAudiniai(), keli = new Set(tinka.map((a) => a.gamintojas)).size > 1;
        rodomi = audiniuPaieska(visi ? '' : paieska.value, tinka);
        sarasas.replaceChildren(...rodomi.map((a, i) => {
            const d = document.createElement('div'), v = document.createElement('span'), g = document.createElement('small');
            d.id = 'audinys-' + i;
            d.setAttribute('role', 'option');
            if (!a.kaina) d.setAttribute('aria-disabled', 'true');
            v.textContent = a.vardas + (keli ? ` (${a.gamintojas})` : '');
            g.textContent = a.kaina ? `${a.grupe} gr.` : `${a.grupe} gr. · kainos nėra`;
            d.append(v, g);
            return d;
        }));
        sarasas.hidden = !rodomi.length;
        sarasas.style.top = paieska.offsetTop + paieska.offsetHeight + 2 + 'px';
        paieska.setAttribute('aria-expanded', String(!!rodomi.length));
        const dabar = visi && paieska.value ? rodomi.findIndex((a) => a.vardas === paieska.value) : -1;
        pazymeti(dabar >= 0 ? dabar : paieska.value && !visi ? rodomi.findIndex((a) => a.kaina) : -1);
    };
    const rinktis = (a) => {
        if (!a || !a.kaina) return;
        // Spalvos numeris — įrašytas paieškoje kartu su vardu („moly 05“); kitaip tas pats audinys — numeris lieka, kitas audinys — kitas numeris
        const ivesta = dabartinisAudinys(paieska.value), buves = dabartinisAudinys();
        const likutis = (ivesta?.audinys.vardas === a.vardas && ivesta.likutis) || (buves?.audinys.vardas === a.vardas ? nr.value.trim() : '');
        rasyta = false;
        uzdaryti();
        patvirtintiAudini(a.vardas + (likutis ? ' ' + likutis : ''));
        nr.focus();
    };
    const baigti = () => { if (rasyta) { rasyta = false; patvirtintiAudini([paieska.value.trim(), nr.value.trim()].filter(Boolean).join(' ')); } };
    paieska.addEventListener('focus', () => { paieska.select(); rodyti(true); });
    paieska.addEventListener('click', () => { if (sarasas.hidden) rodyti(true); });
    paieska.addEventListener('input', () => { rasyta = true; nr.value = ''; rodyti(false); });
    paieska.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            if (sarasas.hidden) return rodyti(true);
            const z = e.key === 'ArrowDown' ? 1 : -1;
            for (let i = zymeti + z; i >= 0 && i < rodomi.length; i += z) if (rodomi[i].kaina) return pazymeti(i);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (!sarasas.hidden && zymeti >= 0) rinktis(rodomi[zymeti]); else { uzdaryti(); baigti(); }
        } else if (e.key === 'Escape' && !sarasas.hidden) { e.stopPropagation(); uzdaryti(); rasyta = false; rodytiAudinioLaukus(); }
    });
    paieska.addEventListener('blur', () => { uzdaryti(); baigti(); });
    // V2.10: „Spalvos nr.“ — audiniui su gamintojo spalvų sąrašu (Wersal) siūlomos tik jo spalvos, laukelyje lieka numeris; kitiems (IWC) laukas
    // laisvas, kaip iki šiol. Netinkamas kodas neištrinamas: laukas raudonas, pastaba, PDF ir nuoroda stabdomi (audinysBeKainos).
    const spSarasas = document.getElementById('spalvu-sarasas');
    let spRodomos = [], spZymeti = -1;
    const spUzdaryti = () => { spSarasas.hidden = true; spZymeti = -1; nr.setAttribute('aria-expanded', 'false'); nr.removeAttribute('aria-activedescendant'); };
    const spPazymeti = (i) => {
        spZymeti = i;
        Array.from(spSarasas.children).forEach((el, j) => el.setAttribute('aria-selected', String(j === i)));
        const el = spSarasas.children[i];
        if (el) { el.scrollIntoView({ block: 'nearest' }); nr.setAttribute('aria-activedescendant', el.id); } else nr.removeAttribute('aria-activedescendant');
    };
    const spRodyti = (visos) => {
        const as = paieska.value.trim() ? audinioSpalvos(paieska.value.trim(), baldoKolekcijos()) : null;
        spRodomos = !as ? [] : visos ? as.spalvos : spalvuPaieska(as.spalvos, nr.value);
        spSarasas.replaceChildren(...spRodomos.map((s, i) => {
            const d = document.createElement('div');
            d.id = 'spalva-' + i;
            d.setAttribute('role', 'option');
            d.textContent = s.pav ? `${s.kodas} · ${s.pav}` : s.kodas;
            return d;
        }));
        spSarasas.hidden = !spRodomos.length;
        spSarasas.style.top = nr.offsetTop + nr.offsetHeight + 2 + 'px';
        nr.setAttribute('aria-expanded', String(!!spRodomos.length));
        // Pažymima tik tiksliai atitinkanti spalva: „Aragon 5“ + Enter neturi tyliai tapti „56“ (artimesnę pasirenka pats pardavėjas — ↓ ar paspaudęs)
        const dabar = as && nr.value.trim() ? rastiSpalva(nr.value, as.spalvos) : null;
        spPazymeti(dabar ? spRodomos.indexOf(dabar) : -1);
    };
    const spRinktis = (s) => {
        if (!s) return;
        nr.value = s.kodas;
        rasyta = true;
        spUzdaryti();
        baigti();
    };
    nr.addEventListener('focus', () => { nr.select(); spRodyti(true); });
    nr.addEventListener('click', () => { if (spSarasas.hidden) spRodyti(true); });
    nr.addEventListener('input', () => { rasyta = true; spRodyti(false); });
    nr.addEventListener('blur', () => { spUzdaryti(); baigti(); });
    nr.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            if (spSarasas.hidden) { spRodyti(true); if (!spSarasas.hidden) e.preventDefault(); return; }
            e.preventDefault();
            const i = spZymeti + (e.key === 'ArrowDown' ? 1 : -1);
            if (i >= 0 && i < spRodomos.length) spPazymeti(i);
        } else if (e.key === 'Enter') {
            if (!spSarasas.hidden && spZymeti >= 0) { e.preventDefault(); spRinktis(spRodomos[spZymeti]); } else nr.blur();
        } else if (e.key === 'Escape' && !spSarasas.hidden) { e.stopPropagation(); spUzdaryti(); }
    });
    spSarasas.addEventListener('mousedown', (e) => e.preventDefault());
    spSarasas.addEventListener('click', (e) => { const el = e.target.closest('[role="option"]'); if (el) spRinktis(spRodomos[Array.from(spSarasas.children).indexOf(el)]); });
    sarasas.addEventListener('mousedown', (e) => e.preventDefault()); // fokusas lieka lauke, kol pasirenkama
    sarasas.addEventListener('click', (e) => { const el = e.target.closest('[role="option"]'); if (el) rinktis(rodomi[Array.from(sarasas.children).indexOf(el)]); });
    // Pasiūlymo lange rašomas tas pats audinys
    laukas.addEventListener('input', () => { audinioPranesimas = ''; document.querySelectorAll('.audinio-pastaba').forEach((d) => { d.hidden = true; }); });
    laukas.addEventListener('change', () => patvirtintiAudini(audinioTekstas(), { pasiulymoLange: true }));
})();

function selectModule(modEl) {
    if (selectedModule) selectedModule.classList.remove('selected');
    selectedModule = modEl;
    if (selectedModule) selectedModule.classList.add('selected');
}

function startPan(e) {
    if (e.target.id === 'workspace' || e.target.id === 'canvas-wrapper' || e.target.id === 'canvas-area') {
        selectModule(null);
        // Įterptame houmy.lt lange telefone vienas pirštas tuščioje vietoje slenka
        // PUSLAPĮ (kitaip klientas „įstrigtų"); brėžinys stumdomas dviem pirštais.
        if (window.HOUMY_VIENAS_PIRSTAS_SLENKA && e.type === 'touchstart' && e.touches.length === 1) return;
        isPanning = true;
        panStartX = getEventX(e);
        panStartY = getEventY(e);
        initialPanX = currentPanX;
        initialPanY = currentPanY;
        document.getElementById('workspace').style.cursor = 'grabbing';
    }
}

const workspaceArea = document.getElementById('workspace');
workspaceArea.addEventListener('mousedown', startPan);
workspaceArea.addEventListener('touchstart', startPan, {passive: false});

workspaceArea.addEventListener('wheel', (e) => {
    if (e.deltaY < 0) {
        changeZoom(0.05, e);
    } else if (e.deltaY > 0) {
        changeZoom(-0.05, e);
    }
    e.preventDefault(); 
}, { passive: false });

// --- Dviem pirštais (telefone): suspaudus/išskėtus — priartinimas, slenkant — stumdymas ---
let pirstuAtstumas = null, pirstuVidurys = null;
function dviejuPirstuDuomenys(e) {
    const a = e.touches[0], b = e.touches[1];
    return {
        atstumas: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
        x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2
    };
}
workspaceArea.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2 && !isGlobalDragging) {
        const d = dviejuPirstuDuomenys(e);
        pirstuAtstumas = d.atstumas; pirstuVidurys = d;
        isPanning = false; // vieno piršto stumdymas nutraukiamas
    }
}, { passive: true });
workspaceArea.addEventListener('touchmove', (e) => {
    if (e.touches.length !== 2 || pirstuAtstumas === null) return;
    const d = dviejuPirstuDuomenys(e);
    // stumdymas pagal pirštų vidurio judesį
    currentPanX += d.x - pirstuVidurys.x;
    currentPanY += d.y - pirstuVidurys.y;
    document.getElementById('canvas-wrapper').style.transform = `translate(${currentPanX}px, ${currentPanY}px)`;
    workspaceArea.style.backgroundPosition = `${currentPanX}px ${currentPanY}px`;
    pirstuVidurys = d;
    // priartinimas pagal atstumo pokytį (žingsniais, kad nedrebėtų)
    const santykis = d.atstumas / pirstuAtstumas;
    if (Math.abs(santykis - 1) > 0.04) {
        changeZoom(scale * (santykis - 1), { clientX: d.x, clientY: d.y });
        pirstuAtstumas = d.atstumas;
    }
    if (e.cancelable) e.preventDefault();
}, { passive: false });
workspaceArea.addEventListener('touchend', (e) => {
    if (e.touches.length < 2 && pirstuAtstumas !== null) {
        pirstuAtstumas = null; pirstuVidurys = null;
        setTimeout(() => { updateDimensions(); }, 50);
    }
});

function getEventX(e) { return e.type.includes('touch') ? e.touches[0].clientX : e.clientX; }
function getEventY(e) { return e.type.includes('touch') ? e.touches[0].clientY : e.clientY; }

function getConnectedGroup(startModule) {
    let group = new Set([startModule]); let added = true;
    while(added) { added = false; document.querySelectorAll('.canvas-module').forEach(other => { if(!group.has(other)) { for(let m of group) { 
        let r1 = m.getBoundingClientRect(), r2 = other.getBoundingClientRect();
        const susije = nuozulnus(m) || nuozulnus(other) ? moduliaiSujungti(...porosKonturai(m, other)) // V2.06: kaip baldai skaičiuojami ir CRM
            : !(r1.right < r2.left-2 || r1.left > r2.right+2 || r1.bottom < r2.top-2 || r1.top > r2.bottom+2);
        if(susije) { group.add(other); added = true; break; }
    } } }); }
    return Array.from(group);
}

function toggleExpand(modEl) {
    let coll = modEl.dataset.collection; let id = modEl.dataset.id;
    let modData = furnitureModels[coll]?.find(m => m.id === id);
    if (!modData || !modData.expandable) return;
    let isExp = modEl.dataset.isExpanded === 'true';
    let currentW = !isExp ? modData.w : modData.expW, currentH = !isExp ? modData.h : modData.expH;
    let targetW = !isExp ? modData.expW : modData.w, targetH = !isExp ? modData.expH : modData.h;
    let currentAngle = parseInt(modEl.dataset.angle) || 0; let rad = currentAngle * Math.PI / 180;
    let dw = (targetW - currentW) * scale, dh = (targetH - currentH) * scale;
    let rx = (dw/2) * Math.cos(rad) - (dh/2) * Math.sin(rad), ry = (dw/2) * Math.sin(rad) + (dh/2) * Math.cos(rad);
    modEl.style.left = (parseFloat(modEl.style.left) - dw/2 + rx) + 'px'; modEl.style.top = (parseFloat(modEl.style.top) - dh/2 + ry) + 'px';
    modEl.dataset.isExpanded = !isExp;
    modEl.style.width = (targetW * scale) + 'px'; modEl.style.height = (targetH * scale) + 'px';
    modEl.innerHTML = (!isExp ? modData.svgExpanded : modData.svg) + `<span class="label" style="transform:rotate(${-currentAngle}deg)"></span>`;
    atnaujintiJungtiesZymas(modEl); // innerHTML pakeitimas ištrina žymas — atkuriame
    updateLabels(); updateDimensions(); saveState();
}

function addModuleToWorkspace(modData, collectionKey) {
    const el = document.createElement('div'); el.className = 'canvas-module';
    Object.assign(el.dataset, { id:modData.id, name:modData.name, price:modData.price, collection:collectionKey, w:modData.w, h:modData.h, angle:0, isExpanded:'false' });
    if(modData.expandable) { el.dataset.sleepw = modData.sleepW; el.dataset.sleeph = modData.sleepH; }
    if(modData.isChaise) { el.dataset.isChaise = 'true'; el.dataset.sleepw = modData.sleepW; el.dataset.sleeph = modData.sleepH; }
    
    let baseSpawnX = (window.innerWidth < 768 ? 50 : 350) - currentPanX;
    let baseSpawnY = (window.innerWidth < 768 ? 50 : 150) - currentPanY;

    let finalSpawnX = baseSpawnX;
    let finalSpawnY = baseSpawnY;

    const existingModules = Array.from(document.querySelectorAll('.canvas-module'));
    
    if (existingModules.length > 0) {
        let maxRightX = -Infinity;
        let referenceY = baseSpawnY;

        existingModules.forEach(m => {
            let mLeft = parseFloat(m.style.left) || 0;
            let mWidth = parseFloat(m.style.width) || 0;
            let mRight = mLeft + mWidth; 
            
            if (mRight > maxRightX) {
                maxRightX = mRight;
                referenceY = parseFloat(m.style.top) || baseSpawnY; 
            }
        });

        finalSpawnX = maxRightX + 15;
        finalSpawnY = referenceY; 
    }

    el.style.cssText = `width:${modData.w*scale}px; height:${modData.h*scale}px; top:${finalSpawnY}px; left:${finalSpawnX}px; z-index:${zIndexCounter++};`;
    el.innerHTML = modData.svg + `<span class="label"></span>`;
    attachEvents(el); canvasArea.appendChild(el); selectModule(el); 
    // V1.81: naujas modulis uždengė automatiškai padėtą pagalvėlių eilę — ji padedama po baldu iš naujo
    if (pagalviuEilesVieta && !pagalviuEilesVieta.rankine && pagalviuEilePoModuliu()) { pagalviuEilesVieta = null; piestiPagalviuEile(); }
    
    saveState(); 
    // V2.07: naujas modulis, atsidūręs už matomo lauko krašto (dažniausiai telefone), — vaizdas sumažinamas, kad tilptų visas baldas. Niekada nedidinama.
    setTimeout(() => { updateDimensions(); if (el.isConnected && !isGlobalDragging && !isPanning && !matomasLauke(el)) centerWorkspaceToModules(); }, 50);
}
function matomasLauke(el) {
    const r = el.getBoundingClientRect(), v = document.getElementById('workspace').getBoundingClientRect();
    return r.left >= v.left && r.right <= v.right && r.top >= v.top && r.bottom <= v.bottom;
}

// ---- V2.06: prisijungimas nuožulniu kampu (DOVE ENS; nuo V2.07 ir MUTO staliukas STKS) ----
// Modulį nutempus prie ENS nuožulnaus krašto (ar prie jau pasukto modulio galo), kontūras parodo, kur jis stos, o paleistas jis atsistoja
// tiksliai ir pasisuka pats. Vieta ir kampas — iš duomenys.js „galai“. Stačių jungčių tai neliečia: jos pritraukiamos kaip visada.
// Kiek arti savo vietos turi būti modulis, cm. Dar nepasuktas, o jau priglaustas prie nuožulnaus krašto jis būna ~20 cm toliau; telefone — bent 22 px.
const prijungimoAtstumas = () => Math.min(60, Math.max(40, 22 / scale));
let prijungimas = null; // { l, t, a } — cm ir laipsniai
const laipsniai = (a) => ((a % 360) + 360) % 360;
// Kur stos modulis d, prijungtas prie modulio kd (centras kc, kampas ka) kairės ('k') arba dešinės ('d') pusės: { l, t, a } cm; null — nesijungia
function vietaPrieGalo(kd, kc, ka, puse, d) {
    const g = kd.galai?.[puse], s = d.galai?.[puse === 'k' ? 'd' : 'k'];
    if (!g || !s) return null;
    const pasukti = (x, y, a) => { const r = a * Math.PI / 180; return { x: x * Math.cos(r) - y * Math.sin(r), y: x * Math.sin(r) + y * Math.cos(r) }; };
    const a = laipsniai(ka + g[2] - s[2]), p = pasukti(g[0] - kd.w / 2, g[1] - kd.h / 2, ka), q = pasukti(s[0] - d.w / 2, s[1] - d.h / 2, a);
    return { l: kc.x + p.x - q.x - d.w / 2, t: kc.y + p.y - q.y - d.h / 2, a };
}
function rastiPrijungima(el) {
    const d = modulioIrasas(elementoIrasas(el));
    if (!d || !d.galai) return null;
    const cm = (v) => (parseFloat(v) || 0) / scale, centras = (x) => ({ x: cm(x.style.left) + cm(x.style.width) / 2, y: cm(x.style.top) + cm(x.style.height) / 2 });
    const kiti = Array.from(document.querySelectorAll('.canvas-module')).filter(x => x !== el), dabar = centras(el);
    let geriausias = null, atstumas = prijungimoAtstumas();
    kiti.forEach(k => {
        const kd = k.dataset.collection === el.dataset.collection && modulioIrasas(elementoIrasas(k));
        if (!kd || !kd.galai) return;
        const ka = parseInt(k.dataset.angle) || 0, kc = centras(k);
        ['k', 'd'].forEach(puse => {
            const vieta = vietaPrieGalo(kd, kc, ka, puse, d);
            if (!vieta || (vieta.a % 90 === 0 && ka % 90 === 0)) return;
            const toli = Math.hypot(vieta.l + d.w / 2 - dabar.x, vieta.t + d.h / 2 - dabar.y);
            if (toli > atstumas) return;
            const naujas = { c: el.dataset.collection, id: d.id, w: d.w, h: d.h, ...vieta };
            const uzima = (x) => { // kaip porosKonturai: tos pačios kolekcijos modulio tikras kontūras — tik kai bent vienas iš poros pasuktas
                const y = elementoIrasas(x), priePasukto = y.c === naujas.c && (pasuktasKampu(naujas) || pasuktasKampu(y));
                return konturuTarpas(modulioKampai(naujas, null, modulioForma(naujas, priePasukto)).kampai, elementoKonturas(x, priePasukto)) < -3;
            };
            if (kiti.some(uzima)) return; // vieta jau užimta
            geriausias = vieta; atstumas = toli;
        });
    });
    return geriausias;
}
function rodytiPrijungima(el) {
    prijungimas = el ? rastiPrijungima(el) : null;
    let z = document.getElementById('prijungimo-konturas');
    if (!prijungimas) { if (z) z.remove(); return; }
    const d = modulioIrasas(elementoIrasas(el));
    if (!z) {
        z = document.createElement('div'); z.id = 'prijungimo-konturas'; canvasArea.appendChild(z);
        const forma = d.forma || d.formaKampu || [[0, 0], [d.w, 0], [d.w, d.h], [0, d.h]];
        z.innerHTML = `<svg width="100%" height="100%" viewBox="0 0 ${d.w} ${d.h}"><polygon points="${forma.join(' ')}" vector-effect="non-scaling-stroke" /></svg>`;
    }
    z.style.cssText = `left:${prijungimas.l * scale}px; top:${prijungimas.t * scale}px; width:${d.w * scale}px; height:${d.h * scale}px; transform:rotate(${prijungimas.a}deg);`;
}
function nustatytiKampa(el, a) {
    el.dataset.angle = a; el.style.transform = `rotate(${a}deg)`;
    const z = el.querySelector('.label'); if (z) z.style.transform = `rotate(${-a}deg)`;
}
// Kuriuo stačiu kampu modulis stovėjo iki prisijungimo: atimamas (ar pridedamas) kolekcijos jungties kampas — DOVE ENS 60°, MUTO STKS 10° (kelis kartus)
function statusKampas(a, kolekcija) {
    const z = (rawModels[kolekcija] || []).flatMap(m => Object.values(m.galai || {})).map(g => Math.abs(g[2])).find(k => k % 90) || 0;
    for (let n = 1; z && n * z < 90; n++) { if ((a - n * z) % 90 === 0) return laipsniai(a - n * z); if ((a + n * z) % 90 === 0) return laipsniai(a + n * z); }
    return laipsniai(Math.round(a / 90) * 90);
}
// Paleidus modulį: prisijungia arba, jei buvo pasuktas nuožulniai ir liko vienas, vėl atsisuka tiesiai
function baigtiPrijungima(el) {
    const p = prijungimas;
    rodytiPrijungima(null);
    if (p) { el.style.left = p.l * scale + 'px'; el.style.top = p.t * scale + 'px'; nustatytiKampa(el, p.a); updateDimensions(); return; }
    const a = laipsniai(parseInt(el.dataset.angle) || 0);
    if (a % 90 === 0 || !modulioIrasas(elementoIrasas(el))?.galai || getConnectedGroup(el).length > 1) return;
    nustatytiKampa(el, statusKampas(a, el.dataset.collection)); updateDimensions();
}

function globalDragOrPan(e) {
    if (pagalviuEilesTempimas) { // V1.81: pagalvėlių eilė — atskirai nuo baldų
        const t = pagalviuEilesTempimas, dx = getEventX(e) - t.x, dy = getEventY(e) - t.y;
        if (dx || dy) {
            pagalviuEilesVieta = { ...t.vieta, x: t.vieta.x + dx / scale, y: t.vieta.y + dy / scale, beBaldu: false, rankine: true };
            piestiPagalviuEile();
        }
        if (e.cancelable) e.preventDefault();
        return;
    }
    if (isGlobalDragging) {
        const dx = getEventX(e) - dragStartX, dy = getEventY(e) - dragStartY;
        dragGroup.forEach((m, i) => { m.style.left = (dragInitials[i].left + dx) + 'px'; m.style.top = (dragInitials[i].top + dy) + 'px'; });

        if (dx !== 0 || dy !== 0) dragPajudejo = true;
        const snapThreshold = 15; let snapDx = 0, snapDy = 0, snappedX = false, snappedY = false;

        let dRect = {
            left: initialDraggedRect.left + dx, right: initialDraggedRect.right + dx,
            top: initialDraggedRect.top + dy, bottom: initialDraggedRect.bottom + dy
        };

        // Pritraukiama prie ARTIMIAUSIO krašto (anksčiau — prie pirmo pasitaikiusio,
        // todėl kartais likdavo ~10 cm tarpas ir sofa „skildavo" į du baldus).
        let geriausiasX = snapThreshold, geriausiasY = snapThreshold;
        const tikrintiX = (skirtumas) => { if (Math.abs(skirtumas) < geriausiasX) { geriausiasX = Math.abs(skirtumas); snapDx = skirtumas; snappedX = true; } };
        const tikrintiY = (skirtumas) => { if (Math.abs(skirtumas) < geriausiasY) { geriausiasY = Math.abs(skirtumas); snapDy = skirtumas; snappedY = true; } };
        cachedOtherRects.forEach(oRect => {
            tikrintiX(oRect.left - dRect.right);
            tikrintiX(oRect.right - dRect.left);
            tikrintiX(oRect.left - dRect.left);
            tikrintiX(oRect.right - dRect.right);
            tikrintiY(oRect.top - dRect.bottom);
            tikrintiY(oRect.bottom - dRect.top);
            tikrintiY(oRect.top - dRect.top);
            tikrintiY(oRect.bottom - dRect.bottom);
        });
        
        if (snappedX || snappedY) { dragGroup.forEach((m, i) => { m.style.left = (dragInitials[i].left + dx + snapDx) + 'px'; m.style.top = (dragInitials[i].top + dy + snapDy) + 'px'; }); }
        if (dragPajudejo && dragGroup.length === 1) rodytiPrijungima(dragGroup[0]);
        updateDimensions();
        if(e.cancelable) e.preventDefault();
    } else if (isPanning) {
        currentPanX = initialPanX + (getEventX(e) - panStartX);
        currentPanY = initialPanY + (getEventY(e) - panStartY);
        document.getElementById('canvas-wrapper').style.transform = `translate(${currentPanX}px, ${currentPanY}px)`;
        document.getElementById('workspace').style.backgroundPosition = `${currentPanX}px ${currentPanY}px`;
        if(e.cancelable) e.preventDefault();
    }
}

function globalStopDragOrPan() { 
    if (pagalviuEilesTempimas) {
        pagalviuEilesTempimas = null;
        const el = document.getElementById('pagalviu-eile');
        if (el) el.classList.remove('tempiama');
    }
    if (isGlobalDragging) {
        isGlobalDragging = false; 
        dragGroup.forEach(m => m.classList.remove('dragging')); 
        if (dragPajudejo && dragGroup.length === 1) baigtiPrijungima(dragGroup[0]);
        draggedModule = null;
        cachedOtherRects = [];
        // Išsaugoma tik jei modulis tikrai pajudėjo (paprastas paspaudimas
        // nebeužpildo „Atšaukti" istorijos vienodomis būsenomis)
        if (dragPajudejo) saveState();
        dragPajudejo = false;
    }
    if (isPanning) {
        isPanning = false;
        document.getElementById('workspace').style.cursor = 'crosshair';
        setTimeout(() => { updateDimensions(); }, 50); 
    }
}

document.addEventListener('mousemove', globalDragOrPan); 
document.addEventListener('touchmove', globalDragOrPan, {passive: false});
document.addEventListener('mouseup', globalStopDragOrPan); 
document.addEventListener('touchend', globalStopDragOrPan);

function attachEvents(modEl) {
    function startDrag(e) {
        isGlobalDragging = true; 
        draggedModule = modEl; 
        selectModule(modEl); 
        dragGroup = document.getElementById('group-toggle').checked ? getConnectedGroup(modEl) : [modEl];
        let topZ = zIndexCounter++; 
        dragGroup.forEach(m => { m.style.zIndex = topZ; m.classList.add('dragging'); });
        dragStartX = getEventX(e); dragStartY = getEventY(e);
        dragInitials = dragGroup.map(m => ({ left: parseFloat(m.style.left)||0, top: parseFloat(m.style.top)||0 }));
        
        initialDraggedRect = modEl.getBoundingClientRect();
        cachedOtherRects = [];
        document.querySelectorAll('.canvas-module').forEach(other => {
            if (!dragGroup.includes(other)) {
                cachedOtherRects.push(other.getBoundingClientRect());
            }
        });

        if(e.cancelable && !e.type.includes('touch')) e.preventDefault(); 
    }
    modEl.addEventListener('mousedown', startDrag); 
    modEl.addEventListener('touchstart', startDrag, {passive: false});

    modEl.addEventListener('dblclick', () => toggleExpand(modEl));
    let lastTap = 0;
    modEl.addEventListener('touchend', (e) => {
        let currentTime = new Date().getTime(), tapLength = currentTime - lastTap;
        if (tapLength < 300 && tapLength > 0) { toggleExpand(modEl); e.preventDefault(); }
        lastTap = currentTime;
    });
}

function rotateSelected(degrees) {
    if (!selectedModule) return;
    let targetGroup = document.getElementById('group-toggle').checked ? getConnectedGroup(selectedModule) : [selectedModule];
    if (targetGroup.length === 1) {
        let m = targetGroup[0]; let currentAngle = parseInt(m.dataset.angle) || 0;
        m.dataset.angle = currentAngle + degrees; m.style.transform = `rotate(${m.dataset.angle}deg)`;
        m.querySelector('.label').style.transform = `rotate(${-m.dataset.angle}deg)`;
    } else {
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        targetGroup.forEach(m => {
            if (nuozulnus(m)) { // V2.06: tikros ribos, kad baldas sukdamas nepasislinktų
                elementoKonturas(m).forEach(k => { minX = Math.min(minX, k.x * scale); maxX = Math.max(maxX, k.x * scale); minY = Math.min(minY, k.y * scale); maxY = Math.max(maxY, k.y * scale); });
                return;
            }
            let w = parseFloat(m.style.width), h = parseFloat(m.style.height), cx = parseFloat(m.style.left) + w/2, cy = parseFloat(m.style.top) + h/2;
            let isRotated = ((parseInt(m.dataset.angle) || 0) % 180 !== 0), visualW = isRotated ? h : w, visualH = isRotated ? w : h;
            minX = Math.min(minX, cx - visualW/2); minY = Math.min(minY, cy - visualH/2); maxX = Math.max(maxX, cx + visualW/2); maxY = Math.max(maxY, cy + visualH/2);
        });
        let groupCX = (minX + maxX) / 2, groupCY = (minY + maxY) / 2;
        targetGroup.forEach(m => {
            let w = parseFloat(m.style.width), h = parseFloat(m.style.height), cx = parseFloat(m.style.left) + w/2, cy = parseFloat(m.style.top) + h/2, nx, ny;
            if (degrees === 90 || degrees === -270) { nx = groupCX - (cy - groupCY); ny = groupCY + (cx - groupCX); } 
            else if (degrees === -90 || degrees === 270) { nx = groupCX + (cy - groupCY); ny = groupCY - (cx - groupCX); } 
            else if (degrees === 180 || degrees === -180) { nx = groupCX - (cx - groupCX); ny = groupCY - (cy - groupCY); }
            m.style.left = (nx - w/2) + 'px'; m.style.top = (ny - h/2) + 'px';
            let newAngle = (parseInt(m.dataset.angle) || 0) + degrees;
            m.dataset.angle = newAngle; m.style.transform = `rotate(${newAngle}deg)`;
            m.querySelector('.label').style.transform = `rotate(${-newAngle}deg)`;
        });
    }
    setTimeout(() => { updateDimensions(); saveState(); }, 50); 
}

function deleteSelected() { if (!selectedModule) return; let targetGroup = document.getElementById('group-toggle').checked ? getConnectedGroup(selectedModule) : [selectedModule]; targetGroup.forEach(m => m.remove()); selectModule(null); saveState(); updateDimensions(); }

let clipboardData = null;

document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if(e.ctrlKey && (e.key === 'z' || e.key === 'Z')) { undo(); return; }
    
    if(e.ctrlKey && (e.key === 'c' || e.key === 'C')) {
        if (!selectedModule) return;
        let targetGroup = document.getElementById('group-toggle').checked ? getConnectedGroup(selectedModule) : [selectedModule];
        
        clipboardData = targetGroup.map(m => ({
            id: m.dataset.id, name: m.dataset.name, price: m.dataset.price, collection: m.dataset.collection,
            w: m.dataset.w, h: m.dataset.h, angle: m.dataset.angle || 0, isExpanded: m.dataset.isExpanded,
            isChaise: m.dataset.isChaise, sleepw: m.dataset.sleepw, sleeph: m.dataset.sleeph,
            jungtys: m.dataset.jungtys || '',
            left: (parseFloat(m.style.left) || 0) / scale,
            top: (parseFloat(m.style.top) || 0) / scale
        }));
        return;
    }

    if(e.ctrlKey && (e.key === 'v' || e.key === 'V')) {
        if (!clipboardData || clipboardData.length === 0) return;
        let newlyPasted = []; selectModule(null);
        
        clipboardData.forEach(d => {
            let pLeft = (d.left * scale) + 40;
            let pTop = (d.top * scale) + 40;
            let modBase = furnitureModels[d.collection]?.find(x => x.id === d.id);
            if (!modBase) return;

            const el = document.createElement('div'); el.className = 'canvas-module';
            Object.assign(el.dataset, {
                id: d.id, name: d.name, price: d.price, collection: d.collection,
                w: d.w, h: d.h, angle: d.angle, isExpanded: d.isExpanded
            });
            
            if (d.isChaise) el.dataset.isChaise = d.isChaise;
            if (d.sleepw) { el.dataset.sleepw = d.sleepw; el.dataset.sleeph = d.sleeph; }
            if (d.jungtys) el.dataset.jungtys = d.jungtys;

            // Išskleistas modulis įklijuojamas išskleisto dydžio (anksčiau — suspaustas)
            const isskl = d.isExpanded === 'true' && modBase.expandable;
            const plotis = isskl ? modBase.expW : d.w, gylis = isskl ? modBase.expH : d.h;
            el.style.cssText = `width:${plotis*scale}px; height:${gylis*scale}px; left:${pLeft}px; top:${pTop}px; z-index:${zIndexCounter++}; transform:rotate(${d.angle}deg)`;
            el.innerHTML = (d.isExpanded === 'true' && modBase.expandable ? modBase.svgExpanded : modBase.svg) + `<span class="label" style="transform:rotate(${-d.angle}deg)"></span>`;

            attachEvents(el); canvasArea.appendChild(el); atnaujintiJungtiesZymas(el); newlyPasted.push(el);
        });

        if (newlyPasted.length > 0) {
            selectModule(newlyPasted[0]); updateLabels(); updateDimensions(); saveState();
        }
        return;
    }

    if (!selectedModule) return;
    if (e.key === 'q' || e.key === 'Q') rotateSelected(-90);
    else if (e.key === 'e' || e.key === 'E') rotateSelected(90);
    else if (e.key === 'Delete' || e.key === 'Backspace') deleteSelected();
});

// --- ADMIN PANELIO LOGIKA SU GRUPĖMIS IR IŠSKLEIDŽIAMU SĄRAŠU ---
let tempAdminPrices = {};

function exportPrices() {
    let dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(appSettings.customPrices));
    let dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", "houmy_kainos.json");
    dlAnchorElem.click();
}

function exportToExcel() {
    let html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel">
    <head><meta charset="utf-8"></head>
    <body>
        <table border="1" style="font-family: Arial, sans-serif; border-collapse: collapse;">
            <tr>
                <th style="background-color: #f8f9fa; padding: 10px;">Kolekcija</th>
                <th style="background-color: #f8f9fa; padding: 10px;">Modulis</th>
                <th style="background-color: #f8f9fa; padding: 10px;">Matmenys (cm)</th>
                <th style="background-color: #fff9e6; padding: 10px; font-weight: bold; border: 2px solid #333;">I Grupė (Bazinė)</th>
                <th style="background-color: #f8f9fa; padding: 10px;">II Grupė</th>
                <th style="background-color: #f8f9fa; padding: 10px;">III Grupė</th>
                <th style="background-color: #f8f9fa; padding: 10px;">IV Grupė</th>
                <th style="background-color: #f8f9fa; padding: 10px;">V Grupė</th>
            </tr>`;
    
    for(let key in rawModels) {
        // V1.79: po modulių — kolekcijos pagalvėlės (tie patys kainų raktai)
        kainynoEilutes(key).forEach(mod => {
            let pKey = key + '_' + mod.id;
            
            let basePriceDefault = mod.price || getPrice(mod.w, mod.h);
            let basePrice = appSettings.customPrices[pKey] !== undefined ? appSettings.customPrices[pKey] : basePriceDefault;
            
            let gr2 = appSettings.customPrices[pKey+'_gr2'] !== undefined ? appSettings.customPrices[pKey+'_gr2'] : (basePrice + (mod.prices?.gr2 || 0));
            let gr3 = appSettings.customPrices[pKey+'_gr3'] !== undefined ? appSettings.customPrices[pKey+'_gr3'] : (basePrice + (mod.prices?.gr3 || 0));
            let gr4 = appSettings.customPrices[pKey+'_gr4'] !== undefined ? appSettings.customPrices[pKey+'_gr4'] : (basePrice + (mod.prices?.gr4 || 0));
            let gr5 = appSettings.customPrices[pKey+'_gr5'] !== undefined ? appSettings.customPrices[pKey+'_gr5'] : (basePrice + (mod.prices?.gr5 || 0));
            
            html += `<tr>
                <td style="padding: 5px;">${key.toUpperCase()}</td>
                <td style="padding: 5px;">${mod.name}</td>
                <td style="padding: 5px; text-align: center;">${mod.w ? mod.w + 'x' + mod.h : 'pagalvėlė'}</td>
                <td style="padding: 5px; font-weight: bold; border-left: 2px solid #333; border-right: 2px solid #333; text-align: center;">${basePrice} €</td>
                <td style="padding: 5px; text-align: center;">${gr2 > basePrice ? gr2 + ' €' : '-'}</td>
                <td style="padding: 5px; text-align: center;">${gr3 > basePrice ? gr3 + ' €' : '-'}</td>
                <td style="padding: 5px; text-align: center;">${gr4 > basePrice ? gr4 + ' €' : '-'}</td>
                <td style="padding: 5px; text-align: center;">${gr5 > basePrice ? gr5 + ' €' : '-'}</td>
            </tr>`;
        });
    }
    
    html += `</table></body></html>`;
    
    let blob = new Blob([html], { type: 'application/vnd.ms-excel' });
    let url = URL.createObjectURL(blob);
    let link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "Houmy_Kainorastis.xls");
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function importPrices(event) {
    let file = event.target.files[0];
    if (!file) return;
    let reader = new FileReader();
    reader.onload = function(e) {
        try {
            let imported = JSON.parse(e.target.result);
            if (confirm("Ar tikrai norite perrašyti visas dabartines kainas iš failo?")) {
                appSettings.customPrices = imported;
                localStorage.setItem('houmySettings', JSON.stringify(appSettings));
                // NAUJA: importuotos kainos įrašomos ir į debesį (Firebase)
                if (window.houmyCloud) {
                    window.houmyCloud.issaugotiVisasKainas()
                        .then(() => { alert("Kainos importuotos ir įkeltos į debesį — jas matys visi kompiuteriai!"); })
                        .catch((e) => { console.error("Debesies įrašymo klaida:", e); alert("DĖMESIO: kainos importuotos tik ŠIAME kompiuteryje — įkelti į debesį nepavyko."); })
                        .finally(() => location.reload());
                } else {
                    alert("Kainos sėkmingai importuotos (tik šiame kompiuteryje — debesies ryšys neužkrautas).");
                    location.reload();
                }
            }
        } catch(err) {
            alert("Klaida skaitant failą.");
        }
    };
    reader.readAsText(file);
}

// Kainų keitimo istorija. Pirmiausia rodoma bendra istorija iš debesies
// (visų administratorių pakeitimai, su žyma kas keitė); nepavykus — šios
// naršyklės atsarginė istorija.
async function showPriceHistory() {
    let history = null, saltinis = '';
    if (window.houmyCloud && window.houmyCloud.gautiKainuIstorija) {
        try { history = await window.houmyCloud.gautiKainuIstorija(300); saltinis = 'debesis'; }
        catch (e) { console.warn('Kainų istorijos iš debesies gauti nepavyko:', e); }
    }
    if (!history) {
        history = JSON.parse(localStorage.getItem('houmyPriceHistory') || '[]');
        saltinis = 'vietine';
    }
    let histHtml = '';

    if (history.length === 0) {
        histHtml = '<p style="color:#888; text-align:center;">Istorija tuščia</p>';
    } else {
        let grouped = {};
        history.forEach(h => {
            let parts = String(h.date || '').split(' ');
            let day = parts[0] || '?';
            let time = parts[1] || '';
            if (!grouped[day]) grouped[day] = [];
            grouped[day].push({ ...h, time: time });
        });

        for (let day in grouped) {
            histHtml += `<div style="margin-bottom: 12px;">
                <div style="background: #eef5ff; color: #007bff; padding: 6px 10px; border-radius: 4px; font-weight: bold; font-size: 13px; border: 1px solid #b8daff;">🗓️ ${escapeHtml(day)}</div>
                <div style="padding: 6px 10px; border-left: 2px solid #b8daff; margin-left: 10px; background: #fafafa;">`;

            grouped[day].forEach(change => {
                let cleanName = String(change.item || '').replace(/_/g, ' ');
                let kas = change.kas ? ` <span style="color:#888; font-size:11px;">· ${escapeHtml(change.kas)}</span>` : '';
                histHtml += `<div style="font-size: 12px; margin-bottom: 6px; padding-bottom: 4px; border-bottom: 1px dashed #eee;">
                    <span style="color:#888; font-size:11px;">[${escapeHtml(change.time)}]</span>
                    <strong style="color:#333;">${escapeHtml(cleanName)}</strong>${kas}<br>
                    Kaina: <span style="color:#dc3545; text-decoration:line-through;">${escapeHtml(change.old)}€</span> ➔ <span style="color:#28a745; font-weight:bold;">${escapeHtml(change.new)}€</span>
                </div>`;
            });

            histHtml += `</div></div>`;
        }
    }

    const pastaba = saltinis === 'debesis'
        ? 'Rodomi visų administratorių pakeitimai (bendra istorija).'
        : 'Debesies istorija nepasiekiama — rodoma tik šios naršyklės istorija.';

    let overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); z-index:9999; display:flex; justify-content:center; align-items:center;';
    overlay.innerHTML = `<div style="background:white; padding:20px; border-radius:8px; width:450px; max-height:85vh; overflow-y:auto; box-shadow:0 5px 15px rgba(0,0,0,0.3); font-family:sans-serif;">
        <h3 style="margin-top:0; border-bottom:2px solid #eee; padding-bottom:10px;">Kainų keitimo istorija</h3>
        <p style="font-size:11px; color:#888; margin:-4px 0 10px 0;">${pastaba}</p>
        <div style="margin-bottom:15px; max-height: 60vh; overflow-y: auto; padding-right: 5px;">${histHtml}</div>
        <button onclick="this.parentNode.parentNode.remove()" style="padding:10px 12px; background:#6c757d; color:white; border:none; border-radius:4px; cursor:pointer; width:100%; font-weight:bold;">Uždaryti</button>
    </div>`;
    document.body.appendChild(overlay);
}

// Klientų užklausos iš houmy.lt (naujausios pirmos) su laiško būsena — kad būtų
// matyti ir tos, apie kurias laiškas neišėjo (ribos, Gmail klaida).
async function showUzklausos() {
    let sarasas = null, klaida = '';
    try {
        if (!window.houmyCloud || !window.houmyCloud.gautiUzklausas) throw new Error('debesies ryšys neužkrautas');
        sarasas = await window.houmyCloud.gautiUzklausas(100);
    } catch (e) {
        console.warn('Užklausų gauti nepavyko:', e);
        klaida = 'Nepavyko gauti užklausų. Patikrinkite interneto ryšį ir ar esate prisijungę administratoriaus paskyra.';
    }
    const data = t => { if (!t) return ''; const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0') + ' ' + String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0'); };
    const busena = u => {
        if (u.laiskas === 'issiustas') return '<span style="color:#1e7e34;">✔ laiškas išsiųstas</span>';
        if (u.laiskas === 'suvestineje') return '<span style="color:#1e7e34;">✔ išsiųsta suvestinėje</span>';
        if (u.laiskas === 'sulaikytas') return '<span style="color:#a71d2a;">⚠ laiškas sulaikytas (per daug užklausų)</span>';
        if (u.laiskas === 'klaida') return '<span style="color:#a71d2a;">⚠ laiško išsiųsti nepavyko</span>';
        return '<span style="color:#888;">—</span>';
    };
    const pagrindas = location.href.split('?')[0];
    let turinys = '';
    if (klaida) turinys = `<p style="color:#dc3545;">${escapeHtml(klaida)}</p>`;
    else if (!sarasas || !sarasas.length) turinys = '<p style="color:#888; text-align:center;">Užklausų nėra.</p>';
    else sarasas.forEach(u => {
        const nuoroda = u.proposalId ? `<a href="${escapeHtml(pagrindas + '?proposal=' + encodeURIComponent(u.proposalId))}" target="_blank" rel="noopener">peržiūrėti variantą</a>` : '';
        turinys += `<div style="border:1px solid #ddd; border-radius:6px; padding:8px 10px; margin-bottom:8px; font-size:12px; line-height:1.5;">
            <div><b>${escapeHtml(u.name || 'Be vardo')}</b> · ${escapeHtml((u.collection || '').toUpperCase())} · ${typeof u.total === 'number' ? u.total + ' €' : ''} <span style="color:#888;">· ${escapeHtml(data(u.createdAt))}</span></div>
            <div><a href="mailto:${escapeHtml(u.email || '')}">${escapeHtml(u.email || '')}</a>${u.phone ? ` · <a href="tel:${escapeHtml(u.phone)}">${escapeHtml(u.phone)}</a>` : ''} ${nuoroda ? '· ' + nuoroda : ''}</div>
            ${u.comment ? `<div style="color:#444; white-space:pre-wrap; word-break:break-word;">${escapeHtml(u.comment)}</div>` : ''}
            <div style="font-size:11px;">${busena(u)}${u.kopija ? ' · klientas paprašė nuorodos el. paštu' + (u.kopijosLaiskas === 'issiustas' ? ' (išsiųsta)' : '') : ''}</div>
        </div>`;
    });
    let overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); z-index:9999; display:flex; justify-content:center; align-items:center;';
    overlay.innerHTML = `<div style="background:white; padding:20px; border-radius:8px; width:640px; max-width:94vw; max-height:88vh; overflow-y:auto; box-shadow:0 5px 15px rgba(0,0,0,0.3); font-family:sans-serif;">
        <h3 style="margin-top:0; border-bottom:2px solid #eee; padding-bottom:10px;">Klientų užklausos</h3>
        <p style="font-size:11px; color:#888; margin:-4px 0 10px 0;">Rodomos 100 naujausių. Užklausos automatiškai ištrinamos po 12 mėnesių.</p>
        <div style="margin-bottom:15px;">${turinys}</div>
        <button onclick="this.parentNode.parentNode.remove()" style="padding:10px 12px; background:#6c757d; color:white; border:none; border-radius:4px; cursor:pointer; width:100%; font-weight:bold;">Uždaryti</button>
    </div>`;
    document.body.appendChild(overlay);
}

// Naudojamų technologijų būklė: versijos, palaikymo datos, saugumo spragos.
// Duomenis kas mėnesį surenka serverio funkcija technologijuPatikra
// (functions/technologijos.js) — čia tik parodoma paskutinė ataskaita.
async function showTechnologijos() {
    let ataskaita = null, klaida = '';
    try {
        if (!window.houmyCloud || !window.houmyCloud.gautiTechnologijuAtaskaita) throw new Error('debesies ryšys neužkrautas');
        ataskaita = await window.houmyCloud.gautiTechnologijuAtaskaita();
    } catch (e) {
        console.warn('Technologijų ataskaitos gauti nepavyko:', e);
        klaida = 'Nepavyko gauti ataskaitos iš debesies. Patikrinkite interneto ryšį ir bandykite dar kartą.';
    }

    const zenklas = { zalia: '🟢', geltona: '🟡', raudona: '🔴' };
    const spalva = { zalia: '#e9f7ef', geltona: '#fff8e1', raudona: '#fdecea' };
    const data = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0') + ' ' + String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0'); };

    let turinys = '';
    if (klaida) {
        turinys = `<p style="color:#dc3545;">${escapeHtml(klaida)}</p>`;
    } else if (!ataskaita) {
        turinys = '<p style="color:#888; text-align:center;">Patikra dar nevykdyta. Ji vyksta automatiškai kiekvieno mėnesio 1 d.</p>';
    } else {
        turinys = `<p style="font-size:12px; color:#555; margin:0 0 10px 0;">Paskutinė patikra: <b>${escapeHtml(data(ataskaita.tikrinta))}</b> · vyksta automatiškai kiekvieno mėnesio 1 d. Jei reikia ką nors daryti — laiškas ateina į info@houmy.lt.</p>`;
        if (ataskaita.klaida) {
            turinys += `<p style="color:#dc3545; font-size:13px;">Paskutinė patikra nepavyko: ${escapeHtml(ataskaita.klaida)}</p>`;
        }
        (ataskaita.eilutes || []).forEach(e => {
            let pastabos = (e.pastabos || []).map(p => `<li>${escapeHtml(p)}</li>`).join('');
            if (e.kaDaryti) pastabos += `<li><b>Ką daryti:</b> ${escapeHtml(e.kaDaryti)}${e.skubumas ? ` <b>Iki kada:</b> ${escapeHtml(e.skubumas)}` : ''}</li>`;
            const techninis = (e.techninis || []).length
                ? `<details style="margin-top:4px;"><summary style="cursor:pointer; color:#666;">Techninės detalės (${e.techninis.length})</summary><ul style="margin:4px 0 0 0; padding-left:18px; color:#666; font-size:11px; word-break:break-word;">${e.techninis.map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul></details>`
                : '';
            const versijos = e.versija ? `Naudojama: <b>${escapeHtml(e.versija)}</b>` + (e.naujausia ? ` · naujausia: ${escapeHtml(e.naujausia)}` : '') : '';
            const palaikymas = e.palaikomaIki ? ` · palaikoma iki: <b>${escapeHtml(e.palaikomaIki)}</b>` + (e.isjungiama ? ` (išjungiama ${escapeHtml(e.isjungiama)})` : '') : '';
            turinys += `<div style="background:${spalva[e.busena] || '#f5f5f5'}; border:1px solid #ddd; border-radius:6px; padding:8px 10px; margin-bottom:8px; font-size:12px;">
                <div style="font-size:13px;"><b>${zenklas[e.busena] || '⚪'} ${escapeHtml(e.pavadinimas)}</b> <span style="color:#888;">· ${escapeHtml(e.kur || '')}</span></div>
                <div style="color:#666;">${escapeHtml(e.paskirtis || '')}</div>
                ${versijos || palaikymas ? `<div style="margin-top:3px;">${versijos}${palaikymas}</div>` : ''}
                ${pastabos ? `<ul style="margin:4px 0 0 0; padding-left:18px; color:#444; word-break:break-word;">${pastabos}</ul>` : ''}
                ${techninis}
            </div>`;
        });
        turinys += '<p style="font-size:11px; color:#888; margin:6px 0 0 0;">🟢 viskas gerai · 🟡 verta suplanuoti atnaujinimą · 🔴 reikia veikti dabar</p>';
    }

    let overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); z-index:9999; display:flex; justify-content:center; align-items:center;';
    overlay.innerHTML = `<div style="background:white; padding:20px; border-radius:8px; width:640px; max-width:94vw; max-height:88vh; overflow-y:auto; box-shadow:0 5px 15px rgba(0,0,0,0.3); font-family:sans-serif;">
        <h3 style="margin-top:0; border-bottom:2px solid #eee; padding-bottom:10px;">Naudojamos technologijos</h3>
        <div style="margin-bottom:15px;">${turinys}</div>
        <button onclick="this.parentNode.parentNode.remove()" style="padding:10px 12px; background:#6c757d; color:white; border:none; border-radius:4px; cursor:pointer; width:100%; font-weight:bold;">Uždaryti</button>
    </div>`;
    document.body.appendChild(overlay);
}

function syncAdminGrid() {
    document.querySelectorAll('.admin-price-input').forEach(input => {
        if (input.value === input.dataset.orig) return;
        let val = parseInt(input.value);
        if (val > 0) tempAdminPrices[input.dataset.pkey] = val;
        else delete tempAdminPrices[input.dataset.pkey];
        input.dataset.orig = input.value;
    });
}

function switchAdminCol(key) {
    syncAdminGrid(); 
    renderAdminGrid(key);
}

function renderAdminGrid(key) {
    let container = document.getElementById('admin-grid-container');
    if(!container) return;
    
    let grid = `<h4 style="text-transform:uppercase; margin-top:0; margin-bottom:10px; color:#333;">${key} Kolekcijos kainos</h4>`;
    grid += `<div style="display:flex; flex-direction:column; gap:8px;">`; 
    
    grid += `<div style="display:grid; grid-template-columns: 2fr 1fr 1fr 1fr 1fr 1fr; gap:10px; font-weight:bold; font-size:12px; text-align:center; padding-bottom:5px; border-bottom:2px solid #ddd; min-width: 700px;">
        <div style="text-align:left;">Modulis</div>
        <div>I Gr (Bazinė)</div>
        <div>II Gr</div>
        <div>III Gr</div>
        <div>IV Gr</div>
        <div>V Gr</div>
    </div>`;

    // V1.79: po modulių — kolekcijos pagalvėlės (tie patys kainų raktai, ta pati kainų taisyklė)
    kainynoEilutes(key).forEach(mod => { 
        let pKey = key + '_' + mod.id; 
        
        let basePriceDefault = mod.price || getPrice(mod.w, mod.h);
        
        let p1 = tempAdminPrices[pKey] !== undefined ? tempAdminPrices[pKey] : basePriceDefault;
        let p2 = tempAdminPrices[pKey+'_gr2'] !== undefined ? tempAdminPrices[pKey+'_gr2'] : (p1 + (mod.prices?.gr2 || 0));
        let p3 = tempAdminPrices[pKey+'_gr3'] !== undefined ? tempAdminPrices[pKey+'_gr3'] : (p1 + (mod.prices?.gr3 || 0));
        let p4 = tempAdminPrices[pKey+'_gr4'] !== undefined ? tempAdminPrices[pKey+'_gr4'] : (p1 + (mod.prices?.gr4 || 0));
        let p5 = tempAdminPrices[pKey+'_gr5'] !== undefined ? tempAdminPrices[pKey+'_gr5'] : (p1 + (mod.prices?.gr5 || 0));
        
        grid += `<div style="display:grid; grid-template-columns: 2fr 1fr 1fr 1fr 1fr 1fr; gap:10px; align-items:center; background:#f9f9f9; padding:8px; border-radius:4px; border:1px solid #eee; min-width: 700px;">
            <div style="font-size:13px; font-weight:500;">${mod.name} <small style="color:#888; display:block;">${mod.w ? mod.w + 'x' + mod.h + ' cm' : 'pagalvėlė'}</small></div>
            <input type="number" data-pkey="${pKey}" data-orig="${p1}" class="admin-price-input" value="${p1}" style="width:100%; padding:6px; text-align:center; border:1px solid #ccc; border-radius:3px;">
            <input type="number" data-pkey="${pKey}_gr2" data-orig="${p2}" class="admin-price-input" value="${p2}" style="width:100%; padding:6px; text-align:center; border:1px solid #ccc; border-radius:3px;">
            <input type="number" data-pkey="${pKey}_gr3" data-orig="${p3}" class="admin-price-input" value="${p3}" style="width:100%; padding:6px; text-align:center; border:1px solid #ccc; border-radius:3px;">
            <input type="number" data-pkey="${pKey}_gr4" data-orig="${p4}" class="admin-price-input" value="${p4}" style="width:100%; padding:6px; text-align:center; border:1px solid #ccc; border-radius:3px;">
            <input type="number" data-pkey="${pKey}_gr5" data-orig="${p5}" class="admin-price-input" value="${p5}" style="width:100%; padding:6px; text-align:center; border:1px solid #ccc; border-radius:3px;">
        </div>`; 
    }); 
    grid += `</div>`; 
    container.innerHTML = grid;
}

// override seną funkciją (paliekame, kad neišmestų klaidos sename HTML, jei toks yra)
function applyBulkPrice() {} 

// NAUJA DINAMINĖ MASINIO KEITIMO FUNKCIJA
function applyDynamicBulk(multiplier) { 
    let percent = parseFloat(document.getElementById('dyn-bulk-percent').value); 
    if(isNaN(percent) || percent <= 0) return alert("Įveskite galiojantį procentą (pvz. 10)"); 
    
    let targetGroup = document.getElementById('dyn-bulk-group').value;
    let factor = 1 + (multiplier * (percent / 100)); 
    
    let count = 0;
    document.querySelectorAll('.admin-price-input').forEach(input => { 
        let pkey = input.dataset.pkey;
        let isGr2 = pkey.endsWith('_gr2');
        let isGr3 = pkey.endsWith('_gr3');
        let isGr4 = pkey.endsWith('_gr4');
        let isGr5 = pkey.endsWith('_gr5');
        let isGr1 = !isGr2 && !isGr3 && !isGr4 && !isGr5;

        let shouldUpdate = false;
        if (targetGroup === 'all') shouldUpdate = true;
        else if (targetGroup === 'gr1' && isGr1) shouldUpdate = true;
        else if (targetGroup === 'gr2' && isGr2) shouldUpdate = true;
        else if (targetGroup === 'gr3' && isGr3) shouldUpdate = true;
        else if (targetGroup === 'gr4' && isGr4) shouldUpdate = true;
        else if (targetGroup === 'gr5' && isGr5) shouldUpdate = true;

        if (shouldUpdate) {
            input.value = Math.round(parseFloat(input.value) * factor); 
            count++;
        }
    }); 
    syncAdminGrid();
    alert(`Pakeista kainų: ${count} (kolekcija ${(document.getElementById('admin-col-select')||{}).value || ''}). Kitos kolekcijos nepakeistos. Nepamirškite išsaugoti!`); 
}

function openAdmin() {
    // Administratoriaus prisijungimas per Google (pakeitė senąjį PIN kodą,
    // kuris buvo matomas viešame kode). Tikrą apsaugą užtikrina duomenų
    // bazės taisyklės — kainas įrašyti gali tik prisijungęs administratorius.
    if (!window.houmyCloud || !window.houmyCloud.prisijungtiAdmin) {
        alert("Debesies ryšys dar neužkrautas — palaukite sekundę ir bandykite dar kartą.");
        return;
    }
    window.houmyCloud.prisijungtiAdmin().then(pavyko => {
        if (pavyko) atidarytiAdminPaneli();
    });
}

function atidarytiAdminPaneli() {
    tempAdminPrices = JSON.parse(JSON.stringify(appSettings.customPrices));
    // V2.00: bendri pasiūlymo tekstai (index.html, data-tekstas — nustatymo pavadinimas)
    document.querySelectorAll('#admin-modal [data-tekstas]').forEach(el => { el.value = el.dataset.buvo = appSettings[el.dataset.tekstas] || ''; });

    document.getElementById('admin-modal').style.display = 'flex'; 
    let container = document.getElementById('admin-prices-container'); 
    container.innerHTML = ''; 

    // Viršutinis įrankių baras
    let toolbar = document.createElement('div');
    toolbar.style.cssText = "display: flex; gap: 10px; margin-bottom: 15px; flex-wrap: wrap; background: #eef5ff; padding: 12px; border-radius: 8px; border: 1px solid #b8daff;";
    toolbar.innerHTML = `
        <button onclick="exportPrices()" style="flex:1; padding: 8px; background: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 11px; min-width:80px;">📥 JSON (Kopija)</button>
        <button onclick="exportToExcel()" style="flex:1; padding: 8px; background: #20c997; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 11px; min-width:80px;">📊 Excel (Peržiūrai)</button>
        <label style="flex:1; padding: 8px; background: #17a2b8; color: white; border: none; border-radius: 4px; cursor: pointer; margin: 0; font-size: 11px; text-align: center; min-width:80px;">
            📤 Importuoti <input type="file" accept=".json" style="display:none" onchange="importPrices(event)">
        </label>
        <button onclick="showPriceHistory()" style="flex:1; padding: 8px; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 11px; min-width:80px;">🕰 Istorija</button>
        <button onclick="showTechnologijos()" style="flex:1; padding: 8px; background: #343a40; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 11px; min-width:80px;">🔧 Technologijos</button>
        <button onclick="showUzklausos()" style="flex:1; padding: 8px; background: #0056b3; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 11px; min-width:80px;">📨 Užklausos</button>
    `;
    container.appendChild(toolbar);

    // Kolekcijų pasirinkimas
    let selectWrap = document.createElement('div');
    selectWrap.style.marginBottom = '15px';
    let selectHtml = `<select id="admin-col-select" onchange="switchAdminCol(this.value)" style="width:100%; padding:10px; font-size:14px; border-radius:4px; border:1px solid #ccc; font-weight:bold; cursor:pointer;">`;
    for(let key in rawModels) {
        selectHtml += `<option value="${key}">${key.toUpperCase()} KOLEKCIJA</option>`;
    }
    selectHtml += `</select>`;
    selectWrap.innerHTML = selectHtml;
    container.appendChild(selectWrap);

    // Masinio keitimo įrankis (išmanusis)
    let bulkWrap = document.createElement('div');
    bulkWrap.style.cssText = "background: #fff3cd; padding: 12px; border-radius: 8px; border: 1px solid #ffeeba; margin-bottom: 20px; display: flex; gap: 10px; align-items: center; flex-wrap: wrap;";
    bulkWrap.innerHTML = `
        <strong style="font-size: 13px; color: #856404;">Masinis keitimas <span style="font-weight:normal;">(tik atidarytai kolekcijai)</span>:</strong>
        <input type="number" id="dyn-bulk-percent" placeholder="%" style="width: 60px; padding: 6px; border: 1px solid #ccc; border-radius: 4px; font-size: 13px;">
        <select id="dyn-bulk-group" style="padding: 6px; border: 1px solid #ccc; border-radius: 4px; font-size: 13px; flex: 1; min-width: 130px; cursor:pointer;">
            <option value="all">Visoms šios kolekcijos grupėms</option>
            <option value="gr1">Tik I Grupei (Bazinei)</option>
            <option value="gr2">Tik II Grupei</option>
            <option value="gr3">Tik III Grupei</option>
            <option value="gr4">Tik IV Grupei</option>
            <option value="gr5">Tik V Grupei</option>
        </select>
        <button onclick="applyDynamicBulk(1)" style="padding: 6px 12px; background: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight:bold; font-size: 12px;">+ Pakelti</button>
        <button onclick="applyDynamicBulk(-1)" style="padding: 6px 12px; background: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight:bold; font-size: 12px;">- Sumažinti</button>
    `;
    container.appendChild(bulkWrap);

    // Lentelės konteineris
    let gridContainer = document.createElement('div');
    gridContainer.id = 'admin-grid-container';
    gridContainer.style.overflowX = 'auto'; 
    container.appendChild(gridContainer);

    renderAdminGrid(Object.keys(rawModels)[0]);
}
function closeAdmin() { document.getElementById('admin-modal').style.display = 'none'; }

async function saveAdminSettings() { 
    syncAdminGrid(); 

    let d = new Date();
    let dateStr = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
    let timeStr = String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0');
    let now = dateStr + ' ' + timeStr;

    // Surenkam TIK pakeistas kainas (null = grąžinti numatytąją kodo kainą)
    let changes = [];
    let pakeitimai = {};
    let allKeys = new Set([...Object.keys(tempAdminPrices), ...Object.keys(appSettings.customPrices)]);
    allKeys.forEach(k => {
        let oldV = appSettings.customPrices[k];
        let newV = tempAdminPrices[k];
        if (oldV !== newV) {
            pakeitimai[k] = (newV === undefined) ? null : newV;
            changes.push({ date: now, item: k, old: oldV === undefined ? "Standartinė" : oldV, new: newV === undefined ? "Standartinė" : newV });
        }
    });

    // Ir TIK pakeisti bendri pasiūlymo tekstai: { nustatymas: { buvo, tapo } }
    const tekstai = {};
    document.querySelectorAll('#admin-modal [data-tekstas]').forEach(el => {
        const tapo = el.value.trim();
        if (tapo !== el.dataset.buvo) tekstai[el.dataset.tekstas] = { buvo: el.dataset.buvo, tapo };
    });
    const yraTekstu = Object.keys(tekstai).length > 0;

    if (changes.length === 0 && !yraTekstu) {
        alert("Pakeitimų nėra — nieko įrašyti nereikia.");
        return;
    }
    if (Object.values(tekstai).some(t => !t.tapo)) { // tuščias PDF atrodytų kaip klaida: „Pristatymas:“ be teksto
        alert("Įrašykite gamybos terminą ir pristatymo sąlygas.");
        return;
    }
    if (!window.houmyCloud || !window.houmyCloud.issaugotiPakeitimus) {
        alert("Debesies ryšys neužkrautas — pakeitimai NEišsaugoti. Perkraukite puslapį ir bandykite dar kartą.");
        return;
    }

    try {
        // Įrašomi tik pakeisti nustatymai; jei juos kol kas pakeitė kitas
        // kompiuteris — neįrašoma nieko (apsauga nuo seno lango).
        await window.houmyCloud.issaugotiPakeitimus(pakeitimai, appSettings.customPrices, tekstai);
    } catch (e) {
        if (e && e.kodas === "KONFLIKTAS") {
            const pavadinimai = { prodTerm: 'gamybos terminas', deliveryNote: 'pristatymo sąlygos' };
            alert("Jūsų pakeitimai NEišsaugoti.\n\nKol dirbote, tai pakeitė kitas kompiuteris:\n" +
                e.raktai.slice(0, 12).map(r => pavadinimai[r] || r).join(", ") + (e.raktai.length > 12 ? " ..." : "") +
                "\n\nPuslapis bus perkrautas su naujausiais nustatymais — tada pakeiskite dar kartą.");
            location.reload();
            return;
        }
        console.error("Debesies įrašymo klaida:", e);
        alert("Pakeitimai NEišsaugoti — nepavyko įrašyti į debesį. Patikrinkite interneto ryšį ir paspauskite Išsaugoti dar kartą.");
        return;
    }

    // Pavyko — istorija į debesį (matys visi administratoriai; nepavykus
    // kainos vis tiek jau išsaugotos, todėl tik pranešam konsolėje)
    if (window.houmyCloud.irasytiKainuIstorija) {
        try { await window.houmyCloud.irasytiKainuIstorija(changes); }
        catch (e) { console.warn("Kainų istorijos įrašyti į debesį nepavyko:", e); }
    }

    // Atnaujinam vietinę kopiją ir vietinę istoriją (atsarginė)
    appSettings.customPrices = tempAdminPrices;
    for (const l in tekstai) appSettings[l] = tekstai[l].tapo;
    localStorage.setItem('houmySettings', JSON.stringify(appSettings));
    let history = JSON.parse(localStorage.getItem('houmyPriceHistory') || '[]');
    history = [...changes, ...history].slice(0, 100);
    localStorage.setItem('houmyPriceHistory', JSON.stringify(history));

    alert(changes.length
        ? "Išsaugota pakeistų kainų: " + changes.length + (yraTekstu ? " ir pasiūlymo tekstai. Juos" : ". Jas") + " matys visi kompiuteriai."
        : "Pasiūlymo tekstai išsaugoti. Juos matys visi kompiuteriai.");
    location.reload();
}

// ----------------------------------------------

function openArchive() { document.getElementById('archive-modal').style.display = 'flex'; renderArchiveList(); }
function renderArchiveList() {
    let archive = getArchive();
    let listEl = document.getElementById('archive-list');
    listEl.innerHTML = '';
    let names = Object.keys(archive);
    if (names.length === 0) {
        listEl.innerHTML = '<div style="color:#888; font-size:13px; text-align:center; padding:10px 0;">Archyvas tuščias</div>';
        return;
    }
    names.forEach(name => {
        let row = document.createElement('div');
        row.style.cssText = "display:flex; justify-content:space-between; align-items:center; padding:8px; border:1px solid #ddd; border-radius:4px; background:#f9f9f9;";

        let title = document.createElement('strong');
        title.style.cssText = "font-size:13px; color:#333; word-break:break-word; margin-right:8px;";
        const kameru = (getArchiveEntry(archive, name).interjeras?.kameros || []).length;
        title.textContent = name + (kameru ? ' · 📷 ' + kameru : ''); // saugu: jokios HTML injekcijos

        let btnWrap = document.createElement('div');
        btnWrap.style.cssText = "display:flex; gap:5px; flex-shrink:0;";

        let loadBtn = document.createElement('button');
        loadBtn.textContent = 'Užkrauti';
        loadBtn.style.cssText = "padding:4px 8px; background:#007bff; color:white; border:none; border-radius:3px; cursor:pointer;";
        loadBtn.onclick = () => loadFromArchive(name); // uždarymas, jokios string injekcijos

        let delBtn = document.createElement('button');
        delBtn.textContent = 'Ištrinti';
        delBtn.style.cssText = "padding:4px 8px; background:#dc3545; color:white; border:none; border-radius:3px; cursor:pointer;";
        delBtn.onclick = () => deleteFromArchive(name);

        btnWrap.appendChild(loadBtn);
        btnWrap.appendChild(delBtn);
        row.appendChild(title);
        row.appendChild(btnWrap);
        listEl.appendChild(row);
    });
}

function saveToArchive() { 
    let name = document.getElementById('archive-name').value.trim(); 
    if(!name) return alert('Prašome įvesti projekto pavadinimą!'); 
    
    let state = JSON.parse(dabartineBusena()); // moduliai ir (V1.79) pagalvėlės — tas pats formatas kaip saveState

    if(state.length === 0) return alert('Nėra ką išsaugoti, sofa tuščia!');
    
    let archive = getArchive(); 
    let curGroup = document.getElementById('fabric-group-select').value || '1';
    
    if (archive[name]) {
        // Numatytasis veiksmas – išsaugoti kaip NAUJĄ variantą (nieko neperrašant).
        // Tai leidžia tam pačiam klientui turėti kelis pasiūlymus tuo pačiu pavadinimu.
        let newName = nextAvailableName(archive, name);
        if (confirm(`Projektas „${name}" jau egzistuoja.\n\n„Gerai" – išsaugoti kaip NAUJĄ variantą „${newName}" (esamas NEPERRAŠOMAS).\n„Atšaukti" – noriu perrašyti esamą „${name}".`)) {
            name = newName;
        } else {
            if (!confirm(`Ar tikrai PERRAŠYTI esamą „${name}"? Ankstesnis variantas bus negrįžtamai prarastas.`)) {
                return;
            }
            // lieka tas pats name → perrašoma
        }
    }
    
    archive[name] = { modules: state, group: curGroup, kambarys: kambarys, spalva: derinioSpalva(), audinys: audinioTekstas(), savedAt: Date.now() };
    if (interjeras) archive[name].interjeras = interjeras;
    localStorage.setItem('houmyArchive', JSON.stringify(archive)); 
    document.getElementById('archive-name').value = ''; 
    renderArchiveList(); 
    alert(`Išsaugota: „${name}"`);
}

function loadFromArchive(name) { 
    let archive = getArchive(); 
    let entry = getArchiveEntry(archive, name);
    if(entry.modules.length > 0) { 
        // Pirma atstatom audinio grupę (jei išsaugota), kad kainos būtų teisingos
        if (entry.group) document.getElementById('fabric-group-select').value = entry.group;
        document.getElementById('model-select').value = entry.modules[0].c;
        loadModel(entry.modules[0].c);
        nustatytiKambariIsDuomenu(entry.kambarys, true); // kambarys išsaugomas kartu su projektu
        nustatytiInterjera(entry.interjeras || (interjeras && { apdaila: interjeras.apdaila })); // kito projekto kameros čia netinka
        nustatytiDerinioSpalva(entry.spalva || ''); // V1.90: ir spalva; senesniame įraše jos nėra — pradinė, ne ankstesnio baldo
        nustatytiAudinioTeksta(entry.audinys || ''); // V2.04: taip pat ir audinys
        restoreState(entry.modules, true);
        // Naujas projektas — nauja „Atšaukti" istorija (negrįš į ankstesnį projektą),
        // ir jis tampa dabartiniu (išlieka perkrovus puslapį)
        pradetiIstorijaIsNaujo();
        issaugotiBusenaAtmintyje(historyStack[0]);
        document.getElementById('archive-modal').style.display = 'none';
    } 
}

function deleteFromArchive(name) { if(confirm(`Ar tikrai norite ištrinti projektą "${name}" iš archyvo?`)) { let archive = getArchive(); delete archive[name]; localStorage.setItem('houmyArchive', JSON.stringify(archive)); renderArchiveList(); } }

// 3D peržiūra (nuo V1.85): kraunama tik prireikus. Vienas adresas visur — kitaip
// naršyklė įkeltų antrą modulio kopiją ir pasiūlymas nežinotų 3D lange pasirinkto kampo.
function ikelti3D() { return import('./3d-perziura.js?v=2.21'); }

// Varnelė „Pridėti 3D" (2 PDF lapas) pasiūlymo lange: pažymėjus patikrinama, ar visi moduliai turi 3D.
async function pasiulymo3DVarnele(el) {
    const pastaba = document.getElementById('client-3d-pastaba');
    if (pastaba) pastaba.textContent = '';
    if (!el.checked) return;
    try {
        const g = (await ikelti3D()).ar3DGalimas();
        if (!g.galima) { el.checked = false; if (pastaba) pastaba.textContent = g.priezastis; }
    } catch (e) {
        console.error('3D:', e);
        el.checked = false;
        if (pastaba) pastaba.textContent = 'Nepavyko įkelti 3D peržiūros.';
    }
}

// ---- V2.00: pasiūlymo tekstai (Codex taisyklė) ----
// Bendri tekstai keičiami tik administratoriaus skydelyje. Kliento tekstai lieka tik pasiūlymo lange: į appSettings, naršyklės atmintį
// ir debesį nepatenka, o kol pardavėjas nespaudžia „Naujas pasiūlymas“, tyliai nedingsta (taisant nuolaidą PDF daromas iš naujo).
// langas — laukų id pradžia: 'client' (pasiūlymas) arba 'multi-client' (keli variantai).
const PASIULYMO_TEKSTAI = { term: 'prodTerm', delivery: 'deliveryNote', additional: null }; // „Papildoma informacija“ bendro teksto neturi
// langas → { bendri: kuo laukai užpildyti; kieno: kam įrašytas kiekvienas tekstas — kliento vardas, '' (rašoma dar neįrašius vardo)
// arba null (ankstesnio pasiūlymo be vardo — nežinia kieno) }
const pasiulymoLangai = {};
const pasiulymoLangas = (langas) => pasiulymoLangai[langas] ??= { bendri: {}, kieno: {} };
const pasiulymoVardas = (langas) => document.getElementById(langas + '-name').value.trim();

const bendrasTekstas = (laukas) => appSettings[PASIULYMO_TEKSTAI[laukas]] || '';
function pasiulymoTekstai(langas) {
    return Object.fromEntries(Object.keys(PASIULYMO_TEKSTAI).map((l) => [l, document.getElementById(langas + '-' + l).value.trim()]));
}
// Pardavėjo nepakeisti laukai rodo naujausius bendrus tekstus; pakeisti lieka (nebent išvardyti perrasyti).
function uzpildytiBendrais(langas, perrasyti = []) {
    const { bendri } = pasiulymoLangas(langas), dabar = pasiulymoTekstai(langas);
    for (const l in dabar) {
        const naujas = bendrasTekstas(l);
        if (perrasyti.includes(l) || bendri[l] === undefined || dabar[l] === bendri[l]) document.getElementById(langas + '-' + l).value = naujas;
        bendri[l] = naujas;
    }
}
// Pardavėjas rašo lange (index.html oninput / onchange): tekstas priklauso tuo metu įrašytam klientui; įrašytas be vardo — pirmam įrašytam
function pasiulymoIvestis(langas, e) {
    const { kieno } = pasiulymoLangas(langas), laukas = e.target.id.slice(langas.length + 1), vardas = pasiulymoVardas(langas);
    if (laukas in PASIULYMO_TEKSTAI) kieno[laukas] = vardas;
    else if (laukas === 'name' && e.type === 'change') for (const l in kieno) if (kieno[l] === '') kieno[l] = vardas;
    tikrintiLikusiusTekstus(langas);
}
// PDF ar nuoroda rengiama su lange esančiais tekstais — jie priklauso dabar įrašytam klientui
function isimintiPasiulyma(langas) {
    for (const l in PASIULYMO_TEKSTAI) pasiulymoLangas(langas).kieno[l] = pasiulymoVardas(langas) || null;
    tikrintiLikusiusTekstus(langas);
}
function atidarytiPasiulymoTekstus(langas) {
    const { kieno } = pasiulymoLangas(langas);
    for (const l in kieno) if (kieno[l] === '') kieno[l] = null;
    uzpildytiBendrais(langas);
    tikrintiLikusiusTekstus(langas);
}
// Ne bendri tekstai, kurie tebėra lange, nors klientas jau kitas (arba nežinia, ar tas pats); ir ankstesniam klientui ištrintas tekstas
function likeTekstai(langas) {
    const { kieno } = pasiulymoLangas(langas), vardas = pasiulymoVardas(langas);
    return Object.entries(pasiulymoTekstai(langas)).filter(([l, t]) => t !== bendrasTekstas(l) && kieno[l] !== undefined && kieno[l] !== '' && kieno[l] !== vardas).map(([l]) => l);
}
function tikrintiLikusiusTekstus(langas) {
    const eilute = document.getElementById(langas + '-liko');
    if (eilute) eilute.hidden = !likeTekstai(langas).length;
}
function grazintiBendrusTekstus(langas) {
    uzpildytiBendrais(langas, likeTekstai(langas));
    tikrintiLikusiusTekstus(langas);
}
// Baldas, spalva, audinys ir kojelės lieka; kliento duomenys, nuolaida ir tekstai — iš naujo
function naujasPasiulymas(langas) {
    const laukai = langas === 'client' ? ['client-name', 'client-address', 'project-name', 'client-designer', 'client-discount', 'client-manual-price']
        : ['multi-client-name', 'multi-client-address', 'multi-client-designer'];
    laukai.forEach((id) => { document.getElementById(id).value = ''; });
    if (langas === 'client') pradiniaiPriedai();
    else document.querySelectorAll('.multi-disc').forEach((el) => { el.value = ''; });
    uzpildytiBendrais(langas, Object.keys(PASIULYMO_TEKSTAI));
    isimintiPasiulyma(langas);
    document.getElementById(langas + '-name').focus();
}
// Be ankstesnės nuorodos; 3D lapas ir nuoroda PDF faile kaskart nepažymėti — pardavėjas sprendžia sąmoningai
function pradiniaiPriedai() {
    const linkRes = document.getElementById('proposal-link-result');
    if (linkRes) linkRes.style.display = 'none';
    for (const id of ['client-3d', 'client-nuoroda']) { const v = document.getElementById(id); if (v) v.checked = false; }
    const p3 = document.getElementById('client-3d-pastaba');
    if (p3) p3.textContent = '';
}

function openClientModal() { 
    irankioLangelis(false); // įrankio „Atidaryti nuorodą“ neuždengia pasiūlymo
    const modules = Array.from(document.querySelectorAll('.canvas-module')); 
    if(modules.length === 0) return alert("Nėra modulių pasiūlymui!"); 
    
    if (!validateWorkspace()) return;
    
    document.getElementById('client-modal').style.display = 'flex';
    atidarytiPasiulymoTekstus('client');
    pradiniaiPriedai();
    const kojos = document.getElementById('client-dizy-kojos');
    if (kojos) { kojos.hidden = !yraDizy(); kojos.querySelector('select').value = dizyKojosPasirinktos(); }
    rodytiTikroviskoMygtuka();
}

// Vietinis pardavėjo įrankis (irankiai/vietinis-serveris.mjs): adresas localhost arba namų tinklo (telefonui).
// Internete (konfiguratorius.houmy.lt) — visada false: ten nuorodos ir viskas kita veikia kaip anksčiau.
const VIESAS_KONFIGURATORIUS = 'https://konfiguratorius.houmy.lt';
function arVietinisIrankis() {
    return /^(localhost|127\.0\.0\.1|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3})$/.test(location.hostname);
}
// Nuorodų klientui („Nuoroda klientui“, „Dalintis nuoroda“) pagrindas: vietiniame įrankyje — veikiančios svetainės
// adresas (kitaip klientas gautų nuorodą į pardavėjo kompiuterį ir jos neatidarytų); internete — dabartinis, kaip anksčiau.
function nuorodosPagrindas() {
    return arVietinisIrankis() ? VIESAS_KONFIGURATORIUS + location.pathname : window.location.href.split('?')[0];
}

// Vietiniame įrankyje: ar jis sutampa su veikiančia programa (serveris lygina duomenys.js ir programos failų versijas).
// Nesutampa arba nepavyko patikrinti — aiškus įspėjimas ekrane (spausdinant ir PDF nerodomas). Internete nieko nedaro.
function tikrintiIrankioVersija() {
    if (!arVietinisIrankis()) return;
    fetch('/blender/versija', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((v) => {
            if (v && v.tikrinta && v.sutampa && v.idiegtas === true) siulytiNaujinima(); // puslapis naujausias — ar toks ir pats įrankis?
            if (!v || (v.tikrinta && v.sutampa)) return;
            // Įdiegtas įrankis (HOUMY.exe) paleidžiamas atsinaujina pats (irankiai/atnaujinimas.mjs). naujesnis — įrankis gavo versiją anksčiau už svetainę.
            const tekstas = v.naujesnis
                ? 'Įrankyje naujesnė programos versija (' + v.vietine + ') nei svetainėje (' + v.gyva + ').'
                : v.tikrinta && v.idiegtas
                ? 'Svetainėje — naujesnė programa (' + v.gyva + '), čia — ' + v.vietine + '. Prieš ruošdami pasiūlymą ' +
                  (v.atnaujinimas === 'reikia-diegiklio' ? 'įdiekite naują įrankio versiją — pats jis šį kartą atsinaujinti negali. '
                    : 'uždarykite šį skirtuką ir vėl paleiskite „HOUMY pardavėjo įrankis“ — atsinaujins pats. Jei pranešimas kartosis — kreipkitės į Ramūną.')
                : v.tikrinta
                ? 'Šis vietinis įrankis (' + v.vietine + ') nesutampa su veikiančia programa (' + v.gyva + '): ' +
                  (v.skirtumai || []).join(', ') + '. Kainos, moduliai ar pasiūlymo išvaizda gali skirtis — prieš ruošdami pasiūlymą atnaujinkite įrankį.'
                : 'Nepavyko patikrinti, ar vietinis įrankis sutampa su veikiančia programa (nėra interneto ryšio?). Be ryšio ir kainos gali būti senos.';
            const d = document.createElement('div');
            d.id = 'irankio-versija';
            d.style.cssText = 'position:fixed; left:12px; bottom:12px; max-width:440px; z-index:100000; padding:10px 34px 10px 12px; ' +
                'border-radius:6px; font:13px/1.4 sans-serif; color:#fff; box-shadow:0 2px 8px rgba(0,0,0,.3); background:' + (v.naujesnis ? '#5f6b76' : v.tikrinta ? '#b02a37' : '#b35c00');
            d.textContent = (v.naujesnis ? '' : '⚠ ') + tekstas;
            if (v.tikrinta && v.idiegtas && v.atnaujinimas === 'reikia-diegiklio' && arGalimaSiulytiDiegikli()) {
                const a = document.createElement('a');
                a.href = NAUJINIMO_NUORODA; a.target = '_blank'; a.rel = 'noopener noreferrer';
                a.textContent = 'Atsisiųsti';
                a.style.cssText = 'color:#fff; font-weight:bold;';
                d.appendChild(a);
            }
            const x = document.createElement('button');
            x.textContent = '✕';
            x.title = 'Paslėpti (perkrovus puslapį vėl bus parodyta)';
            x.style.cssText = 'position:absolute; top:4px; right:6px; background:none; border:0; color:#fff; font-size:14px; cursor:pointer;';
            x.onclick = () => d.remove();
            d.appendChild(x);
            const st = document.createElement('style');
            st.textContent = '@media print { #irankio-versija { display: none !important; } }';
            document.head.appendChild(st);
            document.body.appendChild(d);
        })
        .catch(() => {});
}
tikrintiIrankioVersija();

// „Yra nauja versija“ (V1.94). Iš svetainės įdiegtas įrankis pats pasiima tik puslapio dalį; serverį ir Blender skriptus pakeičia tik diegiklis.
// Kai puslapis jau moka daugiau nei įrankis, po modulių sąrašu — trumpas įrašas, o jį paspaudus — kas naujo ir kaip įsidiegti.
// Pats įrankis nieko nesiunčia ir nepaleidžia. Svetainėje, klientų puslapyje, kūrėjo serveryje ir atidarytame pasiūlyme — niekada.
// Nuoroda pastovi: privatus įmonės „Google Drive“ failas, kurio turinys perrašomas (irankiai/diegiklis/README.md); be suteiktos prieigos jo neatidaro.
const NAUJINIMO_NUORODA = 'https://drive.google.com/file/d/1v_lFmwK_-Db7j5Td6WPYDF8JpcCO8R-o/view';
const IRANKIO_NAUJINIMAS = { lygis: 5, kas: 'tikroviškame vaizde — tiesios sienos, natūralesnis kilimas ir šviesa (šviesus kambarys nebe per šviesus), aiškesnės siūlės; kambaryje — kamera, langai ir durys', dydis: '30 MB' };
// Ką moka veikiantis įrankis (/blender/busena): 1 — iki V1.92, 2 — kamera, 3 — nauja šviesa ir siūlės (V1.95), 4 — tiesi kamera ir austas kilimas (V2.17), 5 — šviesus kambarys nebe per šviesus (V2.18). null — neaišku (neatsako, ne HOUMY, kūrėjo serveris): tada nieko nesiūloma.
function irankioLygis(b) {
    if (!b || b.houmy !== true || typeof b.versija !== 'string' || !b.versija) return null;
    return Number.isInteger(b.lygis) ? b.lygis : b.kamera === true ? 2 : 1;
}
// Diegiklio nuoroda — tik pardavėjo darbo lange: ne svetainėje, ne klientų puslapyje ir ne atidarytame pasiūlyme
function arGalimaSiulytiDiegikli() {
    return arVietinisIrankis() && !window.HOUMY_KLIENTO_REZIMAS && !IRANKIO_PRADINIS_ADRESAS.has('proposal');
}
async function siulytiNaujinima() {
    const vieta = document.getElementById('irankio-naujinimas');
    if (!vieta || !arGalimaSiulytiDiegikli()) return;
    const busena = async () => { try { const r = await fetch('/blender/busena', { cache: 'no-store' }); return r.ok ? await r.json() : null; } catch (e) { return null; } };
    const b = await busena(), lygis = irankioLygis(b);
    if (lygis === null || lygis >= IRANKIO_NAUJINIMAS.lygis || vieta.childElementCount) return;
    vieta.innerHTML = `<button type="button" aria-expanded="false">Yra nauja versija</button>
        <div hidden><b>Kas naujo:</b> ${IRANKIO_NAUJINIMAS.kas}.
        <ol><li>Atsisiųskite failą (${IRANKIO_NAUJINIMAS.dydis}).</li><li>Paleiskite jį ir spauskite „Atnaujinti“.</li><li>Spauskite „Pradėti darbą“.</li></ol>
        <a href="${NAUJINIMO_NUORODA}" target="_blank" rel="noopener noreferrer">Atsisiųsti</a>
        <small data-dirba hidden>Dabar ruošiamas PDF — diekite jam pasibaigus.</small>
        <small>Failas neatsidaro? Prisijunkite el. paštu, kuriam suteikta prieiga.</small>
        <small>„Windows“ įspėja apie šį, iš čia atsisiųstą, failą? „Daugiau informacijos“ → „Vis tiek paleisti“.</small></div>`;
    const mygtukas = vieta.querySelector('button'), turinys = vieta.querySelector('div'), ruosiama = vieta.querySelector('[data-dirba]');
    mygtukas.onclick = async () => {
        const atverti = turinys.hidden;
        turinys.hidden = !atverti;
        mygtukas.setAttribute('aria-expanded', String(atverti));
        if (atverti) { const d = await busena(); ruosiama.hidden = !(d && d.dirba > 0); }
    };
    vieta.style.display = '';
    // Grįžus į šį skirtuką po diegimo: pats puslapis nepersikrauna (kad nedingtų darbas), tik pasiūlo
    const tikrinti = async () => {
        if (document.hidden) return;
        const dabar = irankioLygis(await busena());
        if (dabar === null || dabar < IRANKIO_NAUJINIMAS.lygis) return;
        document.removeEventListener('visibilitychange', tikrinti); window.removeEventListener('focus', tikrinti);
        turinys.remove();
        mygtukas.removeAttribute('aria-expanded');
        mygtukas.textContent = 'Nauja versija įdiegta — perkrauti';
        mygtukas.onclick = () => location.reload();
    };
    document.addEventListener('visibilitychange', tikrinti); window.addEventListener('focus', tikrinti);
}

// Vietiniame įrankyje: mygtukas „📥“ įrankių juostoje (šalia „Archyvas“) atveria langelį nuorodai iš svetainės
// įklijuoti. Internete jo nėra. Pavykus atidaryti, nieko nerodoma — matomas pats baldas (V1.97); langelis pats atsiveria tik su klaida.
// - „Dalintis nuoroda“ (?s=…&g=…&k=…) — ta pati nuoroda atidaroma šiame įrankyje (kaip naršyklėje; ankstesnis
//   darbas, kaip ir atidarant nuorodą, automatiškai įdedamas į archyvą);
// - kliento užklausa ar pasiūlymas — bet kuris laiško mygtukas: „Peržiūrėti“ (?proposal=<id>) ar „Redaguoti programoje“
//   (?redaguoti=<id>) duoda TĄ PATĮ baldą. Pasiūlymas iš debesies PERSKAITOMAS (nieko nekeičiant) ir paverčiamas
//   tokia pat nuoroda (pasiulymasINuoroda): moduliai, pagalvėlės, sujungimai, grupė, kambarys; spalva ir audinys — po atidarymo.
//   Kliento duomenys, kaina ir sąlygos neperkeliami (jas įveda pardavėjas);
// - svetainės mygtukas „📤 3D įrankyje“ (žr. žemiau) atsiunčia derinį adreso gale: #is-svetaines=…
const IRANKIO_NUORODOS_PARAMETRAI = ['s', 'share', 'g', 'k', 'int', 'spalva', 'kolekcija'];
// Atidarius nuorodą jos duomenys iš adreso pašalinami (žr. „Iš adreso pašalinam“) — todėl pradinis adresas įsimenamas čia.
const IRANKIO_PRADINIS_ADRESAS = new URLSearchParams(location.search);
const IRANKIO_ATMINTIS = 'houmyIrankioPasiulymas'; // spalva ir audinys po perkrovimo (sessionStorage)

// Svetainės mygtukas „📤 3D įrankyje“ atveria šį įrankį su #is-svetaines=<derinys>: jis paverčiamas įprasta nuoroda
// (s, g, k) ir atidaromas kaip „Dalintis nuoroda“; spalva ir audinys pritaikomi po atidarymo.
let irankisPerkraunamas = false; // puslapis jau keičiamas — atmintyje padėtų spalvos ir audinio dar neliesti
function priimtiIsSvetaines() {
    if (!arVietinisIrankis() || window.HOUMY_KLIENTO_REZIMAS) return;
    const m = location.hash.match(/^#is-svetaines=(.+)$/);
    if (!m) return;
    history.replaceState(null, '', location.pathname + location.search); // duomenų adrese nepaliekam
    let d = null;
    try { d = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1]))))); } catch (e) { d = null; }
    if (!d || typeof d.s !== 'string' || !/^[A-Za-z0-9+/=]+$/.test(d.s)) {
        setTimeout(() => irankioLangelis(true, 'Derinio atidaryti nepavyko. Svetainėje spauskite „Dalintis nuoroda“ ir įklijuokite ją čia.'), 100); // po mygtuko sukūrimo
        return;
    }
    const q = new URLSearchParams();
    q.set('s', d.s);
    if (['2', '3', '4', '5'].includes(String(d.g))) q.set('g', String(d.g));
    if (/^-?[\d.]+(,-?[\d.]+){3}$/.test(String(d.k || ''))) q.set('k', String(d.k));
    if (interjerasIsKodo(String(d.int || ''))) q.set('int', String(d.int)); // kameros, langai, apdaila — jei derinys sukurtas įrankyje
    try {
        sessionStorage.setItem(IRANKIO_ATMINTIS, JSON.stringify({
            spalva: typeof d.spalva === 'string' ? d.spalva : '', audinys: typeof d.audinys === 'string' ? d.audinys : ''
        }));
    } catch (e) { /* be spalvos ir audinio */ }
    irankisPerkraunamas = true;
    location.replace(location.pathname + '?' + q.toString());
}
priimtiIsSvetaines();
window.addEventListener('hashchange', priimtiIsSvetaines); // tas pats įrankio skirtukas gauna naują derinį

function kurtiIrankioMygtuka() {
    if (!arVietinisIrankis() || window.HOUMY_KLIENTO_REZIMAS || IRANKIO_PRADINIS_ADRESAS.has('proposal')) return;
    if (document.getElementById('irankio-ikelti-btn')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tool-btn';
    b.id = 'irankio-ikelti-btn';
    b.title = 'Atidaryti nuorodą';
    b.setAttribute('aria-label', b.title);
    b.textContent = '📥';
    b.onclick = () => irankioLangelis(!irankioLangelisAtidarytas());
    const archyvas = document.querySelector('#toolbar button[onclick="openArchive()"]');
    if (archyvas) archyvas.after(b); else { const juosta = document.getElementById('toolbar'); if (!juosta) return; juosta.appendChild(b); }

    // Po perkrovimo: atidarytos nuorodos spalva ir audinys (jų „Dalintis nuoroda“ nėra)
    if (irankisPerkraunamas || !IRANKIO_PRADINIS_ADRESAS.has('s')) return;
    let is = null;
    try { is = JSON.parse(sessionStorage.getItem(IRANKIO_ATMINTIS) || 'null'); sessionStorage.removeItem(IRANKIO_ATMINTIS); } catch (e) { /* atmintis neleidžiama */ }
    if (!is) return;
    if (/^#[0-9a-f]{6}$/i.test(is.spalva || '')) changeSofaColor(is.spalva);
    const audinys = document.getElementById('client-fabric');
    const audinioVardas = String(is.audinys || '').trim().slice(0, 100);
    if (audinys && audinioVardas && !audinys.value) nustatytiAudinioTeksta(audinioVardas);
}
function irankioLangelisAtidarytas() {
    const d = document.getElementById('irankio-nuoroda');
    return !!d && d.style.display !== 'none';
}
// Langelis po mygtuku „📥“: rodyti (klaida — raudonai po laukeliu) arba paslėpti. Paaiškinimas — tik paspaudus „i“,
// kad langelyje liktų laukelis ir „Atidaryti“ (Ramūnas, 2026-12-12; išdėstymas ir įrašai — Codex maketas, V1.97)
function irankioLangelis(rodyti, klaida) {
    const btn = document.getElementById('irankio-ikelti-btn');
    let d = document.getElementById('irankio-nuoroda');
    if (!d) {
        if (!rodyti || !btn) return;
        d = document.createElement('div');
        d.id = 'irankio-nuoroda';
        d.style.cssText = 'display:none; position:fixed; z-index:3000; width:350px; max-width:calc(100vw - 16px); box-sizing:border-box; padding:12px;' +
            ' background:#fff; border:1px solid #ccc; border-radius:7px; box-shadow:0 4px 16px rgba(0,0,0,.2); font-size:13px; line-height:1.45; color:#333;';
        const ijungti = ['localhost', '127.0.0.1'].includes(location.hostname)
            ? '<a target="_blank" rel="noopener" style="display:block; padding-top:7px; color:#0566c2;" href="' + VIESAS_KONFIGURATORIUS +
              '/index.html#pardavejo-irankis=' + encodeURIComponent(location.origin) + '">Įjungti „3D įrankyje“ svetainėje ↗</a>'
            : '';
        d.innerHTML = '<style>@media print { #irankio-nuoroda { display:none !important; } }</style>' +
            '<div style="display:flex; align-items:center; gap:8px; margin-bottom:8px;"><b>Atidaryti nuorodą</b>' +
            '<button type="button" class="info-i" aria-label="Kokios nuorodos tinka?" aria-expanded="false" aria-controls="irankio-nuorodos-info">i</button>' +
            '<button type="button" class="uzdaryti" title="Užverti" aria-label="Užverti" style="margin-left:auto; border:0; background:none; font-size:15px; cursor:pointer; color:#555; padding:0 2px;">✕</button></div>' +
            '<div style="display:flex; gap:5px;"><input type="text" placeholder="Įklijuokite nuorodą" aria-label="Įklijuokite nuorodą" ' +
            'style="flex:1; min-width:0; padding:8px; font-size:13px; border:1px solid #ccc; border-radius:4px;">' +
            '<button type="button" class="atidaryti" style="padding:8px 10px; font-size:13px; font-weight:bold; border:0; border-radius:4px; background:#007bff; color:#fff; cursor:pointer;">Atidaryti</button></div>' +
            '<div class="klaida" role="alert" style="display:none; margin-top:8px; color:#ad2331;"></div>' +
            '<div id="irankio-nuorodos-info" hidden style="margin-top:10px; padding-top:9px; border-top:1px solid #eee; color:#49525c;">' +
            'Tinka nuoroda iš „Dalintis nuoroda“ arba bet kurio užklausos laiško mygtuko. Ankstesnis darbas išsaugomas archyve.' + ijungti + '</div>';
        const laukas = d.querySelector('input');
        const info = d.querySelector('#irankio-nuorodos-info');
        d.querySelector('.info-i').onclick = () => irankioPaaiskinimas(d, info.hidden);
        d.querySelector('.atidaryti').onclick = () => atidarytiIklijuotaNuoroda(laukas.value, d);
        d.querySelector('.uzdaryti').onclick = () => irankioLangelis(false);
        laukas.addEventListener('keydown', (e) => { if (e.key === 'Enter') atidarytiIklijuotaNuoroda(laukas.value, d); });
        laukas.addEventListener('input', () => irankioNuorodosKlaida(d, '')); // taisoma — klaidos nebereikia
        document.body.appendChild(d);
        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape' || !irankioLangelisAtidarytas()) return;
            if (!info.hidden) irankioPaaiskinimas(d, false); else irankioLangelis(false);
        });
        document.addEventListener('mousedown', (e) => {
            if (irankioLangelisAtidarytas() && !d.contains(e.target) && !btn.contains(e.target)) irankioLangelis(false);
        });
        window.addEventListener('resize', () => { if (irankioLangelisAtidarytas()) irankioLangelis(true); });
    }
    if (!rodyti) { d.style.display = 'none'; irankioPaaiskinimas(d, false); irankioNuorodosKlaida(d, ''); irankioUzklausa++; irankioAtidaroma(d, false); return; }
    d.style.display = '';
    const r = btn.getBoundingClientRect();
    d.style.top = Math.round(r.bottom + 6) + 'px';
    d.style.left = Math.round(Math.max(8, Math.min(r.left, window.innerWidth - d.offsetWidth - 8))) + 'px';
    if (klaida) irankioNuorodosKlaida(d, klaida);
    d.querySelector('input').focus();
}
function irankioPaaiskinimas(d, atverti) {
    d.querySelector('#irankio-nuorodos-info').hidden = !atverti;
    d.querySelector('.info-i').setAttribute('aria-expanded', String(atverti));
}
function irankioAtidaroma(d, taip) {
    const b = d.querySelector('.atidaryti');
    b.disabled = taip;
    b.textContent = taip ? 'Atidaroma…' : 'Atidaryti';
}
function irankioNuorodosKlaida(d, tekstas) {
    const z = d.querySelector('.klaida');
    z.textContent = tekstas;
    z.style.display = tekstas ? '' : 'none';
}
// Ar įklijuotas s= kodas pilnas: nukirptas dažnai vis tiek iškoduojamas, o trūkstamos padėtys virstų nuliais. Nukirptas gali būti tik galas.
// Modulio įrašas — 6 laukai (iki jungčių, 2026 m. pavasarį, — 5), kiti įrašai (pagalvėlės, kojelės) — tik ID; nežinomi ID kaip ir anksčiau praleidžiami.
function arPilnasDerinioKodas(s) {
    if (s.length % 4) return false; // btoa ilgis visada dalijasi iš 4
    let kolekcijos;
    try { kolekcijos = atob(s).split('~').map((k) => k.split(':')); } catch (e) { return false; }
    if (!kolekcijos.every((k) => k.length === 2 && k[0] && k[1])) return false;
    const irasai = kolekcijos.flatMap((k) => k[1].split('!')), moduliai = irasai.filter((i) => i.includes(','));
    if (!moduliai.length || irasai.includes('')) return false;
    const laukai = moduliai[0].split(',').length;
    if (!moduliai.every((m) => m.split(',').length === laukai && /^[^,]+(,-?\d+(\.\d+)?){2},-?\d+,[01](,\d)?$/.test(m))) return false;
    const galas = irasai[irasai.length - 1], kol = kolekcijos[kolekcijos.length - 1][0];
    if (galas.includes(',') || pagalvesIrasas(kol, galas) || Object.values(DIZY_KOJU_IRASAI).includes(galas)) return true;
    return ![...(rawModels[kol] || []), ...pagalviuKatalogas(kol)].map((m) => m.id).concat(Object.values(DIZY_KOJU_IRASAI)).some((id) => id.startsWith(galas));
}
let irankioUzklausa = 0; // užvėrus langelį, pavėluotas atsakymas apie pasiūlymą nebekeičia baldo
async function atidarytiIklijuotaNuoroda(tekstas, d) {
    const mygtukas = d.querySelector('.atidaryti');
    if (mygtukas.disabled) return; // jau atidaroma
    const klaida = (k) => irankioNuorodosKlaida(d, k);
    const NUKIRPTA = 'Trūksta dalies nuorodos. Nukopijuokite ją visą ir bandykite dar kartą.';
    klaida('');
    const t = String(tekstas || '').trim();
    if (!t) return klaida('Įklijuokite nuorodą.');
    let u = null;
    for (const bandymas of [t, 'https://' + t]) { try { u = new URL(bandymas); break; } catch (e) { /* bandomas kitas */ } }
    const p = u ? u.searchParams : null;
    const pasiulymoId = p ? (p.get('proposal') || p.get('redaguoti')) : ''; // abu laiško mygtukai — tas pats pasiūlymas
    if (pasiulymoId) {
        if (!/^[A-Za-z0-9_-]{1,40}$/.test(pasiulymoId)) return klaida(NUKIRPTA);
        const nr = ++irankioUzklausa, atidaroma = (taip) => irankioAtidaroma(d, taip);
        atidaroma(true);
        let pas = null, rysys = true;
        try { pas = await window.houmyCloud.gautiPasiulyma(pasiulymoId); } catch (e) { rysys = false; }
        if (nr !== irankioUzklausa) return;
        if (!rysys) { atidaroma(false); return klaida('Nepavyko prisijungti. Patikrinkite interneto ryšį ir bandykite dar kartą.'); }
        if (!pas || !Array.isArray(pas.modules) || !pas.modules.length) { atidaroma(false); return klaida('Pasiūlymo neradome. Patikrinkite nuorodą.'); }
        const q = pasiulymasINuoroda(pas); // tas pats vertimas kaip svetainės „Redaguoti programoje“ (?redaguoti=)
        try { sessionStorage.setItem(IRANKIO_ATMINTIS, JSON.stringify({ spalva: pas.fabricColor || '', audinys: pas.fabricName || '' })); } catch (e) { /* be spalvos */ }
        location.assign(location.pathname + '?' + q.toString());
        return;
    }
    if (p && (p.get('s') || p.get('share'))) {
        let pilna = false;
        try { pilna = p.get('s') ? arPilnasDerinioKodas(p.get('s')) : JSON.parse(decodeURIComponent(atob(p.get('share')))).length > 0; } catch (e) { /* nukirpta */ }
        if (!pilna) return klaida(NUKIRPTA); // dabartinis darbas lieka vietoje
        const q = new URLSearchParams();
        IRANKIO_NUORODOS_PARAMETRAI.forEach((v) => { if (p.has(v)) q.set(v, p.get(v)); });
        try { sessionStorage.removeItem(IRANKIO_ATMINTIS); } catch (e) { /* atmintis neleidžiama */ }
        location.assign(location.pathname + '?' + q.toString());
        return;
    }
    klaida('Įklijuokite konfigūratoriaus arba kliento užklausos nuorodą.');
}
setTimeout(kurtiIrankioMygtuka, 0); // pritaikoma spalva ir „Komercinio pasiūlymo“ laukai — paruošiami toliau šiame faile

// Svetainėje (ne įrankyje): pardavėjo naršyklėje įrankių juostoje — mygtukas „📤 3D įrankyje“. Jis perduoda
// dabartinį derinį (moduliai, pagalvėlės, sujungimai, grupė, kambarys, spalva, audinys) į tame kompiuteryje veikiantį
// HOUMY pardavėjo įrankį (atveria jį skirtuke „houmy-pardavejo-irankis“). Mygtukas rodomas tik naršyklėje, kurioje
// pardavėjas jį įjungė iš įrankio (nuoroda …/index.html#pardavejo-irankis=http://localhost:8123; išjungti —
// #pardavejo-irankis=isjungti). Klientams ir kitiems lankytojams jo nėra. Į debesį nieko nerašoma.
const PARDAVEJO_IRANKIO_RAKTAS = 'houmyPardavejoIrankis';
const PARDAVEJO_IRANKIO_ADRESAS = /^http:\/\/(localhost|127\.0\.0\.1):\d{2,5}$/;
function pardavejoIrankioAdresas() {
    try { const a = localStorage.getItem(PARDAVEJO_IRANKIO_RAKTAS) || ''; return PARDAVEJO_IRANKIO_ADRESAS.test(a) ? a : ''; }
    catch (e) { return ''; }
}
function trumpasPranesimas(tekstas, fonas) {
    let t = document.getElementById('irankio-pranesimas');
    if (!t) {
        t = document.createElement('div');
        t.id = 'irankio-pranesimas';
        t.style.cssText = 'position:fixed; left:50%; bottom:24px; transform:translateX(-50%); z-index:3000; width:max-content; max-width:min(520px, calc(100vw - 24px));' +
            ' box-sizing:border-box; padding:10px 14px; border-radius:8px; color:#fff; font-size:13px; line-height:1.4; box-shadow:0 4px 16px rgba(0,0,0,.25); cursor:pointer;';
        t.innerHTML = '<style>@media print { #irankio-pranesimas { display:none !important; } }</style><span></span>';
        t.onclick = () => { t.style.display = 'none'; };
        document.body.appendChild(t);
    }
    t.querySelector('span').textContent = tekstas;
    t.style.background = fonas || '#343a40';
    t.style.display = '';
    clearTimeout(t.laikmatis);
    t.laikmatis = setTimeout(() => { t.style.display = 'none'; }, 10000);
}
function rodytiPerdavimoMygtuka() {
    if (arVietinisIrankis() || window.HOUMY_KLIENTO_REZIMAS || IRANKIO_PRADINIS_ADRESAS.has('proposal')) return;
    const h = location.hash.match(/^#pardavejo-irankis=(.*)$/);
    if (h) {
        let reiksme = '';
        try { reiksme = decodeURIComponent(h[1]); } catch (e) { /* netaisyklinga */ }
        history.replaceState(null, '', location.pathname + location.search);
        try {
            if (PARDAVEJO_IRANKIO_ADRESAS.test(reiksme)) {
                localStorage.setItem(PARDAVEJO_IRANKIO_RAKTAS, reiksme);
                trumpasPranesimas('Mygtukas „3D įrankyje“ įjungtas.', '#1e7e34');
            } else if (reiksme === 'isjungti') {
                localStorage.removeItem(PARDAVEJO_IRANKIO_RAKTAS);
                trumpasPranesimas('Mygtukas „3D įrankyje“ išjungtas.');
                const senas = document.getElementById('i-iranki-btn');
                if (senas) senas.remove();
            }
        } catch (e) { trumpasPranesimas('Nepavyko įsiminti nustatymo — naršyklė neleidžia saugoti duomenų.', '#b02a37'); }
    }
    if (!pardavejoIrankioAdresas() || document.getElementById('i-iranki-btn')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tool-btn';
    b.id = 'i-iranki-btn';
    b.title = 'Atidaryti derinį šiame kompiuteryje veikiančiame 3D įrankyje';
    b.style.cssText = 'font-size:12px; color:#5a3e8a; border-color:#b9a6d9;';
    b.textContent = '📤 3D įrankyje';
    b.onclick = perduotiIIranki;
    const salia = document.getElementById('btn-3d') || document.getElementById('kambario-btn');
    if (salia) salia.after(b); else { const juosta = document.getElementById('toolbar'); if (juosta) juosta.appendChild(b); }
}
function perduotiIIranki() {
    const adresas = pardavejoIrankioAdresas();
    if (!adresas) return;
    const moduliai = Array.from(document.querySelectorAll('.canvas-module'));
    if (!moduliai.length) { alert('Sofa tuščia — nėra ką perduoti.'); return; }
    if (!validateWorkspace()) return;
    const audinys = document.getElementById('client-fabric');
    const d = {
        s: derinioKodas(), // toks pat kodas kaip „Dalintis nuoroda“
        g: document.getElementById('fabric-group-select').value || '1',
        k: kambarys ? `${kambarys.w},${kambarys.h},${kambarys.x},${kambarys.y}` : '',
        int: interjeroKodas(interjeras),
        spalva: derinioSpalva(),
        audinys: audinys ? audinys.value.trim().slice(0, 100) : '',
        t: Date.now() // kiekvienas paspaudimas — naujas adresas (tas pats įrankio skirtukas perkraunamas)
    };
    const kodas = btoa(unescape(encodeURIComponent(JSON.stringify(d))));
    window.open(adresas + '/index.html#is-svetaines=' + encodeURIComponent(kodas), 'houmy-pardavejo-irankis');
    trumpasPranesimas('Jei derinys neatsidarė, paleiskite HOUMY įrankį darbalaukyje ir vėl spauskite „3D\u00a0įrankyje“.'); // ar įrankis paleistas, svetainė sužinoti negali
}
setTimeout(rodytiPerdavimoMygtuka, 0);

// F2: „Generuoti PDF su tikrovišku 3D“ rodomas tik pardavėjo kompiuteryje, kai veikia vietinis serveris
// su Blender'iu (irankiai/vietinis-serveris.mjs). Svetainėje internete — niekada (tik localhost).
function rodytiTikroviskoMygtuka() {
    const btn = document.getElementById('pdf-blender-btn');
    if (!btn) return;
    btn.style.display = 'none';
    const aplinka = document.getElementById('pdf-blender-aplinka');
    if (aplinka) aplinka.style.display = 'none';
    const info = document.getElementById('pdf-blender-info'), zenklas = document.getElementById('pdf-blender-i');
    if (info) { info.style.display = 'none'; info.textContent = ''; }
    if (zenklas) zenklas.style.display = 'none';
    if (!['localhost', '127.0.0.1'].includes(location.hostname)) return;
    fetch('/blender/busena', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
            if (!j || j.galima !== true) return;
            btn.style.display = '';
            if (aplinka) aplinka.style.display = '';
            tikroviskoAudiniai = Array.isArray(j.audiniai) ? j.audiniai : [];
            atnaujintiTikroviskoInfo();
        })
        .catch(() => {});
}

// Kamera kambaryje: 📷, langai ir durys 2D plane (3d-perziura.js ijungtiInterjera) — tik pardavėjo kompiuteryje, kai vietinis
// serveris ir jo Blender skriptai ją moka. Svetainėje internete ir kliento puslapyje — niekada.
async function ijungtiKameraPlane() {
    if (window.HOUMY_KLIENTO_REZIMAS || IRANKIO_PRADINIS_ADRESAS.has('proposal') || !['localhost', '127.0.0.1'].includes(location.hostname)) return;
    try {
        const r = await fetch('/blender/busena', { cache: 'no-store' }), b = r.ok ? await r.json() : null;
        if (b && b.galima === true && b.kamera === true) (await ikelti3D()).ijungtiInterjera(b.lygis);
    } catch (e) { console.error('Kamera plane:', e); }
}
setTimeout(ijungtiKameraPlane, 0);

// Ką tikroviškas vaizdas parodys su dabartiniu baldu ir įrašytu audiniu (keičiasi rašant audinį) — po „i“ šalia mygtuko;
// matoma eilutė lieka tik tada, kai reikia atkreipti dėmesį (negalima, audinys neatpažintas, baldas netelpa į kambarį).
let tikroviskoAudiniai = [], tikroviskoInfoKlausosi = false;
async function atnaujintiTikroviskoInfo() {
    const btn = document.getElementById('pdf-blender-btn'), info = document.getElementById('pdf-blender-info');
    const zenklas = document.getElementById('pdf-blender-i');
    const laukas = document.getElementById('client-fabric');
    if (!btn || !info || btn.style.display === 'none') return;
    if (laukas && !tikroviskoInfoKlausosi) { laukas.addEventListener('input', atnaujintiTikroviskoInfo); laukas.addEventListener('audinys', atnaujintiTikroviskoInfo); tikroviskoInfoKlausosi = true; }
    try {
        const m3 = await ikelti3D();
        const aplinka = document.getElementById('pdf-blender-aplinka');
        if (aplinka) aplinka.value = m3.tikroviskoAplinka();
        btn.textContent = 'Generuoti PDF su tikrovišku 3D (~' + m3.tikroviskoTrukme() + ' min)';
        const a = m3.tikroviskoVaizdoAprasas(laukas ? laukas.value : '', tikroviskoAudiniai);
        info.textContent = a.demesio;
        info.style.display = a.demesio ? '' : 'none';
        if (zenklas) {
            zenklas.dataset.info = a.tekstas + '.\n\nKambaryje — sienos pagal 🏠 „Mano kambarys“ matmenis, o jei jie neįvesti — standartinis kambarys; ant sienos HOUMY paveikslas.';
            zenklas.style.display = '';
        }
    } catch (e) {
        console.error('3D:', e);
        info.style.display = 'none';
        if (zenklas) zenklas.style.display = 'none';
    }
}

// Tikroviško vaizdo aplinka: kambarys su HOUMY paveikslu arba baltas fonas (įsimenama; ta pati ir 3D lange).
async function keistiTikroviskoAplinka(aplinka) {
    try { (await ikelti3D()).tikroviskoAplinka(aplinka); } catch (e) { console.error('3D:', e); }
    atnaujintiTikroviskoInfo();
}

// Surenka dabartinį pasiūlymą į objektą, kurį galima įrašyti į debesį (kliento nuorodai).
// Kainų suvestinė skaičiuojama TA PAČIA logika kaip PDF, kad klientas matytų tą patį.
// Galutinė kaina pagal nuolaidą arba sutartą kainą (vienoda visur: PDF,
// nuoroda klientui). Nuolaida ribojama 0–100 %; sutarta kaina, jei įvesta,
// taikoma visada (ir tada, kai ji didesnė už kainininko).
// V1.69 (2026-11-26, ta pati taisyklė kaip HOUMY CRM): galutinė kaina apvalinama VIENĄ kartą iki euro, lygiai 0,50 € — aukštyn
// (2 395 € − 10 % = 2 155,50 → 2 156 €). Iki V1.68 buvo apvalinama nuolaida (→ 2 155 €). Jau išsaugoti pasiūlymai turi savo finalTotal —
// klientui ir CRM rodoma ta, kuri buvo pažadėta; nauja taisyklė taikoma tik naujai skaičiuojamai kainai.
function poNuolaidos(total, nuolaida) {
    const c = Math.round(Number(total || 0) * 100) * (100 - nuolaida); // centai × šimtosios dalys
    return Math.floor((c + 5000) / 10000);
}
function galutineKaina(total, nuolaidosLaukas, sutartosLaukas) {
    const nuolaida = Math.min(100, Math.max(0, parseInt(nuolaidosLaukas) || 0));
    const sutarta = Math.max(0, parseInt(sutartosLaukas) || 0);
    if (sutarta > 0) return { finalTotal: sutarta, nuolaida: 0, sutarta: sutarta };
    if (nuolaida > 0) return { finalTotal: poNuolaidos(total, nuolaida), nuolaida: nuolaida, sutarta: 0 };
    return { finalTotal: poNuolaidos(total, 0), nuolaida: 0, sutarta: 0 };
}

function surinktiPasiulymoDuomenis() {
    const moduleEls = Array.from(document.querySelectorAll('.canvas-module'));

    // Moduliai piešimui — toks pat formatas kaip saveState() (l/t centimetrais); V1.79: gale — pagalvėlės (be padėties)
    const modules = JSON.parse(dabartineBusena());

    // Kainų suvestinė (grupuojam pagal pavadinimą, kaip PDF lentelėje; V1.79: su pagalvėlėmis)
    const { eilutes: breakdown, total } = samata(moduleEls);

    const kaina = galutineKaina(total, document.getElementById('client-discount').value, document.getElementById('client-manual-price').value);
    const discountVal = kaina.nuolaida;
    const manualPriceVal = kaina.sutarta;
    const finalTotal = kaina.finalTotal;

    const grSelect = document.getElementById('fabric-group-select');

    return {
        modules: modules,
        kambarys: kambarys, // null, jei kambarys neįjungtas (Firebase tokio lauko nesaugo)
        fabricGroup: grSelect ? grSelect.value : "1",
        fabricColor: appSettings.fabricColor || "#ffffff",
        fabricName: originalusAudinys(document.getElementById('client-fabric').value.trim(), moduleEls.map((m) => m.dataset.collection)),
        client: {
            name: document.getElementById('client-name').value.trim(),
            address: document.getElementById('client-address').value.trim(),
            project: document.getElementById('project-name').value.trim(),
            designer: document.getElementById('client-designer').value.trim()
        },
        breakdown: breakdown,
        total: total,
        discountVal: discountVal,
        manualPriceVal: manualPriceVal,
        finalTotal: finalTotal,
        term: document.getElementById('client-term').value.trim(),
        delivery: document.getElementById('client-delivery').value.trim(),
        additionalInfo: document.getElementById('client-additional').value.trim()
    };
}

// Sukuria kliento nuorodą (?proposal=<id>): įrašo pasiūlymą į debesį ir parodo nuorodą.
async function createClientProposalLink(btn) {
    const modules = Array.from(document.querySelectorAll('.canvas-module'));
    if (modules.length === 0) return alert("Nėra modulių pasiūlymui!");
    if (!validateWorkspace()) return;
    if (audinysBeKainos()) return;
    if (!window.houmyCloud || !window.houmyCloud.pasiruoses) {
        return alert("Nėra ryšio su debesimi — patikrinkite interneto ryšį ir bandykite dar kartą.");
    }

    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = "⏳ Kuriama...";

    try {
        // V2.00: nuoroda — tik tam pasiūlymui, kuriam paspausta. Jei kol laukta (prisijungimo ar įrašymo) lange pradėtas kitas, ji nekuriama ir nerodoma.
        const pasiulymas = surinktiPasiulymoDuomenis(), paspausta = JSON.stringify(pasiulymas);
        const pasikeite = () => JSON.stringify(surinktiPasiulymoDuomenis()) !== paspausta;
        // Komercinį pasiūlymą (su įmonės rekvizitais, nuolaidomis) gali sukurti tik
        // prisijungęs administratorius — tai tikrina ir duomenų bazė. Taip niekas
        // pašalinis negali sukurti „komercinio pasiūlymo" su savo kaina.
        if (!(await window.houmyCloud.prisijungtiAdmin())) {
            alert("Nuorodą klientui gali sukurti tik prisijungęs administratorius (Google paskyra).");
            return;
        }
        if (pasikeite()) return;
        isimintiPasiulyma('client'); // langas lieka atvertas — toliau gali būti rengiamas kito kliento pasiūlymas
        pasiulymas.admin = true;
        const id = await window.houmyCloud.issaugotiPasiulyma(pasiulymas);
        if (pasikeite()) return;
        const baseUrl = nuorodosPagrindas();
        const link = baseUrl + "?proposal=" + id;

        document.getElementById('proposal-link-input').value = link;
        document.getElementById('proposal-link-result').style.display = 'block';
        try { await navigator.clipboard.writeText(link); } catch(e) {}
    } catch (e) {
        console.error("Pasiūlymo įrašymo klaida:", e);
        alert("Nepavyko sukurti nuorodos: " + (e && e.message ? e.message : e));
    } finally {
        btn.disabled = false;
        btn.innerHTML = originalText;
    }
}

function copyProposalLink(btn) {
    const input = document.getElementById('proposal-link-input');
    input.select();
    navigator.clipboard.writeText(input.value).then(() => {
        const t = btn.innerHTML; btn.innerHTML = '✅';
        setTimeout(() => { btn.innerHTML = t; }, 1500);
    }).catch(() => { try { document.execCommand('copy'); } catch(e) {} });
}

// ---- V1.99: nuoroda ir QR kodas pasiūlymo PDF faile (varnelė „Pridėti nuorodą“, Codex maketas) ----
// Nuorodą mato kiekvienas, kas ją turi (ir nufotografavęs lapą), todėl joje — tik šie laukai. Kliento vardo, adreso, projekto,
// dizainerio ir laisvai įrašomų tekstų (terminas, pristatymas, papildoma informacija) nėra: jie lieka tik PDF.
const NUORODOS_LAUKAI = ['modules', 'kambarys', 'fabricGroup', 'fabricColor', 'fabricName', 'breakdown', 'total', 'discountVal', 'manualPriceVal', 'finalTotal'];
const NUORODOS_GALIOJIMAS_MS = 365 * 24 * 60 * 60 * 1000; // po tiek įrašai ištrinami (functions/index.js SAUGOJIMO_TERMINAS_MS)
const NUORODOS_LAUKIMAS_MS = 15000;                       // nutrūkus ryšiui Firebase lauktų be galo
const pdfNuorodos = new Map(); // visi įrašomi duomenys → { id, sukurta }: tas pats pasiūlymas dar kartą — ta pati nuoroda ir jos data

function nuorodosDuomenys() {
    const visi = surinktiPasiulymoDuomenis();
    return { ...Object.fromEntries(NUORODOS_LAUKAI.map((l) => [l, visi[l]])), admin: true };
}

// Langelis kol kuriama nuoroda; nepavykus — „Bandyti dar kartą“ arba „PDF be nuorodos“ (klaida() grąžina true, jei bandyti)
function nuorodosLangelis() {
    const d = document.createElement('dialog');
    d.id = 'nuorodos-langelis';
    d.setAttribute('aria-live', 'polite');
    d.innerHTML = '<i></i>Kuriama nuoroda…';
    d.addEventListener('cancel', (e) => e.preventDefault());     // Esc — pasirenkama mygtuku, kad nedingtų paruoštas 3D vaizdas
    d.addEventListener('keydown', (e) => e.stopPropagation());   // Delete ir kiti klavišai nepasiekia darbo lauko
    document.body.appendChild(d);
    d.showModal();
    return {
        klaida: () => new Promise((r) => {
            d.innerHTML = '<b>Nuorodos sukurti nepavyko.</b><p>Galite bandyti dar kartą arba parengti PDF be nuorodos.</p>' +
                '<div><button type="button">PDF be nuorodos</button><button type="button" class="pagrindinis">Bandyti dar kartą</button></div>';
            const [be, dar] = d.querySelectorAll('button');
            be.onclick = () => r(false);
            dar.onclick = () => r(true);
            dar.focus();
        }),
        uzdaryti() { d.close(); d.remove(); }
    };
}

// Įrašo pasiūlymą ir grąžina { adresas, qr, iki } arba null („PDF be nuorodos“). Adresas visada — viešos svetainės, ir iš pardavėjo įrankio.
async function sukurtiPdfNuoroda(duomenys) {
    const raktas = JSON.stringify(duomenys);
    if (!pdfNuorodos.has(raktas)) pdfNuorodos.set(raktas, { id: window.houmyCloud.rezervuotiPasiulymoId(), sukurta: 0 });
    const n = pdfNuorodos.get(raktas), adresas = VIESAS_KONFIGURATORIUS + '/?proposal=' + n.id;
    while (!n.sukurta) {
        const langelis = nuorodosLangelis();
        let laikmatis = null, laukiama = true;
        try {
            n.sukurta = await Promise.race([
                (async () => {
                    n.qr = (await import('./vendor/qr/qr.js?v=2.21')).qrSvg(adresas); // pirma — kas gali nepavykti neįrašius
                    if (!laukiama) return 0; // laukimas baigėsi — vėluojantis bandymas nieko nebeįrašo
                    return window.houmyCloud.irasytiPasiulymaSuId(n.id, duomenys);
                })(),
                new Promise((_, atmesti) => { laikmatis = setTimeout(() => atmesti(new Error('nėra ryšio')), NUORODOS_LAUKIMAS_MS); })
            ]);
            if (!n.sukurta) throw new Error('įrašas nerastas');
        } catch (e) {
            laukiama = false;
            console.error('Nuoroda PDF:', e);
            if (!(await langelis.klaida())) return null;
        } finally {
            clearTimeout(laikmatis);
            langelis.uzdaryti();
        }
    }
    return { adresas, qr: n.qr, iki: houmyDateStr(new Date(n.sukurta + NUORODOS_GALIOJIMAS_MS)) };
}

// ---- V2.16: QR kodas į baldo 2D ir 3D peržiūrą (3d.html) — pats, be varnelės ----
// Adresas toks pat kaip CRM brėžinio priede (houmy-crm lib/perziura-3d.js): tik moduliai, jų vietos, pagalvėlių bei kojelių kodai ir matmenys.
// Kainų, kliento duomenų ir laisvo teksto jame nėra, niekur nieko neįrašoma, todėl nuoroda nepasibaigia. Skaito 3d-puslapis.js skaitytiNuoroda.
const PERZIUROS_MODULIU = 60, PERZIUROS_ZENKLU = 4000, PERZIUROS_BALDU = 9; // ribos kaip 3d-puslapis.js
const PERZIUROS_LAUKIMAS_MS = 4000;
// TA PATI funkcija kaip 3d-puslapis.js kontrole() ir CRM (testai/perziuros-qr.test.js tikrina, kad sutampa)
function perziurosKontrole(s, m) {
    let h = 0x811c9dc5;
    for (const z of `${s}|${m}`) h = Math.imul(h ^ z.charCodeAt(0), 0x01000193) >>> 0;
    return h.toString(36);
}
// Darbo lauko baldas → adresas arba null, kai peržiūra rodytų ne tą ar nepilną baldą (modulis be 3D — BALMY, pasikeitę katalogo matmenys).
// m — „342x302“; kai laukuose keli atskiri baldai — jų visų bendras plotas ir baldų skaičius „342x410x2“.
function perziuros3DAdresas(modules) {
    if (!modules.length || modules.length > PERZIUROS_MODULIU) return null;
    const { grupes, matmenys, moduliai } = balduSkaiciavimas(modules);
    for (const m of moduliai) {
        const b = modulioIrasas(m);
        if (!b || !MODELIAI_3D[m.c]?.[m.id] || b.w !== m.w || b.h !== m.h) return null;
    }
    let { plotis, gylis } = matmenys[0];
    if (grupes.length > 1) {
        const k = moduliai.flatMap((m) => modulioKampai(m, isskleistiMatmenys(m), modulioForma(m)).kampai), x = k.map((t) => t.x), y = k.map((t) => t.y);
        plotis = Math.round(Math.max(...x) - Math.min(...x));
        gylis = Math.round(Math.max(...y) - Math.min(...y));
    }
    if (grupes.length > PERZIUROS_BALDU || Math.min(plotis, gylis) < 10 || Math.max(plotis, gylis) > 9999) return null;
    // Vietos — nuo išdėstymo krašto: tas pats baldas visada duoda tą patį adresą, kad ir kur lauke jis sudėtas
    const l0 = Math.min(...moduliai.map((m) => m.l)), t0 = Math.min(...moduliai.map((m) => m.t)), kolekcijos = {};
    const deti = (c, irasas) => { (kolekcijos[c] = kolekcijos[c] || []).push(irasas); };
    moduliai.forEach((m) => deti(m.c, [m.id, padetisCm(m.l - l0), padetisCm(m.t - t0), m.a, m.exp ? 1 : 0, Math.max(0, JUNGCIU_SEKA.indexOf(m.j))].join(',')));
    pagalviuSarasas().forEach((p) => deti(p.c, p.id)); // vaizde nerodomos — tik pastaba, todėl kiekio nereikia
    kojuBusena().forEach((p) => deti(p.c, p.id));
    const s = btoa(Object.keys(kolekcijos).map((c) => `${c}:${kolekcijos[c].join('!')}`).join('~'));
    if (s.length > PERZIUROS_ZENKLU) return null;
    const m = `${plotis}x${gylis}` + (grupes.length > 1 ? 'x' + grupes.length : '');
    return `${VIESAS_KONFIGURATORIUS}/3d.html?s=${encodeURIComponent(s)}&m=${m}&k=${perziurosKontrole(s, m)}`;
}
// { adresas, qr } arba null. QR — tik priedas: klaida, per ilgas adresas (daugiau kaip ~10 modulių) ar dingęs ryšys pasiūlymo nestabdo.
async function perziurosQr(modules) {
    let laikmatis = null;
    try {
        const adresas = perziuros3DAdresas(modules);
        if (!adresas) return null;
        const { qrSvg } = await Promise.race([import('./vendor/qr/qr.js?v=2.21'),
            new Promise((_, atmesti) => { laikmatis = setTimeout(() => atmesti(new Error('QR failas neįkeltas')), PERZIUROS_LAUKIMAS_MS); })]);
        return { adresas, qr: qrSvg(adresas) };
    } catch (e) {
        console.error('Peržiūros QR kodas:', e);
        return null;
    } finally {
        clearTimeout(laikmatis);
    }
}

// Vieta QR kodui PDF antraštėje (pirmas lapas, dešinė). Lape visada tik vienas: su varnele „Pridėti nuorodą“ — pasiūlymas su kaina
// (ten irgi yra „2D | 3D“), be jos (V2.16) — baldo peržiūra be kainos. Nėra nei vieno — lapas toks pat kaip iki V1.99.
function pasalintiPdfNuoroda() { // tik šablone: kelių variantų PDF lapai — jo kopijos
    document.querySelectorAll('#pdf-template :is(#pdf-nuoroda, #pdf-nuorodos-data, #pdf-nuorodos-qr)').forEach((e) => e.remove());
    document.querySelector('#pdf-template .pdf-header').classList.remove('su-nuoroda', 'su-perziura');
}
function pridetiPdfPerziura({ adresas, qr }) {
    document.querySelector('#pdf-template .pdf-header').classList.add('su-nuoroda', 'su-perziura');
    document.querySelector('#pdf-template .pdf-title').insertAdjacentHTML('beforeend', '<a id="pdf-nuoroda">Baldo peržiūra 2D ir 3D</a><a id="pdf-nuorodos-qr"></a>');
    const kodas = document.querySelector('#pdf-template #pdf-nuorodos-qr');
    document.querySelector('#pdf-template #pdf-nuoroda').href = kodas.href = adresas; // PDF paspaudžiami abu
    kodas.innerHTML = qr;
}
function pridetiPdfNuoroda() {
    document.querySelector('#pdf-template .pdf-header').classList.add('su-nuoroda');
    document.querySelector('#pdf-template .pdf-title').insertAdjacentHTML('beforeend', '<a id="pdf-nuoroda">Peržiūrėti baldą internete</a>' +
        '<span id="pdf-nuorodos-data">Nuoroda veiks iki 0000-00-00</span><a id="pdf-nuorodos-qr"></a>');
}
function uzpildytiPdfNuoroda(nuoroda) {
    const qr = document.getElementById('pdf-nuorodos-qr');
    document.getElementById('pdf-nuoroda').href = qr.href = nuoroda.adresas; // PDF paspaudžiami abu
    qr.innerHTML = nuoroda.qr;
    document.getElementById('pdf-nuorodos-data').textContent = 'Nuoroda veiks iki ' + nuoroda.iki;
}

// ---- Sofos nuotrauka komerciniam pasiūlymui, gamybos brėžiniui ir CRM (V1.76) ----
// Anksčiau nuotraukos dydis priklausė nuo to, kiek vartotojas buvo priartinęs darbo lauką:
// sumažinus — atspausdinta neryški, 100 % — modulių pavadinimai lape vos įžiūrimi.
// Dabar nuotrauka visada daroma tuo pačiu mastu (kaip 100 % darbo lauke) ir 4x raiška,
// o pavadinimai jos metu šiek tiek padidinami (porankiams ir mažoms pagalvėms — ne).
const NUOTRAUKOS_MASTELIS = 1.5; // = 100 % darbo lauke
const NUOTRAUKOS_RAISKA = 4;     // anksčiau buvo 2

// Laikinai nustato nuotraukos mastelį ir didesnius pavadinimus.
// Grąžina funkciją, kuri modulius, kambarį ir mastelį atstato TIKSLIAI kaip buvo.
function laikinaiNuotraukosMastelis() {
    const moduliai = Array.from(document.querySelectorAll('.canvas-module'));
    const buvesMastelis = scale;
    const buveStiliai = moduliai.map(m => [m, m.style.width, m.style.height, m.style.left, m.style.top]);
    const k = NUOTRAUKOS_MASTELIS / scale;
    if (k !== 1) {
        moduliai.forEach(m => {
            m.style.width = (parseFloat(m.style.width) * k) + 'px';
            m.style.height = (parseFloat(m.style.height) * k) + 'px';
            m.style.left = (parseFloat(m.style.left) * k) + 'px';
            m.style.top = (parseFloat(m.style.top) * k) + 'px';
        });
        scale = NUOTRAUKOS_MASTELIS;
        piestiKambari();
    }
    document.documentElement.classList.add('daroma-nuotrauka'); // V2.05: dokumentuose kambario užrašas lieka (pardavėjo ekrane jo nėra)
    // Didesnis pavadinimas — tik ten, kur yra vietos (abi kraštinės ≥ 60 cm, ne porankis / staliukas)
    moduliai.forEach(m => {
        if (Math.min(parseFloat(m.dataset.w), parseFloat(m.dataset.h)) >= 60 && !yraPriedas(m)) {
            m.classList.add('nuotraukai-didesnis-pavadinimas');
        }
    });
    return () => {
        document.documentElement.classList.remove('daroma-nuotrauka');
        moduliai.forEach(m => m.classList.remove('nuotraukai-didesnis-pavadinimas'));
        if (k !== 1) {
            buveStiliai.forEach(([m, w, h, l, t]) => { m.style.width = w; m.style.height = h; m.style.left = l; m.style.top = t; });
            scale = buvesMastelis;
            piestiKambari();
        }
    };
}

// Nuotraukos raiška: 4x, bet didelėms sofoms / kambariams mažinama, kad neviršytų naršyklių
// (ypač iPhone / iPad) ribų — kraštinė iki 12 000 taškų, plotas iki ~15 mln. taškų.
function nuotraukosRaiska(plotisPx, aukstisPx) {
    const r = Math.min(NUOTRAUKOS_RAISKA,
        12000 / Math.max(plotisPx, aukstisPx, 1),
        Math.sqrt(15000000 / Math.max(plotisPx * aukstisPx, 1)));
    return Math.max(1, r);
}

// F2: vienu metu ruošiamas tik vienas PDF — dvigubas paspaudimas darbo nedubliuoja. pdfEiga — tikroviško
// 3D vaizdo ruošimo langelis (etapai, laikmatis, „Atšaukti“); uždaromas prieš spausdinimą arba nepavykus.
let pdfRuosiamas = false, pdfEiga = null;
function uzdarytiPdfEiga() { if (pdfEiga) { pdfEiga.uzdaryti(); pdfEiga = null; } }
async function generatePDFWithDetails(nustatymai) {
    if (pdfRuosiamas) return;
    pdfRuosiamas = true;
    try { await ruostiPDF(nustatymai); } finally { pdfRuosiamas = false; uzdarytiPdfEiga(); }
}

async function ruostiPDF(nustatymai) {
    if (audinysBeKainos()) return;
    // V1.99: prisijungimo langą naršyklė leidžia atidaryti tik iškart paspaudus, todėl — prieš viską. Nepavykus liekama pasiūlymo lange.
    pasalintiPdfNuoroda(); // telefone ankstesnio PDF nuoroda galėjo likti (houmyPrintIrSutvarkyti)
    const varneleNuorodos = document.getElementById('client-nuoroda');
    const suNuoroda = !!(varneleNuorodos && varneleNuorodos.checked);
    if (suNuoroda) {
        if (!window.houmyCloud || !window.houmyCloud.pasiruoses) return alert("Nėra ryšio su debesimi — patikrinkite interneto ryšį ir bandykite dar kartą.");
        if (!(await window.houmyCloud.prisijungtiAdmin())) return;
    }
    const tekstai = pasiulymoTekstai('client'); // tik šiam PDF — bendrų tekstų nekeičia (V2.00)
    isimintiPasiulyma('client');
    document.getElementById('client-modal').style.display = 'none'; 
    selectModule(null); 
    
    const modules = Array.from(document.querySelectorAll('.canvas-module')); 
    let cName = document.getElementById('client-name').value.trim(), 
        cAddr = document.getElementById('client-address').value.trim(), 
        pName = document.getElementById('project-name').value.trim(), 
        cFabric = originalusAudinys(document.getElementById('client-fabric').value.trim(), modules.map((m) => m.dataset.collection)), 
        cDesigner = document.getElementById('client-designer').value.trim(), 
        discountVal = parseInt(document.getElementById('client-discount').value) || 0, 
        manualPriceVal = parseInt(document.getElementById('client-manual-price').value) || 0,
        groupText = document.getElementById('fabric-group-select').options[document.getElementById('fabric-group-select').selectedIndex].text; 
    
    let cInfoHtml = ""; 
    if(cName || cAddr || cFabric || cDesigner || groupText !== "I Grupė (Bazinė)") { 
        if(cName) cInfoHtml += `<b>Klientas:</b> ${escapeHtml(cName)}<br>`; 
        if(cAddr) cInfoHtml += `<b>Adresas:</b> ${escapeHtml(cAddr)}<br>`; 
        if(cDesigner) cInfoHtml += `<b>Dizaineris:</b> ${escapeHtml(cDesigner)}<br>`; 
        if(cFabric) cInfoHtml += `<b>Audinys:</b> ${escapeHtml(cFabric)}<br>`; 
        if(groupText !== "I Grupė (Bazinė)") cInfoHtml += `<b>Audinio grupė:</b> ${escapeHtml(groupText)}<br>`; 
    } 
    document.getElementById('pdf-client-info').innerHTML = cInfoHtml; 
    document.getElementById('pdf-main-title').innerText = pName ? pName : "Komercinis Pasiūlymas";

    // 3D lapas — tik pažymėjus varnelę. Vaizdas daromas dabar, kol moduliai
    // dar savo vietose (toliau jie laikinai pastumiami brėžinio nuotraukai). Nepavykus — PDF be 3D lapo.
    let vaizdas3D = null;
    const varnele3D = document.getElementById('client-3d');
    // F2: mygtukas „Generuoti PDF su tikrovišku 3D“ — tas pats 2 lapas, tik vaizdas iš Blender'io (~2 min)
    const tikroviskas3D = !!(nustatymai && nustatymai.blender);
    if (tikroviskas3D || (varnele3D && varnele3D.checked)) {
        try {
            const m3 = await ikelti3D();
            let r3;
            if (tikroviskas3D) {
                pdfEiga = m3.pasiulymoEiga();
                try {
                    r3 = await m3.pasiulymoVaizdasBlender(pdfEiga, cFabric); // atpažintas audinys su tekstūra — vaizde jis
                    if (r3.klaida) uzdarytiPdfEiga();
                } catch (e) {
                    uzdarytiPdfEiga();
                    if (e.atsaukta) { // pardavėjas paspaudė „Atšaukti“ — grįžtama į pasiūlymo langą, niekas neprarasta
                        document.getElementById('client-modal').style.display = 'flex';
                        return;
                    }
                    console.error('Tikroviškas 3D:', e);
                    if (!confirm('Nepavyko paruošti tikroviško 3D vaizdo: ' + e.message + '\n\nPadaryti PDF su greituoju 3D vaizdu?')) {
                        document.getElementById('client-modal').style.display = 'flex';
                        return;
                    }
                    r3 = await m3.pasiulymoVaizdas3D();
                }
            } else {
                r3 = await m3.pasiulymoVaizdas3D();
            }
            if (r3.klaida) alert('3D lapas nepridėtas: ' + r3.klaida);
            else vaizdas3D = r3;
        } catch (e) {
            console.error('3D lapas:', e);
            alert('3D lapas nepridėtas: nepavyko paruošti 3D vaizdo.');
        }
    }

    document.querySelectorAll('.dynamic-bb').forEach(e => e.style.display = 'none');
    document.getElementById('zoom-controls').style.display = 'none';
    document.getElementById('dimension-display').style.display = 'none';

    // Nuotrauka visada 100 % mastu (nepriklausomai nuo darbo lauko priartinimo)
    const _atstatytiMastelPdf = laikinaiNuotraukosMastelis();

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity; 
    modules.forEach(m => { 
        let angle = (parseInt(m.dataset.angle) || 0) * Math.PI / 180, 
            baseW = parseFloat(m.dataset.w) * scale, baseH = parseFloat(m.dataset.h) * scale, 
            curW = parseFloat(m.style.width), curH = parseFloat(m.style.height), 
            cx = parseFloat(m.style.left) + curW / 2, cy = parseFloat(m.style.top) + curH / 2, 
            dx = curW / 2, dy = curH / 2; // tikras (ir išskleisto) modulio dydis 
        [ {x: -dx, y: -dy}, {x: dx, y: -dy}, {x: dx, y: dy}, {x: -dx, y: dy} ].forEach(c => { 
            let rx = cx + c.x * Math.cos(angle) - c.y * Math.sin(angle), 
                ry = cy + c.x * Math.sin(angle) + c.y * Math.cos(angle); 
            if (rx < minX) minX = rx; if (rx > maxX) maxX = rx; 
            if (ry < minY) minY = ry; if (ry > maxY) maxY = ry; 
        }); 
    }); 
    
    // Jei įjungtas kambarys — jo kontūras taip pat turi tilpti į nuotrauką
    const _krPdf = kambarioRibosPx();
    if (_krPdf) {
        minX = Math.min(minX, _krPdf.minX); maxX = Math.max(maxX, _krPdf.maxX);
        minY = Math.min(minY, _krPdf.minY); maxY = Math.max(maxY, _krPdf.maxY);
    }
    [pagalviuEilesRibosPx()].forEach(r => { if (r) { // V1.80: pagalvėlių eilė po baldu — taip pat į nuotrauką
        minX = Math.min(minX, r.minX); maxX = Math.max(maxX, r.maxX); minY = Math.min(minY, r.minY); maxY = Math.max(maxY, r.maxY); } });

    let padding = 30;
    if (dimState === 1) padding = 60;
    if (dimState === 2) padding = 100;

    let shiftX = padding - minX;
    let shiftY = padding - minY;

    const _atstatytiPagalves = perstumtiPagalviuEile(shiftX, shiftY); // V1.81: eilė atsieta — pastumiama atskirai
    let originalPositions = new Map();
    modules.forEach(m => {
        originalPositions.set(m, { left: m.style.left, top: m.style.top });
        m.style.left = (parseFloat(m.style.left) + shiftX) + 'px';
        m.style.top = (parseFloat(m.style.top) + shiftY) + 'px';
    });
    const _atstatytiKambariPdf = perstumtiKambari(shiftX, shiftY);
    updateDimensions();

    const tmpWrapper = document.getElementById('canvas-wrapper');
    let originalTransform = tmpWrapper.style.transform;
    let originalWidth = tmpWrapper.style.width;
    let originalHeight = tmpWrapper.style.height;
    
    tmpWrapper.style.transform = 'translate(0px, 0px)';
    document.getElementById('workspace').style.backgroundPosition = '0px 0px';
    tmpWrapper.style.width = ((maxX - minX) + padding * 2) + 'px'; 
    tmpWrapper.style.height = ((maxY - minY) + padding * 2) + 'px'; 
    
    // Raiška 4x, o labai dideliems brėžiniams mažesnė (saugiklis nuo „Maximum canvas size exceeded").
    let _wrapW = parseFloat(tmpWrapper.style.width) || 0;
    let _wrapH = parseFloat(tmpWrapper.style.height) || 0;
    let _h2cScale = nuotraukosRaiska(_wrapW, _wrapH);

    // Nuotrauka daroma su apsauga: kad ir kas nutiktų (pvz. neįsikėlė html2canvas),
    // moduliai ir kambarys grąžinami į vietą — kitaip liktų pastumti ir būtų išsaugoti.
    let canvas = null;
    try {
        await new Promise(r => setTimeout(r, 500));
        canvas = await html2canvas(tmpWrapper, {
            scale: _h2cScale,
            backgroundColor: "#ffffff",
            useCORS: true
        });
    } catch (klaida) {
        console.error("Brėžinio nuotraukos klaida:", klaida);
    } finally {
        tmpWrapper.style.transform = originalTransform;
        tmpWrapper.style.width = originalWidth;
        tmpWrapper.style.height = originalHeight;
        document.getElementById('workspace').style.backgroundPosition = `${currentPanX}px ${currentPanY}px`;

        modules.forEach(m => {
            let orig = originalPositions.get(m);
            m.style.left = orig.left;
            m.style.top = orig.top;
        });
        if (_atstatytiKambariPdf) _atstatytiKambariPdf();
        if (_atstatytiPagalves) _atstatytiPagalves();
        _atstatytiMastelPdf(); // grąžinamas vartotojo priartinimas
        updateDimensions();

        document.getElementById('zoom-controls').style.display = 'flex';
        document.getElementById('dimension-display').style.display = 'block';
    }
    if (!canvas) {
        alert("Nepavyko paruošti PDF (brėžinio nuotraukos). Perkraukite puslapį ir bandykite dar kartą.");
        return;
    }

    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    const pdfSofaImg = document.getElementById('pdf-sofa-img');
    pdfSofaImg.src = imgData; 
    
    const tbody = document.getElementById('pdf-table-body'); 
    tbody.innerHTML = ''; 
    
    const { eilutes, total } = samata(modules); // V1.79: su pagalvėlėmis

    for (const item of eilutes) {
        // V1.77: 4 langeliai kaip antraštėje (Modulis | Kiekis | Vnt. Kaina | Suma) — anksčiau „Vnt. Kaina" stulpelyje buvo suma
        tbody.innerHTML += `<tr><td style="padding:6px 8px; border-bottom:1px solid #eee;">${escapeHtml(item.name)}</td><td style="text-align:center; padding:6px 8px; border-bottom:1px solid #eee;">${item.qty} vnt.</td><td style="text-align:right; padding:6px 8px; border-bottom:1px solid #eee;">${item.unit} €</td><td style="text-align:right; padding:6px 8px; border-bottom:1px solid #eee;"><b>${item.unit * item.qty} €</b></td></tr>`;
    }
    
    if (dimState > 0) {
        document.getElementById('pdf-dimensions').innerHTML = pilniMatmenys.replace(/<br><span[^>]*id="ui-plotas"[^>]*>.*?<\/span>/g, ""); 
        document.getElementById('pdf-dimensions').style.display = 'block';
    } else {
        document.getElementById('pdf-dimensions').innerHTML = "";
        document.getElementById('pdf-dimensions').style.display = 'none';
    }
    
    const _kaina = galutineKaina(total, discountVal, manualPriceVal);
    discountVal = _kaina.nuolaida;
    manualPriceVal = _kaina.sutarta;
    let finalTotal = _kaina.finalTotal;
    let discountInfoText = '';
    const duomenysNuorodai = suNuoroda ? nuorodosDuomenys() : null; // tuo pačiu metu kaip lentelė ir kaina — nuorodoje tas pats
    const perziura = await perziurosQr(modules); // V2.16: baldo 2D ir 3D peržiūra be kainos — kai nėra nuorodos į pasiūlymą

    if (manualPriceVal > 0 && manualPriceVal < total) {
        let diff = total - manualPriceVal;
        document.getElementById('pdf-discount-text').style.display = 'block';
        document.getElementById('pdf-discount-text').innerText = `Pradinė kaina: ${total} €`;
        discountInfoText = `• <b style="color:#d9534f;">Pritaikyta speciali kaina (sutaupote ${diff} €)</b>`;
    } else if (manualPriceVal > 0) {
        // Sutarta kaina lygi arba didesnė už kainininko — rodoma be „sutaupote"
        document.getElementById('pdf-discount-text').style.display = 'none';
    } else if (discountVal > 0) {
        document.getElementById('pdf-discount-text').style.display = 'block'; 
        document.getElementById('pdf-discount-text').innerText = `Pradinė kaina: ${total} €`; 
        discountInfoText = `• <b style="color:#d9534f;">Pritaikyta ${discountVal}% nuolaida</b>`;
    } else { 
        document.getElementById('pdf-discount-text').style.display = 'none'; 
    } 
    
    let bePVM = (finalTotal / 1.21).toFixed(2);
    let pvmSuma = (finalTotal - bePVM).toFixed(2);
    
    document.getElementById('pdf-price-breakdown').innerHTML = `
        <div style="font-size:10px; color:#555; margin-bottom:2px;">Suma be PVM: <b>${bePVM.replace('.', ',')} €</b></div>
        <div style="font-size:10px; color:#555; margin-bottom:4px;">PVM (21%): <b>${pvmSuma.replace('.', ',')} €</b></div>
        <div style="font-size:16px; font-weight:bold; color:#111; border-top: 2px solid #333; padding-top: 4px;">Viso su PVM: ${finalTotal} €</div>
    `;
    
    let addInfoHtml = tekstai.additional ? `• ${escapeHtml(tekstai.additional)}<br>` : '';
    document.getElementById('pdf-terms').innerHTML = `<b style="color:#111;">Pasiūlymo sąlygos:</b><br>• Preliminarus gamybos terminas: <b>${escapeHtml(tekstai.term)}</b><br>• Pristatymas: <b>${escapeHtml(tekstai.delivery)}</b><br>${addInfoHtml}${discountInfoText}`; 
    
    const today = new Date(); 
    document.getElementById('pdf-date').innerText = `Data: ${today.getFullYear()}-${String(today.getMonth()+1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`; 
    
    // Specifikacija pagal baldus (kolekcija ir matmenys — kiekvieno baldo antraštėje)
    document.getElementById('pdf-module-chain').innerText = specifikacijosTekstas(modules);
    
    const pdfTemplate = document.getElementById('pdf-template'); 
    pdfTemplate.style.display = 'flex'; 
    if (suNuoroda) pridetiPdfNuoroda(); // kol kas tik vieta: įrašoma prieš pat spausdinimą
    else if (perziura) pridetiPdfPerziura(perziura);
    
    // --- Proporcingas, neiškraipytas brėžinio dydis ---
    // html2canvas nepalaiko object-fit, todėl mastelį skaičiuojame patys:
    // vaizdas turi tilpti į turimą plotą IŠLAIKANT tikslų kraštinių santykį.
    // PDF_PX_PER_CM: didesnis = moduliai arčiau/didesni; mažesnis = toliau/mažesni.
    const PDF_PX_PER_CM = 1.65;
    // maxX/minX skaičiuoti nuotraukos mastu (NUOTRAUKOS_MASTELIS), ne dabartiniu darbo lauko
    const imgCmW = (maxX - minX + padding * 2) / NUOTRAUKOS_MASTELIS; // viso vaizdo plotis cm (su tarpais)
    const imgCmH = (maxY - minY + padding * 2) / NUOTRAUKOS_MASTELIS; // viso vaizdo aukštis cm (su tarpais)
    const pdfImgBox = document.querySelector('.pdf-image-box');
    const pritaikytiBrezini = () => {
        pdfSofaImg.style.width = '';
        pdfSofaImg.style.height = '';
        const availW = pdfImgBox.clientWidth;   // turimas plotis lape
        const availH = pdfImgBox.clientHeight;  // turimas aukštis (priklauso nuo lentelės eilučių)
        const targetW = imgCmW * PDF_PX_PER_CM;
        const targetH = imgCmH * PDF_PX_PER_CM;
        // Vientisas mastelis abiem kryptim → santykis nepakinta, jokio iškraipymo.
        const fitScale = Math.min(1, availW / targetW, availH / targetH);
        pdfSofaImg.style.width = (targetW * fitScale) + 'px';
        pdfSofaImg.style.height = (targetH * fitScale) + 'px';
    };
    // QR — tik jei jam yra vietos: dėl jo pasiūlymas neturi netilpti į lapą
    const beQrJeiNetelpa = () => { if (pdfImgBox.clientHeight < 60) pasalintiPdfNuoroda(); };
    if (!suNuoroda) beQrJeiNetelpa();
    pritaikytiBrezini();
    // Labai ilgas pasiūlymas: brėžiniui lape vietos nebelieka, toliau nukerpama ir kaina — pardavėjas turi tai žinoti prieš spausdindamas
    if (pdfImgBox.clientHeight < 60 && !confirm('Pasiūlymas netelpa viename lape. Sutrumpinkite tekstą arba padalykite pasiūlymą.\n\nSpausdinti vis tiek?')) {
        pdfTemplate.style.display = 'none';
        pasalintiPdfNuoroda();
        document.getElementById('client-modal').style.display = 'flex';
        return;
    }
    
    // Palaukiame, kol naujasis brėžinio paveikslėlis tikrai užsikraus,
    // kitaip html2canvas gali nufotografuoti dar seną (ankstesnės konfigūracijos) vaizdą.
    try { await pdfSofaImg.decode(); } catch (e) {}
    await new Promise(r => setTimeout(r, 60));
    
    // Vietoj „fotografavimo" (html2canvas → paveikslėlis) atidarome naršyklės spausdinimą.
    // Vartotojas pasirenka „Išsaugoti kaip PDF" ir gauna PDF su tikru, kopijuojamu tekstu
    // bei teisingomis lietuviškomis raidėmis. Atrodo lygiai kaip dabartinis šablonas.
    ensurePrintStyles();
    let origTitle = document.title;
    // Failo vardas: 1) „Vardas pavardė / įmonė", 2) „Projekto pavadinimas", 3) numatytasis; visada su data.
    let _baseName = houmyCleanFileName(cName) || houmyCleanFileName(pName) || 'Houmy_Pasiulymas';
    document.title = `${_baseName}_${houmyDateStr()}`;
    // 3D lapas: antras lapas tik tada, kai 3D vaizdas pavyko
    const su3DLapu = !!(vaizdas3D && document.getElementById('pdf-3d-lapas'));
    if (su3DLapu) {
        document.getElementById('pdf-3d-data').innerText = document.getElementById('pdf-date').innerText;
        document.getElementById('pdf-3d-prierasas').innerHTML =
            (vaizdas3D.audinys ? 'Vizualizacijoje parodytas audinys ' + escapeHtml(vaizdas3D.audinys) + ' (gamintojo skaitmeninė tekstūra, atspalvis orientacinis)'
                : vaizdas3D.neutrali === false ? 'Vizualizacijoje parodytas orientacinis atspalvis' : 'Sofa parodyta neutralia spalva') +
            (vaizdas3D.pagalves ? (vaizdas3D.papildomosPagalves ? ', papildomos pagalvėlės nerodomos' : ', pagalvėlės nerodomos') : '') + '.' +
            (vaizdas3D.suskleista ? ' Miegama dalis parodyta suskleista.' : '') +
            // audinys įrašytas, bet vaizde jo nėra (tekstūros nėra arba greitasis vaizdas) — klientui tai turi būti aišku
            (cFabric && !vaizdas3D.audinys ? ' Pasirinkto audinio faktūra ir tikslus atspalvis vaizde neparodyti — audinys nurodytas pasiūlyme.' : '') +
            // tikroviškas vaizdas kambaryje: aplinka — tik fonas, į pasiūlymą neįeina
            (vaizdas3D.kambarys ? ' Kambarys' + (vaizdas3D.kambarys.matmenys ? ' (' + escapeHtml(vaizdas3D.kambarys.matmenys) + ')' : '') + ', kilimas ir kitos interjero detalės — tik vaizdui, į pasiūlymą neįeina.' : '') +
            '<br>Vaizdas iliustracinis — tikslūs matmenys nurodyti brėžinyje (1 lapas).';
        const img3D = document.getElementById('pdf-3d-img');
        img3D.src = vaizdas3D.vaizdas;
        try { await img3D.decode(); } catch (e) {}
        // Keli vaizdai iš 📷: du — vienas po kitu, trys — vienas didelis ir du mažesni po juo (viskas tame pačiame lape)
        const kiti = vaizdas3D.kitiVaizdai || [];
        document.getElementById('pdf-3d-kiti').style.display = kiti.length ? 'flex' : 'none';
        if (kiti.length === 1) Object.assign(img3D.style, { width: '90%', alignSelf: 'center' });
        for (const v of kiti) {
            const im = document.createElement('img');
            im.alt = '3D vaizdas';
            im.style.cssText = 'display:block; height:auto; border-radius:4px; width:' + (kiti.length === 1 ? '90%' : '49.3%') + ';';
            im.src = v;
            document.getElementById('pdf-3d-kiti').appendChild(im);
            try { await im.decode(); } catch (e) {}
        }
    }
    if (suNuoroda) {
        uzdarytiPdfEiga(); // langelis „Kuriama nuoroda…“ — po tikroviško vaizdo eigos
        const nuoroda = await sukurtiPdfNuoroda(duomenysNuorodai);
        if (nuoroda) uzpildytiPdfNuoroda(nuoroda);
        else { // „PDF be nuorodos“ — lieka baldo peržiūra
            pasalintiPdfNuoroda();
            if (perziura) { pridetiPdfPerziura(perziura); beQrJeiNetelpa(); }
            pritaikytiBrezini();
        }
    }
    document.body.classList.add('print-single');
    if (su3DLapu) document.body.classList.add('su-3d');
    let cleanup = () => {
        pdfTemplate.style.display = 'none';
        pasalintiPdfNuoroda();
        document.body.classList.remove('print-single');
        if (su3DLapu) {
            document.body.classList.remove('su-3d');
            const pirmas = document.getElementById('pdf-3d-img');
            pirmas.removeAttribute('src');
            Object.assign(pirmas.style, { width: '100%', alignSelf: '' });
            document.getElementById('pdf-3d-kiti').innerHTML = '';
        }
        document.title = origTitle;
    };
    uzdarytiPdfEiga(); // F2: eigos langelis nepatenka į spausdinimą
    houmyPrintIrSutvarkyti(cleanup);
}

// Paleidžia naršyklės spausdinimą ir SAUGIAI sutvarko puslapį po jo.
// Problema: Android/iOS naršyklėse window.print() nelaukia, o 'afterprint'
// įvykis suveikia dar PRIEŠ naršyklei „nufotografuojant" puslapį PDF'ui.
// Jei tuo metu šablonas jau paslėptas — į PDF patenka programos langas be
// brėžinio. Todėl mobiliuose įrenginiuose tvarkomės tik vartotojui grįžus
// į puslapį (visibilitychange) arba po atsargos laiko, o 'afterprint'
// naudojamas tik kompiuteriuose, kur jis veikia patikimai.
function houmyPrintIrSutvarkyti(cleanup) {
    const mobilus = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    let atlikta = false;
    let laikmatis = null;
    const poGrizimo = () => { if (document.visibilityState === 'visible') vienaKarta(); };
    const vienaKarta = () => {
        if (atlikta) return;
        atlikta = true;
        clearTimeout(laikmatis);
        window.removeEventListener('afterprint', vienaKarta);
        document.removeEventListener('visibilitychange', poGrizimo);
        cleanup();
    };
    if (mobilus) {
        document.addEventListener('visibilitychange', poGrizimo);
        laikmatis = setTimeout(vienaKarta, 25000);
    } else {
        window.addEventListener('afterprint', vienaKarta);
        laikmatis = setTimeout(vienaKarta, 120000);
    }
    window.print();
}

// Bendras failo vardo valymas (sutarties nr. „26/70" -> „26-70", neleidžiami simboliai šalinami)
function houmyCleanFileName(s) {
    return (s || '')
        .replace(/[\/\\]/g, '-')
        .replace(/[:*?"<>|]/g, '')
        .replace(/\s+/g, '_')
        .replace(/_+/g, '_')
        .replace(/-+/g, '-')
        .replace(/^[_-]+|[_-]+$/g, '')
        .slice(0, 60);
}
function houmyDateStr(d = new Date()) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Vienkartinis spausdinimo stilius. Trys režimai per <body> klasę:
//   .print-single    – vienas komercinis pasiūlymas (A4)
//   .print-multi     – keli variantai (po vieną A4 lapą kiekvienam)
//   .print-blueprint – gamybos brėžinys
function ensurePrintStyles() {
    if (document.getElementById('houmy-print-style')) return;
    let s = document.createElement('style');
    s.id = 'houmy-print-style';
    s.textContent =
'@media print {' +
'  html, body { margin: 0 !important; padding: 0 !important; height: auto !important; min-height: 0 !important; overflow: visible !important; background: #fff !important; }' +
/* --- vienas pasiūlymas --- */
'  body.print-single > *:not(#pdf-template) { display: none !important; }' +
'  body.print-single #pdf-template { position: static !important; top: auto !important; left: auto !important;' +
'    width: 210mm !important; height: 296mm !important; margin: 0 auto !important; padding: 25px !important;' +
'    box-sizing: border-box !important; box-shadow: none !important; z-index: auto !important; overflow: hidden !important; display: flex !important; }' +
/* --- keli variantai: po vieną A4 lapą --- */
'  body.print-multi > *:not(#multi-print-container) { display: none !important; }' +
'  body.print-multi #multi-print-container { display: block !important; }' +
'  body.print-multi .pdf-print-page { width: 210mm !important; height: 296mm !important; margin: 0 auto !important; padding: 25px !important;' +
'    box-sizing: border-box !important; display: flex !important; flex-direction: column !important; overflow: hidden !important;' +
'    box-shadow: none !important; background: #fff !important; color: #333 !important; font-family: Arial, sans-serif !important; page-break-after: always; }' +
'  body.print-multi .pdf-print-page:last-child { page-break-after: auto; }' +
/* --- gamybos brėžinys --- */
'  body.print-blueprint > *:not(#blueprint-template) { display: none !important; }' +
'  body.print-blueprint #blueprint-template { position: static !important; top: auto !important; left: auto !important;' +
'    width: 100% !important; max-width: none !important; margin: 0 !important; padding: 8mm 10mm !important;' +
'    box-sizing: border-box !important; box-shadow: none !important; z-index: auto !important; display: flex !important; }' +
'  body.print-blueprint #bp-img-container { border: none !important; padding: 0 !important; margin-bottom: 12px !important; }' +
'  body.print-blueprint #bp-sofa-img { max-width: 100% !important; max-height: 200mm !important; height: auto !important; }' +
/* --- 3D lapas: tik su .su-3d; be jo pasiūlymas spausdinamas lygiai kaip anksčiau --- */
'  html body.print-single.su-3d { display: block !important; }' +
'  body.print-single.su-3d #pdf-template { break-after: page !important; page-break-after: always !important; }' +
'  html body.print-single.su-3d > #pdf-3d-lapas { display: flex !important; }' +
'}' +
'@page { size: A4; margin: 0; }';
    document.head.appendChild(s);
}

function openBlueprintModal() {
    const modules = Array.from(document.querySelectorAll('.canvas-module')); 
    if(modules.length === 0) return alert("Nėra modulių brėžiniui!");
    
    if (!validateWorkspace()) return;
    
    document.getElementById('blueprint-modal').style.display = 'flex';
}

async function executeExportBlueprint() { 
    document.getElementById('blueprint-modal').style.display = 'none';
    selectModule(null); 
    const modules = Array.from(document.querySelectorAll('.canvas-module')); 
    if(modules.length === 0) return alert("Nėra modulių brėžiniui!");

    document.querySelectorAll('.dynamic-bb').forEach(e => e.style.display = 'none');
    document.getElementById('zoom-controls').style.display = 'none';
    document.getElementById('dimension-display').style.display = 'none';

    // Nuotrauka visada 100 % mastu (nepriklausomai nuo darbo lauko priartinimo)
    const _atstatytiMastelBp = laikinaiNuotraukosMastelis();

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity; 
    modules.forEach(m => { 
        let angle = (parseInt(m.dataset.angle) || 0) * Math.PI / 180, 
            baseW = parseFloat(m.dataset.w) * scale, baseH = parseFloat(m.dataset.h) * scale, 
            curW = parseFloat(m.style.width), curH = parseFloat(m.style.height), 
            cx = parseFloat(m.style.left) + curW / 2, cy = parseFloat(m.style.top) + curH / 2, 
            dx = curW / 2, dy = curH / 2; // tikras (ir išskleisto) modulio dydis 
        [ {x: -dx, y: -dy}, {x: dx, y: -dy}, {x: dx, y: dy}, {x: -dx, y: dy} ].forEach(c => { 
            let rx = cx + c.x * Math.cos(angle) - c.y * Math.sin(angle), 
                ry = cy + c.x * Math.sin(angle) + c.y * Math.cos(angle); 
            if (rx < minX) minX = rx; if (rx > maxX) maxX = rx; 
            if (ry < minY) minY = ry; if (ry > maxY) maxY = ry; 
        }); 
    }); 
    
    // Kambario kontūras taip pat turi tilpti į brėžinio nuotrauką
    const _krBp = kambarioRibosPx();
    if (_krBp) {
        minX = Math.min(minX, _krBp.minX); maxX = Math.max(maxX, _krBp.maxX);
        minY = Math.min(minY, _krBp.minY); maxY = Math.max(maxY, _krBp.maxY);
    }
    [pagalviuEilesRibosPx()].forEach(r => { if (r) { // V1.80: pagalvėlių eilė po baldu — taip pat į nuotrauką
        minX = Math.min(minX, r.minX); maxX = Math.max(maxX, r.maxX); minY = Math.min(minY, r.minY); maxY = Math.max(maxY, r.maxY); } });

    let padding = 30;
    if (dimState === 1) padding = 60;
    if (dimState === 2) padding = 100;

    let shiftX = padding - minX;
    let shiftY = padding - minY;

    const _atstatytiPagalves = perstumtiPagalviuEile(shiftX, shiftY); // V1.81: eilė atsieta — pastumiama atskirai
    let originalPositions = new Map();
    modules.forEach(m => {
        originalPositions.set(m, { left: m.style.left, top: m.style.top });
        m.style.left = (parseFloat(m.style.left) + shiftX) + 'px';
        m.style.top = (parseFloat(m.style.top) + shiftY) + 'px';
    });
    const _atstatytiKambariBp = perstumtiKambari(shiftX, shiftY);
    updateDimensions();

    const tmpWrapper = document.getElementById('canvas-wrapper');
    let originalTransform = tmpWrapper.style.transform;
    let originalWidth = tmpWrapper.style.width;
    let originalHeight = tmpWrapper.style.height;
    
    tmpWrapper.style.transform = 'translate(0px, 0px)';
    document.getElementById('workspace').style.backgroundPosition = '0px 0px';
    tmpWrapper.style.width = ((maxX - minX) + padding * 2) + 'px'; 
    tmpWrapper.style.height = ((maxY - minY) + padding * 2) + 'px'; 
    
    let _wrapW = parseFloat(tmpWrapper.style.width) || 0;
    let _wrapH = parseFloat(tmpWrapper.style.height) || 0;
    let _h2cScale = nuotraukosRaiska(_wrapW, _wrapH);

    // Nuotrauka su apsauga — moduliai ir kambarys visada grąžinami į vietą
    let canvas = null;
    try {
        await new Promise(r => setTimeout(r, 500));
        canvas = await html2canvas(tmpWrapper, {
            scale: _h2cScale,
            backgroundColor: "#ffffff",
            useCORS: true
        });
    } catch (klaida) {
        console.error("Brėžinio nuotraukos klaida:", klaida);
    } finally {
        tmpWrapper.style.transform = originalTransform;
        tmpWrapper.style.width = originalWidth;
        tmpWrapper.style.height = originalHeight;
        document.getElementById('workspace').style.backgroundPosition = `${currentPanX}px ${currentPanY}px`;

        modules.forEach(m => {
            let orig = originalPositions.get(m);
            m.style.left = orig.left;
            m.style.top = orig.top;
        });
        if (_atstatytiKambariBp) _atstatytiKambariBp();
        if (_atstatytiPagalves) _atstatytiPagalves();
        _atstatytiMastelBp(); // grąžinamas vartotojo priartinimas
        updateDimensions();

        document.getElementById('zoom-controls').style.display = 'flex';
        document.getElementById('dimension-display').style.display = 'block';
    }
    if (!canvas) {
        alert("Nepavyko paruošti brėžinio (nuotraukos). Perkraukite puslapį ir bandykite dar kartą.");
        return;
    }

    const imgData = canvas.toDataURL('image/jpeg', 0.95);

    // Rodomas dydis — kaip anksčiau esant 100 % (2 ekrano taškai nuotraukos taškui), nors
    // pati nuotrauka dabar tankesnė (4x). Platesnė už lapą sumažinama (max-width), o
    // object-fit neleidžia iškraipyti, jei spausdinant suveikia ir max-height.
    document.getElementById('bp-img-container').innerHTML =
        `<img id="bp-sofa-img" src="${imgData}" style="width:${Math.round(_wrapW * 2)}px; max-width:100%; height:auto; object-fit:contain; display:block; margin:0 auto;">`;
    
    const isMixed = new Set(modules.map(m => m.dataset.collection)).size > 1; 
    const uniqueCollections = Array.from(new Set(modules.map(m => m.dataset.collection.toUpperCase())));
    document.getElementById('bp-collection').innerText = uniqueCollections.join(' + '); 
    
    let bFabric = document.getElementById('blueprint-fabric').value.trim();
    if(bFabric) {
        document.getElementById('bp-fabric').innerText = bFabric;
        document.getElementById('bp-fabric-container').style.display = 'block';
    } else {
        document.getElementById('bp-fabric-container').style.display = 'none';
    }

    if (dimState > 0) {
        // Brėžinys skirtas užsienio gamintojams – matmenys tik angliškai.
        // „Dimensions:" antraštė jau yra šablone, todėl lietuvišką „Išmatavimai:" pašaliname,
        // o „Baldo N išmatavimai:" / „Lova:" išverčiame.
        let bpDimHtml = pilniMatmenys
            .replace(/Baldo\s*(\d+)\s*išmatavimai:\s*/g, 'Item $1: ')
            .replace(/Išmatavimai:\s*/g, '')
            .replace(/Lova:/g, 'Bed:');
        document.getElementById('bp-dims').innerHTML = bpDimHtml; 
        document.getElementById('bp-dims-container').style.display = 'block';
    } else {
        document.getElementById('bp-dims-container').style.display = 'none';
    }
    
    // Keli baldai — „Item N · KOLEKCIJA · plotis × gylis cm" ir modulių grandinė (numeriai kaip „Dimensions" skiltyje)
    document.getElementById('bp-chain').innerText = specifikacijosTekstas(modules, true);
    
    let bNotes = document.getElementById('blueprint-notes').value.trim();
    document.getElementById('bp-notes').innerText = bNotes ? "Notes: " + bNotes : ""; 

    const bpTemplate = document.getElementById('blueprint-template'); 
    bpTemplate.style.display = 'flex'; 
    
    // Piešinys užpildo turimą plotį (kaip komerciniame pasiūlyme). Dydį lemia CSS:
    // max-width:100% + height:auto, o spausdinant – dar max-height, kad aukštos sofos tilptų.
    // html2canvas nuotrauka daroma 4x raiška, todėl sumažinus iki lapo pločio lieka aiški.
    const bpSofaImg = document.getElementById('bp-sofa-img');
    
    // Palaukiame, kol naujasis paveikslėlis užsikraus (kad nenufotografuotų seno).
    try { if (bpSofaImg) await bpSofaImg.decode(); } catch (e) {}
    await new Promise(r => setTimeout(r, 60));
    
    // Vietoj JPG paveikslėlio – naršyklės spausdinimas: galima išsaugoti kaip PDF su kopijuojamu tekstu.
    ensurePrintStyles();
    let _bpOrigTitle = document.title;
    let _bpBase = houmyCleanFileName(document.getElementById('project-name').value)
        || houmyCleanFileName(document.getElementById('client-name').value)
        || 'Houmy';
    document.title = `${_bpBase}_Brezinys_${houmyDateStr()}`;
    document.body.classList.add('print-blueprint');
    let _bpCleanup = () => {
        bpTemplate.style.display = 'none';
        document.body.classList.remove('print-blueprint');
        document.title = _bpOrigTitle;
    };
    houmyPrintIrSutvarkyti(_bpCleanup);
}

// Dabartinis derinys nuorodai (s=): „kolekcija:id,x,y,kampas,išskleista,jungtis!…~kolekcija:…“ (base64). Pagalvėlės (V1.79, po vieną
// kiekvienam vienetui) ir DIZY kojelės (V1.90) — tik ID. Naudoja „Dalintis nuoroda“, „📤 3D įrankyje“ ir kliento „Per visą ekraną“.
// Padėtys — 0,1 cm tikslumu: pasuktų modulių kampai būna su puse centimetro, o suapvalinus iki sveikų baldas gavėjui „paaugdavo" 1 cm.
function padetisCm(v) {
    const n = Math.round(parseFloat(v) * 10) / 10;
    return Number.isFinite(n) ? n : 0;
}
function derinioKodas() {
    const cols = {};
    const deti = (c, tekstas) => { if (!cols[c]) cols[c] = []; cols[c].push(tekstas); };
    document.querySelectorAll('.canvas-module').forEach(m => {
        const x = padetisCm(parseFloat(m.style.left) / scale);
        const y = padetisCm(parseFloat(m.style.top) / scale);
        const j = Math.max(0, JUNGCIU_SEKA.indexOf(m.dataset.jungtys || ''));
        deti(m.dataset.collection, `${m.dataset.id},${x},${y},${parseInt(m.dataset.angle) || 0},${m.dataset.isExpanded === 'true' ? 1 : 0},${j}`);
    });
    pagalviuBusena().concat(kojuBusena()).forEach(p => deti(p.c, p.id));
    return btoa(Object.keys(cols).map(c => `${c}:${cols[c].join('!')}`).join('~'));
}
// &spalva=3b4a5a — tik pasirinkta spalva
function spalvosDalis() {
    const s = derinioSpalva();
    return s ? '&spalva=' + s.slice(1) : '';
}

function shareConfiguration() {
    const modules = Array.from(document.querySelectorAll('.canvas-module'));
    if (modules.length === 0) {
        alert("Sofa tuščia, nėra kuo dalintis!");
        return;
    }

    if (!validateWorkspace()) return;

    const encodedState = derinioKodas();
    const baseUrl = nuorodosPagrindas();
    const intKodas = interjeroKodas(interjeras); // svetainė jo nerodo, tik perduoda toliau
    const kambarioDalis = (kambarys ? `&k=${kambarys.w},${kambarys.h},${kambarys.x},${kambarys.y}` : '') + (intKodas ? '&int=' + intKodas : '');
    // Audinio grupė keliauja kartu — kitaip gavėjas matytų I grupės kainas
    const grupe = document.getElementById('fabric-group-select').value || '1';
    const grupesDalis = grupe !== '1' ? `&g=${grupe}` : '';
    // V1.90: ir spalva (jei pasirinkta) — kitaip gavėjas matytų savo naršyklės paskutinę spalvą
    const shareUrl = `${baseUrl}?s=${encodeURIComponent(encodedState)}${kambarioDalis}${grupesDalis}${spalvosDalis()}`;

    navigator.clipboard.writeText(shareUrl).then(() => {
        const btn = document.getElementById('share-btn');
        const originalText = btn.innerHTML;
        btn.innerHTML = '✅ Nuoroda nukopijuota!';
        btn.style.background = '#17a2b8'; 
        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.style.background = '#6c757d'; 
        }, 2000);
    }).catch(err => {
        alert("Nepavyko automatiškai nukopijuoti nuorodos. Štai jūsų nuoroda:\n" + shareUrl);
    });
}

const colors = [
    { name: 'Balta (Standartinė)', hex: '#ffffff' },
    { name: 'Šviesiai Kreminė', hex: '#fdf4e3' },
    { name: 'Šviesiai Pilka', hex: '#e2e2e2' },
    { name: 'Šviesiai Rusva', hex: '#c9bcae' },
    { name: 'Smėlio / Kapučino', hex: '#d2b48c' },
    { name: 'Garstyčių', hex: '#d4af37' },
    { name: 'Ryža (Terakota)', hex: '#c86b3c' },
    { name: 'Šokolado Ruda', hex: '#6b4423' },
    { name: 'Pastelinė Alyvuogių', hex: '#a3b18a' },
    { name: 'Samanų Žalia', hex: '#5f7a61' },
    { name: 'Grafito Pilka', hex: '#7a7a7a' },
    { name: 'Karališka Mėlyna', hex: '#3b4d61' }
];

if(!appSettings.fabricColor) appSettings.fabricColor = '#ffffff';
document.documentElement.style.setProperty('--sofa-color', appSettings.fabricColor);

const colorStyle = document.createElement('style');
colorStyle.innerHTML = `
    .canvas-module svg rect:not([fill="none"]),
    .canvas-module svg path:not([fill="none"]),
    .canvas-module svg polygon:not([fill="none"]),
    .canvas-module svg circle:not([fill="none"]) {
        fill: var(--sofa-color) !important;
        transition: fill 0.3s ease;
    }
    .color-picker-wrapper { background: #f8f9fa; padding: 10px; border-radius: 8px; margin-bottom: 15px; border: 1px solid #eee; }
    .color-picker-title { font-weight: bold; margin-bottom: 10px; font-size: 12px; text-transform: uppercase; color: #555; text-align: center;}
    .color-picker-container { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
    .color-dot { width: 26px; height: 26px; border-radius: 50%; cursor: pointer; border: 2px solid #ccc; transition: all 0.2s; }
    .color-dot:hover { transform: scale(1.15); }
    .color-dot.active { border-color: #222; transform: scale(1.15); box-shadow: 0 2px 6px rgba(0,0,0,0.3); }

    /* --- MOBILIOSIOS VERSIJOS STILIAI --- */
    #mobile-color-fab {
        display: none; 
        position: fixed;
        bottom: 90px; 
        right: 20px;
        width: 50px;
        height: 50px;
        background: #007bff;
        color: white;
        border-radius: 50%;
        text-align: center;
        line-height: 50px;
        font-size: 24px;
        box-shadow: 0 4px 10px rgba(0,0,0,0.3);
        cursor: pointer;
        z-index: 1000;
        transition: transform 0.2s;
    }
    #mobile-color-fab:active { transform: scale(0.9); }
    
    #mobile-color-modal {
        position: fixed;
        bottom: -100%; 
        left: 0;
        width: 100%;
        background: white;
        border-top-left-radius: 20px;
        border-top-right-radius: 20px;
        box-shadow: 0 -5px 15px rgba(0,0,0,0.2);
        transition: bottom 0.3s ease-in-out;
        z-index: 1001;
        padding: 20px;
        box-sizing: border-box;
    }
    #mobile-color-modal.active { bottom: 0; }

    #mobile-color-overlay {
        display: none;
        position: fixed;
        top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0,0,0,0.4);
        z-index: 1000;
        backdrop-filter: blur(2px);
    }
    #mobile-color-overlay.active { display: block; }

    @media (max-width: 768px) {
        .desktop-color-picker { display: none !important; }
        #mobile-color-fab { display: none; }
    }
`;
document.head.appendChild(colorStyle);

// V1.90: DERINIO SPALVA — saugoma archyve ir nuorodoje kartu su deriniu. '' — nepasirinkta (2D balta, 3D neutrali).
let spalvaPriesIsvalyma = ''; // „Išvalyti viską" ir spalvą grąžina į pradinę — „Atšaukti" ją sugrąžina
function derinioSpalva() {
    const hex = String(appSettings.fabricColor || '').toLowerCase();
    return /^#[0-9a-f]{6}$/.test(hex) && (appSettings.spalvaPasirinkta || hex !== '#ffffff') ? hex : '';
}
function nustatytiDerinioSpalva(hex) {
    const pasirinkta = /^#[0-9a-f]{6}$/i.test(hex || '');
    taikytiSpalva(pasirinkta ? hex.toLowerCase() : '#ffffff', pasirinkta);
}
function taikytiSpalva(hex, pasirinkta) {
    appSettings.fabricColor = hex;
    appSettings.spalvaPasirinkta = pasirinkta; // 3D: balta sofa rodoma balta tik pardavėjui pasirinkus spalvą pačiam
    try { localStorage.setItem(atmintiesRaktas('houmySettings'), JSON.stringify(appSettings)); } catch (e) { /* atmintis neleidžiama */ }
    document.documentElement.style.setProperty('--sofa-color', hex);
    
    document.querySelectorAll('.color-dot').forEach(d => {
        if(d.dataset.hex === hex) {
            d.classList.add('active');
        } else {
            d.classList.remove('active');
        }
    });
}

function changeSofaColor(hex) {
    taikytiSpalva(hex, true);
    document.getElementById('mobile-color-modal').classList.remove('active');
    document.getElementById('mobile-color-overlay').classList.remove('active');
}

// 1. DESKTOP VERSIJOS PALETĖ (Šoniniame meniu)
const rightSidebarMenu = document.getElementById('sidebar-right');
if (rightSidebarMenu) {
    const desktopWrapper = document.createElement('div');
    desktopWrapper.className = 'color-picker-wrapper desktop-color-picker';
    
    const title = document.createElement('div');
    title.className = 'color-picker-title';
    title.innerText = PARDAVEJO_LANGAS ? "Baldo spalva" : "Sofa / Audinio Spalva";
    
    const container = document.createElement('div');
    container.className = 'color-picker-container';
    
    colors.forEach(c => {
        const dot = document.createElement('div');
        dot.className = 'color-dot' + (appSettings.fabricColor === c.hex ? ' active' : '');
        dot.style.background = c.hex;
        dot.title = c.name;
        dot.dataset.hex = c.hex;
        dot.onclick = () => changeSofaColor(c.hex);
        container.appendChild(dot);
    });

    const customWrapper = document.createElement('div');
    customWrapper.className = 'color-dot';
    customWrapper.style.background = 'conic-gradient(red, yellow, lime, aqua, blue, magenta, red)';
    customWrapper.title = 'Pasirinkti bet kokią spalvą (sava spalva)';
    customWrapper.style.position = 'relative';
    customWrapper.style.overflow = 'hidden';

    const nativeInput = document.createElement('input');
    nativeInput.type = 'color';
    nativeInput.value = appSettings.fabricColor;
    nativeInput.style.cssText = 'position: absolute; opacity: 0; width: 200%; height: 200%; top: -50%; left: -50%; cursor: pointer;';
    
    nativeInput.addEventListener('input', (e) => {
        changeSofaColor(e.target.value);
    });

    customWrapper.appendChild(nativeInput);
    container.appendChild(customWrapper);

    desktopWrapper.appendChild(title);
    desktopWrapper.appendChild(container);
    rightSidebarMenu.insertBefore(desktopWrapper, rightSidebarMenu.firstChild);

    if (!document.getElementById('share-btn')) {
        const shareBtn = document.createElement('button');
        shareBtn.id = 'share-btn';
        shareBtn.className = 'action-btn';
        shareBtn.style.cssText = "background:#6c757d; margin-bottom: 6px;";
        shareBtn.innerHTML = "🔗 Dalintis nuoroda";
        shareBtn.onclick = shareConfiguration;
        
        const pdfBtn = rightSidebarMenu.querySelector('button[onclick="openClientModal()"]');
        if (pdfBtn) rightSidebarMenu.insertBefore(shareBtn, pdfBtn);
        else rightSidebarMenu.appendChild(shareBtn);
    }
}

// 2. MOBILIOSIOS VERSIJOS ELEMENTAI (Kuriami tiesiai Body elemente)
const mobileOverlay = document.createElement('div');
mobileOverlay.id = 'mobile-color-overlay';
mobileOverlay.onclick = () => { 
    document.getElementById('mobile-color-modal').classList.remove('active');
    mobileOverlay.classList.remove('active');
};
document.body.appendChild(mobileOverlay);

const mobileModal = document.createElement('div');
mobileModal.id = 'mobile-color-modal';

const mobileTitle = document.createElement('div');
mobileTitle.className = 'color-picker-title';
mobileTitle.style.fontSize = "14px";
mobileTitle.innerText = "Pasirinkite audinio spalvą";

const mobileContainer = document.createElement('div');
mobileContainer.className = 'color-picker-container';

colors.forEach(c => {
    const dot = document.createElement('div');
    dot.className = 'color-dot' + (appSettings.fabricColor === c.hex ? ' active' : '');
    dot.style.background = c.hex;
    dot.title = c.name;
    dot.dataset.hex = c.hex;
    dot.style.width = "32px";
    dot.style.height = "32px";
    dot.onclick = () => changeSofaColor(c.hex);
    mobileContainer.appendChild(dot);
});

mobileModal.appendChild(mobileTitle);
mobileModal.appendChild(mobileContainer);
document.body.appendChild(mobileModal);

const mobileFab = document.createElement('div');
mobileFab.id = 'mobile-color-fab';
mobileFab.innerHTML = '🎨'; 
mobileFab.onclick = () => {
    mobileModal.classList.add('active');
    mobileOverlay.classList.add('active');
};
document.body.appendChild(mobileFab);

updateZoomText();

const urlParams = new URLSearchParams(window.location.search);
const requestedModel = urlParams.get('kolekcija');
const sharedStateOld = urlParams.get('share'); 
const sharedStateNew = urlParams.get('s');

if (sharedStateNew || sharedStateOld) {
    try {
        let parsedState = [];
        
        if (sharedStateNew) {
            const decodedStr = atob(sharedStateNew);
            decodedStr.split('~').forEach(colGroup => {
                const parts = colGroup.split(':');
                const c = parts[0];
                if (parts[1]) {
                    parts[1].split('!').forEach(mod => {
                        const [i, x, y, a, e, j] = mod.split(',');
                        // Sugadinta/nukirpta nuoroda nebeduoda „NaN x NaN" — trūkstami skaičiai = 0
                        parsedState.push({ c: c, i: i, x: padetisCm(x), y: padetisCm(y), a: parseInt(a) || 0, e: parseInt(e) || 0, j: JUNGCIU_SEKA[parseInt(j) || 0] || '' });
                    });
                }
            });
        } else {
            let rawParsed = JSON.parse(decodeURIComponent(atob(sharedStateOld)));
            // Apsauga nuo injekcijos: priverstinai konvertuojame skaitines reikšmes,
            // kad piktavališka nuoroda negalėtų įterpti CSS per kampo (a) lauką.
            parsedState = (Array.isArray(rawParsed) ? rawParsed : []).map(d => ({
                c: String(d.c || ''),
                i: String(d.i || ''),
                x: parseInt(d.x) || 0,
                y: parseInt(d.y) || 0,
                a: parseInt(d.a) || 0,
                e: parseInt(d.e) || 0
            }));
        }
        
        let uniqueCollections = [...new Set(parsedState.map(m => m.c))];
        if (uniqueCollections.length === 1 && rawModels[uniqueCollections[0]]) {
            modelSelect.value = uniqueCollections[0];
            modelSelect.style.display = 'none';
            const collectionLabel = document.createElement('div');
            collectionLabel.style.cssText = "font-weight: bold; padding: 8px; background: #eef5ff; border: 1px solid #b8daff; border-radius: 4px; margin-bottom: 12px; text-transform: uppercase; text-align: center; color: #007bff; font-size: 13px;";
            collectionLabel.innerText = uniqueCollections[0] + " KOLEKCIJA";
            modelSelect.parentNode.insertBefore(collectionLabel, modelSelect);
        }

        // Audinio grupė iš nuorodos (?g=2..5)
        const gParam = urlParams.get('g');
        if (['1', '2', '3', '4', '5'].includes(gParam)) document.getElementById('fabric-group-select').value = gParam;

        // Gavėjo ankstesnis (neišsaugotas) darbas neprarandamas: vidinėje programoje
        // jis automatiškai įdedamas į archyvą prieš atidarant nuorodą.
        if (!window.HOUMY_KLIENTO_REZIMAS) {
            try {
                const ankstesnis = JSON.parse(localStorage.getItem('sofaState') || '[]');
                if (Array.isArray(ankstesnis) && ankstesnis.length > 0) {
                    const archyvas = getArchive();
                    const dabar = new Date();
                    const pavadinimas = nextAvailableName(archyvas, `Automatiškai išsaugota ${dabar.getFullYear()}-${String(dabar.getMonth()+1).padStart(2,'0')}-${String(dabar.getDate()).padStart(2,'0')} ${String(dabar.getHours()).padStart(2,'0')}:${String(dabar.getMinutes()).padStart(2,'0')}`);
                    // Kambarys, kameros ir spalva čia dar ankstesnio darbo — nuorodos pritaikomi žemiau
                    const irasas = { modules: ankstesnis, group: isimintaGrupe(), kambarys: kambarys, spalva: derinioSpalva(), audinys: isimintasAudinys(), savedAt: Date.now() };
                    if (interjeras) irasas.interjeras = interjeras;
                    const jauYra = Object.keys(archyvas).some(n => tasPatsProjektas(getArchiveEntry(archyvas, n), irasas));
                    if (!jauYra) {
                        archyvas[pavadinimas] = irasas;
                        localStorage.setItem('houmyArchive', JSON.stringify(archyvas));
                    }
                }
            } catch (e) { console.warn('Ankstesnio darbo išsaugoti nepavyko:', e); }
        }

        loadModel(modelSelect.value);

        // V1.90: spalva iš nuorodos (&spalva=3b4a5a); jei jos nėra — pradinė, o ne ankstesnio šios naršyklės baldo
        nustatytiDerinioSpalva('#' + (urlParams.get('spalva') || ''));

        // Kambarys iš nuorodos (?k=plotis,gylis,x,y) — jei jo nėra, lieka vietinis
        const kParam = urlParams.get('k'), gautasInterjeras = interjerasIsKodo(urlParams.get('int'));
        let nuorodosKambarys = false;
        if (kParam) {
            const kd = kParam.split(',').map(v => parseInt(v));
            if (kd.length >= 2 && kd[0] > 0 && kd[1] > 0) {
                kambarys = { w: kd[0], h: kd[1], x: kd[2] || 0, y: kd[3] || 0 };
                nuorodosKambarys = true;
                if (arVietinisIrankis()) irasytiKambariAtmintin(); // įrankyje kambarys su kameromis lieka ir perkrovus puslapį
            }
        }
        // Kameros ir langai — tik su nuorodos kambariu; ankstesnio projekto kameros naujam deriniui netinka (lieka tik apdaila)
        const apdailai = gautasInterjeras || interjeras;
        nustatytiInterjera(nuorodosKambarys && gautasInterjeras ? gautasInterjeras : apdailai && { apdaila: apdailai.apdaila });

        canvasArea.innerHTML = '';
        piestiKambari();
        // V1.79: pagalvėlės (ir seni LAZY p1 … walek moduliai) — kiekiai, ne brėžinyje
        nustatytiPagalves(parsedState.map(d => ({ c: d.c, id: d.i })));
        nustatytiKojas(parsedState.map(d => ({ c: d.c, id: d.i })));

        parsedState.forEach(d => {
            let modBase = furnitureModels[d.c]?.find(x => x.id === d.i);
            if (!modBase) return;
            
            const el = document.createElement('div'); el.className = 'canvas-module';
            Object.assign(el.dataset, {
                id: d.i, name: modBase.name, price: modBase.price, collection: d.c,
                w: modBase.w, h: modBase.h, angle: d.a, isExpanded: d.e === 1 ? 'true' : 'false'
            });
            if (d.j) el.dataset.jungtys = d.j;
            
            if(modBase.expandable) { el.dataset.sleepw = modBase.sleepW; el.dataset.sleeph = modBase.sleepH; }
            if(modBase.isChaise) { el.dataset.isChaise = 'true'; el.dataset.sleepw = modBase.sleepW; el.dataset.sleeph = modBase.sleepH; }

            const issk = d.e === 1 && modBase.expandable;
            const plotis = issk ? modBase.expW : modBase.w, gylis = issk ? modBase.expH : modBase.h;
            el.style.cssText = `width:${plotis*scale}px; height:${gylis*scale}px; left:${d.x*scale}px; top:${d.y*scale}px; z-index:${zIndexCounter++}; transform:rotate(${d.a}deg)`;
            el.innerHTML = (d.e === 1 && modBase.expandable ? modBase.svgExpanded : modBase.svg) + `<span class="label" style="transform:rotate(${-d.a}deg)"></span>`;

            attachEvents(el);
            canvasArea.appendChild(el);
            atnaujintiJungtiesZymas(el);
        });
        
        updateOrderSummary(); updateLabels();
        setTimeout(() => { updateDimensions(); centerWorkspaceToModules(); }, 50);
        saveState();

        // Iš adreso pašalinam nuorodos duomenis (paliekam tik ?kolekcija=): perkrovus
        // puslapį lieka ir po atidarymo padaryti pakeitimai, o ne vėl pradinė nuoroda.
        try {
            const svarus = new URL(location.href);
            ['s', 'share', 'k', 'g', 'int', 'spalva'].forEach(p => svarus.searchParams.delete(p));
            history.replaceState(null, '', svarus.pathname + svarus.search + svarus.hash);
        } catch (e) {}

    } catch (e) {
        console.error("Failed to load shared state", e);
        alert("Nepavyko užkrauti pasidalintos konfigūracijos (nuoroda gali būti sugadinta).");
    }
} else if (requestedModel && rawModels[requestedModel]) {
    modelSelect.value = requestedModel; 
    modelSelect.style.display = 'none'; 
    
    const collectionLabel = document.createElement('div');
    collectionLabel.style.cssText = "font-weight: bold; padding: 8px; background: #eef5ff; border: 1px solid #b8daff; border-radius: 4px; margin-bottom: 12px; text-transform: uppercase; text-align: center; color: #007bff; font-size: 13px;";
    collectionLabel.innerText = requestedModel + " KOLEKCIJA";
    modelSelect.parentNode.insertBefore(collectionLabel, modelSelect);
    
    loadModel(requestedModel);

    // Atmintis gali būti neleidžiama (įterptas langas) ar sugadinta — tada pradedam tuščiu lapu
    try {
        const saved = isAtminties('sofaState');
        if(saved) {
            restoreState(JSON.parse(saved), true);
        }
    } catch (e) { console.warn('Išsaugotos dėlionės atkurti nepavyko:', e); }

} else {
    let saved = null;
    try { saved = isAtminties('sofaState'); } catch (e) {}
    if(saved) {
        try {
            let parsedState = JSON.parse(saved);
            // Jei yra išsaugotų modulių, paimame pirmo modulio kolekciją
            if (parsedState && parsedState.length > 0) {
                let firstModCollection = parsedState[0].c;
                // Patikriname, ar tokia kolekcija egzistuoja
                if (rawModels[firstModCollection]) {
                    modelSelect.value = firstModCollection;
                }
            }
            // Užkrauname šoninį meniu pagal atnaujintą pasirinkimą
            loadModel(modelSelect.value);
            // Atkuriame darbo lauką
            restoreState(parsedState, true);
        } catch(e) {
            console.error("Klaida atkuriant sesiją:", e);
            loadModel(modelSelect.value);
        }
    } else {
        loadModel(modelSelect.value);
    }
}
// „Atšaukti" istorija prasideda nuo to, kas atidaryta (pirmą veiksmą galima atšaukti)
pradetiIstorijaIsNaujo();

// ============================================================================
// REDAGUOJAMA PASIŪLYMO KOPIJA (?redaguoti=<pasiūlymo ID>) — laiško mygtukas „Redaguoti programoje“.
// „Peržiūrėti“ (?proposal=) ir „Redaguoti“ naudoja TĄ PATĮ debesyje išsaugotą pasiūlymą. Jis tik perskaitomas
// (debesyje niekas nekeičiama — originali peržiūra lieka tokia, kokią pateikė klientas) ir paverčiamas įprasta
// „Dalintis nuoroda“ (?s=&g=&k=): moduliai, padėtys, pasukimai, išskleidimas, sujungimai, pagalvėlės, kambarys,
// kainų grupė. Spalva ir audinys pritaikomi, o kliento matyta ir šiandienos suma parodomos po perkrovimo.
// Ankstesnis darbas, kaip ir atidarant bet kurią nuorodą, automatiškai įdedamas į archyvą.
// Seni laiškai su „Redaguoti programoje“ (?s=…) veikia kaip anksčiau.
// ============================================================================
const REDAGAVIMO_ATMINTIS = 'houmyRedaguojamasPasiulymas';

// Pasiūlymo duomenys → „Dalintis nuoroda“ parametrai (tas pats formatas kaip shareConfiguration)
function pasiulymasINuoroda(pas) {
    const cols = {};
    pas.modules.forEach((m) => {
        if (!m || !m.c || !m.id) return;
        const c = String(m.c);
        if (!cols[c]) cols[c] = [];
        if (m.l === undefined || m.l === null) { cols[c].push(String(m.id)); return; } // pagalvėlė — tik ID
        const j = Math.max(0, JUNGCIU_SEKA.indexOf(m.j || ''));
        const e = (m.exp === true || m.exp === 'true' || m.exp === 1) ? 1 : 0;
        cols[c].push([m.id, padetisCm(m.l), padetisCm(m.t), parseInt(m.a) || 0, e, j].join(','));
    });
    const q = new URLSearchParams();
    q.set('s', btoa(Object.keys(cols).map((c) => c + ':' + cols[c].join('!')).join('~')));
    const k = pas.kambarys;
    if (k && k.w > 0 && k.h > 0) q.set('k', [k.w, k.h, k.x || 0, k.y || 0].map((v) => Math.round(v)).join(','));
    if (['2', '3', '4', '5'].includes(String(pas.fabricGroup))) q.set('g', String(pas.fabricGroup));
    return q;
}

// Pranešimas viršuje (lieka, kol uždaromas ✕); spausdinant nerodomas
function redagavimoPranesimas(eilutes, klaida) {
    let d = document.getElementById('redagavimo-pranesimas');
    if (!d) {
        d = document.createElement('div');
        d.id = 'redagavimo-pranesimas';
        d.style.cssText = 'position:fixed; top:58px; left:50%; transform:translateX(-50%); z-index:3000; width:max-content;' +
            ' max-width:min(560px, calc(100vw - 24px)); box-sizing:border-box; padding:10px 34px 10px 14px; border-radius:8px;' +
            ' font-size:13px; line-height:1.45; box-shadow:0 4px 16px rgba(0,0,0,.18);';
        d.innerHTML = '<style>@media print { #redagavimo-pranesimas { display:none !important; } }</style><div class="tekstas"></div>' +
            '<button type="button" title="Uždaryti" style="position:absolute; top:6px; right:8px; border:0; background:none; font-size:15px; cursor:pointer; color:#666;">✕</button>';
        d.querySelector('button').onclick = () => d.remove();
        document.body.appendChild(d);
    }
    d.style.background = klaida ? '#fdecea' : '#eef5ff';
    d.style.border = '1px solid ' + (klaida ? '#f5c2c7' : '#b8daff');
    d.style.color = klaida ? '#842029' : '#1f3b57';
    const t = d.querySelector('.tekstas');
    t.textContent = '';
    (Array.isArray(eilutes) ? eilutes : [eilutes]).forEach((e, i) => {
        const el = document.createElement('div');
        el.textContent = e;
        if (i === 0) el.style.fontWeight = 'bold';
        t.appendChild(el);
    });
}

(async function atidarytiRedagavimuiJeiReikia() {
    const id = urlParams.get('redaguoti');
    if (!id || window.HOUMY_KLIENTO_REZIMAS) return;
    if (!/^[A-Za-z0-9_-]{1,40}$/.test(id)) return redagavimoPranesimas(['Netinkama redagavimo nuoroda.', 'Atidarykite kliento variantą mygtuku „Peržiūrėti“.'], true);
    redagavimoPranesimas('Atidaromas kliento variantas…');
    for (let i = 0; i < 150 && !(window.houmyCloud && window.houmyCloud.gautiPasiulyma); i++) await new Promise((r) => setTimeout(r, 100));
    let pas = null;
    try {
        if (!window.houmyCloud || !window.houmyCloud.gautiPasiulyma) throw new Error('debesis nepasiekiamas');
        pas = await window.houmyCloud.gautiPasiulyma(id);
    } catch (e) {
        console.error('Pasiūlymo redagavimui atidaryti nepavyko:', e);
        return redagavimoPranesimas(['Nepavyko perskaityti kliento varianto.', 'Patikrinkite interneto ryšį ir atidarykite nuorodą dar kartą.'], true);
    }
    if (!pas || !Array.isArray(pas.modules) || !pas.modules.length) return redagavimoPranesimas(['Kliento variantas nerastas arba nebegalioja.'], true);
    let q = null;
    try { q = pasiulymasINuoroda(pas); } catch (e) { return redagavimoPranesimas(['Kliento varianto atidaryti nepavyko.', 'Atidarykite jį mygtuku „Peržiūrėti“.'], true); }
    try {
        sessionStorage.setItem(REDAGAVIMO_ATMINTIS, JSON.stringify({
            spalva: typeof pas.fabricColor === 'string' ? pas.fabricColor : '',
            audinys: typeof pas.fabricName === 'string' ? pas.fabricName : '',
            suma: typeof pas.total === 'number' ? pas.total : null,
            admin: pas.admin === true
        }));
    } catch (e) { /* be spalvos ir sumų palyginimo */ }
    location.replace(location.pathname + '?' + q.toString());
})();

// Po perkrovimo: spalva, audinys ir kliento matytos sumos palyginimas su šiandienos kainomis
(function baigtiRedagavimoAtidaryma() {
    if (!sharedStateNew || window.HOUMY_KLIENTO_REZIMAS) return;
    let is = null;
    try { is = JSON.parse(sessionStorage.getItem(REDAGAVIMO_ATMINTIS) || 'null'); sessionStorage.removeItem(REDAGAVIMO_ATMINTIS); } catch (e) { /* atmintis neleidžiama */ }
    if (!is) return;
    if (/^#[0-9a-f]{6}$/i.test(is.spalva || '')) changeSofaColor(is.spalva);
    const audinys = document.getElementById('client-fabric');
    if (audinys && is.audinys) nustatytiAudinioTeksta(String(is.audinys).slice(0, 300));
    const antraste = is.admin ? 'Atidaryta pasiūlymo kopija redagavimui.' : 'Atidaryta kliento užklausos kopija redagavimui.';
    const pastaba = 'Originali peržiūra nepasikeis. Ankstesnis darbas — archyve.';
    redagavimoPranesimas([antraste, 'Tikrinamos dabartinės kainos…']);
    (async () => {
        // Šiandienos kainos ateina iš debesies — palaukiam, kol jos gautos ir pritaikytos (firebase-init.js
        // kainuBusena). „Pagal dabartines kainas“ rašoma TIK tada; kitaip — „Dabartinės kainos nepatvirtintos“.
        for (let i = 0; i < 150 && !(window.houmyCloud && window.houmyCloud.kainuBusena); i++) await new Promise((r) => setTimeout(r, 100));
        await new Promise((r) => setTimeout(r, 150));
        const patvirtinta = !!(window.houmyCloud && window.houmyCloud.kainuBusena === 'pritaikytos');
        const dabar = samata(Array.from(document.querySelectorAll('.canvas-module'))).total;
        const pavadinimas = is.admin ? 'Pasiūlymo suma (be nuolaidos)' : 'Kliento užklausos suma';
        const zinoma = typeof is.suma === 'number' && Number.isFinite(is.suma);
        const eil = [antraste];
        if (!patvirtinta) eil.push(zinoma ? `${pavadinimas} – ${is.suma} €. Dabartinės kainos nepatvirtintos.`
            : 'Dabartinės kainos nepatvirtintos — programoje rodoma suma gali būti pasenusi.');
        else if (!zinoma) eil.push(`Pagal dabartines kainas – ${dabar} €.`);
        else if (Math.round(is.suma) === Math.round(dabar)) eil.push(`${pavadinimas} – ${is.suma} € (pagal dabartines kainas tokia pati).`);
        else eil.push(`${pavadinimas} – ${is.suma} €.`, `Pagal dabartines kainas – ${dabar} €.`);
        eil.push(pastaba);
        redagavimoPranesimas(eil);
    })();
})();

// --- MOBILIOSIOS VERSIJOS UI OPTIMIZAVIMAS ---
function optimizeMobileLayout() {
    if (window.innerWidth > 768) return;

    const modelSelect = document.getElementById('model-select');
    const fabricSelect = document.getElementById('fabric-group-select');
    
    // Antraštė „Audinio grupė:“ yra tik klientų puslapyje; pardavėjo lange (V2.05) prieš grupę stovi „Spalvos nr.“ laukelis — jis lieka
    if (fabricSelect && fabricSelect.previousElementSibling && fabricSelect.previousElementSibling.tagName === 'H2') {
        fabricSelect.previousElementSibling.style.display = 'none';
    }
    if (modelSelect && modelSelect.previousElementSibling && modelSelect.previousElementSibling.id !== 'mobile-top-wrap') {
        modelSelect.previousElementSibling.style.display = 'none';
    }

    if (modelSelect && fabricSelect && !document.getElementById('mobile-top-wrap')) {
        const wrap = document.createElement('div');
        wrap.id = 'mobile-top-wrap';
        wrap.style.cssText = 'display: flex; gap: 8px; width: 100%; margin-bottom: 10px; align-items: stretch;';
        
        modelSelect.parentNode.insertBefore(wrap, modelSelect);
        
        const colLabel = Array.from(wrap.parentNode.children).find(el => el.tagName === 'DIV' && el.innerText.includes('KOLEKCIJA'));
        if (colLabel) colLabel.style.display = 'none';
        
        modelSelect.style.flex = '1';
        modelSelect.style.width = 'auto'; 
        wrap.appendChild(modelSelect);
        
        fabricSelect.style.flex = '1';
        fabricSelect.style.width = 'auto';
        wrap.appendChild(fabricSelect);
    }

    const btnPdf = document.querySelector('button[onclick="openClientModal()"]');
    const btnBp = document.querySelector('button[onclick="openBlueprintModal()"]');
    const btnShare = document.getElementById('share-btn');
    
    if (btnPdf && btnBp && btnShare && !document.getElementById('mobile-btn-wrap')) {
        const btnWrap = document.createElement('div');
        btnWrap.id = 'mobile-btn-wrap';
        btnWrap.style.cssText = 'display: flex; gap: 6px; width: 100%; justify-content: space-between; margin-top: 15px;';
        
        if(btnPdf.innerHTML.includes('Komercinis')) btnPdf.innerHTML = '📄 Pasiūlymas';
        if(btnBp.innerHTML.includes('Gamybos')) btnBp.innerHTML = '📐 Brėžinys';
        if(btnShare.innerHTML.includes('nuoroda')) btnShare.innerHTML = '🔗 Dalintis';

        [btnShare, btnPdf, btnBp].forEach(btn => {
            btn.style.flex = '1';
            btn.style.fontSize = '11px';
            btn.style.padding = '10px 4px';
            btn.style.margin = '0'; 
            btn.style.whiteSpace = 'normal';
            btn.style.lineHeight = '1.2';
            btn.style.display = 'flex';
            btn.style.alignItems = 'center';
            btn.style.justifyContent = 'center';
            btn.style.textAlign = 'center';
            btnWrap.appendChild(btn);
        });
        
        const sidebar = document.getElementById('sidebar-right');
        if (sidebar) {
            sidebar.appendChild(btnWrap);
        }
    }
}

setTimeout(optimizeMobileLayout, 300);

// ============================================================
// KELIŲ VARIANTŲ PASIŪLYMAS — vienas PDF, kiekvienas variantas savo puslapyje
// ============================================================

let _multiVariantNames = [];

// Nufotografuoja šiuo metu drobėje esančius modulius ir grąžina brėžinio paveikslėlį.
// Po iškvietimo drobė lieka tokia, kokia buvo (modulių pozicijos atstatomos).
async function _captureCanvasSofaImage() {
    const modules = Array.from(document.querySelectorAll('.canvas-module'));
    if (modules.length === 0) return null;

    // Nuotrauka visada 100 % mastu (nepriklausomai nuo darbo lauko priartinimo)
    const _atstatytiMastelMv = laikinaiNuotraukosMastelis();

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    modules.forEach(m => {
        let angle = (parseInt(m.dataset.angle) || 0) * Math.PI / 180,
            baseW = parseFloat(m.dataset.w) * scale, baseH = parseFloat(m.dataset.h) * scale,
            curW = parseFloat(m.style.width), curH = parseFloat(m.style.height),
            cx = parseFloat(m.style.left) + curW / 2, cy = parseFloat(m.style.top) + curH / 2,
            dx = curW / 2, dy = curH / 2; // tikras (ir išskleisto) modulio dydis
        [ {x:-dx,y:-dy}, {x:dx,y:-dy}, {x:dx,y:dy}, {x:-dx,y:dy} ].forEach(c => {
            let rx = cx + c.x*Math.cos(angle) - c.y*Math.sin(angle),
                ry = cy + c.x*Math.sin(angle) + c.y*Math.cos(angle);
            if (rx < minX) minX = rx; if (rx > maxX) maxX = rx;
            if (ry < minY) minY = ry; if (ry > maxY) maxY = ry;
        });
    });

    // Kambarys (jei įjungtas) turi patekti ir į kelių variantų PDF nuotrauką
    const _krMv = kambarioRibosPx();
    if (_krMv) {
        minX = Math.min(minX, _krMv.minX); maxX = Math.max(maxX, _krMv.maxX);
        minY = Math.min(minY, _krMv.minY); maxY = Math.max(maxY, _krMv.maxY);
    }
    [pagalviuEilesRibosPx()].forEach(r => { if (r) { // V1.80: pagalvėlių eilė po baldu — taip pat į nuotrauką
        minX = Math.min(minX, r.minX); maxX = Math.max(maxX, r.maxX); minY = Math.min(minY, r.minY); maxY = Math.max(maxY, r.maxY); } });

    let padding = 30;
    if (dimState === 1) padding = 60;
    if (dimState === 2) padding = 100;

    let shiftX = padding - minX, shiftY = padding - minY;
    const _atstatytiPagalves = perstumtiPagalviuEile(shiftX, shiftY); // V1.81: eilė atsieta — pastumiama atskirai
    let originalPositions = new Map();
    modules.forEach(m => {
        originalPositions.set(m, { left: m.style.left, top: m.style.top });
        m.style.left = (parseFloat(m.style.left) + shiftX) + 'px';
        m.style.top = (parseFloat(m.style.top) + shiftY) + 'px';
    });
    const _atstatytiKambariMv = perstumtiKambari(shiftX, shiftY);
    updateDimensions();

    const tmpWrapper = document.getElementById('canvas-wrapper');
    let oTransform = tmpWrapper.style.transform, oW = tmpWrapper.style.width, oH = tmpWrapper.style.height;
    tmpWrapper.style.transform = 'translate(0px, 0px)';
    document.getElementById('workspace').style.backgroundPosition = '0px 0px';
    tmpWrapper.style.width = ((maxX - minX) + padding * 2) + 'px';
    tmpWrapper.style.height = ((maxY - minY) + padding * 2) + 'px';

    let _wrapW = parseFloat(tmpWrapper.style.width) || 0;
    let _wrapH = parseFloat(tmpWrapper.style.height) || 0;
    let _h2cScale = nuotraukosRaiska(_wrapW, _wrapH);
    let canvas;
    // Su apsauga: net jei nuotrauka nepavyktų, moduliai, kambarys ir priartinimas grąžinami į vietą
    try {
        await new Promise(r => setTimeout(r, 500));
        canvas = await html2canvas(tmpWrapper, { scale: _h2cScale, backgroundColor: "#ffffff", useCORS: true });
    } finally {
        tmpWrapper.style.transform = oTransform;
        tmpWrapper.style.width = oW;
        tmpWrapper.style.height = oH;
        document.getElementById('workspace').style.backgroundPosition = `${currentPanX}px ${currentPanY}px`;
        modules.forEach(m => { let o = originalPositions.get(m); m.style.left = o.left; m.style.top = o.top; });
        if (_atstatytiKambariMv) _atstatytiKambariMv();
        if (_atstatytiPagalves) _atstatytiPagalves();
        _atstatytiMastelMv(); // grąžinamas vartotojo priartinimas
        updateDimensions();
    }

    let dimsHtml = '';
    if (dimState > 0) dimsHtml = pilniMatmenys.replace(/<br><span[^>]*id="ui-plotas"[^>]*>.*?<\/span>/g, "");

    return {
        imgData: canvas.toDataURL('image/jpeg', 0.95),
        // maxX/minX skaičiuoti nuotraukos mastu (NUOTRAUKOS_MASTELIS), ne dabartiniu darbo lauko
        imgCmW: (maxX - minX + padding * 2) / NUOTRAUKOS_MASTELIS,
        imgCmH: (maxY - minY + padding * 2) / NUOTRAUKOS_MASTELIS,
        dimsHtml: dimsHtml
    };
}

function openMultiModal() {
    let archive = getArchive();
    let names = Object.keys(archive);
    let listEl = document.getElementById('multi-variant-list');
    listEl.innerHTML = '';
    _multiVariantNames = names;

    if (names.length === 0) {
        listEl.innerHTML = '<div style="color:#888; font-size:13px; text-align:center; padding:14px 0;">Archyve nėra išsaugotų projektų. Pirma išsaugokite bent vieną variantą.</div>';
    } else {
        names.forEach((name, i) => {
            let row = document.createElement('div');
            row.style.cssText = "display:flex; align-items:center; gap:8px; padding:8px; border:1px solid #ddd; border-radius:4px; background:#f9f9f9;";

            let cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.className = 'multi-check';
            cb.dataset.idx = i;
            cb.style.cssText = "width:18px; height:18px; flex-shrink:0; cursor:pointer;";

            let label = document.createElement('strong');
            label.textContent = name;
            label.style.cssText = "flex-grow:1; font-size:13px; color:#333; word-break:break-word;";

            let discWrap = document.createElement('div');
            discWrap.style.cssText = "display:flex; align-items:center; gap:4px; flex-shrink:0;";
            let disc = document.createElement('input');
            disc.type = 'number';
            disc.className = 'multi-disc';
            disc.dataset.idx = i;
            disc.min = '0'; disc.max = '100';
            disc.placeholder = '0';
            disc.style.cssText = "width:54px; padding:5px; border:1px solid #ccc; border-radius:4px; text-align:center; font-size:13px;";
            let pct = document.createElement('span');
            pct.textContent = '% nuol.';
            pct.style.cssText = "font-size:11px; color:#666;";
            discWrap.appendChild(disc); discWrap.appendChild(pct);

            row.appendChild(cb); row.appendChild(label); row.appendChild(discWrap);
            listEl.appendChild(row);
        });
    }

    atidarytiPasiulymoTekstus('multi-client');

    document.getElementById('archive-modal').style.display = 'none';
    document.getElementById('multi-modal').style.display = 'flex';
}

async function generateMultiVariantPDF() {
    let archive = getArchive();

    let selected = [];
    document.querySelectorAll('.multi-check').forEach(cb => {
        if (!cb.checked) return;
        let idx = parseInt(cb.dataset.idx);
        let name = _multiVariantNames[idx];
        let discInput = document.querySelector(`.multi-disc[data-idx="${idx}"]`);
        let disc = parseInt(discInput && discInput.value) || 0;
        if (disc < 0) disc = 0;
        if (disc > 100) disc = 100;
        let entry = getArchiveEntry(archive, name);
        if (name && entry.modules.length > 0) {
            selected.push({ name: name, modules: entry.modules, group: entry.group, kambarys: entry.kambarys, spalva: entry.spalva, audinys: entry.audinys, discount: disc });
        }
    });

    if (selected.length === 0) { alert('Pažymėkite bent vieną variantą.'); return; }

    // V2.04: audinys (bendras visiems, o jo neįrašius — su variantu išsaugotas) turi atitikti grupę, pagal kurią skaičiuojama varianto kaina
    const bendrasAudinys = document.getElementById('multi-client-fabric').value.trim();
    const netinka = selected.map((v) => {
        const kolekcijos = [...new Set(v.modules.map((m) => m.c))], g = Number(v.group || document.getElementById('fabric-group-select').value) || 1;
        const audinys = bendrasAudinys || v.audinys || '', n = audinioNeatitikimas(audinys, kolekcijos, g);
        return n && { nera: n.nera, spalva: n.spalva, t: `• ${v.name}: ${n.laisvas ? `„${audinys}“ — ` : ''}${n.t}` };
    }).filter(Boolean);
    const netinkaTekstas = netinka.map((x) => x.t).join('\n');
    if (netinka.some((x) => x.nera)) { alert(`Pasirinkite kitą audinį:\n${netinkaTekstas}`); return; }
    if (netinka.some((x) => x.spalva)) { alert(`Pataisykite audinio spalvą:\n${netinkaTekstas}`); return; } // V2.10: tokios Wersal spalvos nėra
    if (netinka.length && !confirm(`Patikrinkite audinį ir kainos grupę:\n${netinkaTekstas}\n\nVis tiek kurti pasiūlymą?`)) return;

    let sharedClient = {
        name: document.getElementById('multi-client-name').value.trim(),
        addr: document.getElementById('multi-client-address').value.trim(),
        designer: document.getElementById('multi-client-designer').value.trim(),
        fabric: document.getElementById('multi-client-fabric').value.trim()
    };
    const { term, delivery, additional } = pasiulymoTekstai('multi-client');
    isimintiPasiulyma('multi-client');

    // Įsimenam dabartinį darbą, kad po generavimo viską atstatytume — su pagalvėlėmis (iki V1.81 jos čia
    // neįeidavo, todėl sukūrus kelių variantų pasiūlymą dabartinės pagalvėlės dingdavo)
    let savedCurrent = JSON.parse(dabartineBusena());
    let savedPanX = currentPanX, savedPanY = currentPanY;
    let savedKambarys = kambarys; // kiekvienas variantas gali turėti savo kambarį
    let savedSpalva = derinioSpalva(); // V1.90: kiekvienas variantas — savo spalva (senesni įrašai, kaip iki šiol, — dabartinė)
    let savedPagalviuVieta = pagalviuEilesVieta; // V1.81: kiekvieno varianto eilė — po jo baldu, savo — grąžinama
    const savedGrupe = document.getElementById('fabric-group-select').value; // V2.15: DESO variantas ją gali apriboti iki IV — grąžinama finally

    document.getElementById('multi-modal').style.display = 'none';
    selectModule(null);
    document.querySelectorAll('.dynamic-bb').forEach(e => e.style.display = 'none');
    document.getElementById('zoom-controls').style.display = 'none';
    document.getElementById('dimension-display').style.display = 'none';

    const pdfTemplate = document.getElementById('pdf-template');
    const pdfSofaImg = document.getElementById('pdf-sofa-img');
    ensurePrintStyles();
    // Konteineris, į kurį dėsime po vieną A4 lapą kiekvienam variantui (spausdinimui).
    let printContainer = document.getElementById('multi-print-container');
    if (printContainer) printContainer.remove();
    printContainer = document.createElement('div');
    printContainer.id = 'multi-print-container';
    printContainer.style.display = 'none';
    document.body.appendChild(printContainer);
    const today = new Date();
    const dateStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;

    try {
        for (let i = 0; i < selected.length; i++) {
            let v = selected[i];

            nustatytiKambariIsDuomenu(v.kambarys, false); // šio varianto kambarys (jei buvo)
            nustatytiDerinioSpalva(v.spalva === null ? savedSpalva : v.spalva);
            restoreState(v.modules, false);
            await new Promise(r => setTimeout(r, 120));

            let cap = await _captureCanvasSofaImage();
            if (!cap) continue;

            const modules = Array.from(document.querySelectorAll('.canvas-module'));

            // Naudojam šio varianto SAVO audinio grupę (jei išsaugota), kad kainos
            // sutaptų su tuo, kas buvo kuriant variantą. Po skaičiavimo grupę grąžinam.
            const groupSelect = document.getElementById('fabric-group-select');
            let _prevGroup = groupSelect.value;
            groupSelect.value = variantoGrupe(v.group, savedGrupe, kainuGrupiuRiba(baldoKolekcijos())); // V2.15: vien DESO — ne aukštesnė už IV
            let vGroupText = groupSelect.options[groupSelect.selectedIndex].text;

            // V1.79: su šio varianto pagalvėlėmis (restoreState jas atkūrė kartu su moduliais)
            const { eilutes, total } = samata(modules);

            groupSelect.value = _prevGroup; // grąžinam pagrindinio lango pasirinkimą

            const chainText = specifikacijosTekstas(modules); // pagal baldus, kaip pagrindiniame pasiūlyme

            let cInfoHtml = "";
            if (sharedClient.name) cInfoHtml += `<b>Klientas:</b> ${escapeHtml(sharedClient.name)}<br>`;
            if (sharedClient.addr) cInfoHtml += `<b>Adresas:</b> ${escapeHtml(sharedClient.addr)}<br>`;
            if (sharedClient.designer) cInfoHtml += `<b>Dizaineris:</b> ${escapeHtml(sharedClient.designer)}<br>`;
            const vAudinys = sharedClient.fabric || v.audinys || ''; // V2.04: bendras visiems variantams, o jei neįrašytas — su variantu išsaugotas
            if (vAudinys) cInfoHtml += `<b>Audinys:</b> ${escapeHtml(originalusAudinys(vAudinys, modules.map((m) => m.dataset.collection)))}<br>`;
            if (vGroupText && vGroupText !== "I Grupė (Bazinė)") cInfoHtml += `<b>Audinio grupė:</b> ${escapeHtml(vGroupText)}<br>`;
            document.getElementById('pdf-client-info').innerHTML = cInfoHtml;

            document.getElementById('pdf-main-title').innerText = v.name;
            document.getElementById('pdf-date').innerText = `Data: ${dateStr}  |  Variantas ${i+1} iš ${selected.length}`;

            const tbody = document.getElementById('pdf-table-body');
            tbody.innerHTML = '';
            for (const it of eilutes) {
                tbody.innerHTML += `<tr><td style="padding:6px 8px; border-bottom:1px solid #eee;">${escapeHtml(it.name)}</td><td style="text-align:center; padding:6px 8px; border-bottom:1px solid #eee;">${it.qty} vnt.</td><td style="text-align:right; padding:6px 8px; border-bottom:1px solid #eee;">${it.unit} €</td><td style="text-align:right; padding:6px 8px; border-bottom:1px solid #eee;"><b>${it.unit * it.qty} €</b></td></tr>`;
            }

            if (cap.dimsHtml) {
                document.getElementById('pdf-dimensions').innerHTML = cap.dimsHtml;
                document.getElementById('pdf-dimensions').style.display = 'block';
            } else {
                document.getElementById('pdf-dimensions').innerHTML = "";
                document.getElementById('pdf-dimensions').style.display = 'none';
            }

            let finalTotal = total;
            let discountInfoText = '';
            if (v.discount > 0) {
                finalTotal = poNuolaidos(total, v.discount);
                document.getElementById('pdf-discount-text').style.display = 'block';
                document.getElementById('pdf-discount-text').innerText = `Pradinė kaina: ${total} €`;
                discountInfoText = `• <b style="color:#d9534f;">Pritaikyta ${v.discount}% nuolaida</b>`;
            } else {
                document.getElementById('pdf-discount-text').style.display = 'none';
            }
            let bePVM = (finalTotal / 1.21).toFixed(2);
            let pvmSuma = (finalTotal - bePVM).toFixed(2);
            document.getElementById('pdf-price-breakdown').innerHTML = `
                <div style="font-size:10px; color:#555; margin-bottom:2px;">Suma be PVM: <b>${bePVM.replace('.', ',')} €</b></div>
                <div style="font-size:10px; color:#555; margin-bottom:4px;">PVM (21%): <b>${pvmSuma.replace('.', ',')} €</b></div>
                <div style="font-size:16px; font-weight:bold; color:#111; border-top: 2px solid #333; padding-top: 4px;">Viso su PVM: ${finalTotal} €</div>`;

            let addInfoHtml = additional ? `• ${escapeHtml(additional)}<br>` : '';
            document.getElementById('pdf-terms').innerHTML = `<b style="color:#111;">Pasiūlymo sąlygos:</b><br>• Preliminarus gamybos terminas: <b>${escapeHtml(term)}</b><br>• Pristatymas: <b>${escapeHtml(delivery)}</b><br>${addInfoHtml}${discountInfoText}`;

            document.getElementById('pdf-module-chain').innerText = chainText;

            const perziura = await perziurosQr(modules); // V2.16: kiekvienas variantas — su savo QR kodu
            pdfTemplate.style.display = 'flex';
            pasalintiPdfNuoroda();
            if (perziura) pridetiPdfPerziura(perziura);
            pdfSofaImg.src = cap.imgData;
            const PDF_PX_PER_CM = 1.65;
            pdfSofaImg.style.width = '';
            pdfSofaImg.style.height = '';
            const pdfImgBox = document.querySelector('.pdf-image-box');
            if (pdfImgBox.clientHeight < 60) pasalintiPdfNuoroda(); // QR — tik jei jam yra vietos
            const availW = pdfImgBox.clientWidth, availH = pdfImgBox.clientHeight;
            const targetW = cap.imgCmW * PDF_PX_PER_CM, targetH = cap.imgCmH * PDF_PX_PER_CM;
            const fitScale = Math.min(1, availW / targetW, availH / targetH);
            pdfSofaImg.style.width = (targetW * fitScale) + 'px';
            pdfSofaImg.style.height = (targetH * fitScale) + 'px';

            try { await pdfSofaImg.decode(); } catch (e) {}
            await new Promise(r => setTimeout(r, 60));

            // Vietoj „fotografavimo" – nukopijuojam užpildytą šabloną kaip atskirą A4 lapą.
            let page = pdfTemplate.cloneNode(true);
            page.removeAttribute('id');            // kad neliktų #pdf-template (paslėpto) stilių
            page.classList.add('pdf-print-page');  // A4 lapo stilius spausdinant
            page.style.display = 'flex';
            page.style.position = 'static';
            page.style.top = 'auto';
            page.style.left = 'auto';
            printContainer.appendChild(page);
        }

        pdfTemplate.style.display = 'none';

        // Failo vardas: kliento vardas (iš kelių variantų lango) arba numatytasis; visada su data.
        let _mvBase = houmyCleanFileName(sharedClient.name) || 'Houmy_Pasiulymas_Variantai';
        let _mvOrigTitle = document.title;
        document.title = `${_mvBase}_${dateStr}`;
        let _mvCleanup = () => {
            let c = document.getElementById('multi-print-container');
            if (c) c.remove();
            document.body.classList.remove('print-multi');
            document.title = _mvOrigTitle;
        };
        document.body.classList.add('print-multi');
        houmyPrintIrSutvarkyti(_mvCleanup);

    } catch (e) {
        console.error('Klaida ruošiant kelių variantų pasiūlymą', e);
        alert('Įvyko klaida. Bandykite dar kartą.');
        let c = document.getElementById('multi-print-container');
        if (c) c.remove();
        document.body.classList.remove('print-multi');
    } finally {
        pdfTemplate.style.display = 'none';
        pasalintiPdfNuoroda();
        nustatytiKambariIsDuomenu(savedKambarys, false); // grąžinam savo kambarį
        nustatytiDerinioSpalva(savedSpalva);
        restoreState(savedCurrent, false);
        // V2.15: atkuriant DESO variantą pagrindinio darbo V gr. galėjo tapti IV — grąžinama, kaip buvo (ir naršyklės atmintyje)
        const grupesSel = document.getElementById('fabric-group-select');
        if (grupesSel.value !== savedGrupe) { grupesSel.value = savedGrupe; loadModel(modelSelect.value); updateOrderSummary(); irasytiGrupe(); }
        if (savedPagalviuVieta && pagalviuEilesVienetai().length) { pagalviuEilesVieta = savedPagalviuVieta; piestiPagalviuEile(); }
        currentPanX = savedPanX; currentPanY = savedPanY;
        document.getElementById('canvas-wrapper').style.transform = `translate(${currentPanX}px, ${currentPanY}px)`;
        document.getElementById('workspace').style.backgroundPosition = `${currentPanX}px ${currentPanY}px`;
        document.getElementById('zoom-controls').style.display = 'flex';
        document.getElementById('dimension-display').style.display = 'block';
        setTimeout(() => { updateDimensions(); }, 60);
    }
}
