// HOUMY 3D peržiūra — pardavėjo (index.html) ir klientų (klientams.html) versijose.
// Mygtukas „3D" įrankių juostoje → visame ekrane atsiveria dabar sudėliotas baldas 3D vaizde.
// Taisyklė (patikrinta 1A, 3D-PLANAS.md): kiekvienas modulis dedamas taip, kad jo 3D pėdsako centras sutaptų su
// 2D stačiakampio centru, apačia — ant grindų; 2D pasukimas → pasukimas apie vertikalią ašį; P moduliai — veidrodžiu.
// Kolekcijos: visos (DESO — Wersal, kitos — IWC). Modeliai (3d-modeliai/<kolekcija>/*.glb) paruošti iš gamintojų 3D failų
// (irankiai/lazy-modeliai.py, irankiai/moduliu-modeliai.py). 2D konfigūratoriaus duomenų nekeičia.
// Svetainėje — tik ši įprasta peržiūra; tikroviškas vaizdas (Blender) — tik pardavėjo įrankyje (localhost).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const MODELIU_KELIAS = '3d-modeliai/';
const MODELIAI = MODELIAI_3D; // duomenys.js: kolekcija → modulio id → { failas, veidrodis, atlosas }
const AUDINIO_SPALVA = 0xbdb3a4; // neutralus smėlinis (šviesesnis „išblunka" ir nesimato siūlių)

// Atspalvis (A1, 3D-PLANAS.md): sofa nudažoma 2D paletėje pasirinkta spalva (funkcijos.js:
// appSettings.fabricColor). Balta („Standartinė") yra ir numatytoji, todėl balta sofa rodoma tik tada, kai pardavėjas
// spalvą pasirinko pats (appSettings.spalvaPasirinkta); kitaip — neutrali smėlinė, kaip anksčiau. Paletės spalva
// nesusieta su konkrečiu audiniu — todėl vaizde ir pasiūlyme rašoma „orientacinis atspalvis".
// Pamatuota (2026-12-10): esant švelniai šviesai, sofos vidutinis atspalvis vaizde ~15 % šviesesnis už medžiagos
// spalvą. Todėl paletės spalva patamsinama (ATSPALVIO_KOEF), kad sofa vidutiniškai atrodytų kaip taškelis paletėje.
// Šviesiausios (balta, kreminė) apribojamos (SVIESIAUSIA), kitaip balta sofa tokio pat šviesumo kaip fonas ir susilieja.
const ATSPALVIO_KOEF = 0.74, SVIESIAUSIA = 0.55; // tiesine skale
let pasiulymoSpalva = null; // kliento pasiūlymo puslapyje — pasiūlyme įrašyta spalva (ne lankytojo naršyklės); kitur null
function audinioSpalva() {
    let hex = '', pasirinkta = false;
    if (pasiulymoSpalva !== null) hex = pasiulymoSpalva.toLowerCase(); // balta pasiūlyme — ir numatytoji, todėl rodoma neutrali
    else try { hex = String(appSettings.fabricColor || '').toLowerCase(); pasirinkta = !!appSettings.spalvaPasirinkta; } catch (e) { /* be funkcijos.js */ }
    if (!/^#[0-9a-f]{6}$/.test(hex) || (hex === '#ffffff' && !pasirinkta)) return { neutrali: true, spalva: new THREE.Color(AUDINIO_SPALVA) };
    const spalva = new THREE.Color(hex).multiplyScalar(ATSPALVIO_KOEF);
    const sviesiausia = Math.max(spalva.r, spalva.g, spalva.b);
    if (sviesiausia > SVIESIAUSIA) spalva.multiplyScalar(SVIESIAUSIA / sviesiausia);
    return { neutrali: false, spalva, hex };
}

// ---------- Langas ----------
let langas = null, drobe = null, renderer = null, scena = null, kamera = null, valdymas = null, sofa = null, saule = null;
let grindys = null, uzpildas = null;

// ---------- Šviesa ----------
// Švelnesnė šviesa — Ramūno pasirinkta (2026-12-10). vieta — saulės vieta baldo priekio atžvilgiu (priekis — +Z);
// uzpildas — silpna šviesa iš kitos pusės (be šešėlio).
const sviesa = { aplinka: 0.7, saule: 1.6, vieta: [-4.5, 4.0, 2.0], spindulys: 8, seselis: 0.2, uzpildas: 0.35, uzpildoVieta: [3.5, 2.0, 2.5] };
let perpiesti = 0; // kiek kadrų dar nupiešti, nors kamera nejuda (3D langas piešia tik tada, kai kas nors pasikeičia)
let pajudejo = false; // kamera pajudėjo nuo paskutinio nupiešto kadro
let artinimas = 0; // ratuku pasuktas, bet dar neįvykdytas priartinimas (atstumo logaritmas; neigiamas — artyn)
let veikia = false, kraunama = false;
let vaizdoPrierasas = ''; // užrašas išsaugoto paveikslėlio apačioje (paveikslėlis gali keliauti be 3D lango pastabų)
// Pasiūlymo 3D lapui: kampas, kuriuo baldas paskutinį kartą buvo pasuktas 3D lange. Galioja tik tam pačiam
// išdėstymui (raktas) — pakeitus planą, vaizdas daromas numatytu kampu iš priekio.
let atidarytoRaktas = '';
let paskutinisKampas = null; // { raktas, kryptis: THREE.Vector3 nuo taikinio į kamerą }
// F2: kampas įsimenamas ir naršyklėje — perkrovus puslapį tas pats išdėstymas gaus tą patį kampą
const KAMPO_RAKTAS = 'houmy3dKampas';
try {
    const k = JSON.parse(localStorage.getItem(KAMPO_RAKTAS) || 'null');
    if (k && typeof k.raktas === 'string' && Array.isArray(k.kryptis) && k.kryptis.length === 3 && k.kryptis.every(Number.isFinite)) {
        paskutinisKampas = { raktas: k.raktas, kryptis: new THREE.Vector3().fromArray(k.kryptis).normalize() };
    }
} catch (e) { }

function stiliai() {
    if (document.getElementById('perziura-3d-stiliai')) return;
    const s = document.createElement('style');
    s.id = 'perziura-3d-stiliai';
    s.textContent = `
#perziura-3d { position:fixed; inset:0; z-index:2000; background:#f3f2ef; display:none; flex-direction:column; font-family:inherit; }
#perziura-3d.atvira { display:flex; }
#perziura-3d .p3d-juosta { display:flex; align-items:center; gap:8px; padding:8px 10px; background:#fff; border-bottom:1px solid #ddd; flex:0 0 auto; }
#perziura-3d .p3d-pav { font-weight:bold; font-size:15px; flex:1 1 auto; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
#perziura-3d .p3d-pav small { font-weight:normal; color:#888; margin-left:6px; }
#perziura-3d button { padding:9px 14px; border-radius:4px; cursor:pointer; font-size:13px; font-weight:bold; border:none; white-space:nowrap; }
#perziura-3d .p3d-saugoti { background:#28a745; color:#fff; }
#perziura-3d .p3d-saugoti:disabled { background:#9cc9a7; cursor:default; }
#perziura-3d .p3d-uzdaryti { background:#f4f4f4; color:#333; border:1px solid #ccc; }
#perziura-3d .p3d-vieta { position:relative; flex:1 1 auto; min-height:0; }
#perziura-3d canvas { display:block; width:100%; height:100%; touch-action:none; }
#perziura-3d .p3d-busena { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; text-align:center; padding:24px; color:#555; font-size:15px; pointer-events:none; }
#perziura-3d .p3d-pastabos { position:absolute; left:10px; right:10px; bottom:10px; display:flex; flex-direction:column; gap:4px; align-items:flex-start; pointer-events:none; }
#perziura-3d .p3d-pastaba { background:rgba(255,255,255,0.92); border:1px solid #e2e2e2; border-radius:4px; padding:5px 9px; font-size:12px; color:#444; max-width:100%; }
#perziura-3d .p3d-pastaba.svarbi { border-color:#f0c36d; background:rgba(255,248,225,0.95); }
#perziura-3d .p3d-tikroviskas { background:#5a3e8a; color:#fff; }
#perziura-3d .p3d-tikroviskas:disabled { background:#b3a6c9; cursor:default; }
#perziura-3d .p3d-audinys, #perziura-3d .p3d-aplinka { margin:0; padding:8px 6px; border:1px solid #ccc; border-radius:4px; font-size:13px; max-width:200px; background:#fff; font-family:inherit; }
#perziura-3d .p3d-aplinka { width:auto; }
#perziura-3d .p3d-kojos { position:absolute; left:10px; top:10px; z-index:1; display:flex; align-items:center; gap:6px; background:rgba(255,255,255,0.92); border:1px solid #e2e2e2; border-radius:4px; padding:4px 6px 4px 9px; font-size:13px; color:#444; }
#perziura-3d .p3d-kojos select { width:auto; height:auto; margin:0; padding:4px 6px; font-size:13px; font-family:inherit; }
#perziura-3d .p3d-kameros { position:absolute; right:10px; top:10px; z-index:1; display:flex; gap:6px; }
#perziura-3d .p3d-kameros button { padding:6px 10px; background:rgba(255,255,255,0.92); color:#5a3e8a; border:1px solid #b9a6d9; }
#perziura-3d .p3d-kameros button.aktyvi { background:#5a3e8a; color:#fff; }
#perziura-3d .p3d-qr { position:absolute; right:12px; bottom:12px; z-index:1; display:none; padding:4px 4px 7px; background:#fff; border:1px solid #d5dae0; border-radius:8px; text-align:center; font-size:12px; font-weight:bold; color:#48515e; text-decoration:none; }
#perziura-3d .p3d-qr svg { display:block; margin:0 auto; }
@media (min-width: 760px) and (min-height: 480px) { #perziura-3d .p3d-qr.yra { display:block; } #perziura-3d .p3d-qr.yra ~ .p3d-pastabos { right:200px; } }
#perziura-3d .p3d-rezultatas { position:absolute; inset:0; z-index:5; background:#fff; display:none; flex-direction:column; }
#perziura-3d .p3d-rezultatas.atviras { display:flex; }
#perziura-3d.rodomas-rezultatas .p3d-juosta .p3d-audinys, #perziura-3d.rodomas-rezultatas .p3d-juosta .p3d-aplinka, #perziura-3d.rodomas-rezultatas .p3d-juosta .p3d-tikroviskas,
#perziura-3d.rodomas-rezultatas .p3d-juosta .p3d-saugoti { display:none !important; }
#perziura-3d .p3d-rez-juosta { display:flex; align-items:center; gap:8px; padding:8px 10px; border-bottom:1px solid #eee; flex:0 0 auto; flex-wrap:wrap; }
#perziura-3d .p3d-rez-info { flex:1 1 260px; font-size:13px; color:#444; }
#perziura-3d .p3d-rez-saugoti { background:#28a745; color:#fff; }
#perziura-3d .p3d-rez-grizti { background:#f4f4f4; color:#333; border:1px solid #ccc; }
#perziura-3d .p3d-rez-vaizdas { position:relative; flex:1 1 auto; min-height:0; }
#perziura-3d .p3d-rez-vaizdas img { position:absolute; left:10px; top:10px; width:calc(100% - 20px); height:calc(100% - 20px); object-fit:contain; }
#perziura-3d.pasiulyme { position:absolute; z-index:auto; }
#perziura-3d.pasiulyme .p3d-juosta, #perziura-3d.pasiulyme .p3d-vieta > :not(canvas) { display:none !important; }
@media (max-width: 600px) { #perziura-3d .p3d-pav small { display:none; } #perziura-3d button { padding:9px 10px; } }
@media (max-width: 330px) { #perziura-3d .p3d-pav { font-size:0; } #perziura-3d .p3d-pav::before { content:'3D'; font-size:15px; } }
`;
    document.head.appendChild(s);
}

function kurtiLanga() {
    if (langas) return;
    stiliai();
    langas = document.createElement('div');
    langas.id = 'perziura-3d';
    langas.setAttribute('role', 'dialog');
    langas.setAttribute('aria-modal', 'true');
    langas.setAttribute('aria-label', '3D peržiūra');
    langas.innerHTML = `
<div class="p3d-juosta">
  <div class="p3d-pav">3D peržiūra<small>sukite pirštu ar pele, artinkite dviem pirštais ar ratuku</small></div>
  <select class="p3d-audinys" title="Audinys tikroviškam vaizdui" style="display:none"></select>
  <select class="p3d-aplinka" title="Tikroviško vaizdo aplinka. Kambaryje — sienos pagal 🏠 „Mano kambarys“ matmenis, o jei jie neįvesti — standartinis kambarys" style="display:none"><option value="kambarys">Kambaryje</option><option value="baltas">Baltas fonas</option></select>
  <button type="button" class="p3d-tikroviskas" style="display:none" title="Suskaičiuoti tikrovišką vaizdą (Blender) tuo kampu, kuriuo dabar pasukta sofa — apie 2–4 min">✨ Tikroviškas vaizdas</button>
  <button type="button" class="p3d-saugoti" disabled>Išsaugoti vaizdą</button>
  <button type="button" class="p3d-uzdaryti">✖ Uždaryti</button>
</div>
<div class="p3d-vieta">
  <label class="p3d-kojos" style="display:none">DIZY kojelės <select><option value="">Nepasirinkta</option><option value="sviesios">Šviesios</option><option value="juodos">Juodos</option></select></label>
  <div class="p3d-kameros"></div>
  <div class="p3d-busena"></div>
  <a class="p3d-qr" target="_blank" rel="noopener noreferrer"></a>
  <div class="p3d-pastabos"></div>
  <div class="p3d-rezultatas">
    <div class="p3d-rez-juosta">
      <div class="p3d-rez-info"></div>
      <button type="button" class="p3d-rez-saugoti">⬇ Išsaugoti paveikslėlį</button>
      <button type="button" class="p3d-rez-grizti">↩ Grįžti į 3D</button>
    </div>
    <div class="p3d-rez-vaizdas"><img alt="Tikroviškas 3D vaizdas"></div>
  </div>
</div>`;
    document.body.appendChild(langas);
    langas.querySelector('.p3d-uzdaryti').addEventListener('click', uzdaryti3D);
    langas.querySelector('.p3d-saugoti').addEventListener('click', issaugotiVaizda);
    langas.querySelector('.p3d-tikroviskas').addEventListener('click', tikroviskasVaizdasLange);
    langas.querySelector('.p3d-kojos select').addEventListener('change', (e) => { window.dizyKojos(e.target.value); perdazyti(); rodytiQr(true); });
    langas.querySelector('.p3d-audinys').addEventListener('change', (e) => { langoAudinys = e.target.value; });
    langas.querySelector('.p3d-aplinka').addEventListener('change', (e) => { tikroviskoAplinka(e.target.value); atnaujintiKambarioVaizda(); });
    langas.querySelector('.p3d-kameros').addEventListener('click', (e) => {
        const nr = e.target.closest('button')?.dataset.nr;
        if (nr !== undefined) { kameraNr = +nr; atnaujintiKambarioVaizda(); }
    });
    langas.querySelector('.p3d-rez-saugoti').addEventListener('click', issaugotiTikroviska);
    langas.querySelector('.p3d-rez-grizti').addEventListener('click', sleptiRezultata);
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || pasiulymoSpalva !== null || !langas.classList.contains('atvira')) return;
        if (rezultatasAtviras()) sleptiRezultata(); else uzdaryti3D(); // Esc pirmiausia grąžina iš tikroviško vaizdo į 3D
    });
    window.addEventListener('resize', dydis);
}

// V2.16: QR kodas kampe — tą patį baldą atidaryti telefone (3d.html, be kainos). Tik didesniame ekrane: telefone jis pats ir atidarytas.
// Adresą sudaro funkcijos.js perziurosQr(); jei baldo taip parodyti negalima — kodo nėra.
let qrNr = 0;
async function rodytiQr(rodyti) {
    const nr = ++qrNr, a = langas.querySelector('.p3d-qr');
    const p = rodyti && typeof window.perziurosQr === 'function' ? await window.perziurosQr(Array.from(document.querySelectorAll('.canvas-module'))) : null;
    if (nr !== qrNr) return; // tuo metu baldas ar kojelės pasikeitė
    a.classList.toggle('yra', !!p);
    a.innerHTML = p ? p.qr + '<span>Atidaryti telefone</span>' : '';
    if (!p) return a.removeAttribute('href');
    a.href = p.adresas;
    // Langelis — sveikas ekrano taškų skaičius (bent 2), kad telefonas nuskaitytų ir didelės sofos kodą
    const svg = a.querySelector('svg'), n = svg.viewBox.baseVal.width, px = n * Math.max(2, Math.floor(130 / n));
    svg.style.width = svg.style.height = px + 'px';
}

function busena(tekstas) {
    const b = langas.querySelector('.p3d-busena');
    b.textContent = tekstas || '';
    b.style.display = tekstas ? 'flex' : 'none';
}

function pastabos(sarasas) {
    const p = langas.querySelector('.p3d-pastabos');
    p.innerHTML = '';
    sarasas.forEach(({ tekstas, svarbi }) => {
        const d = document.createElement('div');
        d.className = 'p3d-pastaba' + (svarbi ? ' svarbi' : '');
        d.textContent = tekstas;
        p.appendChild(d);
    });
}

// ---------- Scena ----------
function kurtiScena() {
    if (renderer) return;
    drobe = document.createElement('canvas');
    langas.querySelector('.p3d-vieta').prepend(drobe);
    renderer = new THREE.WebGLRenderer({ canvas: drobe, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap; // r187: PCFSoftShadowMap pašalintas (jis ir taip virsdavo PCF)

    scena = new THREE.Scene();
    scena.background = new THREE.Color(0xf3f2ef);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    saule = new THREE.DirectionalLight(0xfff6ec, 2.4);
    saule.position.set(...sviesa.vieta);
    saule.castShadow = true;
    saule.shadow.mapSize.set(2048, 2048);
    saule.shadow.bias = -0.0004;
    saule.shadow.normalBias = 0.02;
    const sk = saule.shadow.camera; sk.left = -4; sk.right = 4; sk.top = 4; sk.bottom = -4; sk.near = 0.5; sk.far = 15;
    scena.add(saule);

    grindys = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.22 }));
    grindys.rotation.x = -Math.PI / 2;
    grindys.receiveShadow = true;
    scena.add(grindys);
    taikytiSviesa();

    kamera = new THREE.PerspectiveCamera(35, 1, 0.05, 60);
    valdymas = new OrbitControls(kamera, drobe);
    valdymas.enableDamping = true;
    valdymas.dampingFactor = 0.08;
    valdymas.maxPolarAngle = Math.PI * 0.48; // ne po grindimis
    valdymas.minDistance = 0.8;
    valdymas.maxDistance = 15;
    // Ratuką ir pirštus OrbitControls pritaiko iškart, dar prieš ciklą, todėl jo update() ten grąžina false — pajudėjimą praneša tik įvykis
    valdymas.addEventListener('change', () => { pajudejo = true; });
    drobe.parentElement.addEventListener('wheel', artintiRatuku, { capture: true, passive: false }); // anksčiau už OrbitControls
}

// Ratuko posūkis tik sukaupiamas, o ciklas jį įvykdo tolygiai per kelis kadrus: OrbitControls šoktų iškart po 5 %.
// Greitis tas pats kaip OrbitControls (100 px — 5 %). ctrlKey — suspaudimas jutikline plokšte (maži skaičiai) arba Ctrl ir ratukas.
function artintiRatuku(e) {
    if (e.target !== drobe || !valdymas.enabled) return;
    e.preventDefault();
    e.stopPropagation();
    const px = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
    artinimas -= (e.ctrlKey ? THREE.MathUtils.clamp(px * 10, -100, 100) : px) * 0.01 * Math.log(0.95);
}

function taikytiSviesa() {
    scena.environmentIntensity = sviesa.aplinka;
    saule.intensity = sviesa.saule;
    saule.shadow.radius = sviesa.spindulys;
    grindys.material.opacity = sviesa.seselis;
    uzpildas = new THREE.DirectionalLight(0xeef1f6, sviesa.uzpildas);
    scena.add(uzpildas);
}

// Medžiagos: audinys — viena spalva (paletės arba neutrali); kojelės ir MUTO staliukai — nuo audinio nepriklauso.
// GLB dalies pavadinimas pasako medžiagą: „kojos“, „mediena“, „tamsi_mediena“; visos kitos (ir LAZY) — audinys.
const KITOS_MEDZIAGOS = {
    kojos: { color: 0x1d1c1b, roughness: 0.6, metalness: 0 },
    mediena: { color: 0xb5966d, roughness: 0.62, metalness: 0 }, // natūralus ąžuolas (pagal IWC nuotraukas)
    tamsi_mediena: { color: 0x2f2c2a, roughness: 0.5, metalness: 0 }, // STONE B2 ir D2 porankių viršus (IWC nuotraukose beveik juodas)
};
// DIZY kojelės — šviesus ąžuolas (ir nepasirinkus) arba juodos (funkcijos.js dizyKojos — saugoma su deriniu). MUTO staliukai — visada ąžuolas.
const dizyKojuPasirinkimas = () => (typeof window.dizyKojos === 'function' ? window.dizyKojos() : 'sviesios');
const medziagos = new Map();
function medziaga(kas) {
    if (kas === 'dizy_kojos') kas = dizyKojuPasirinkimas() === 'juodos' ? 'kojos' : 'mediena';
    const spalva = kas === 'audinys' ? audinioSpalva().spalva : null;
    const raktas = spalva ? 'audinys:' + spalva.getHexString() : kas;
    if (!medziagos.has(raktas)) {
        medziagos.set(raktas, new THREE.MeshStandardMaterial(spalva ? { color: spalva, roughness: 0.92, metalness: 0 } : KITOS_MEDZIAGOS[kas]));
    }
    return medziagos.get(raktas);
}

function perdazyti() {
    if (sofa) sofa.traverse((o) => { if (o.isMesh) o.material = medziaga(o.userData.kas); });
    perpiesti = 2;
}

function dydis() {
    if (!renderer || !langas.classList.contains('atvira')) return;
    const v = langas.querySelector('.p3d-vieta');
    const W = Math.max(1, v.clientWidth), H = Math.max(1, v.clientHeight);
    // Vaizdas iš 📷 — lygiai toks kadras kaip tikroviškame vaizde (1600 × 1000); laisvai sukant — visas langas
    const w = kambarioVaizdas ? Math.max(1, Math.floor(Math.min(W, H * SANTYKIS))) : W, h = kambarioVaizdas ? Math.max(1, Math.round(w / SANTYKIS)) : H;
    Object.assign(drobe.style, kambarioVaizdas ? { width: w + 'px', height: h + 'px', margin: `${Math.floor((H - h) / 2)}px ${Math.floor((W - w) / 2)}px` } : { width: '', height: '', margin: '' });
    renderer.setSize(w, h, false);
    kamera.aspect = w / h;
    kamera.updateProjectionMatrix();
    if (pasiulymoSpalva !== null) kadruotiPasiulyme(w, h);
    perpiesti = 2;
}

// Piešiama tik kai baldas sukamas ar kas nors pasikeitė — ramybėje 3D langas kompiuterio ir telefono neapkrauna.
function ciklas() {
    if (!veikia) return;
    requestAnimationFrame(ciklas);
    if (kambarioVaizdas) artinimas = 0; // iš 📷 žiūrima nejudant
    else if (artinimas) {
        const dalis = Math.abs(artinimas) < 0.001 ? artinimas : artinimas * 0.2;
        artinimas -= dalis;
        valdymas.dollyIn(Math.exp(dalis)); // kartu atlieka ir update()
    } else valdymas.update();
    if (!pajudejo && perpiesti <= 0) return;
    pajudejo = false;
    if (perpiesti > 0) perpiesti--;
    renderer.render(scena, kamera);
}

// ---------- Modeliai ----------
let kroviklis = null;
const modeliai = new Map(); // failas → Promise<[{ geo, kas }]> — modelio dalys pagal medžiagą
function modelioDalys(failas) {
    if (!kroviklis) {
        const draco = new DRACOLoader();
        draco.setDecoderPath('vendor/three/examples/jsm/libs/draco/gltf/');
        kroviklis = new GLTFLoader();
        kroviklis.setDRACOLoader(draco);
    }
    if (!modeliai.has(failas)) {
        modeliai.set(failas, kroviklis.loadAsync(MODELIU_KELIAS + failas).then((g) => {
            const dalys = [];
            g.scene.traverse((o) => { if (o.isMesh) dalys.push({ geo: o.geometry, kas: KITOS_MEDZIAGOS[o.name] ? o.name : 'audinys' }); });
            if (!dalys.length) throw new Error('modelyje nėra geometrijos: ' + failas);
            return dalys;
        }).catch((e) => { modeliai.delete(failas); throw e; }));
    }
    return modeliai.get(failas);
}

function mastelis() {
    try { return scale; } catch (e) { return 1.5; } // funkcijos.js: px per cm
}

// Dabar darbo lauke esantys moduliai (cm): centras, pasukimas, kolekcija, id
function lauko_moduliai() {
    const s = mastelis();
    return Array.from(document.querySelectorAll('#canvas-area .canvas-module')).map((el) => {
        const l = parseFloat(el.style.left) || 0, t = parseFloat(el.style.top) || 0;
        const w = parseFloat(el.style.width) || 0, h = parseFloat(el.style.height) || 0;
        const m = {
            c: el.dataset.collection, id: el.dataset.id, vardas: el.dataset.name || el.dataset.id,
            cx: (l + w / 2) / s, cy: (t + h / 2) / s, kampas: parseFloat(el.dataset.angle) || 0,
        };
        if (el.dataset.isExpanded === 'true') suskleisti(m);
        return m;
    });
}

// Miegama dalis (CORE, DREAM, HOLA, MINT): 2D plane išskleistas modulis ilgesnis, o 3D modelis yra tik suskleistas — todėl imamas
// suskleisto modulio centras (atvirkščiai negu funkcijos.js toggleExpand), kad atlošas liktų savo vietoje.
function suskleisti(m) {
    let b = null;
    try { b = furnitureModels[m.c]?.find((x) => x.id === m.id); } catch (e) { /* be funkcijos.js */ }
    if (!b || !b.expandable) return;
    const dw = (b.expW - b.w) / 2, dh = (b.expH - b.h) / 2, k = THREE.MathUtils.degToRad(m.kampas);
    m.cx -= dw * Math.cos(k) - dh * Math.sin(k);
    m.cy -= dw * Math.sin(k) + dh * Math.cos(k);
    m.isskleistas = true;
}
const yraIsskleistu = () => lauko_moduliai().some((m) => m.isskleistas);

// Išdėstymo „parašas": tas pats raktas — tas pats baldas toje pačioje vietoje.
function isdestymoRaktas(moduliai) {
    return moduliai.map((m) => [m.c, m.id, m.cx.toFixed(1), m.cy.toFixed(1), m.kampas].join(':')).sort().join('|');
}

function pasirinktosPagalves() {
    try { return typeof window.pagalviuBusena === 'function' ? window.pagalviuBusena() : []; } catch (e) { return []; }
}

// Pasirinktos (meniu) pagalvėlės 3D vaizde nerodomos. LAZY jos perkamos atskirai (PAGALVES_ATSKIRAI, duomenys.js) —
// „Pagalvėlės“; CLOUD ir kt. su moduliais esančios pagalvėlės vaizde yra, nerodomos tik meniu pasirinktos — „Papildomos pagalvėlės“.
function papildomosPagalves(pagalves) {
    return pagalves.length > 0 && typeof PAGALVES_ATSKIRAI !== 'undefined' && !pagalves.some((p) => PAGALVES_ATSKIRAI.includes(p.c));
}
const pagalviuZodis = (pagalves) => (papildomosPagalves(pagalves) ? 'Papildomos pagalvėlės' : 'Pagalvėlės');

function vaizdoUzrasas(pagalves) {
    const miegama = yraIsskleistu() ? ' · miegama dalis suskleista' : '';
    if (!audinioSpalva().neutrali) return (pagalves.length ? pagalviuZodis(pagalves) + ' vaizde nerodomos · atspalvis orientacinis' : 'Atspalvis orientacinis') + miegama;
    return (pagalves.length ? pagalviuZodis(pagalves) + ' vaizde nerodomos · audinio spalva neutrali' : 'Audinio spalva vaizde neutrali') + miegama;
}

// Scena su baldu (ir be atidaryto lango — pasiūlymo vaizdui). Tą patį išdėstymą iš naujo nesurenka.
async function paruostiSofa(moduliai) {
    kurtiLanga();
    kurtiScena();
    const raktas = isdestymoRaktas(moduliai);
    if (sofa && sofa.userData.raktas === raktas) { perdazyti(); return; } // spalva galėjo pasikeisti
    if (sofa) { scena.remove(sofa); sofa = null; }
    const nauja = await surinkti(moduliai);
    nauja.userData.raktas = raktas;
    sofa = nauja;
    scena.add(sofa);
    perpiesti = 2;
}

async function surinkti(moduliai) {
    const grupe = new THREE.Group();
    const darbai = moduliai.map(async (m) => {
        const info = MODELIAI[m.c]?.[m.id];
        const dalys = await modelioDalys(info.failas);
        const modulis = new THREE.Group();
        modulis.userData.failas = info.failas;
        if (info.veidrodis) modulis.scale.x = -1;
        for (const { geo, kas } of dalys) {
            const dalis = m.c === 'dizy' && kas === 'mediena' ? 'dizy_kojos' : kas;
            const mesh = new THREE.Mesh(geo, medziaga(dalis));
            mesh.userData.kas = dalis;
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            modulis.add(mesh);
        }
        const vieta = new THREE.Group();
        vieta.add(modulis);
        // 2D: x į dešinę, y žemyn (cm) → 3D: X į dešinę, Z į priekį (m). CSS rotate (pagal laikrodžio rodyklę) → -kampas apie Y.
        vieta.position.set(m.cx / 100, 0, m.cy / 100);
        vieta.rotation.y = -THREE.MathUtils.degToRad(m.kampas);
        grupe.add(vieta);
    });
    await Promise.all(darbai);
    // Visas baldas — į vidurį, ant grindų
    const box = new THREE.Box3().setFromObject(grupe);
    const c = box.getCenter(new THREE.Vector3());
    grupe.position.set(-c.x, -box.min.y, -c.z);
    // Kur baldo priekis: modulių su atlošu (LAZY OP, kitų kolekcijų sėdimų) priekių vidurkis (nepasuktas atlošas žiūri į +Z,
    // t. y. į 2D plano apačią).
    let fx = 0, fz = 0;
    moduliai.filter((m) => MODELIAI[m.c]?.[m.id]?.atlosas).forEach((m) => {
        const k = THREE.MathUtils.degToRad(m.kampas);
        fx += -Math.sin(k); fz += Math.cos(k);
    });
    grupe.userData.priekioKampas = (Math.abs(fx) + Math.abs(fz) > 0.01) ? Math.atan2(fx, fz) : 0;
    return grupe;
}

// Kamerą `kam` pastato kryptimi `kryptis` nuo `taikinys` taip, kad visi 8 baldo dėžės kampai tilptų kadre
// (paraštės ~10 %; apgaubianti sfera plačiai sofai per didelė). Grąžina atstumą.
function pritaikytiAtstuma(kam, taikinys, kryptis) {
    const box = new THREE.Box3().setFromObject(sofa);
    const kampai = [];
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) kampai.push(new THREE.Vector3(x, y, z));
    kam.clearViewOffset(); // poslinkis — tik vaizdui iš 📷
    const telpa = (d) => {
        kam.position.copy(taikinys).addScaledVector(kryptis, d);
        kam.lookAt(taikinys);
        kam.updateMatrixWorld();
        return kampai.every((k) => { const p = k.clone().project(kam); return Math.abs(p.x) <= 0.86 && Math.abs(p.y) <= 0.8 && p.z < 1; });
    };
    let mazai = 0.3, daug = 40;
    for (let i = 0; i < 30; i++) { const vid = (mazai + daug) / 2; if (telpa(vid)) daug = vid; else mazai = vid; }
    telpa(daug);
    return daug;
}

// Numatytas kadras: šiek tiek iš viršaus ir iš priekio (truputį iš kairės). Grąžina taikinį ir kryptį.
function numatytasKadras() {
    const box = new THREE.Box3().setFromObject(sofa);
    const c = box.getCenter(new THREE.Vector3());
    const taikinys = new THREE.Vector3(c.x, Math.min(0.25, c.y), c.z);
    const az = (sofa.userData.priekioKampas || 0) + THREE.MathUtils.degToRad(-22), pak = THREE.MathUtils.degToRad(26);
    const kryptis = new THREE.Vector3(Math.cos(pak) * Math.sin(az), Math.sin(pak), Math.cos(pak) * Math.cos(az));
    // Šviesa sukasi kartu su baldo priekiu — šešėliai ir vaizdas vienodi, kad ir kaip baldas pasuktas 2D plane.
    const asis = new THREE.Vector3(0, 1, 0), priekis = sofa.userData.priekioKampas || 0;
    saule.position.set(...sviesa.vieta).applyAxisAngle(asis, priekis);
    if (uzpildas && sviesa.uzpildoVieta) uzpildas.position.set(...sviesa.uzpildoVieta).applyAxisAngle(asis, priekis);
    return { taikinys, kryptis };
}

// Kamera: visas baldas kadre, numatytu kampu
function ikadruoti() {
    const { taikinys, kryptis } = numatytasKadras();
    const atstumas = pritaikytiAtstuma(kamera, taikinys, kryptis);
    artinimas = 0;
    valdymas.target.copy(taikinys);
    valdymas.maxDistance = Math.max(4, atstumas * 2.5);
    valdymas.update();
}

// ---------- Atidarymas / uždarymas ----------
async function atidaryti3D() {
    kurtiLanga();
    langas.classList.add('atvira');
    const saugoti = langas.querySelector('.p3d-saugoti');
    saugoti.disabled = true;
    saugoti.title = '';
    pastabos([]);
    sleptiRezultata();
    rodytiTikroviskaMygtuka(false);
    rodytiQr(false);
    atidarytoRaktas = '';
    const visi = lauko_moduliai();
    const kojos = langas.querySelector('.p3d-kojos');
    kojos.querySelector('select').value = typeof dizyKojosPasirinktos === 'function' ? dizyKojosPasirinktos() : '';
    kojos.style.display = visi.some((m) => m.c === 'dizy') ? '' : 'none'; // ir klientui: juodų ir šviesių kaina vienoda (Ramūnas, 2026-12-14)
    const su3d = visi.filter((m) => MODELIAI[m.c]?.[m.id]);
    const be3d = visi.filter((m) => !MODELIAI[m.c]?.[m.id]);
    if (!su3d.length) {
        const kolekcijos = [...new Set(be3d.map((m) => m.c))]; // visa kolekcija be 3D (BALMY) — trumpas pranešimas
        busena(!visi.length ? 'Darbo lauke nėra modulių. Sudėliokite baldą ir spauskite „3D“.'
            : kolekcijos.length === 1 && !MODELIAI[kolekcijos[0]] ? String(kolekcijos[0]).toUpperCase() + ' kolekcijos 3D vaizdo dar nėra.'
            : 'Šie moduliai 3D vaizdo dar neturi: ' + [...new Set(be3d.map((m) => m.vardas))].join(', ') + '.');
        return;
    }
    if (kraunama) return;
    kraunama = true;
    busena('Kraunamas 3D vaizdas…');
    try {
        kurtiScena();
        dydis();
        await paruostiSofa(su3d);
        ikadruoti();
        atidarytoRaktas = isdestymoRaktas(visi);
        busena('');
        rodytiQr(true);
        const p = [];
        // Trūksta modulio → baldas atrodytų kitokios formos: tokio vaizdo neleidžiame išsaugoti (pasiūlymui netinka).
        if (be3d.length) p.push({ tekstas: 'Šiame 3D vaizde nerodoma: ' + [...new Set(be3d.map((m) => m.vardas))].join(', ') + '. Todėl vaizdo išsaugoti negalima — jis rodytų kitokį baldą.', svarbi: true });
        const pagalves = pasirinktosPagalves();
        if (pagalves.length) p.push({ tekstas: 'Pasirinktos ' + pagalviuZodis(pagalves).toLowerCase() + ' šiame 3D vaizde nerodomos.', svarbi: true });
        if (visi.some((m) => m.isskleistas)) p.push({ tekstas: 'Miegama dalis 3D vaizde parodyta suskleista.', svarbi: true });
        p.push({ tekstas: audinioSpalva().neutrali
            ? 'Audinys parodytas neutralia spalva, tikra spalva gali skirtis.'
            : 'Atspalvis orientacinis' + (window.HOUMY_KLIENTO_REZIMAS ? '' : ' — pagal paletėje pasirinktą spalvą') + '; tikro audinio spalva gali skirtis.' });
        langoPastabos = p;
        atnaujintiKambarioVaizda(); // kartu parodo ir pastabas
        vaizdoPrierasas = vaizdoUzrasas(pagalves);
        saugoti.disabled = be3d.length > 0;
        saugoti.title = be3d.length ? 'Ne visi moduliai turi 3D — vaizdas rodytų kitokį baldą' : '';
        rodytiTikroviskaMygtuka(true, be3d.length === 0); // tik pardavėjo kompiuteryje, kai veikia įrankis su Blender'iu
        if (!veikia) { veikia = true; ciklas(); }
    } catch (e) {
        console.error('3D peržiūra:', e);
        busena('Nepavyko įkelti 3D vaizdo. Patikrinkite interneto ryšį, uždarykite šį langą ir bandykite dar kartą.');
    } finally {
        kraunama = false;
    }
}

function uzdaryti3D() {
    if (!langas) return;
    // Įsimenamas kampas pasiūlymo 3D lapui (tik jei baldas buvo sėkmingai parodytas)
    if (atidarytoRaktas && sofa && kamera && valdymas) {
        const vieta = laisvaKamera ? laisvaKamera.pozicija : kamera.position; // vaizdas iš 📷 — ne pasuktas kampas
        paskutinisKampas = { raktas: atidarytoRaktas, kryptis: vieta.clone().sub(valdymas.target).normalize() };
        try { localStorage.setItem(KAMPO_RAKTAS, JSON.stringify({ raktas: paskutinisKampas.raktas, kryptis: paskutinisKampas.kryptis.toArray() })); } catch (e) { }
    }
    sleptiRezultata();
    langas.classList.remove('atvira');
    veikia = false;
    if (kambarioVaizdas) atnaujintiKambarioVaizda(); // kambarys iš scenos pašalinamas — greitasis PDF vaizdas lieka be jo
}

// ---------- Kliento pasiūlymo puslapis (?proposal=, firebase-init.js) ----------
// 3D rodomas ten pat, kur 2D brėžinys: tik sukamas baldas, be juostos, mygtukų ir kojelių keitimo; kampas naršyklėje neįsimenamas.
// Krovimo, klaidos ir pastabų užrašus rodo pats puslapis. Nepavykus — meta klaidą, kviesti galima dar kartą.
// V2.08: visi — moduliai iš nuorodos (3d.html; tie patys laukai kaip lauko_moduliai, miegama dalis jau suskleista); nenurodyti — iš darbo lauko.
async function paruostiPasiulymo3D(vieta, spalva, visi = lauko_moduliai()) {
    pasiulymoSpalva = String(spalva || '');
    if (!langas) {
        kurtiLanga();
        langas.classList.add('pasiulyme');
        langas.removeAttribute('aria-modal');
        langas.setAttribute('role', 'group');
        langas.setAttribute('aria-label', 'Baldo 3D vaizdas');
        vieta.appendChild(langas);
    }
    try { await paruostiSofa(visi); } catch (e) {
        if (!renderer && drobe) drobe.remove(); // WebGL nepavyko — kitas bandymas sukuria naują drobę
        throw e;
    }
    const pagalves = pasirinktosPagalves();
    return [audinioSpalva().neutrali ? 'Baldas parodytas neutralia spalva.' : 'Audinio atspalvis orientacinis.',
        pagalves.length ? pagalviuZodis(pagalves) + ' nerodomos.' : '',
        visi.some((m) => m.isskleistas) ? 'Miegama dalis parodyta suskleista.' : ''].filter(Boolean);
}

// V2.08: 3d.html mygtukai „+" (1), „−" (-1) ir „↺"
function artintiPasiulymo3D(kryptis) { artinimas -= kryptis * 0.25; }
function atkurtiPasiulymo3D() { if (sofa) ikadruoti(); }

let kadroDydis = null; // { w, h } — kokiam dydžiui pritaikytas atstumas; null — dar nerodyta
function rodytiPasiulymo3D(rodyti) {
    langas.classList.toggle('atvira', rodyti);
    if (!rodyti) { veikia = false; return; }
    dydis();
    if (!veikia) { veikia = true; ciklas(); }
}

// Pasikeitus dydžiui (pasuktas telefonas, kitas naršyklės langas) visas baldas vėl telpa, kampas lieka. Nedidelis aukščio pokytis
// nesvarbus: telefone jį keičia ir pasislepianti adreso juosta — tada priartinimo neliečiame.
function kadruotiPasiulyme(w, h) {
    if (!sofa || (kadroDydis && w === kadroDydis.w && Math.abs(h - kadroDydis.h) < kadroDydis.h * 0.2)) return;
    if (!kadroDydis) ikadruoti();
    else {
        const kryptis = kamera.position.clone().sub(valdymas.target).normalize();
        artinimas = 0;
        valdymas.maxDistance = Math.max(4, pritaikytiAtstuma(kamera, valdymas.target, kryptis) * 2.5);
        valdymas.update();
    }
    kadroDydis = { w, h };
}

// Vaizdas: visada gulsčias 1600 × 1000 (pasiūlymui), duota kryptimi, visas baldas kadre (priartinimas
// nepaisomas) — ir telefone, ir kompiuteryje vienodas. Apačioje — užrašas (lieka, net jei paveikslėlis
// keliauja be 3D lango pastabų). Grąžina paprastą drobę. fonas — kita fono spalva (PDF vaizdui), kitaip kaip 3D lange.
// taikinys null — tiksliai taip, kaip dabar stovi kamera (3D lange rodomas vaizdas iš 📷).
const VAIZDO_PLOTIS = 1600, VAIZDO_AUKSTIS = 1000;
// PDF lape 3D vaizdų fonas baltas (2026-12-11, Ramūnas): be pilko stačiakampio, sofai atramą duoda šešėlis.
// 3D langas ekrane ir „Išsaugoti vaizdą“ — pilkšvas #f3f2ef, kaip buvo. Apšvietimas ir šešėlis nuo fono nepriklauso.
const PASIULYMO_FONAS = '#ffffff';
function piestiVaizda(taikinys, kryptis, uzrasas, fonas) {
    const senasFonas = scena.background;
    if (fonas) scena.background = new THREE.Color(fonas);
    const senas = renderer.getPixelRatio();
    const senasDydis = renderer.getSize(new THREE.Vector2());
    const kam = kamera.clone();
    kam.aspect = VAIZDO_PLOTIS / VAIZDO_AUKSTIS;
    kam.updateProjectionMatrix();
    if (taikinys) pritaikytiAtstuma(kam, taikinys, kryptis);
    renderer.setPixelRatio(1);
    renderer.setSize(VAIZDO_PLOTIS, VAIZDO_AUKSTIS, false);
    renderer.render(scena, kam);
    scena.background = senasFonas;
    // Vaizdą tuoj pat (tame pačiame žingsnyje, kol WebGL buferis neišvalytas) perkeliame į paprastą drobę.
    const galutine = document.createElement('canvas');
    galutine.width = VAIZDO_PLOTIS; galutine.height = VAIZDO_AUKSTIS;
    const ctx = galutine.getContext('2d');
    ctx.drawImage(drobe, 0, 0, VAIZDO_PLOTIS, VAIZDO_AUKSTIS);
    uzrasyti(ctx, uzrasas, !taikinys);
    renderer.setPixelRatio(senas);
    renderer.setSize(senasDydis.x, senasDydis.y, false);
    perpiesti = 2; // ekrano drobė išvalyta — atidarytas 3D langas turi persipiešti
    return galutine;
}

// Užrašas vaizdo apačioje (tas pats greitajam ir tikroviškam vaizdui)
function uzrasyti(ctx, uzrasas, antVaizdo = false) { // antVaizdo — kambaryje: po užrašu šviesi juostelė, kad būtų įskaitomas
    if (!uzrasas) return;
    const srifta = (getComputedStyle(document.body).fontFamily || '').trim() || 'sans-serif';
    ctx.font = `24px ${srifta}`;
    if (antVaizdo) {
        ctx.fillStyle = 'rgba(255,255,255,0.82)';
        ctx.fillRect(20, VAIZDO_AUKSTIS - 64, ctx.measureText(uzrasas).width + 32, 44);
    }
    ctx.fillStyle = antVaizdo ? '#4a4640' : '#6f6a63';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(uzrasas, 36, VAIZDO_AUKSTIS - 32);
}

// „Išsaugoti vaizdą": tuo kampu, kuriuo baldas dabar pasuktas 3D lange.
function issaugotiVaizda() {
    if (!renderer || !sofa || langas.querySelector('.p3d-saugoti').disabled) return;
    const kryptis = kamera.position.clone().sub(valdymas.target).normalize();
    const galutine = kambarioVaizdas ? piestiVaizda(null, null, vaizdoPrierasas) : piestiVaizda(valdymas.target.clone(), kryptis, vaizdoPrierasas);
    galutine.toBlob((blob) => {
        if (!blob) { alert('Nepavyko išsaugoti vaizdo.'); return; }
        const d = new Date();
        const data = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `HOUMY-3D-${data}.png`;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    }, 'image/png');
}

// ---------- Pasiūlymo 3D lapas ----------
// Ar galima pridėti 3D vaizdą: visi darbo lauko moduliai turi turėti 3D (kitaip vaizdas rodytų kitokį baldą).
function ar3DGalimas() {
    const visi = lauko_moduliai();
    if (!visi.length) return { galima: false, priezastis: 'Darbo lauke nėra modulių.' };
    const be3d = visi.filter((m) => !MODELIAI[m.c]?.[m.id]);
    if (be3d.length) {
        return { galima: false, priezastis: 'Ne visi moduliai turi 3D (' + [...new Set(be3d.map((m) => m.vardas))].join(', ') + ').' };
    }
    return { galima: true, priezastis: '' };
}

// 3D vaizdas pasiūlymo antram lapui (be lango atidarymo). Kampas — kaip paskutinį kartą pasukta 3D lange,
// jei planas nuo to laiko nepakeistas; kitaip — numatytas, iš priekio. Grąžina { vaizdas (JPEG), pagalves,
// kampasIsLango } arba { klaida }. Nepavykus įkelti modelių — meta klaidą (ją sugauna funkcijos.js).
async function pasiulymoVaizdas3D() {
    const g = ar3DGalimas();
    if (!g.galima) return { klaida: g.priezastis };
    const visi = lauko_moduliai();
    await paruostiSofa(visi);
    const { taikinys, kryptis, isLango } = pasiulymoKadras(visi);
    const pagalves = pasirinktosPagalves();
    const d = piestiVaizda(taikinys, kryptis, vaizdoUzrasas(pagalves), PASIULYMO_FONAS);
    return { vaizdas: d.toDataURL('image/jpeg', 0.92), pagalves: pagalves.length > 0, papildomosPagalves: papildomosPagalves(pagalves), kampasIsLango: isLango, neutrali: audinioSpalva().neutrali, suskleista: yraIsskleistu() };
}

// Pasiūlymo kadras: kampas — kaip paskutinį kartą pasukta 3D lange, jei planas nuo to laiko nepakeistas; kitaip —
// numatytas, iš priekio. Tas pats greitajam ir tikroviškam (Blender) vaizdui.
function pasiulymoKadras(visi) {
    const { taikinys, kryptis } = numatytasKadras();
    const isLango = !!(paskutinisKampas && paskutinisKampas.raktas === isdestymoRaktas(visi));
    return { taikinys, kryptis: isLango ? paskutinisKampas.kryptis.clone() : kryptis, isLango };
}

// ---------- Tikroviškas vaizdas (F2): Blender'is pardavėjo kompiuteryje ----------
// Scena Blender'iui: tie patys moduliai (failas, vieta, pasukimas, veidrodis), kadras, šviesos kryptis ir spalva,
// kaip greitajame pasiūlymo vaizde. Vietinis serveris (irankiai/vietinis-serveris.mjs) ją perduoda Blender'iui.
// audinys — turimos audinio tekstūros id (pvz. 'cini-01', DESO — 'puente-09') arba null (tada — viena spalva, kaip iki šiol).
// kambarys — kambarioScena() arba null (baltas fonas). kameraPlane — 📷 iš kambarioPlanas(): tada kadras tiksliai iš jos.
function blenderScena(taikinys, kryptis, audinys = null, kambarys3D = null, kameraPlane = null) {
    const kam = kamera.clone();
    kam.aspect = VAIZDO_PLOTIS / VAIZDO_AUKSTIS;
    if (kameraPlane) {
        kam.fov = kameraPlane.fov;
        kam.position.copy(kameraPlane.pozicija);
        taikinys = kameraPlane.taikinys;
    } else {
        if (laisvaKamera) kam.fov = laisvaKamera.fov;
        kam.updateProjectionMatrix();
        pritaikytiAtstuma(kam, taikinys, kryptis);
    }
    sofa.updateMatrixWorld(true);
    const moduliai = [];
    sofa.traverse((o) => { if (o.userData.failas) moduliai.push({ failas: o.userData.failas, matrica: o.matrixWorld.toArray() }); });
    const { spalva, neutrali } = audinioSpalva();
    return {
        moduliai,
        kamera: { pozicija: kam.position.toArray(), taikinys: taikinys.toArray(), fov: kam.fov, plotis: VAIZDO_PLOTIS, aukstis: VAIZDO_AUKSTIS, ...(kameraPlane?.shift ? { shift: kameraPlane.shift } : {}) },
        saule: saule.position.toArray(), uzpildas: uzpildas ? uzpildas.position.toArray() : null,
        sviesa: { aplinka: sviesa.aplinka, saule: sviesa.saule, uzpildas: sviesa.uzpildas },
        spalva: [spalva.r, spalva.g, spalva.b], neutrali, audinys, kambarys: kambarys3D,
        dizyKojos: dizyKojuPasirinkimas(),
        uzrasas: vaizdoUzrasas(pasirinktosPagalves()),
    };
}

// ---------- Tikroviško vaizdo aplinka: kambarys arba baltas fonas ----------
// Pasirinkimas bendras PDF langui ir 3D langui, įsimenamas šiame kompiuteryje. Pradinis — kambarys (Ramūnas, 2026-12-13).
// Tik tikroviškam vaizdui pardavėjo įrankyje: svetainėje kambario nėra ir greitasis 3D nesikeičia.
const APLINKOS_RAKTAS = 'houmyTikroviskoAplinka';
function tikroviskoAplinka(nauja) {
    if (nauja === 'kambarys' || nauja === 'baltas') try { localStorage.setItem(APLINKOS_RAKTAS, nauja); } catch (e) { }
    let v = nauja;
    if (!v) try { v = localStorage.getItem(APLINKOS_RAKTAS); } catch (e) { }
    return v === 'baltas' ? 'baltas' : 'kambarys';
}

// „Mano kambarys“ (2D, funkcijos.js: kambarys = { w, h, x, y } cm) arba null
function ivestasKambarys() {
    try { return kambarys && kambarys.w > 0 && kambarys.h > 0 ? kambarys : null; } catch (e) { return null; }
}
// Ar baldas telpa — ta pati 2D patikra, kuri rašoma po brėžiniu, kad PDF langas, vaizdas ir brėžinys sakytų tą patį
const telpaKambaryje = () => !/netelpa/.test(kambarioInfoEilutes().join(' '));

// Kambarys Blender'iui (irankiai/blender_kambarys.py). Jei įvesti „Mano kambarys“ matmenys ir baldas telpa — sienos pagal juos,
// ten pat, kur 2D plane; kitaip — standartinis kambarys pagal baldo dydį. Kampas: jei 3D lange baldas nepasuktas — akių
// aukščio interjero kampas, jei pasuktas — tiksliai taip, kaip pasukta. Grąžina { scena, matmenys: '400 × 300 cm' | '', netelpa }.
function kambarioScena(kryptis) {
    const visi = lauko_moduliai();
    const pagrindinis = visi.find((m) => MODELIAI[m.c]?.[m.id]?.atlosas) || visi[0];
    const k = ivestasKambarys();
    let sienos = null, netelpa = false;
    if (k) {
        const p = sofa.position; // 3D modelis gali būti keliais cm didesnis už 2D — tada skriptas sieną patraukia
        if (telpaKambaryje()) sienos = [k.x / 100 + p.x, k.y / 100 + p.z, (k.x + k.w) / 100 + p.x, (k.y + k.h) / 100 + p.z];
        else netelpa = true;
    }
    const apdaila = apdailaScenai();
    return {
        scena: {
            priekis: sofa.userData.priekioKampas || 0,
            posukis: THREE.MathUtils.degToRad((((pagrindinis ? pagrindinis.kampas : 0) % 90) + 90) % 90),
            sienos, numatyta: kryptis.clone().normalize().dot(numatytasKadras().kryptis) > 0.9999,
            ...(apdaila ? { apdaila } : {}),
        },
        matmenys: sienos ? k.w + ' × ' + k.h + ' cm' : '', netelpa,
    };
}
// Ką skaičiuoti: po vaizdą iš kiekvienos 📷 (nr — tik iš tos), o be kamerų — vienas, kaip iki šiol. Grąžina { kb, scenos }.
function tikroviskosScenos(taikinys, kryptis, audinys, nr = null) {
    const id = audinys ? audinys.id : null;
    if (!kamerosNaudojamos()) {
        const kb = tikroviskoAplinka() === 'kambarys' ? kambarioScena(kryptis) : null;
        return { kb, scenos: [blenderScena(taikinys, kryptis, id, kb ? kb.scena : null)] };
    }
    const { kameros, praplesta, ...planas } = kambarioPlanas(), k = ivestasKambarys(), apdaila = apdailaScenai();
    const imama = nr === null ? pdfKameros() : [nr];
    const blogos = imama.filter((i) => kameros[i].antBaldo).map((i) => i + 1);
    if (blogos.length) throw new Error((kameros.length > 1 ? blogos.join(', ') + ' kamera' : 'kamera') + ' 2D plane stovi ant baldo — patraukite ją');
    const scenos = imama.map((i) => blenderScena(null, null, id, {
        priekis: sofa.userData.priekioKampas || 0, posukis: 0, sienos: null, numatyta: false,
        planas: { ...planas, uzuolaidos: uzuolaidosKamerai({ ...planas, kameros }, i) }, ...(apdaila ? { apdaila } : {}),
    }, kameros[i]));
    return { kb: { matmenys: k.w + ' × ' + k.h + ' cm', netelpa: false, kameros: scenos.length }, scenos };
}
// Ką apie kambarį pasakyti pardavėjui (ruošiant ir rezultate)
const kambarioTekstas = (kb) => (!kb ? 'baltas fonas' : kb.matmenys ? 'kambarys ' + kb.matmenys + (kb.kameros > 1 ? `, ${kb.kameros} vaizdai iš 📷` : kb.kameros ? ', vaizdas iš 📷' : '')
    : kb.netelpa ? 'standartinis kambarys (į įvestą kambarį baldas netelpa)' : 'standartinis kambarys');

// ---------- Kambarys pagal 2D planą: kameros, langai, durys, paveikslas (tik pardavėjo įrankyje) ----------
// Pardavėjas 2D plane pastato 📷 — ji pati žiūri į baldą ir parenka matymo kampą. Su pirma kamera plane atsiranda ir langas bei
// HOUMY paveikslas: jie pririšti prie sienų ir nuo kameros nebepriklauso. Iš plano viską vieną kartą apskaičiuoja kambarioPlanas();
// tuos pačius skaičius gauna greita peržiūra (kurtiKambari3D) ir Blender'is (irankiai/blender_kambarys.py is_plano), todėl vaizdai sutampa.
// Duomenys (interjeras, cm nuo kambario kampo) — funkcijos.js. Kamerų nėra — viskas lieka kaip iki tol (automatinis kambarys).
const LUBOS = 2.75, KAMPAS_MIN = 40, KAMPAS_MAX = 58, KAMERA_NUO_SIENOS = 30, KAMERU_DAUGIAUSIA = 3;
const SANTYKIS = VAIZDO_PLOTIS / VAIZDO_AUKSTIS;
// Kamera stovi 1,3 m aukštyje ir žiūri horizontaliai, todėl sienos, durys ir langai vaizde tiesūs (Ramūnas, 2026-12-24); baldas į kadrą
// įkeliamas poslinkiu (shift — kadro aukščio dalimis, kaip Blender'yje; neigiamas — žemyn), kaip interjero fotografo objektyvu.
// Poslinkį supranta tik 4 lygio įrankis (irankiai/atnaujinimas.mjs LYGIS). Senesniame, taip pat kai šitaip baldas netelpa arba poslinkis
// per didelis (artimiausias modulis atrodytų ištemptas) — kaip iki V2.16: 1,6 m aukštyje, pakreipta žemyn. Ribos kiek didesnės nei
// patvirtintuose vaizduose (0,51 ir 0,83): POSLINKIS_MAX — kadro aukščio dalimis, KRASTAS_MAX — kiek žemiau horizonto kadro apačia (tangentas, ~42°).
const KAMEROS_AUKSTIS = 1.3, PAKREIPTOS_AUKSTIS = 1.6, POSLINKIS_MAX = 0.55, KRASTAS_MAX = 0.9, TIESIOS_LYGIS = 4;
const ISORE = { v: [0, -1], d: [1, 0], a: [0, 1], k: [-1, 0] }; // sienos: viršuje, dešinėje, apačioje, kairėje (plane y — žemyn)
const ANGOS = { l: { vardas: 'Langas', w: 240 }, d: { vardas: 'Durys', w: 90 }, p: { vardas: 'HOUMY paveikslas', w: 130 } };
// Apdaila: pavadinimas ir spalvos (tiesinė skalė); '' — kaip buvo iki šiol. Spalvas Blender'is gauna kartu su scena.
const GRINDYS = {
    '': { vardas: 'Ąžuolas', rusis: 'medis', a: [0.25, 0.155, 0.085], b: [0.50, 0.35, 0.215] },
    sviesus: { vardas: 'Šviesus ąžuolas', rusis: 'medis', a: [0.44, 0.34, 0.235], b: [0.66, 0.54, 0.40] },
    riesutas: { vardas: 'Tamsus riešutas', rusis: 'medis', a: [0.075, 0.04, 0.022], b: [0.19, 0.105, 0.058] },
    betonas: { vardas: 'Betonas', rusis: 'betonas', a: [0.30, 0.295, 0.285], b: [0.36, 0.355, 0.345] },
};
const SIENOS = {
    '': { vardas: 'Smėlinės', spalva: [0.76, 0.725, 0.675] }, balta: { vardas: 'Baltos', spalva: [0.85, 0.845, 0.83] },
    pilka: { vardas: 'Pilkos', spalva: [0.47, 0.475, 0.48] }, zalsva: { vardas: 'Žalsvos', spalva: [0.36, 0.41, 0.33] },
    tamsi: { vardas: 'Tamsiai pilkos', spalva: [0.093, 0.0915, 0.0905] },
};
let interjerasIjungtas = false; // ijungtiInterjera(): vietinio serverio ir Blender skriptų versija moka kamerą
let tiesiKamera = false;        // … ir kadro poslinkį
let kameraNr = 0;               // kurios kameros vaizdas rodomas 3D lange
function interjeroDuomenys() {
    try { if (interjeras) return interjeras; } catch (e) { /* be funkcijos.js */ }
    return { kameros: [], angos: [], apdaila: {} };
}
const keistiInterjera = (kas) => nustatytiInterjera({ ...interjeroDuomenys(), ...kas }); // funkcijos.js: patikrina, įsimena, perpiešia planą
const riboti = (x, nuo, iki) => (nuo > iki ? (nuo + iki) / 2 : Math.max(nuo, Math.min(iki, x)));
const gulsciaSiena = (s) => s === 'v' || s === 'a';
const sienosIlgis = (s, k) => (gulsciaSiena(s) ? k.w : k.h);

// Daiktų vieta dabartiniame kambaryje: jei kambarys sumažintas, jie prilaikomi sienose (įsiminti duomenys nekeičiami)
const kamerosVieta = (c, k) => ({ x: riboti(c.x, KAMERA_NUO_SIENOS, k.w - KAMERA_NUO_SIENOS), y: riboti(c.y, KAMERA_NUO_SIENOS, k.h - KAMERA_NUO_SIENOS) });
function angosVieta(q, k) {
    const L = sienosIlgis(q.s, k), w = Math.min(q.w, L - 20);
    return { ...q, w, c: riboti(q.c, w / 2 + 10, L - w / 2 - 10) };
}
const dengiasi = (p, q) => p.s === q.s && Math.abs(p.c - q.c) < (p.w + q.w) / 2 + 12;
// Visi langai, durys ir paveikslas dabartiniame kambaryje. Sumažinus kambarį jie gali susidurti — vaizde lieka paveikslas ir pirmesni,
// o kitiems — netelpa: true: plane jie pažymimi, pardavėjas įspėjamas ir pats nusprendžia, ką patraukti.
function angosPlane(angos, k) {
    const visos = angos.map((q) => ({ ...angosVieta(q, k), netelpa: false })), lieka = [];
    for (const q of [...visos].sort((a, b) => (b.t === 'p') - (a.t === 'p'))) { q.netelpa = lieka.some((e) => dengiasi(e, q)); if (!q.netelpa) lieka.push(q); }
    return visos;
}
// Įspėjimas prieš ruošiant vaizdą; '' — viskas telpa
function angosBeda() {
    const k = ivestasKambarys(), blogos = k ? angosPlane(interjeroDuomenys().angos, k).filter((q) => q.netelpa) : [];
    return blogos.length ? 'Sienoje susiduria langai, durys ar paveikslas — vaizde nebus: ' + blogos.map((q) => ANGOS[q.t].vardas.toLowerCase() + ' ' + Math.round(q.w) + ' cm').join(', ') + '. Patraukite juos 2D plane' : '';
}

// Kamerų vaizdai naudojami tik „Kambaryje“, kai kambarys įvestas ir baldas telpa
const kamerosNaudojamos = () => interjerasIjungtas && tikroviskoAplinka() === 'kambarys' && interjeroDuomenys().kameros.length > 0 && !!ivestasKambarys() && telpaKambaryje();
// Kurių kamerų vaizdai dedami į PDF: visų, išskyrus tas, kurioms 2D plane nuimta varnelė „PDF“ (bent viena lieka visada — tvarkingasInterjeras)
const pdfKameros = () => interjeroDuomenys().kameros.map((c, i) => (c.pdf === false ? -1 : i)).filter((i) => i >= 0);
const vaizduSkaicius = () => (kamerosNaudojamos() ? pdfKameros().length : 1);
// „3–4“, „6–8“ … — kiek minučių ruošiami tikroviški vaizdai
const tikroviskoTrukme = (n = vaizduSkaicius()) => (tikroviskoAplinka() === 'kambarys' ? `${3 * n}–${4 * n}` : '2');

// Baldo moduliai plane: kampai kambario koordinatėmis (cm) ir kur baldas žiūri. Aukštis — apytikris (tiksliai — iš 3D modelių).
function baldasPlane(k) {
    let fx = 0, fy = 0;
    const moduliai = lauko_moduliai().map((m) => {
        let b = null;
        try { b = furnitureModels[m.c]?.find((x) => x.id === m.id); } catch (e) { /* nėra */ }
        const w = (b ? b.w : 100) / 2, h = (b ? b.h : 100) / 2, r = THREE.MathUtils.degToRad(m.kampas);
        if (MODELIAI[m.c]?.[m.id]?.atlosas) { fx -= Math.sin(r); fy += Math.cos(r); }
        const forma = b?.forma || (m.kampas % 90 !== 0 && b?.formaKampu); // DOVE ENS, MUTO STKS — ne stačiakampiai (kaip modulioForma funkcijos.js)
        const konturas = forma ? forma.map(([x, y]) => [x - w, y - h]) : [[-w, -h], [w, -h], [w, h], [-w, h]];
        return konturas.map(([x, y]) => ({ x: m.cx - k.x + x * Math.cos(r) - y * Math.sin(r), y: m.cy - k.y + x * Math.sin(r) + y * Math.cos(r) }));
    });
    if (!moduliai.length) return null;
    const visi = moduliai.flat(), xs = visi.map((p) => p.x), ys = visi.map((p) => p.y), ilgis = Math.hypot(fx, fy);
    return {
        moduliai, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys),
        fx: ilgis > 0.01 ? fx / ilgis : 0, fy: ilgis > 0.01 ? fy / ilgis : 1,
        taskai: visi.flatMap((p) => [new THREE.Vector3(p.x / 100, 0, p.y / 100), new THREE.Vector3(p.x / 100, 0.7, p.y / 100)]),
    };
}
const antBaldo = (c, b) => b.moduliai.some((m) => {
    const z = m.map((p, i) => { const q = m[(i + 1) % m.length]; return (q.x - p.x) * (c.y - p.y) - (q.y - p.y) * (c.x - p.x); });
    return z.every((x) => x > 0) || z.every((x) => x < 0);
});

// Kameros kryptis ir matymo kampas iš taško P: visas baldas kadre (su paraštėmis), o jei telpa be didelio iškraipymo — ir paveikslas.
// Vietos plane pakanka — aukštis čia. Tiesiai kamerai svarbus tik baldas (kaip patvirtintuose vaizduose). Grąžina { pozicija, kryptis, fov (vertikalus, laipsniais), shift, telpa }.
function kamerosKadras(vieta, baldoTaskai, paveiksloTaskai = [], tiesi = tiesiKamera) {
    const P = vieta.clone().setY(tiesi ? KAMEROS_AUKSTIS : PAKREIPTOS_AUKSTIS);
    const t = (laipsniai) => Math.tan(THREE.MathUtils.degToRad(laipsniai) / 2), aukstyn = new THREE.Vector3(0, 1, 0);
    const taikyti = (taskai) => {
        const kryptis = taskai.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(taskai.length).sub(P);
        if (tiesi) kryptis.y = 0;
        kryptis.normalize();
        const des = new THREE.Vector3(), vir = new THREE.Vector3();
        let pw = 0, ph = 0, vidurys = 0, uzNugaros = false;
        for (let i = 0; i < 40; i++) {
            des.crossVectors(kryptis, aukstyn).normalize(); vir.crossVectors(des, kryptis);
            let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
            uzNugaros = false;
            for (const p of taskai) {
                const r = p.clone().sub(P), gylis = r.dot(kryptis);
                if (gylis < 0.15) uzNugaros = true;
                const g = Math.max(0.15, gylis), x = r.dot(des) / g, y = r.dot(vir) / g;
                x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
            }
            pw = (x1 - x0) / 2; ph = (y1 - y0) / 2; vidurys = (y0 + y1) / 2;
            kryptis.addScaledVector(des, riboti((x0 + x1) / 2, -0.5, 0.5)).addScaledVector(vir, tiesi ? 0 : riboti(vidurys, -0.5, 0.5)).normalize();
        }
        return { kryptis, vir, ph, vidurys, uzNugaros, reikia: Math.max(pw / (SANTYKIS * 0.9), ph / 0.88) };
    };
    const laisvaVirsuje = (tan, ph) => Math.max(0, Math.min(0.12, tan * 0.88 - ph)); // daugiau sienos, mažiau grindų
    if (tiesi) {
        const v = taikyti(baldoTaskai), tan = Math.max(t(KAMPAS_MIN), v.reikia), shift = (v.vidurys + laisvaVirsuje(tan, v.ph)) / (2 * tan);
        if (v.uzNugaros || v.reikia > t(KAMPAS_MAX) || Math.abs(shift) > POSLINKIS_MAX || tan * (1 - 2 * shift) > KRASTAS_MAX) return kamerosKadras(vieta, baldoTaskai, paveiksloTaskai, false);
        return { pozicija: P, kryptis: v.kryptis, fov: THREE.MathUtils.radToDeg(2 * Math.atan(tan)), shift, telpa: true };
    }
    const suPaveikslu = paveiksloTaskai.length ? taikyti([...baldoTaskai, ...paveiksloTaskai]) : null;
    const v = suPaveikslu && !suPaveikslu.uzNugaros && suPaveikslu.reikia <= t(52) ? suPaveikslu : taikyti(baldoTaskai);
    const tan = Math.min(t(KAMPAS_MAX), Math.max(t(KAMPAS_MIN), v.reikia));
    if (v !== suPaveikslu) v.kryptis.addScaledVector(v.vir, laisvaVirsuje(tan, v.ph)).normalize();
    return { pozicija: P, kryptis: v.kryptis, fov: THREE.MathUtils.radToDeg(2 * Math.atan(tan)), shift: 0, telpa: !v.uzNugaros && v.reikia <= t(KAMPAS_MAX) + 1e-6 };
}
// HOUMY paveikslo kampai plane (metrais): matymo trikampis 2D plane — toks pat kaip vaizde. Aukštis apytikris (tiksliai — kambarioPlanas()).
function paveikslasPlane(angos, k, b) {
    const q = angos.find((a) => a.t === 'p');
    if (!q) return [];
    const prie = tarpaiIkiSienu(k, b)[q.s] < 60, ph = q.w / 100 * 0.66 / 1.3, z = Math.max(1.58, prie ? 1.15 + ph / 2 : 0);
    const gylis = { v: 0, d: k.w, a: k.h, k: 0 }[q.s];
    return [-1, 1].flatMap((i) => [-1, 1].map((j) => {
        const t = q.c + i * q.w / 2, [x, y] = gulsciaSiena(q.s) ? [t, gylis] : [gylis, t];
        return new THREE.Vector3(x / 100, z + j * ph / 2, y / 100);
    }));
}
const kamerosTaskas = (c) => new THREE.Vector3(c.x / 100, 0, c.y / 100);
const tarpaiIkiSienu = (k, b) => ({ k: b.x0, d: k.w - b.x1, v: b.y0, a: k.h - b.y1 });

// Pradinis interjeras su pirma kamera: paveikslas už baldo nugaros, langas — šoninėje sienoje, nuo kurios baldas toliau
function numatytosAngos(k, b) {
    const nugara = (s) => Math.round(-(b.fx * ISORE[s][0] + b.fy * ISORE[s][1]) * 10); // 10 — baldas nugara į šią sieną
    const isilgai = (s) => (gulsciaSiena(s) ? b.x1 - b.x0 : b.y1 - b.y0);
    const galas = ['v', 'd', 'a', 'k'].sort((p, q) => (nugara(q) - nugara(p)) || (isilgai(q) - isilgai(p)))[0];
    const tarpas = tarpaiIkiSienu(k, b);
    const sonas = (gulsciaSiena(galas) ? ['k', 'd'] : ['v', 'a']).sort((p, q) => tarpas[q] - tarpas[p])[0];
    const L = sienosIlgis(sonas, k);
    return [
        { t: 'p', s: galas, c: gulsciaSiena(galas) ? (b.x0 + b.x1) / 2 : (b.y0 + b.y1) / 2, w: ANGOS.p.w },
        { t: 'l', s: sonas, c: L / 2, w: Math.min(ANGOS.l.w, Math.round(L * 0.6)) },
    ].map((q) => angosVieta(q, k));
}
// Nauja kamera — iš priekio, ten, iš kur baldas telpa mažiausiu kampu (pirmiau — tiesi kamera, ne pakreipta); toliau nuo jau esančių
function numatytaKamera(k, b, esamos) {
    const bx = (b.x0 + b.x1) / 2, by = (b.y0 + b.y1) / 2, vietos = [];
    for (const x of [0, k.w / 2, k.w]) for (const y of [0, k.h / 2, k.h]) {
        const c = kamerosVieta({ x, y }, k);
        if ((x === k.w / 2 && y === k.h / 2) || antBaldo(c, b)) continue;
        const d = Math.hypot(c.x - bx, c.y - by) || 1, priekis = ((c.x - bx) * b.fx + (c.y - by) * b.fy) / d;
        const kadras = kamerosKadras(kamerosTaskas(c), b.taskai);
        const arti = esamos.some((e) => Math.hypot(e.x - c.x, e.y - c.y) < 130);
        vietos.push({ c, blogumas: kadras.fov + (kadras.telpa ? 0 : 60) + (tiesiKamera && !kadras.shift ? 20 : 0) + (priekis < 0.25 ? 100 : 0) + (arti ? 400 : 0) - d / 100 });
    }
    return vietos.length ? vietos.sort((p, q) => p.blogumas - q.blogumas)[0].c : kamerosVieta({ x: k.w / 2, y: k.h }, k);
}
// Laisva vieta naujam langui ar durims: pirma sienos, prie kurių baldas neprigludęs
function laisvaVieta(t, k, b) {
    const esamos = interjeroDuomenys().angos.map((q) => angosVieta(q, k));
    const tarpas = b ? tarpaiIkiSienu(k, b) : { k: 0, d: 0, v: 0, a: 0 };
    for (const s of ['k', 'd', 'a', 'v'].sort((p, q) => tarpas[q] - tarpas[p])) {
        const L = sienosIlgis(s, k), w = Math.min(ANGOS[t].w, Math.round(L * 0.6));
        for (let i = 0; i <= L; i += 10) {
            const q = angosVieta({ t, s, c: L / 2 + (i % 20 ? -1 : 1) * i / 2, w }, k);
            if (!esamos.some((e) => dengiasi(q, e))) return q;
        }
    }
    return null;
}

// ---------- 2D plane: ženklai, kuriuos galima tempti ----------
let tempiama = null, pasirinktas = null; // { kas: 'k' kamera | 'a' anga, i }
let kameraNauja = false; // ką tik pridėta kamera — prie jos užuomina, kol nepatraukta
const KAMEROS_ZENKLAS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h4l2-3h6l2 3h4q1 0 1 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 1-2Z"/><circle cx="12" cy="13" r="4"/></svg>';
const zenkloEsme = (kas, i) => (kas === 'k' ? interjeroDuomenys().kameros[i] : interjeroDuomenys().angos[i]);

function piestiInterjera() {
    const k = ivestasKambarys(), laukas = document.getElementById('canvas-area');
    let el = document.getElementById('interjeras-2d');
    if (!interjerasIjungtas || !k || !laukas) { if (el) el.remove(); piestiJuosta(''); return; }
    if (!el) {
        el = document.createElement('div');
        el.id = 'interjeras-2d';
        el.setAttribute('data-html2canvas-ignore', ''); // į PDF ir gamybos brėžinio nuotraukas nepatenka
        ['mousedown', 'touchstart', 'dblclick', 'contextmenu'].forEach((v) => el.addEventListener(v, (e) => e.stopPropagation()));
        el.addEventListener('pointerdown', pradetiTempti);
    }
    if (el.parentNode !== laukas) laukas.appendChild(el);
    const s = mastelis(), d = interjeroDuomenys(), b = baldasPlane(k), px = (x) => Math.round(x * s * 10) / 10;
    Object.assign(el.style, { left: px(k.x) + 'px', top: px(k.y) + 'px', width: px(k.w) + 'px', height: px(k.h) + 'px' });
    if (pasirinktas && !zenkloEsme(pasirinktas.kas, pasirinktas.i)) pasirinktas = null;
    const arPasirinktas = (kas, i) => !!pasirinktas && pasirinktas.kas === kas && pasirinktas.i === i;
    let svg = '', html = '', valdoma = ''; // valdoma — pažymėtos kameros, lango ar durų mygtukai juostoje
    const angos = angosPlane(d.angos, k);
    if (d.kameros.length) angos.forEach((q, i) => { // be kamerų langai nenaudojami — tada ir nerodomi
        const gul = gulsciaSiena(q.s), storis = q.t === 'p' ? 5 : 9, [nx, ny] = ISORE[q.s];
        const x = gul ? q.c : (q.s === 'k' ? 0 : k.w), y = gul ? (q.s === 'v' ? 0 : k.h) : q.c, vidun = q.t === 'p' ? 6 : 0; // paveikslas — kambario pusėje
        html += `<div class="i2d-anga i2d-${q.t}${arPasirinktas('a', i) ? ' pasirinkta' : ''}${q.netelpa ? ' blogai' : ''}" data-kas="a" data-i="${i}" title="${ANGOS[q.t].vardas}${q.t === 'p' ? '' : ' ' + Math.round(q.w) + ' cm'} — ${q.netelpa ? 'susiduria su kitu, vaizde nebus: patraukite, susiaurinkite arba pašalinkite' : 'tempkite palei sienas'}"` +
            ` style="left:${px(x) - nx * vidun}px; top:${px(y) - ny * vidun}px; width:${gul ? px(q.w) : storis}px; height:${gul ? storis : px(q.w)}px;"></div>`;
        if (q.t === 'd') { // durų varstymo lankas
            const a = gul ? [q.c - q.w / 2, y] : [x, q.c - q.w / 2], g = gul ? [q.c + q.w / 2, y] : [x, q.c + q.w / 2], v = [a[0] - nx * q.w, a[1] - ny * q.w];
            svg += `<path d="M${px(a[0])} ${px(a[1])}L${px(v[0])} ${px(v[1])}A${px(q.w)} ${px(q.w)} 0 0 ${q.s === 'v' || q.s === 'd' ? 0 : 1} ${px(g[0])} ${px(g[1])}" fill="none" stroke="#8a6f4d" stroke-width="1" stroke-dasharray="3 3"/>`;
        }
        if (arPasirinktas('a', i) && q.t !== 'p') valdoma = `<b>${ANGOS[q.t].vardas}</b><label>Plotis <input type="number" min="50" max="600" value="${Math.round(q.w)}"> cm</label>`;
    });
    const iPdf = pdfKameros(), pav = b ? paveikslasPlane(angos, k, b) : [];
    d.kameros.forEach((c0, i) => {
        const c = kamerosVieta(c0, k), kadras = b ? kamerosKadras(kamerosTaskas(c), b.taskai, pav) : null, blogai = kamerosBeda(c, b, kadras);
        if (kadras) { // ką kamera mato — iki sienų
            const a = Math.atan2(kadras.kryptis.z, kadras.kryptis.x), p = Math.atan(Math.tan(THREE.MathUtils.degToRad(kadras.fov) / 2) * SANTYKIS);
            const r = 3 * (k.w + k.h), t = (z) => `${px(c.x + r * Math.cos(z))} ${px(c.y + r * Math.sin(z))}`;
            svg += `<path d="M${px(c.x)} ${px(c.y)}L${t(a - p)}L${t(a + p)}Z" fill="${blogai ? '#e67700' : '#5a3e8a'}" fill-opacity="0.12"/>`;
        }
        html += `<div class="i2d-kamera${arPasirinktas('k', i) ? ' pasirinkta' : ''}${blogai ? ' blogai' : ''}${iPdf.includes(i) ? '' : ' be-pdf'}" data-kas="k" data-i="${i}" title="${blogai || 'Kamera — tempkite ten, iš kur norite matyti baldą'}${iPdf.includes(i) ? '' : ' (į PDF nededama)'}" style="left:${px(c.x)}px; top:${px(c.y)}px;">${KAMEROS_ZENKLAS}${d.kameros.length > 1 ? `<b>${i + 1}</b>` : ''}</div>`;
        if (!arPasirinktas('k', i)) return;
        valdoma = `<b>Kamera${d.kameros.length > 1 ? ' ' + (i + 1) : ''}</b><button type="button" class="pagrindinis" data-v="ziureti">Žiūrėti 3D</button>` + (d.kameros.length < 2 ? '' :
            `<label title="Ar šios kameros vaizdą dėti į PDF (bent vienas lieka)"><input type="checkbox"${iPdf.includes(i) ? ' checked' : ''}${iPdf.length === 1 && iPdf[0] === i ? ' disabled' : ''}> PDF</label>`);
        const uzuomina = blogai || (kameraNauja ? 'Tempkite kamerą ten, iš kur norite matyti baldą' : '');
        if (uzuomina) html += `<div class="i2d-uzuomina${blogai ? ' blogai' : ''}" style="left:${riboti(px(c.x), 110, px(k.w) - 110)}px; ${c.y > k.h / 2 ? `bottom:${px(k.h - c.y) + 24}px` : `top:${px(c.y) + 24}px`};">${uzuomina}</div>`;
    });
    el.innerHTML = `<svg width="100%" height="100%">${svg}</svg>${html}`;
    piestiJuosta((d.kameros.length < KAMERU_DAUGIAUSIA ? '<button type="button" data-v="k" title="Iš kur bus daromas 3D vaizdas">＋ Kamera</button>' : '') +
        (d.kameros.length && d.angos.length < 9 ? '<button type="button" data-v="l">＋ Langas</button><button type="button" data-v="d">＋ Durys</button>' : '') +
        (valdoma ? `<i></i><span>${valdoma}<button type="button" class="salinti" data-v="salinti">Pašalinti</button></span>` : ''));
}
// Juosta virš plano — sava eilute, todėl nieko neuždengia. Jai atsiradus ar dingus, brėžinys ekrane lieka vietoje.
let juostosTurinys = '';
function piestiJuosta(turinys) {
    if (turinys === juostosTurinys) return;
    const laukas = document.getElementById('workspace'), pries = laukas.getBoundingClientRect().top;
    let el = document.getElementById('interjero-juosta');
    juostosTurinys = turinys;
    if (!turinys) el.remove();
    else {
        if (!el) {
            el = document.createElement('div');
            el.id = 'interjero-juosta';
            el.addEventListener('click', interjeroVeiksmas);
            el.addEventListener('change', keistiPloti);
            laukas.before(el);
        }
        el.innerHTML = turinys;
    }
    const pasislinko = laukas.getBoundingClientRect().top - pries;
    if (pasislinko) pastumtiPlana(-pasislinko);
}
const kamerosBeda = (c, b, kadras) => (b && antBaldo(c, b) ? 'Kamera stovi ant baldo — patraukite ją'
    : kadras && !kadras.telpa ? 'Iš čia visas baldas į vaizdą netelpa — patraukite kamerą toliau' : '');

function pradetiTempti(e) {
    e.stopPropagation();
    const z = e.target.closest('[data-kas]');
    if (!z || e.button > 0) return;
    e.preventDefault();
    const el = document.getElementById('interjeras-2d'), k = ivestasKambarys(), s = mastelis(), kas = z.dataset.kas, i = +z.dataset.i, r = el.getBoundingClientRect();
    try { el.setPointerCapture(e.pointerId); } catch (x) { /* be gaudymo */ }
    const vieta = (ev) => ({ x: (ev.clientX - r.left) / s, y: (ev.clientY - r.top) / s });
    const p0 = vieta(e), esme = kas === 'k' ? kamerosVieta(zenkloEsme(kas, i), k) : angosVieta(zenkloEsme(kas, i), k);
    const poslinkis = kas === 'k' ? { x: esme.x - p0.x, y: esme.y - p0.y } : esme.c - (gulsciaSiena(esme.s) ? p0.x : p0.y);
    tempiama = { juda: false };
    const judinti = (ev) => {
        if (!tempiama.juda && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 4) return;
        if (!tempiama.juda) { tempiama.juda = true; pasirinktas = { kas, i }; kameraNauja = false; }
        const p = vieta(ev);
        if (kas === 'k') {
            const kameros = interjeroDuomenys().kameros.slice();
            kameros[i] = { ...kameros[i], ...kamerosVieta({ x: p.x + poslinkis.x, y: p.y + poslinkis.y }, k) };
            keistiInterjera({ kameros });
            return;
        }
        // Prie artimiausios sienos; ant kito lango, durų ar paveikslo neužleidžiama
        const nuotolis = { v: Math.abs(p.y), a: Math.abs(k.h - p.y), k: Math.abs(p.x), d: Math.abs(k.w - p.x) };
        const siena = Object.keys(nuotolis).sort((a, b) => nuotolis[a] - nuotolis[b])[0];
        const angos = interjeroDuomenys().angos.slice();
        const q = angosVieta({ ...angos[i], s: siena, c: (gulsciaSiena(siena) ? p.x : p.y) + (siena === esme.s ? poslinkis : 0) }, k);
        if (angos.some((a, n) => n !== i && dengiasi(angosVieta(a, k), q))) return;
        angos[i] = { ...q, w: angos[i].w };
        keistiInterjera({ angos });
    };
    const baigti = () => {
        window.removeEventListener('pointermove', judinti); window.removeEventListener('pointerup', baigti); window.removeEventListener('pointercancel', baigti);
        if (!tempiama.juda) { kameraNauja = kameraNauja && pasirinktas?.kas === kas && pasirinktas.i === i; pasirinktas = { kas, i }; piestiInterjera(); }
        tempiama = null;
    };
    window.addEventListener('pointermove', judinti); window.addEventListener('pointerup', baigti); window.addEventListener('pointercancel', baigti);
}

function keistiPloti(e) { // lango ar durų plotis; kameros varnelė „PDF“
    if (!pasirinktas) return;
    if (pasirinktas.kas === 'k') return keistiInterjera({ kameros: interjeroDuomenys().kameros.map((c, i) => (i === pasirinktas.i ? { ...c, pdf: e.target.checked } : c)) });
    const w = riboti(parseInt(e.target.value) || 0, 50, 600), i = pasirinktas.i, k = ivestasKambarys();
    const angos = interjeroDuomenys().angos.slice(), q = angosVieta({ ...angos[i], w }, k);
    if (w < angos[i].w || !angos.some((a, n) => n !== i && dengiasi(angosVieta(a, k), q))) angos[i] = { ...angos[i], w }; // siaurinti galima visada
    const ivesta = parseInt(e.target.value) || 0, tikras = Math.round(angosVieta(angos[i], k).w);
    keistiInterjera({ angos });
    e.target.value = tikras; // nepriimtas plotis laukelyje nelieka (juosta neperpiešiama, jei plane niekas nepasikeitė)
    if (ivesta > tikras) trumpasPranesimas('Tokiam pločiui neužtenka vietos.');
}

// Kodėl į kambarį k kameros pridėti negalima ('' — galima)
function kamerosKliutis(k) {
    const t = baldoTarpai(k);
    return !t || !baldasPlane(k) ? 'Pirmiausia pridėkite baldą į planą.' : Object.values(t).some((x) => x < 0) ? 'Baldas netelpa į kambarį. Patikrinkite matmenis arba baldo vietą.' : '';
}
function pridetiKamera() {
    const d = interjeroDuomenys(), k = ivestasKambarys(), b = baldasPlane(k);
    tikroviskoAplinka('kambarys'); // pastatyta kamera — vadinasi, vaizdas norimas kambaryje
    pasirinktas = { kas: 'k', i: d.kameros.length };
    kameraNauja = true;
    keistiInterjera({
        angos: d.angos.some((q) => q.t === 'p') ? d.angos : numatytosAngos(k, b),
        kameros: [...d.kameros, numatytaKamera(k, b, d.kameros.map((c) => kamerosVieta(c, k)))],
    });
}

function interjeroVeiksmas(e) {
    e.stopPropagation();
    const m = e.target.closest('button[data-v]');
    if (!m) return;
    const v = m.dataset.v, d = interjeroDuomenys(), k = ivestasKambarys(), b = baldasPlane(k);
    if (v === 'k') {
        const kliutis = kamerosKliutis(k);
        if (kliutis) trumpasPranesimas(kliutis); else pridetiKamera();
    } else if (v === 'l' || v === 'd') {
        const q = laisvaVieta(v, k, b);
        if (q) keistiInterjera({ angos: [...d.angos, q] }); else trumpasPranesimas('Sienose nebėra laisvos vietos.');
    } else if (v === 'salinti' && pasirinktas) {
        const { kas, i } = pasirinktas, sar = kas === 'k' ? 'kameros' : 'angos';
        const liko = d[sar].filter((_, n) => n !== i);
        pasirinktas = null;
        keistiInterjera({ [sar]: liko });
        if (kas === 'k' && liko.length && liko.every((c) => c.pdf === false)) { // pašalinta vienintelė į PDF dedama kamera
            trumpasPranesimas(liko.length > 1 ? 'Į PDF dabar bus dedamas 📷 1 vaizdas. Kitą pasirinksite paspaudę kamerą — varnelė „PDF“.' : 'Į PDF dabar bus dedamas likusios 📷 vaizdas.');
        }
    } else if (v === 'ziureti' && pasirinktas) {
        kameraNr = pasirinktas.i;
        pasirinktas = null;
        tikroviskoAplinka('kambarys');
        piestiInterjera();
        atidaryti3D();
    }
}

// Įrankyje (funkcijos.js, kai serveris praneša, kad moka kamerą): ženklai plane ir apdaila lange „Mano kambarys“. lygis — serverio (senesni nepraneša)
function ijungtiInterjera(lygis) {
    if (interjerasIjungtas) return;
    interjerasIjungtas = true;
    tiesiKamera = lygis >= TIESIOS_LYGIS;
    const st = document.createElement('style');
    st.textContent = `
#interjeras-2d { position:absolute; z-index:90000; pointer-events:none; font-size:12px; user-select:none; }
#interjeras-2d svg { position:absolute; inset:0; overflow:hidden; }
#interjeras-2d .i2d-anga, #interjeras-2d .i2d-kamera { position:absolute; transform:translate(-50%,-50%); pointer-events:auto; cursor:grab; touch-action:none; box-sizing:border-box; }
#interjeras-2d .i2d-anga::after { content:''; position:absolute; inset:-6px; }
#interjeras-2d .i2d-l { background:#cfe8fb; border:2px solid #4a90c2; }
#interjeras-2d .i2d-d { background:#fff; border:2px solid #8a6f4d; }
#interjeras-2d .i2d-p { background:#8a5a2b; }
#interjeras-2d .i2d-anga.blogai { background:#ffd8a8; border:2px dashed #e67700; z-index:1; }
#interjeras-2d .i2d-anga.pasirinkta { box-shadow:0 0 0 3px rgba(90,62,138,0.35); }
#interjeras-2d .i2d-kamera { min-width:34px; height:34px; padding:0 7px; border-radius:17px; background:#fff; border:2px solid #5a3e8a; color:#5a3e8a; display:flex; align-items:center; justify-content:center; gap:4px; line-height:1; box-shadow:0 1px 4px rgba(0,0,0,0.25); }
#interjeras-2d .i2d-kamera svg { position:static; width:17px; height:17px; }
#interjeras-2d .i2d-kamera b { font-size:13px; }
#interjeras-2d .i2d-kamera.be-pdf { opacity:0.55; }
#interjeras-2d .i2d-kamera.blogai { border-color:#e67700; background:#fff4e6; }
#interjeras-2d .i2d-kamera.pasirinkta { background:#5a3e8a; color:#fff; opacity:1; z-index:1; }
#interjeras-2d .i2d-uzuomina { position:absolute; width:max-content; max-width:216px; transform:translateX(-50%); padding:6px 9px; border-radius:6px; background:#5a3e8a; color:#fff; line-height:1.35; text-align:center; box-shadow:0 2px 8px rgba(0,0,0,0.2); z-index:2; }
#interjeras-2d .i2d-uzuomina.blogai { background:#b35c00; }
#interjero-juosta { flex:0 0 auto; display:flex; align-items:center; gap:6px; height:42px; padding:0 10px; box-sizing:border-box; overflow-x:auto; white-space:nowrap; background:#fff; border-bottom:1px solid #ddd; font-size:12px; color:#444; }
#interjero-juosta button { flex:none; width:auto; height:28px; margin:0; padding:0 10px; font:inherit; font-weight:bold; color:#5a3e8a; background:#fff; border:1px solid #b9a6d9; border-radius:4px; cursor:pointer; }
#interjero-juosta button:hover { background:#f6f2fc; }
#interjero-juosta button.pagrindinis { color:#fff; background:#5a3e8a; border-color:#5a3e8a; }
#interjero-juosta button.salinti { padding:0 6px; font-weight:normal; color:#b02a37; background:none; border-color:transparent; }
#interjero-juosta i { flex:none; width:1px; height:22px; margin:0 8px; background:#d5d9de; }
#interjero-juosta span { display:flex; align-items:center; gap:6px; }
#interjero-juosta b { color:#5a3e8a; }
@media (max-width:1100px) { #interjero-juosta span { order:-2; } #interjero-juosta i { order:-1; } } /* siaurame lange pirmiau — pažymėtos kameros mygtukai */
#interjero-juosta label { display:flex; align-items:center; gap:5px; margin:0 2px; font-weight:normal; cursor:pointer; }
#interjero-juosta input { width:auto; height:auto; margin:0; }
#interjero-juosta input[type=number] { width:58px; padding:4px 5px; font:inherit; border:1px solid #ccc; border-radius:4px; }
#kambario-kameros h4 { flex:1; display:flex; align-items:center; gap:7px; margin:0; font-size:14px; color:#5a3e8a; }
#kambario-kameros h4 svg { width:18px; height:18px; }
#kambario-kameros p { margin:6px 0 0; color:#555; }
#kambario-kameros button { padding:8px 11px; font:inherit; font-weight:bold; color:#5a3e8a; background:#fff; border:1px solid #b9a6d9; border-radius:4px; cursor:pointer; }
#kambario-kameros p button { min-width:32px; margin-left:5px; padding:5px 8px; }
#kambario-apdaila label:has([type=checkbox]) { display:flex; align-items:center; gap:6px; font-weight:normal; cursor:pointer; }
#kambario-apdaila [type=checkbox] { width:auto; height:auto; margin:0; }
@media print { #interjeras-2d, #interjero-juosta { display:none !important; } }`;
    document.head.appendChild(st);
    window.piestiInterjera = piestiInterjera;
    document.addEventListener('pointerdown', (e) => { // paspaudus kitur — ženklas nebepažymėtas (įrašytas plotis pritaikomas)
        if (!pasirinktas || e.target.closest('#interjeras-2d, #interjero-juosta')) return;
        if (document.activeElement && document.activeElement.closest('#interjero-juosta')) document.activeElement.blur();
        pasirinktas = null;
        kameraNauja = false;
        piestiInterjera();
    }, true);

    const mygtukai = document.querySelector('#kambario-modal .kambario-mygtukai');
    if (mygtukai) {
        const sarasas = (x) => Object.entries(x).map(([id, y]) => `<option value="${id}">${y.vardas}</option>`).join('');
        mygtukai.insertAdjacentHTML('beforebegin', '<div id="kambario-kameros" class="kambario-dalis"></div><div id="kambario-apdaila" class="kambario-dalis kambario-pora">' +
            `<label>Grindys<select data-a="grindys">${sarasas(GRINDYS)}</select></label><label>Sienos<select data-a="sienos">${sarasas(SIENOS)}</select></label>` +
            '<label><input type="checkbox" data-a="uzuolaidos"> Užuolaidos</label><label><input type="checkbox" data-a="kilimas"> Kilimas</label></div>');
        const kam = document.getElementById('kambario-kameros'), a = document.getElementById('kambario-apdaila'), modalas = document.getElementById('kambario-modal');
        modalas.querySelector('.info-i').dataset.info += '\n\nKamerą plane nutempkite ten, iš kur norite matyti baldą. Violetinis plotas rodo, ką ji mato. Be kameros naudojamas 3D lange pasirinktas kampas.';
        const laukai = [...a.querySelectorAll('[data-a]')];
        const apdaila = () => Object.fromEntries(laukai.map((x) => [x.dataset.a, x.type === 'checkbox' ? x.checked : x.value]));
        const atidaryti = window.atidarytiKambarioLanga, issaugoti = window.issaugotiKambari;
        let pradine = '';
        window.atidarytiKambarioLanga = () => {
            const ap = interjeroDuomenys().apdaila, n = interjeroDuomenys().kameros.length;
            laukai.forEach((x) => { if (x.type === 'checkbox') x.checked = ap[x.dataset.a] !== false; else x.value = ap[x.dataset.a] || ''; });
            pradine = JSON.stringify(apdaila());
            kam.innerHTML = `<div class="kambario-eilute"><h4>${KAMEROS_ZENKLAS}3D kameros${n ? ` · ${n}/${KAMERU_DAUGIAUSIA}` : ''}</h4>${n < KAMERU_DAUGIAUSIA ? '<button type="button" data-k="nauja">＋ Pridėti kamerą</button>' : ''}</div>` +
                `<p>${n ? 'Rodyti plane' + Array.from({ length: n }, (_, i) => `<button type="button" data-k="${i}" aria-label="Rodyti plane kamerą ${i + 1}">${i + 1}</button>`).join('') : 'Pasirinkite, iš kur bus daromas 3D vaizdas.'}</p>` +
                '<div class="kambario-klaida" role="alert"></div>';
            atidaryti();
        };
        // Apdaila įrašoma tik patvirtinus („Atšaukti“ — lieka ankstesnė). Matmenys nepakeisti — kambarys nejudinamas (kitaip jis būtų
        // iš naujo centruojamas aplink baldą ir pasikeistų atstumai iki sienų bei kameros); kambario nėra — galima įrašyti vien apdailą.
        const tiePatys = (k) => ['plotis', 'gylis'].every((x, i) => (parseInt(document.getElementById('kambario-' + x).value) || 0) === (k ? [k.w, k.h][i] : 0));
        window.issaugotiKambari = () => {
            const k = ivestasKambarys(), nauja = apdaila();
            if (tiePatys(k) && (k || JSON.stringify(nauja) !== pradine)) modalas.style.display = 'none'; else issaugoti();
            if (modalas.style.display !== 'none') return false; // netinkami matmenys — langas lieka
            keistiInterjera({ apdaila: nauja });
            return true;
        };
        kam.addEventListener('click', (e) => {
            const kuri = e.target.closest('button')?.dataset.k;
            if (!kuri) return;
            if (kuri === 'nauja') { // netinka — nieko neįrašoma, langas lieka
                const k = ivestasKambarys(), matmenys = ivestiKambarioMatmenys();
                if (!matmenys) return;
                const kliutis = kamerosKliutis(tiePatys(k) ? k : kambarysAplinkBaldus(matmenys));
                kam.querySelector('.kambario-klaida').textContent = kliutis;
                if (kliutis) return;
            }
            if (!window.issaugotiKambari()) return;
            if (kuri === 'nauja') pridetiKamera(); else { pasirinktas = { kas: 'k', i: +kuri }; piestiInterjera(); }
            centerWorkspaceToModules();
        });
    }
    piestiInterjera();
}

// ---------- Iš 2D plano — į 3D (metrais, 3D vaizdo koordinatėmis) ----------
// Apdaila scenai; null — numatytoji (tada Blender'iui nieko papildomai nesiunčiama ir vaizdas lygiai toks, kaip buvo)
function apdailaScenai() {
    const a = interjerasIjungtas ? interjeroDuomenys().apdaila : {};
    const g = GRINDYS[a.grindys || ''] || GRINDYS[''], s = SIENOS[a.sienos || ''] || SIENOS[''];
    if (g === GRINDYS[''] && s === SIENOS[''] && a.uzuolaidos !== false && a.kilimas !== false) return null;
    return { sienos: s.spalva, grindys: { rusis: g.rusis, a: g.a, b: g.b }, uzuolaidos: a.uzuolaidos !== false, kilimas: a.kilimas !== false };
}

function kambarioPlanas() {
    const k = ivestasKambarys(), d = interjeroDuomenys(), p = sofa.position;
    sofa.updateMatrixWorld(true);
    const dezes = sofa.children.map((m) => new THREE.Box3().setFromObject(m)), visas = dezes.reduce((a, b) => a.union(b), new THREE.Box3());
    const kx = k.x / 100 + p.x, kz = k.y / 100 + p.z; // kambario kampas 3D
    // 3D modelis gali būti centimetru kitu didesnis už 2D matmenis — siena baldo nekerta
    const x0 = Math.min(kx, visas.min.x - 0.01), z0 = Math.min(kz, visas.min.z - 0.01), x1 = Math.max(kx + k.w / 100, visas.max.x + 0.01), z1 = Math.max(kz + k.h / 100, visas.max.z + 0.01);
    const ikiSienos = (s, b) => ({ v: b.min.z - z0, a: z1 - b.max.z, k: b.min.x - x0, d: x1 - b.max.x }[s]);
    const salia = (s, nuo, iki, atstumas) => dezes.filter((b) => ikiSienos(s, b) < atstumas && (gulsciaSiena(s) ? b.max.x > nuo && b.min.x < iki : b.max.z > nuo && b.min.z < iki));
    const aukstis = (sarasas) => (sarasas.length ? Math.max(...sarasas.map((b) => b.max.y)) : 0);
    const visos = angosPlane(d.angos, k).filter((q) => !q.netelpa) // netelpantys pažymėti plane (angosBeda)
        .map((q) => { const c = (gulsciaSiena(q.s) ? kx : kz) + q.c / 100; return { ...q, nuo: c - q.w / 200, iki: c + q.w / 200 }; });
    const angos = visos.filter((q) => q.t !== 'p').map((q) => {
        if (q.t === 'd') return { tipas: 'durys', siena: q.s, nuo: q.nuo, iki: q.iki, apacia: 0, virsus: 2.05 };
        const uz = salia(q.s, q.nuo, q.iki, 0.6); // prie lango stovi baldas — aukšta palangė
        return { tipas: 'langas', siena: q.s, nuo: q.nuo, iki: q.iki, apacia: uz.length ? Math.min(1.4, Math.max(0.95, aukstis(uz) + 0.12)) : 0.25, virsus: 2.45 };
    });
    const uzuolaidos = [];
    if (d.apdaila.uzuolaidos !== false) angos.filter((q) => q.tipas === 'langas' && q.apacia < 0.5).forEach((q) => {
        const riba = gulsciaSiena(q.siena) ? [x0 + 0.12, x1 - 0.12] : [z0 + 0.12, z1 - 0.12];
        for (const [a, b] of [[q.nuo - 0.5, q.nuo + 0.25], [q.iki - 0.25, q.iki + 0.5]]) {
            const nuo = Math.max(riba[0], a), iki = Math.min(riba[1], b);
            if (iki - nuo < 0.3 || salia(q.siena, nuo, iki, 0.25).length) continue;
            if (visos.some((v) => v.s === q.siena && v.nuo !== q.nuo && v.nuo < iki + 0.05 && v.iki > nuo - 0.05)) continue;
            uzuolaidos.push({ siena: q.siena, nuo, iki });
        }
    });
    // Kilimas — kaip automatiniame kambaryje: po baldu ir metrą į tą pusę, kur baldas žiūri
    let kilimas = null;
    if (d.apdaila.kilimas !== false) {
        const f = sofa.userData.priekioKampas || 0, zx = Math.sin(f), zz = Math.cos(f), i = (x) => (x > 0.4 ? 1.0 : x < -0.4 ? -0.55 : 0.05);
        const r = [Math.max(x0 + 0.25, visas.min.x - i(-zx)), Math.max(z0 + 0.25, visas.min.z - i(-zz)), Math.min(x1 - 0.25, visas.max.x + i(zx)), Math.min(z1 - 0.25, visas.max.z + i(zz))];
        if (r[2] - r[0] > 0.8 && r[3] - r[1] > 0.8) kilimas = r;
    }
    const q = visos.find((a) => a.t === 'p') || { s: 'v', nuo: (x0 + x1) / 2 - 0.65, iki: (x0 + x1) / 2 + 0.65 };
    const pw = q.iki - q.nuo, ph = pw * 0.66 / 1.3, vidurys = (q.nuo + q.iki) / 2;
    const paveikslas = { siena: q.s, vidurys, plotis: pw, aukstis: ph, z: Math.min(LUBOS - ph / 2 - 0.15, Math.max(1.58, aukstis(salia(q.s, q.nuo, q.iki, 0.6)) + 0.35 + ph / 2)) };
    // Kameros: kryptis ir kampas — pagal tikras 3D modelių dėžes
    const baldoTaskai = dezes.flatMap((b) => [b.min.x, b.max.x].flatMap((x) => [b.min.y, b.max.y].flatMap((y) => [b.min.z, b.max.z].map((z) => new THREE.Vector3(x, y, z)))));
    const pavTaskai = [-1, 1].flatMap((a) => [-1, 1].map((b) => {
        const t = vidurys + a * pw / 2;
        return new THREE.Vector3(gulsciaSiena(q.s) ? t : (q.s === 'k' ? x0 : x1), paveikslas.z + b * ph / 2, gulsciaSiena(q.s) ? (q.s === 'v' ? z0 : z1) : t);
    }));
    const plane = baldasPlane(k);
    const kameros = d.kameros.map((c0) => {
        const c = kamerosVieta(c0, k), v = kamerosKadras(new THREE.Vector3(kx + c.x / 100, 0, kz + c.y / 100), baldoTaskai, pavTaskai);
        return { pozicija: v.pozicija, taikinys: v.pozicija.clone().addScaledVector(v.kryptis, 3), fov: v.fov, shift: v.shift, beda: kamerosBeda(c, plane, v), antBaldo: antBaldo(c, plane) };
    });
    const praplesta = Math.max(kx - x0, kz - z0, x1 - kx - k.w / 100, z1 - kz - k.h / 100) * 100; // cm — tik pastabai, Blender'iui nesiunčiama
    return { ribos: [x0, z0, x1, z1], angos, uzuolaidos, paveikslas, kilimas, kameros, praplesta };
}
// Užuolaida prie pat kameros užstotų vaizdą — tai kamerai ji nerodoma
function uzuolaidosKamerai(pl, nr) {
    const P = pl.kameros[nr].pozicija, [x0, z0, x1, z1] = pl.ribos;
    return pl.uzuolaidos.filter((u) => {
        const isilgai = gulsciaSiena(u.siena) ? P.x : P.z, nuoSienos = { v: P.z - z0, a: z1 - P.z, k: P.x - x0, d: x1 - P.x }[u.siena];
        return Math.hypot(nuoSienos, Math.max(0, u.nuo - isilgai, isilgai - u.iki)) > 0.8;
    });
}

// ---------- Greita kambario peržiūra 3D lange ----------
let kambarioVaizdas = null;  // { planas, grupe } — kai 3D lange rodomas kambarys; null — laisvai sukamas baldas
let laisvaKamera = null;     // kur buvo laisvai sukama kamera
let langoPastabos = [];

function kurtiKambari3D(pl, nr) {
    const g = new THREE.Group(), [x0, z0, x1, z1] = pl.ribos, ap = apdailaScenai() || { sienos: SIENOS[''].spalva, grindys: GRINDYS[''] };
    const med = (c, r = 0.9) => new THREE.MeshStandardMaterial({ color: new THREE.Color(c[0], c[1], c[2]), roughness: r, metalness: 0 });
    const siena = med(ap.sienos), balta = med([0.82, 0.81, 0.79], 0.5), durys = med([0.80, 0.79, 0.765], 0.5), audeklas = med([0.85, 0.83, 0.79]);
    const dangus = new THREE.MeshBasicMaterial({ color: 0xf2f7ff });
    // Dalis sienų šviesos — pastovi, kad nusuktos nuo saulės neatrodytų nudažytos kita spalva
    for (const m of [siena, balta, audeklas]) { m.emissive.copy(m.color).multiplyScalar(0.5); m.color.multiplyScalar(0.5); }
    const deti = (a, b, m) => { // dėžė tarp dviejų kampų
        const o = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])), m);
        o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
        o.receiveShadow = true;
        g.add(o);
        return o;
    };
    // Prie sienos s: t — išilgai, y — aukštis, n — nuo sienos paviršiaus į išorę (neigiamas — į kambarį)
    const taskas = (s, t, y, n) => ({ v: [t, y, z0 - n], a: [t, y, z1 + n], k: [x0 - n, y, t], d: [x1 + n, y, t] }[s]);
    const prie = (s, t0, t1, y0, y1, n0, n1, m) => deti(taskas(s, t0, y0, n0), taskas(s, t1, y1, n1), m);
    for (const s of ['v', 'd', 'a', 'k']) {
        const [L0, L1] = gulsciaSiena(s) ? [x0, x1] : [z0, z1];
        let t = L0 - 0.1;
        for (const q of pl.angos.filter((a) => a.siena === s).sort((a, b) => a.nuo - b.nuo)) {
            prie(s, t, q.nuo, 0, LUBOS, 0, 0.1, siena);
            if (q.apacia > 0) prie(s, q.nuo, q.iki, 0, q.apacia, 0, 0.1, siena);
            prie(s, q.nuo, q.iki, q.virsus, LUBOS, 0, 0.1, siena);
            t = q.iki;
            if (q.tipas === 'durys') {
                prie(s, q.nuo, q.iki, 0, q.virsus, 0.03, 0.07, durys);
                for (const [a, b, c, d] of [[q.nuo - 0.07, q.nuo + 0.03, 0, q.virsus + 0.07], [q.iki - 0.03, q.iki + 0.07, 0, q.virsus + 0.07], [q.nuo, q.iki, q.virsus - 0.03, q.virsus + 0.07]]) prie(s, a, b, c, d, -0.012, 0.03, durys);
                continue;
            }
            prie(s, q.nuo - 1, q.iki + 1, q.apacia - 0.6, q.virsus + 0.2, 0.5, 0.52, dangus);
            const n = Math.max(1, Math.round((q.iki - q.nuo) / 1.2));
            for (let i = 0; i <= n; i++) {
                const a = riboti(q.nuo + (q.iki - q.nuo) * i / n - 0.03, q.nuo, q.iki - 0.06);
                prie(s, a, a + 0.06, q.apacia, q.virsus, 0.06, 0.09, balta);
            }
            prie(s, q.nuo, q.iki, q.apacia, q.apacia + 0.06, 0.06, 0.09, balta);
            prie(s, q.nuo, q.iki, q.virsus - 0.06, q.virsus, 0.06, 0.09, balta);
        }
        prie(s, t, L1 + 0.1, 0, LUBOS, 0, 0.1, siena);
    }
    uzuolaidosKamerai(pl, nr).forEach((u) => { // kelios klostės
        const n = Math.max(3, Math.round((u.iki - u.nuo) / 0.09)), z = (u.iki - u.nuo) / n;
        for (let i = 0; i < n; i++) prie(u.siena, u.nuo + i * z, u.nuo + (i + 1) * z, 0.015, LUBOS - 0.06, i % 2 ? -0.10 : -0.14, i % 2 ? -0.13 : -0.17, audeklas);
    });
    deti([x0, LUBOS, z0], [x1, LUBOS + 0.02, z1], balta);
    // Grindys: lentos 14 cm × 1,6 m (betonas — vientisas)
    const gr = med([1, 1, 1], 0.6), c = document.createElement('canvas'), ctx = c.getContext('2d');
    c.width = 512; c.height = 448; // 3,2 × 2,8 m
    const spalva = (t) => '#' + new THREE.Color(...[0, 1, 2].map((i) => ap.grindys.a[i] + (ap.grindys.b[i] - ap.grindys.a[i]) * t)).getHexString();
    ctx.fillStyle = spalva(0.5); ctx.fillRect(0, 0, 512, 448);
    if (ap.grindys.rusis === 'medis') for (let e = 0; e < 20; e++) for (let i = -1; i < 2; i++) {
        ctx.fillStyle = spalva(0.3 + 0.45 * Math.abs(Math.sin(e * 12.9898 + ((i + 2) % 2) * 78.233)));
        ctx.fillRect(i * 256 + (e % 2) * 95, e * 22.4, 255, 21.8);
    }
    gr.map = new THREE.CanvasTexture(c);
    gr.map.colorSpace = THREE.SRGBColorSpace; gr.map.wrapS = gr.map.wrapT = THREE.RepeatWrapping; gr.map.anisotropy = 8;
    gr.map.repeat.set((x1 - x0) / 3.2, (z1 - z0) / 2.8);
    const pg = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), gr);
    pg.rotation.x = -Math.PI / 2; pg.position.set((x0 + x1) / 2, -0.001, (z0 + z1) / 2); pg.receiveShadow = true;
    g.add(pg);
    if (pl.kilimas) deti([pl.kilimas[0], 0, pl.kilimas[1]], [pl.kilimas[2], 0.007, pl.kilimas[3]], med([0.60, 0.56, 0.49], 1));
    // HOUMY paveikslas
    const v = pl.paveikslas, pus = v.plotis / 2, lw = v.plotis * 0.8 / 1.3;
    prie(v.siena, v.vidurys - pus, v.vidurys + pus, v.z - v.aukstis / 2, v.z + v.aukstis / 2, -0.03, 0, med([0.30, 0.19, 0.11], 0.5));
    prie(v.siena, v.vidurys - pus + 0.022, v.vidurys + pus - 0.022, v.z - v.aukstis / 2 + 0.022, v.z + v.aukstis / 2 - 0.022, -0.034, -0.02, med([0.80, 0.785, 0.75]));
    const logo = new THREE.Mesh(new THREE.PlaneGeometry(lw, lw * 88 / 510), new THREE.MeshBasicMaterial({ transparent: true, map: logotipas() }));
    logo.position.set(...taskas(v.siena, v.vidurys, v.z, -0.037));
    logo.rotation.y = { v: 0, a: Math.PI, k: Math.PI / 2, d: -Math.PI / 2 }[v.siena];
    g.add(logo);
    return g;
}
let logotipoTekstura = null;
function logotipas() {
    if (!logotipoTekstura) {
        const c = document.createElement('canvas'), im = new Image();
        c.width = 1020; c.height = 176;
        logotipoTekstura = new THREE.CanvasTexture(c);
        logotipoTekstura.colorSpace = THREE.SRGBColorSpace;
        im.onload = () => { c.getContext('2d').drawImage(im, 0, 0, 1020, 176); logotipoTekstura.needsUpdate = true; perpiesti = 2; };
        im.src = 'img/houmy-logo.svg';
    }
    return logotipoTekstura;
}

// 3D lange: „Kambaryje“ su kameromis — kambario vaizdas iš 📷 (tas pats kadras kaip tikroviškame); kitaip — laisvai sukamas baldas
function atnaujintiKambarioVaizda() {
    if (kambarioVaizdas) {
        scena.remove(kambarioVaizdas.grupe);
        kambarioVaizdas.grupe.traverse((o) => {
            if (!o.isMesh) return;
            o.geometry.dispose();
            if (o.material.map && o.material.map !== logotipoTekstura) o.material.map.dispose();
            o.material.dispose();
        });
        kambarioVaizdas = null;
    }
    const rodyti = langas.classList.contains('atvira') && !!sofa && kamerosNaudojamos();
    if (rodyti) {
        if (!laisvaKamera) laisvaKamera = { pozicija: kamera.position.clone(), fov: kamera.fov };
        const planas = kambarioPlanas();
        kameraNr = Math.min(kameraNr, planas.kameros.length - 1);
        kambarioVaizdas = { planas, grupe: kurtiKambari3D(planas, kameraNr) };
        scena.add(kambarioVaizdas.grupe);
        const c = planas.kameros[kameraNr];
        kamera.fov = c.fov; kamera.position.copy(c.pozicija); kamera.lookAt(c.taikinys);
        if (c.shift) kamera.setViewOffset(VAIZDO_PLOTIS, VAIZDO_AUKSTIS, 0, -c.shift * VAIZDO_AUKSTIS, VAIZDO_PLOTIS, VAIZDO_AUKSTIS);
        else kamera.clearViewOffset();
    } else if (laisvaKamera) {
        kamera.fov = laisvaKamera.fov; kamera.position.copy(laisvaKamera.pozicija); kamera.lookAt(valdymas.target);
        kamera.clearViewOffset(); // kitaip poslinkis persikeltų į laisvai sukamą baldą
        laisvaKamera = null;
    }
    grindys.visible = !rodyti;
    valdymas.enabled = !rodyti;
    const kameros = rodyti ? kambarioVaizdas.planas.kameros : [], beda = rodyti ? kameros[kameraNr].beda : '';
    langas.querySelector('.p3d-kameros').innerHTML = kameros.length > 1
        ? kameros.map((_, i) => `<button type="button" data-nr="${i}"${i === kameraNr ? ' class="aktyvi"' : ''}>📷 ${i + 1}</button>`).join('') : '';
    const susiduria = rodyti ? angosBeda() : '', praplesta = rodyti ? kambarioVaizdas.planas.praplesta : 0;
    langas.querySelector('.p3d-pav small').textContent = rodyti ? 'vaizdas iš 📷 — kamerą patraukite 2D plane' : 'sukite pirštu ar pele, artinkite dviem pirštais ar ratuku';
    pastabos([...(beda ? [{ tekstas: beda + ' (2D plane).', svarbi: true }] : []), ...(susiduria ? [{ tekstas: susiduria + '.', svarbi: true }] : []), ...langoPastabos,
        ...(praplesta >= 3 ? [{ tekstas: `Baldo 3D modelis didesnis už 2D matmenis — vaizde siena patraukta ${Math.round(praplesta)} cm.` }] : []),
        ...(rodyti ? [{ tekstas: 'Greita peržiūra — tikrą šviesą ir audinį parodys „✨ Tikroviškas vaizdas“.' }] : [])]);
    dydis();
}

// IWC audiniai rodomi originaliais vardais (duomenys.js ORIGINALUS_AUDINIAI). Tekstūrų aplankai ir audinys.json lieka su IWC
// vardais, todėl pervadinimas pasiekia ir jau įdiegtus įrankius.
function suOriginaliuVardu(a) {
    const [iwc, nr] = String(a.id || '').split('-'), o = a.gamintojas === 'IWC HOME' && ORIGINALUS_AUDINIAI[iwc];
    return o ? { ...a, pavadinimas: o.vardas + ' ' + nr } : a;
}

// Audiniai pagal baldo gamintoją: DESO siuva Wersal, kitas kolekcijas — IWC. savi — baldo gamintojo, kiti — likę.
function audiniaiBaldui(sarasas) {
    const gamintojai = new Set(lauko_moduliai().map((m) => (m.c === 'deso' ? 'Wersal' : 'IWC HOME')));
    const visi = (sarasas || []).filter(Boolean).map(suOriginaliuVardu);
    const arSavas = (a) => !a.gamintojas || !gamintojai.size || gamintojai.has(a.gamintojas);
    return { savi: visi.filter(arSavas), kiti: visi.filter((a) => !arSavas(a)) };
}

// Audinys iš pasiūlymo lauko „Audinys“ (laisvas tekstas, pvz. „Vinci 01, šviesiai pilkas“ ar „IWC Cini 01“) → turima tekstūra
// ({ id, pavadinimas, gamintojas } iš GET /blender/busena) arba null. Pirmas atpažintas „pavadinimas + numeris“, kuriam
// yra tekstūra; jei numerio nėra — „pavadinimas + spalva“ („Allegro Ash“). Pirmiau — baldo gamintojo audiniai, kad IWC
// kolekcijos CLOUD pavadinimas nebūtų palaikytas Wersal audiniu Cloud.
function atpazintiAudini(tekstas, sarasas) {
    const paprastas = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    let t = paprastas(tekstas);
    for (const [iwc, o] of Object.entries(ORIGINALUS_AUDINIAI)) t = t.replace(new RegExp('(^|[^a-z])' + o.ieskoti + '(?![a-z])', 'g'), '$1' + iwc);
    const { savi, kiti } = audiniaiBaldui(sarasas);
    for (const dalis of [savi, kiti]) {
        for (const m of t.matchAll(/([a-z]+)[\s._:–-]*(\d{1,3})(?![\da-z])/g)) {
            const id = m[1] + '-' + String(parseInt(m[2], 10)).padStart(2, '0');
            const rastas = dalis.find((a) => a.id === id);
            if (rastas) return rastas;
        }
        const pagalSpalva = dalis.find((a) => {
            const z = paprastas(a.pavadinimas).match(/^([a-z]+) \d+ ([a-z ]+)$/);
            return z && new RegExp('(^|[^a-z])' + z[1] + '[\\s._-]+' + z[2].replace(/ /g, '[\\s._-]+') + '(?![a-z])').test(t);
        });
        if (pagalSpalva) return pagalSpalva;
    }
    return null;
}

// Pasiūlymo su tikrovišku vaizdu ruošimo eiga: 3 etapai, laikmatis ir „Atšaukti“. Kol langelis rodomas, klaviatūra
// konfigūratoriui neperduodama (Ctrl+Z, Ctrl+V ir pan.), kad baldas nepasikeistų, kol ruošiamas jo vaizdas.
// pavadinimas ir etapai — kitam darbui (3D lango „Tikroviškas vaizdas“); be jų — kaip pasiūlymui.
const ETAPAI = ['Ruošiamas baldas', 'Skaičiuojamas tikroviškas vaizdas', 'Ruošiamas PDF'];
function pasiulymoEiga({ pavadinimas = 'Ruošiamas pasiūlymas su tikrovišku 3D', etapai = ETAPAI, vaizdu = vaizduSkaicius() } = {}) {
    const trukme = tikroviskoTrukme(vaizdu);
    const d = document.createElement('div');
    d.className = 'p3d-eiga';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-modal', 'true');
    d.style.cssText = 'position:fixed; inset:0; z-index:3000; background:rgba(0,0,0,0.35); display:flex; align-items:center; justify-content:center; font-family:inherit;';
    d.innerHTML = '<div style="background:#fff; border-radius:8px; padding:22px 26px; width:min(420px, 90vw); box-shadow:0 6px 30px rgba(0,0,0,0.25);">' +
        '<div class="pavadinimas" style="font-weight:bold; font-size:16px; margin-bottom:10px;"></div>' +
        '<ol class="etapai" style="margin:0 0 8px; padding-left:22px; font-size:14px; line-height:1.7;">' + etapai.map(() => '<li></li>').join('') + '</ol>' +
        '<div class="audinys" style="font-size:13px; color:#333; margin:0 0 6px;"></div>' +
        '<div class="laikas" style="font-size:26px; text-align:center; margin:4px 0;">0 s</div>' +
        '<div style="font-size:13px; color:#555; text-align:center;">Paprastai užtrunka apie ' + trukme + ' min. Kol ruošiama, baldo keisti negalima.</div>' +
        '<div style="text-align:center; margin-top:14px;"><button type="button" class="atsaukti" style="padding:8px 16px; background:#6c757d; color:#fff; border:none; border-radius:4px; cursor:pointer;">Atšaukti</button></div></div>';
    d.querySelector('.pavadinimas').textContent = pavadinimas;
    document.body.appendChild(d);
    const nutraukimas = new AbortController();
    const blokuoti = (e) => { e.stopPropagation(); e.preventDefault(); };
    window.addEventListener('keydown', blokuoti, true);
    const mygtukas = d.querySelector('.atsaukti');
    mygtukas.onclick = () => { mygtukas.disabled = true; mygtukas.textContent = 'Atšaukiama…'; nutraukimas.abort(); };
    const pradzia = performance.now();
    const laikas = d.querySelector('.laikas');
    const t = setInterval(() => { laikas.textContent = Math.round((performance.now() - pradzia) / 1000) + ' s'; }, 1000);
    let uzdaryta = false;
    const eiga = {
        signalas: nutraukimas.signal,
        etapas(n, priedas = '') { // 1–3; priedas — „ (1 iš 2)“
            d.querySelectorAll('.etapai li').forEach((li, i) => {
                li.textContent = (i < n - 1 ? '✓ ' : '') + etapai[i] + (i === n - 1 ? priedas : '');
                li.style.fontWeight = i === n - 1 ? 'bold' : 'normal';
                li.style.color = i < n - 1 ? '#2e7d32' : (i === n - 1 ? '#222' : '#999');
            });
            mygtukas.style.display = n >= 3 ? 'none' : ''; // PDF ruošiamas kelias sekundes — atšaukti nebėra ko
        },
        audinys(tekstas) { d.querySelector('.audinys').textContent = tekstas; }, // ką pardavėjas pamatys vaizde
        uzdaryti() {
            if (uzdaryta) return;
            uzdaryta = true;
            clearInterval(t);
            window.removeEventListener('keydown', blokuoti, true);
            d.remove();
        },
    };
    eiga.etapas(1);
    return eiga;
}

const atsauktaKlaida = () => Object.assign(new Error('atšaukta'), { atsaukta: true });

// Blender'io šešėlio gaudyklė grindyse pagauna ir švelnų aplinkos šešėlį iki pat kadro kraštų (permatomumas ~5,
// kai kur iki 50 iš 255) — ant balto lapo matytųsi stačiakampio riba (grafito: kraštas iki 240). Todėl permatomos
// grindų dalys prie kraštų palaipsniui išblukinamos iki nulio; baldas (nepermatomas) ir šešėlis po juo — neliečiami.
const KRASTO_BLUKINIMAS = 160; // px iš 1600 × 1000
function blukintiKrastus(ctx, w, h) {
    const d = ctx.getImageData(0, 0, w, h);
    const p = d.data;
    for (let y = 0; y < h; y++) {
        const dy = Math.min(y, h - 1 - y);
        for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4 + 3;
            if (p[i] >= 250) continue;
            const t = Math.min(dy, x, w - 1 - x) / KRASTO_BLUKINIMAS;
            if (t >= 1) continue;
            p[i] = Math.round(p[i] * t * t * (3 - 2 * t));
        }
    }
    ctx.putImageData(d, 0, 0);
}
// Kambarys, kameros ir apdaila — kad ruošiant vaizdą nepasikeistų nepastebėtai
const kambarioRaktas = () => JSON.stringify([tikroviskoAplinka(), ivestasKambarys(), interjerasIjungtas ? interjeroDuomenys() : null]);
const spalvosRaktas = () => audinioSpalva().spalva.toArray().map((x) => x.toFixed(4)).join(',');

// Užsako vaizdą vietiniam serveriui (jis paleidžia Blender'į). Grąžina { duomenys: PNG Blob, sekundes };
// atšaukus (signalas) — meta klaidą su atsaukta: true; nutraukus ryšį serveris sustabdo ir Blender'į.
// Jau suskaičiuotas lygiai toks pat vaizdas antrą kartą neskaičiuojamas (pvz. PDF iš naujo, pataisius kliento vardą).
const suskaiciuoti = new Map(); // scena (tekstu) → { duomenys, sekundes }
// Ar įrankis vis dar supranta kadro poslinkį; neatsako — paaiškins pati užklausa
const mokaPoslinki = (signal) => fetch('/blender/busena', { cache: 'no-store', signal }).then((r) => r.json()).then((b) => b.lygis >= TIESIOS_LYGIS, () => true);
async function uzsakytiBlender(scena, signalas) {
    const uzklausa = JSON.stringify(scena);
    // Moduliai scenoje surašyti ta tvarka, kuria atsisiuntė jų failai — vaizdui ji nesvarbi, todėl rakte surikiuojami
    const raktas = JSON.stringify({ ...scena, moduliai: scena.moduliai.map((m) => JSON.stringify(m)).sort() });
    if (suskaiciuoti.has(raktas)) return suskaiciuoti.get(raktas);
    // Įrankis grąžintas į senesnį (HOUMY.exe --grizti), o skirtukas liko atviras: poslinkio jis nesuprastų ir baldas būtų už kadro
    if (scena.kamera.shift && !(await mokaPoslinki(signalas))) throw new Error('įrankis grąžintas į ankstesnę versiją — perkraukite puslapį');
    let atsakas, duomenys;
    try {
        atsakas = await fetch('/blender/vaizdas', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: uzklausa, signal: signalas,
        });
        duomenys = atsakas.ok ? await atsakas.blob() : null;
    } catch (e) {
        if (signalas.aborted) throw atsauktaKlaida();
        throw new Error('vietinis serveris neatsako (ar paleistas HOUMY pardavėjo įrankis?)');
    }
    if (!atsakas.ok) throw new Error((await atsakas.text()) || ('serverio klaida ' + atsakas.status));
    const rezultatas = { duomenys, sekundes: Number(atsakas.headers.get('X-Skaiciavimas-S')) || null };
    if (suskaiciuoti.size >= 8) suskaiciuoti.delete(suskaiciuoti.keys().next().value);
    suskaiciuoti.set(raktas, rezultatas);
    return rezultatas;
}

// Blender'io vaizdas (permatomas fonas) → baltas fonas, kaip greitajame pasiūlymo vaizde, išblukinti šešėlio kraštai
// ir užrašas apačioje. Grąžina 1600 × 1000 drobę.
async function sudetiTikroviskaVaizda(duomenys, uzrasas, kambaryje = false) {
    const paveikslas = await createImageBitmap(duomenys);
    if (kambaryje) { // pilnas vaizdas su aplinka — fono ir blukinimo nereikia
        const d = document.createElement('canvas');
        d.width = VAIZDO_PLOTIS; d.height = VAIZDO_AUKSTIS;
        const c = d.getContext('2d');
        c.drawImage(paveikslas, 0, 0, VAIZDO_PLOTIS, VAIZDO_AUKSTIS);
        uzrasyti(c, uzrasas, true);
        return d;
    }
    const sluoksnis = document.createElement('canvas');
    sluoksnis.width = VAIZDO_PLOTIS; sluoksnis.height = VAIZDO_AUKSTIS;
    const sctx = sluoksnis.getContext('2d', { willReadFrequently: true });
    sctx.drawImage(paveikslas, 0, 0, VAIZDO_PLOTIS, VAIZDO_AUKSTIS);
    blukintiKrastus(sctx, VAIZDO_PLOTIS, VAIZDO_AUKSTIS);
    const galutine = document.createElement('canvas');
    galutine.width = VAIZDO_PLOTIS; galutine.height = VAIZDO_AUKSTIS;
    const ctx = galutine.getContext('2d');
    ctx.fillStyle = PASIULYMO_FONAS;
    ctx.fillRect(0, 0, VAIZDO_PLOTIS, VAIZDO_AUKSTIS);
    ctx.drawImage(sluoksnis, 0, 0);
    uzrasyti(ctx, uzrasas);
    return galutine;
}

// Užrašas vaizdo apačioje, kai vaizde — audinys su gamintojo tekstūra
function uzrasasSuAudiniu(audinys) {
    const pg = pasirinktosPagalves();
    return (pg.length ? pagalviuZodis(pg) + ' vaizde nerodomos · ' : '') + 'Audinys ' + audinys.pavadinimas + ' · atspalvis orientacinis' + (yraIsskleistu() ? ' · miegama dalis suskleista' : '');
}

// Tikroviškas vaizdas pasiūlymo antram lapui: tas pats baldas, kampas, spalva, dydis, fonas ir užrašas, kaip greitajame
// vaizde, tik suskaičiuotas Blender'yje. eiga — iš pasiulymoEiga(). Grąžina tą patį kaip pasiulymoVaizdas3D (+ sekundes)
// arba { klaida } (ne visi moduliai turi 3D); nepavykus — meta klaidą su paaiškinimu (atšaukus — su atsaukta: true).
// audinioTekstas — pasiūlymo lauko „Audinys“ tekstas: jei jame atpažįstamas audinys, kurio tekstūra yra šiame
// kompiuteryje (3d-audiniai/), vaizde — tas audinys (tada grąžinama ir audinys: pavadinimas); kitaip — spalva.
// Ką tikroviškas vaizdas parodys su dabartiniu baldu ir įrašytu audiniu — pasiūlymo lange, prieš paspaudžiant mygtuką
// (Codex planas, 2026-12-11). Tos pačios taisyklės kaip pasiulymoVaizdasBlender. sarasas — /blender/busena audiniai.
// demesio — trumpas įspėjimas, kuris lange lieka matomas (visas tekstas — po „i“); '' — viskas kaip tikėtasi.
function tikroviskoVaizdoAprasas(audinioTekstas, sarasas) {
    const g = ar3DGalimas();
    if (!g.galima) {
        const t = 'Tikroviškas 3D šiam baldui negalimas. ' + g.priezastis;
        return { galima: false, tekstas: t.replace(/\.$/, ''), demesio: t };
    }
    const kolekcijos = [...new Set(lauko_moduliai().map((m) => String(m.c || '').toUpperCase()))].join(' + ');
    const audinys = atpazintiAudini(audinioTekstas, sarasas);
    const k = tikroviskoAplinka() === 'kambarys' ? ivestasKambarys() : null;
    const telpa = k && telpaKambaryje();
    const kameros = kamerosNaudojamos() ? pdfKameros().map((i) => ({ ...kamerosVieta(interjeroDuomenys().kameros[i], k), i })) : [];
    const kur = tikroviskoAplinka() === 'baltas' ? '' : ' · ' + kambarioTekstas({ matmenys: telpa ? k.w + ' × ' + k.h + ' cm' : '', netelpa: k && !telpa, kameros: kameros.length });
    const irasytas = !!String(audinioTekstas || '').trim();
    const spalva = audinioSpalva().neutrali ? 'neutrali spalva' : 'pasirinkta spalva (orientacinė)';
    const demesio = [];
    if (!audinys && irasytas) demesio.push('Šio audinio tekstūros nėra — tikroviškame 3D bus ' + spalva + '.');
    if (k && !telpa) demesio.push('Į įvestą kambarį baldas netelpa — tikroviškame 3D bus standartinis kambarys.');
    const plane = kameros.length ? baldasPlane(k) : null;
    kameros.forEach((c) => {
        const beda = kamerosBeda(c, plane, kamerosKadras(kamerosTaskas(c), plane.taskai));
        if (beda) demesio.push((interjeroDuomenys().kameros.length > 1 ? '📷 ' + (c.i + 1) + ': ' : '') + beda + '.');
    });
    if (kameros.length && angosBeda()) demesio.push(angosBeda() + '.');
    return { galima: true, demesio: demesio.join(' '), tekstas: 'Tikroviškame 3D: ' + kolekcijos +
        (audinys ? ' su ' + audinys.pavadinimas + ' gamintojo tekstūra'
            : ' — ' + (irasytas ? 'šio audinio tekstūros nėra' : 'audinys nenurodytas') + ', bus ' + spalva) + kur };
}

async function pasiulymoVaizdasBlender(eiga, audinioTekstas = '') {
    const g = ar3DGalimas();
    if (!g.galima) return { klaida: g.priezastis };
    const visi = lauko_moduliai();
    await paruostiSofa(visi);
    const { taikinys, kryptis, isLango } = pasiulymoKadras(visi);
    let audinys = null;
    try {
        const b = await (await fetch('/blender/busena', { cache: 'no-store', signal: eiga.signalas })).json();
        audinys = atpazintiAudini(audinioTekstas, b.audiniai);
    } catch (e) {
        if (eiga.signalas.aborted) throw atsauktaKlaida(); // kitaip — be audinio; serverio klaidą parodys užklausa žemiau
    }
    const { kb, scenos } = tikroviskosScenos(taikinys, kryptis, audinys), scena = scenos[0];
    if (audinys) scenos.forEach((s) => { s.uzrasas = uzrasasSuAudiniu(audinys); });
    eiga.audinys((audinys ? 'Audinys vaizde: ' + audinys.pavadinimas + ' (gamintojo tekstūra)'
        : (String(audinioTekstas || '').trim() ? 'Šio audinio tekstūros nėra — vaizde ' : 'Audinys nenurodytas — vaizde ') +
          (scena.neutrali ? 'neutrali spalva' : 'pasirinkta spalva')) + ' · ' + kambarioTekstas(kb));
    const pradinis = isdestymoRaktas(visi) + '#' + spalvosRaktas() + '#' + kambarioRaktas();
    if (eiga.signalas.aborted) throw atsauktaKlaida();
    const gauti = [];
    for (const s of scenos) {
        eiga.etapas(2, scenos.length > 1 ? ` (${gauti.length + 1} iš ${scenos.length})` : '');
        gauti.push(await uzsakytiBlender(s, eiga.signalas));
    }
    const sekundes = gauti.reduce((a, r) => a + (r.sekundes || 0), 0) || null;
    // Saugiklis: jei, kol skaičiuota, baldas, spalva ar kambarys vis dėlto pasikeitė — šis vaizdas pasiūlymui netinka
    if (isdestymoRaktas(lauko_moduliai()) + '#' + spalvosRaktas() + '#' + kambarioRaktas() !== pradinis) {
        throw new Error('kol ruoštas vaizdas, baldas, spalva ar kambarys buvo pakeisti — paspauskite mygtuką dar kartą');
    }
    eiga.etapas(3);
    const vaizdai = [];
    for (const r of gauti) vaizdai.push((await sudetiTikroviskaVaizda(r.duomenys, scena.uzrasas, !!kb)).toDataURL('image/jpeg', 0.92));
    return {
        vaizdas: vaizdai[0], kitiVaizdai: vaizdai.slice(1), pagalves: pasirinktosPagalves().length > 0, papildomosPagalves: papildomosPagalves(pasirinktosPagalves()), kampasIsLango: isLango,
        neutrali: audinys ? false : scena.neutrali, audinys: audinys ? audinys.pavadinimas : null, suskleista: yraIsskleistu(),
        sekundes, kambarys: kb ? { matmenys: kb.matmenys } : null,
    };
}

// ---------- 3D lango mygtukas „Tikroviškas vaizdas“ (tik pardavėjo kompiuteryje) ----------
// Tas pats Blender'io vaizdas kaip PDF antrame lape, tik be PDF: tuo kampu, kuriuo baldas DABAR pasuktas 3D lange
// (priartinimas nepaisomas — visas baldas kadre), su šalia mygtuko pasirinktu audiniu. Rezultatas rodomas 3D lange,
// jį galima išsaugoti JPG. Pasiūlymo laukas „Audinys“ nekeičiamas (iš jo tik parenkamas pradinis audinys).
// Svetainėje internete mygtuko nėra: rodomas tik localhost, kai vietinis serveris sako, kad Blender'is yra.
const LANGO_ETAPAI = ['Ruošiamas baldas', 'Skaičiuojamas tikroviškas vaizdas', 'Rodomas vaizdas'];
let tikroviskoSarasas = null; // /blender/busena audiniai ({ id, pavadinimas, gamintojas })
let langoAudinys = '', laukoAudinys = null; // 3D lange pasirinktas audinio id ('' — be faktūros); paskutinis lauko audinys
let tikroviskasRuosiamas = false, tikroviskaDrobe = null;

async function tikroviskoBusena() {
    if (window.HOUMY_KLIENTO_REZIMAS || !['localhost', '127.0.0.1'].includes(location.hostname)) return null;
    try {
        const r = await fetch('/blender/busena', { cache: 'no-store' });
        const j = r.ok ? await r.json() : null;
        return j && j.galima === true ? (Array.isArray(j.audiniai) ? j.audiniai : []) : null;
    } catch (e) { return null; }
}

// rodyti: false — paslėpti; true — parodyti, jei šiame kompiuteryje veikia įrankis su Blender'iu.
// galima: false — visi moduliai turi turėti 3D (kitaip vaizdas rodytų kitokį baldą), mygtukas tada neaktyvus.
async function rodytiTikroviskaMygtuka(rodyti, galima = true) {
    const btn = langas.querySelector('.p3d-tikroviskas'), sel = langas.querySelector('.p3d-audinys'), apl = langas.querySelector('.p3d-aplinka');
    if (!rodyti) { btn.style.display = 'none'; sel.style.display = 'none'; apl.style.display = 'none'; return; }
    const sarasas = await tikroviskoBusena();
    if (!sarasas || !langas.classList.contains('atvira')) return;
    tikroviskoSarasas = sarasas.map(suOriginaliuVardu);
    // Pradinis audinys — iš pasiūlymo lauko „Audinys“, jei jis pasikeitė; kitaip — paskutinis pasirinktas 3D lange
    let lauke = '';
    try { const a = atpazintiAudini(document.getElementById('client-fabric')?.value, sarasas); lauke = a ? a.id : ''; } catch (e) { }
    if (lauke !== laukoAudinys) { laukoAudinys = lauke; langoAudinys = lauke; }
    // Sąraše — baldo gamintojo audiniai (ir lauke įrašytas, jei jis kito gamintojo)
    const { savi, kiti } = audiniaiBaldui(sarasas);
    const rodomi = [...savi.sort((a, b) => a.pavadinimas.localeCompare(b.pavadinimas, 'lt', { numeric: true })), ...kiti.filter((a) => a.id === lauke)];
    if (langoAudinys && !rodomi.some((a) => a.id === langoAudinys)) langoAudinys = rodomi.some((a) => a.id === lauke) ? lauke : '';
    sel.innerHTML = '';
    const be = document.createElement('option');
    be.value = '';
    be.textContent = audinioSpalva().neutrali ? 'Be audinio (neutrali spalva)' : 'Be audinio (paletės spalva)';
    sel.appendChild(be);
    rodomi.forEach((a) => { const o = document.createElement('option'); o.value = a.id; o.textContent = a.pavadinimas; sel.appendChild(o); });
    sel.value = langoAudinys;
    btn.disabled = !galima;
    btn.title = galima ? 'Suskaičiuoti tikrovišką vaizdą (Blender) tuo kampu, kuriuo dabar pasukta sofa — apie 2–4 min'
        : 'Ne visi moduliai turi 3D — tikroviškas vaizdas rodytų kitokį baldą';
    apl.value = tikroviskoAplinka();
    sel.style.display = '';
    apl.style.display = '';
    btn.style.display = '';
}

const rezultatasAtviras = () => !!langas && langas.querySelector('.p3d-rezultatas').classList.contains('atviras');
// Kol rodomas tikroviškas vaizdas, viršutinės juostos mygtukai (greitojo vaizdo „Išsaugoti vaizdą“ ir kt.) paslepiami,
// kad nebūtų dviejų „išsaugoti“; lieka „Uždaryti“.
function sleptiRezultata() {
    if (!langas) return;
    langas.querySelector('.p3d-rezultatas').classList.remove('atviras');
    langas.classList.remove('rodomas-rezultatas');
}

async function tikroviskasVaizdasLange() {
    if (tikroviskasRuosiamas || !renderer || !sofa || !atidarytoRaktas) return;
    const g = ar3DGalimas();
    if (!g.galima) { alert('Tikroviškas vaizdas negalimas. ' + g.priezastis); return; }
    tikroviskasRuosiamas = true;
    const btn = langas.querySelector('.p3d-tikroviskas');
    btn.disabled = true;
    const audinys = (tikroviskoSarasas || []).find((a) => a.id === langoAudinys) || null;
    // Kampas — kaip dabar pasukta 3D lange (kaip „Išsaugoti vaizdą“); kadras — visas baldas
    const taikinys = valdymas.target.clone();
    const kryptis = kamera.position.clone().sub(valdymas.target).normalize();
    const eiga = pasiulymoEiga({ pavadinimas: 'Ruošiamas tikroviškas 3D vaizdas', etapai: LANGO_ETAPAI, vaizdu: 1 });
    try {
        const { kb, scenos: [scena] } = tikroviskosScenos(taikinys, kryptis, audinys, kameraNr); // iš 📷 — ta, kurios vaizdas rodomas
        if (audinys) scena.uzrasas = uzrasasSuAudiniu(audinys);
        const kas = (audinys ? 'audinys ' + audinys.pavadinimas + ' (gamintojo tekstūra)' : (scena.neutrali ? 'be audinio, neutrali spalva' : 'be audinio, paletės spalva')) + ' · ' + kambarioTekstas(kb);
        eiga.audinys('Vaizde: ' + kas);
        if (eiga.signalas.aborted) throw atsauktaKlaida();
        eiga.etapas(2);
        const { duomenys, sekundes } = await uzsakytiBlender(scena, eiga.signalas);
        eiga.etapas(3);
        tikroviskaDrobe = await sudetiTikroviskaVaizda(duomenys, scena.uzrasas, !!kb);
        const r = langas.querySelector('.p3d-rezultatas');
        r.querySelector('img').src = tikroviskaDrobe.toDataURL('image/jpeg', 0.92);
        const trukme = sekundes ? ' · skaičiuota ' + (sekundes >= 60 ? Math.floor(sekundes / 60) + ' min ' : '') + Math.round(sekundes % 60) + ' s' : '';
        r.querySelector('.p3d-rez-info').textContent = 'Tikroviškas vaizdas · ' + kas + trukme + (kb && kb.kameros ? '.' : kb && kb.scena.numatyta ? '. Kampas — interjero (3D lange baldo nepasukote).' : '. Kampas — kaip pasukote 3D lange.');
        r.classList.add('atviras');
        langas.classList.add('rodomas-rezultatas');
    } catch (e) {
        if (!e.atsaukta) {
            console.error('Tikroviškas vaizdas:', e);
            alert('Nepavyko paruošti tikroviško vaizdo: ' + e.message);
        }
    } finally {
        eiga.uzdaryti();
        tikroviskasRuosiamas = false;
        btn.disabled = false;
    }
}

function issaugotiTikroviska() {
    if (!tikroviskaDrobe) return;
    tikroviskaDrobe.toBlob((blob) => {
        if (!blob) { alert('Nepavyko išsaugoti vaizdo.'); return; }
        const d = new Date(), du = (x) => String(x).padStart(2, '0');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `HOUMY-tikroviskas-3D-${d.getFullYear()}-${du(d.getMonth() + 1)}-${du(d.getDate())}-${du(d.getHours())}${du(d.getMinutes())}.jpg`;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    }, 'image/jpeg', 0.92);
}

// Kraunama tik paspaudus „3D" arba pažymėjus „Pridėti 3D vaizdą" (funkcijos.js: ikelti3D()),
// kad Three.js nelėtintų konfigūratoriaus.
export { atidaryti3D, uzdaryti3D, ar3DGalimas, pasiulymoVaizdas3D, pasiulymoVaizdasBlender, pasiulymoEiga, atpazintiAudini, tikroviskoVaizdoAprasas, tikroviskoAplinka, tikroviskoTrukme, ijungtiInterjera, paruostiPasiulymo3D, rodytiPasiulymo3D, artintiPasiulymo3D, atkurtiPasiulymo3D };
window.atidaryti3D = atidaryti3D;
window.uzdaryti3D = uzdaryti3D;
