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
// kolekcija → modulio id → { failas, veidrodis, atlosas }
// atlosas: modulio atlošas nepasuktas stovi gale (žiūri į +Z, t. y. į 2D plano apačią) — pagal tokius modulius
// nustatomas baldo priekis (kamera, šviesa). Kampiniai (CLOUD EN, DESO C) — ne: jų atlošas dviejose pusėse; DESO OTM1S — šone.
const MODELIAI = {
    lazy: {
        a: { failas: 'lazy/Lazy_A.glb' },
        b: { failas: 'lazy/Lazy_B.glb' },
        c: { failas: 'lazy/Lazy_C.glb' },
        d: { failas: 'lazy/Lazy_D.glb' },
        op1: { failas: 'lazy/Lazy_OP_1.glb', atlosas: true },
        op2: { failas: 'lazy/Lazy_OP_2.glb', atlosas: true },
        bok1l: { failas: 'lazy/Lazy_Bok_1.glb' },
        bok1p: { failas: 'lazy/Lazy_Bok_1.glb', veidrodis: true },
        bok2l: { failas: 'lazy/Lazy_Bok_2.glb' },
        bok2p: { failas: 'lazy/Lazy_Bok_2.glb', veidrodis: true },
    },
    // CLOUD: juosmens pagalvėlės — modulio dalis (kaip 2D brėžinyje), modeliuose paliktos; C porankis jau pasuktas
    // išilgai gylio. Porankiai simetriški — P (dešinysis) dėl tvarkos veidrodinis, kaip LAZY.
    cloud: {
        e1: { failas: 'cloud/Cloud_E1.glb', atlosas: true },
        e15: { failas: 'cloud/Cloud_E15.glb', atlosas: true },
        e2: { failas: 'cloud/Cloud_E2.glb', atlosas: true },
        es25: { failas: 'cloud/Cloud_ES25.glb', atlosas: true },
        es3: { failas: 'cloud/Cloud_ES3.glb', atlosas: true },
        es4: { failas: 'cloud/Cloud_ES4.glb', atlosas: true },
        ch3: { failas: 'cloud/Cloud_CH3.glb', atlosas: true },
        ch4: { failas: 'cloud/Cloud_CH4.glb', atlosas: true },
        en: { failas: 'cloud/Cloud_EN.glb' },
        pf80: { failas: 'cloud/Cloud_PF80.glb' },
        pf100: { failas: 'cloud/Cloud_PF100.glb' },
        pf3: { failas: 'cloud/Cloud_PF3.glb' },
        pf4: { failas: 'cloud/Cloud_PF4.glb' },
        pf5: { failas: 'cloud/Cloud_PF5.glb' },
        al: { failas: 'cloud/Cloud_A.glb' },
        ap: { failas: 'cloud/Cloud_A.glb', veidrodis: true },
        bl: { failas: 'cloud/Cloud_B.glb' },
        bp: { failas: 'cloud/Cloud_B.glb', veidrodis: true },
        cl: { failas: 'cloud/Cloud_C.glb' },
        cp: { failas: 'cloud/Cloud_C.glb', veidrodis: true },
    },
    // DIZY, CORE, MUTO: modelis su porankiu (ar kampu) kairėje — L, dešinėje — P (veidrodis). Ko IWC neturi (DIZY ES1,
    // CH1, PF3, PF4; CORE ESF2, CH1, B ir K variantai, PF1,5), padaryta iš to paties gamintojo modelio pagal 2D matmenis —
    // žr. irankiai/moduliu-modeliai.py.
    dizy: {
        es15: { failas: 'dizy/Dizy_ES15.glb', atlosas: true }, ...kaireDesine('es15', 'dizy/Dizy_ES15_L.glb', true),
        es1: { failas: 'dizy/Dizy_ES1.glb', atlosas: true }, ...kaireDesine('es1', 'dizy/Dizy_ES1_L.glb', true),
        ch15: { failas: 'dizy/Dizy_CH15.glb', atlosas: true }, ...kaireDesine('ch15', 'dizy/Dizy_CH15_L.glb', true),
        ch1: { failas: 'dizy/Dizy_CH1.glb', atlosas: true }, ...kaireDesine('ch1', 'dizy/Dizy_CH1_L.glb', true),
        en: { failas: 'dizy/Dizy_EN.glb' }, ...kaireDesine('ens', 'dizy/Dizy_ENS_L.glb'),
        pf1: { failas: 'dizy/Dizy_PF1.glb' }, pf2: { failas: 'dizy/Dizy_PF2.glb' },
        pf3: { failas: 'dizy/Dizy_PF3.glb' }, pf4: { failas: 'dizy/Dizy_PF4.glb' },
    },
    // CORE ESF (su miegama dalimi) suskleistas atrodo taip pat kaip ES — tas pats IWC modelis
    core: {
        ...coreEile('es15', 'ES15'), ...coreEile('esf15', 'ES15'), ...coreEile('esf2', 'ESF2'), ...coreEile('esf25', 'ESF25'),
        ...coreEile('ch1', 'CH1'), ...coreEile('ch15', 'CH15'),
        ...kaireDesine('en_', 'core/Core_EN.glb'), ...kaireDesine('en2_', 'core/Core_EN2.glb'),
        pf15: { failas: 'core/Core_PF15.glb' },
    },
    muto: {
        e15: { failas: 'muto/Muto_E15.glb', atlosas: true }, ...kaireDesine('e15', 'muto/Muto_E15_L.glb', true),
        ch15: { failas: 'muto/Muto_CH15.glb', atlosas: true }, ...kaireDesine('ch15', 'muto/Muto_CH15_L.glb', true),
        ...kaireDesine('en15', 'muto/Muto_EN15_L.glb'), ...kaireDesine('en', 'muto/Muto_EN_L.glb'),
        pf1: { failas: 'muto/Muto_PF1.glb' }, pf2: { failas: 'muto/Muto_PF2.glb' },
        stk45x21: { failas: 'muto/Muto_STK45x21.glb' }, stk45x29: { failas: 'muto/Muto_STK45x29.glb' },
        stk85x21: { failas: 'muto/Muto_STK85x21.glb' }, stk85x29: { failas: 'muto/Muto_STK85x29.glb' },
        stks21: { failas: 'muto/Muto_STKS21.glb' }, stks29: { failas: 'muto/Muto_STKS29.glb' },
    },
    cushy: {
        es15: { failas: 'cushy/Cushy_ES15.glb', atlosas: true }, ...kaireDesine('es15', 'cushy/Cushy_ES15_L.glb', true),
        ...kaireDesine('ch15', 'cushy/Cushy_CH15_L.glb', true), en: { failas: 'cushy/Cushy_EN.glb' },
        pf1: { failas: 'cushy/Cushy_PF1.glb' }, pf2: { failas: 'cushy/Cushy_PF2.glb' }, pf3: { failas: 'cushy/Cushy_PF3.glb' },
    },
    // DREAM PF1 — iš CH3 sėdynės (IWC pufo failo neturi)
    dream: {
        ch3: { failas: 'dream/Dream_CH3.glb', atlosas: true }, es3: { failas: 'dream/Dream_ES3.glb', atlosas: true },
        es4: { failas: 'dream/Dream_ES4.glb', atlosas: true },
        ...kaireDesine('a', 'dream/Dream_A.glb'), ...kaireDesine('b', 'dream/Dream_B.glb'), pf1: { failas: 'dream/Dream_PF1.glb' },
    },
    // HOLA moduliai — iš IWC ištisų sofų; PF1 — iš CH3 sėdynės
    hola: {
        ch3: { failas: 'hola/Hola_CH3.glb', atlosas: true }, es3: { failas: 'hola/Hola_ES3.glb', atlosas: true },
        es4: { failas: 'hola/Hola_ES4.glb', atlosas: true },
        ...kaireDesine('a', 'hola/Hola_A.glb'), ...kaireDesine('b', 'hola/Hola_B.glb'), pf1: { failas: 'hola/Hola_PF1.glb' },
    },
    mint: {
        ...kaireDesine('es15', 'mint/Mint_ES15_L.glb', true), ...kaireDesine('ch', 'mint/Mint_CH_L.glb', true),
        s4: { failas: 'mint/Mint_S4.glb', atlosas: true },
    },
    pillove: {
        es1: { failas: 'pillove/Pillove_ES1.glb', atlosas: true }, es15: { failas: 'pillove/Pillove_ES15.glb', atlosas: true },
        ch1: { failas: 'pillove/Pillove_CH1.glb', atlosas: true }, ch15: { failas: 'pillove/Pillove_CH15.glb', atlosas: true },
        pf1: { failas: 'pillove/Pillove_PF1.glb' }, pf15: { failas: 'pillove/Pillove_PF15.glb' },
        pf3: { failas: 'pillove/Pillove_PF3.glb' }, pf4: { failas: 'pillove/Pillove_PF4.glb' },
        ...kaireDesine('a', 'pillove/Pillove_A.glb'), ...kaireDesine('b', 'pillove/Pillove_B.glb'),
    },
    stone: {
        e1: { failas: 'stone/Stone_E1.glb', atlosas: true }, e15: { failas: 'stone/Stone_E15.glb', atlosas: true },
        e2: { failas: 'stone/Stone_E2.glb', atlosas: true }, es3: { failas: 'stone/Stone_ES3.glb', atlosas: true },
        es4: { failas: 'stone/Stone_ES4.glb', atlosas: true }, en: { failas: 'stone/Stone_EN.glb' },
        ch3: { failas: 'stone/Stone_CH3.glb', atlosas: true }, ch4: { failas: 'stone/Stone_CH4.glb', atlosas: true },
        ...kaireDesine('arm_a_', 'stone/Stone_A.glb'), ...kaireDesine('arm_b1_', 'stone/Stone_B.glb'),
        ...kaireDesine('arm_b2_', 'stone/Stone_B2.glb'), ...kaireDesine('arm_c_', 'stone/Stone_C.glb'),
        arm_d1: { failas: 'stone/Stone_D1.glb' }, arm_d2: { failas: 'stone/Stone_D2.glb' },
        pf3: { failas: 'stone/Stone_PF3.glb' }, pf4: { failas: 'stone/Stone_PF4.glb' }, pf5: { failas: 'stone/Stone_PF5.glb' },
    },
    // DESO (Wersal CANDELO): moduliai — iš Wersal ištisų kampų, A (70) ir B (80) skiriasi sėdynės gyliu
    deso: {
        ...desoEile('a'), ...desoEile('b'),
        pufas_80: { failas: 'deso/Deso_PF80.glb' }, pufas_90: { failas: 'deso/Deso_PF90.glb' },
    },
};
// L — modelis toks, koks yra (porankis kairėje), P — jo veidrodis
function kaireDesine(id, failas, atlosas = false) {
    return { [id + 'l']: { failas, atlosas }, [id + 'p']: { failas, atlosas, veidrodis: true } };
}
function desoEile(v) {
    const f = (vardas) => `deso/Deso_${vardas}_${v.toUpperCase()}.glb`, r = {
        ['1bb_' + v]: { failas: f('1BB'), atlosas: true }, ['2bb_' + v]: { failas: f('2BB'), atlosas: true }, ['c_' + v]: { failas: f('C') } };
    for (const [id, vardas, atlosas] of [['1', '1L', true], ['2', '2L', true], ['otm_', 'OTM', true], ['otm1s_', 'OTM1S', false]])
        for (const [p, m] of Object.entries(kaireDesine('', f(vardas), atlosas))) r[id + p + '_' + v] = m;
    return r;
}
// CORE eilė: be porankio, A ir B porankiai, K — ilgesnis atlošas
function coreEile(id, vardas) {
    const r = { [id]: { failas: `core/Core_${vardas}.glb`, atlosas: true } };
    for (const v of ['a', 'b', 'k']) Object.assign(r, kaireDesine(`${id}_${v}_`, `core/Core_${vardas}_${v.toUpperCase()}.glb`, true));
    return r;
}
const AUDINIO_SPALVA = 0xbdb3a4; // neutralus smėlinis (šviesesnis „išblunka" ir nesimato siūlių)

// Atspalvis (A1, 3D-PLANAS.md): sofa nudažoma 2D paletėje pasirinkta spalva (funkcijos.js:
// appSettings.fabricColor). Balta („Standartinė") yra ir numatytoji, todėl balta sofa rodoma tik tada, kai pardavėjas
// spalvą pasirinko pats (appSettings.spalvaPasirinkta); kitaip — neutrali smėlinė, kaip anksčiau. Paletės spalva
// nesusieta su konkrečiu audiniu — todėl vaizde ir pasiūlyme rašoma „orientacinis atspalvis".
// Pamatuota (2026-12-10): esant švelniai šviesai, sofos vidutinis atspalvis vaizde ~15 % šviesesnis už medžiagos
// spalvą. Todėl paletės spalva patamsinama (ATSPALVIO_KOEF), kad sofa vidutiniškai atrodytų kaip taškelis paletėje.
// Šviesiausios (balta, kreminė) apribojamos (SVIESIAUSIA), kitaip balta sofa tokio pat šviesumo kaip fonas ir susilieja.
const ATSPALVIO_KOEF = 0.74, SVIESIAUSIA = 0.55; // tiesine skale
function audinioSpalva() {
    let hex = '', pasirinkta = false;
    try { hex = String(appSettings.fabricColor || '').toLowerCase(); pasirinkta = !!appSettings.spalvaPasirinkta; } catch (e) { /* be funkcijos.js */ }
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
  <div class="p3d-busena"></div>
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
    langas.querySelector('.p3d-kojos select').addEventListener('change', (e) => { window.dizyKojos(e.target.value); perdazyti(); });
    langas.querySelector('.p3d-audinys').addEventListener('change', (e) => { langoAudinys = e.target.value; });
    langas.querySelector('.p3d-aplinka').addEventListener('change', (e) => { tikroviskoAplinka(e.target.value); });
    langas.querySelector('.p3d-rez-saugoti').addEventListener('click', issaugotiTikroviska);
    langas.querySelector('.p3d-rez-grizti').addEventListener('click', sleptiRezultata);
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || !langas.classList.contains('atvira')) return;
        if (rezultatasAtviras()) sleptiRezultata(); else uzdaryti3D(); // Esc pirmiausia grąžina iš tikroviško vaizdo į 3D
    });
    window.addEventListener('resize', dydis);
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
    const w = Math.max(1, v.clientWidth), h = Math.max(1, v.clientHeight);
    renderer.setSize(w, h, false);
    kamera.aspect = w / h;
    kamera.updateProjectionMatrix();
    perpiesti = 2;
}

// Piešiama tik kai baldas sukamas ar kas nors pasikeitė — ramybėje 3D langas kompiuterio ir telefono neapkrauna.
function ciklas() {
    if (!veikia) return;
    requestAnimationFrame(ciklas);
    const juda = valdymas.update();
    if (!juda && perpiesti <= 0) return;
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
    atidarytoRaktas = '';
    const visi = lauko_moduliai();
    const kojos = langas.querySelector('.p3d-kojos');
    kojos.querySelector('select').value = typeof dizyKojosPasirinktos === 'function' ? dizyKojosPasirinktos() : '';
    kojos.style.display = visi.some((m) => m.c === 'dizy') ? '' : 'none'; // ir klientui: juodų ir šviesių kaina vienoda (Ramūnas, 2026-12-14)
    const su3d = visi.filter((m) => MODELIAI[m.c]?.[m.id]);
    const be3d = visi.filter((m) => !MODELIAI[m.c]?.[m.id]);
    if (!su3d.length) {
        busena(visi.length
            ? 'Šie moduliai 3D vaizdo dar neturi: ' + [...new Set(be3d.map((m) => m.vardas))].join(', ') + '.'
            : 'Darbo lauke nėra modulių. Sudėliokite baldą ir spauskite „3D“.');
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
        const p = [];
        // Trūksta modulio → baldas atrodytų kitokios formos: tokio vaizdo neleidžiame išsaugoti (pasiūlymui netinka).
        if (be3d.length) p.push({ tekstas: 'Šiame 3D vaizde nerodoma: ' + [...new Set(be3d.map((m) => m.vardas))].join(', ') + '. Todėl vaizdo išsaugoti negalima — jis rodytų kitokį baldą.', svarbi: true });
        const pagalves = pasirinktosPagalves();
        if (pagalves.length) p.push({ tekstas: 'Pasirinktos ' + pagalviuZodis(pagalves).toLowerCase() + ' šiame 3D vaizde nerodomos.', svarbi: true });
        if (visi.some((m) => m.isskleistas)) p.push({ tekstas: 'Miegama dalis 3D vaizde parodyta suskleista.', svarbi: true });
        p.push({ tekstas: audinioSpalva().neutrali
            ? 'Audinys parodytas neutralia spalva, tikra spalva gali skirtis.'
            : 'Atspalvis orientacinis' + (window.HOUMY_KLIENTO_REZIMAS ? '' : ' — pagal paletėje pasirinktą spalvą') + '; tikro audinio spalva gali skirtis.' });
        pastabos(p);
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
        paskutinisKampas = { raktas: atidarytoRaktas, kryptis: kamera.position.clone().sub(valdymas.target).normalize() };
        try { localStorage.setItem(KAMPO_RAKTAS, JSON.stringify({ raktas: paskutinisKampas.raktas, kryptis: paskutinisKampas.kryptis.toArray() })); } catch (e) { }
    }
    sleptiRezultata();
    langas.classList.remove('atvira');
    veikia = false;
}

// Vaizdas: visada gulsčias 1600 × 1000 (pasiūlymui), duota kryptimi, visas baldas kadre (priartinimas
// nepaisomas) — ir telefone, ir kompiuteryje vienodas. Apačioje — užrašas (lieka, net jei paveikslėlis
// keliauja be 3D lango pastabų). Grąžina paprastą drobę. fonas — kita fono spalva (PDF vaizdui), kitaip kaip 3D lange.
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
    pritaikytiAtstuma(kam, taikinys, kryptis);
    renderer.setPixelRatio(1);
    renderer.setSize(VAIZDO_PLOTIS, VAIZDO_AUKSTIS, false);
    renderer.render(scena, kam);
    scena.background = senasFonas;
    // Vaizdą tuoj pat (tame pačiame žingsnyje, kol WebGL buferis neišvalytas) perkeliame į paprastą drobę.
    const galutine = document.createElement('canvas');
    galutine.width = VAIZDO_PLOTIS; galutine.height = VAIZDO_AUKSTIS;
    const ctx = galutine.getContext('2d');
    ctx.drawImage(drobe, 0, 0, VAIZDO_PLOTIS, VAIZDO_AUKSTIS);
    uzrasyti(ctx, uzrasas);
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
    const galutine = piestiVaizda(valdymas.target.clone(), kryptis, vaizdoPrierasas);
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
// kambarys — kambarioScena() arba null (baltas fonas).
function blenderScena(taikinys, kryptis, audinys = null, kambarys3D = null) {
    const kam = kamera.clone();
    kam.aspect = VAIZDO_PLOTIS / VAIZDO_AUKSTIS;
    kam.updateProjectionMatrix();
    pritaikytiAtstuma(kam, taikinys, kryptis);
    sofa.updateMatrixWorld(true);
    const moduliai = [];
    sofa.traverse((o) => { if (o.userData.failas) moduliai.push({ failas: o.userData.failas, matrica: o.matrixWorld.toArray() }); });
    const { spalva, neutrali } = audinioSpalva();
    return {
        moduliai,
        kamera: { pozicija: kam.position.toArray(), taikinys: taikinys.toArray(), fov: kam.fov, plotis: VAIZDO_PLOTIS, aukstis: VAIZDO_AUKSTIS },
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
    return {
        scena: {
            priekis: sofa.userData.priekioKampas || 0,
            posukis: THREE.MathUtils.degToRad((((pagrindinis ? pagrindinis.kampas : 0) % 90) + 90) % 90),
            sienos, numatyta: kryptis.clone().normalize().dot(numatytasKadras().kryptis) > 0.9999,
        },
        matmenys: sienos ? k.w + ' × ' + k.h + ' cm' : '', netelpa,
    };
}
// Ką apie kambarį pasakyti pardavėjui (ruošiant ir rezultate)
const kambarioTekstas = (kb) => (!kb ? 'baltas fonas' : kb.matmenys ? 'kambarys ' + kb.matmenys
    : kb.netelpa ? 'standartinis kambarys (į įvestą kambarį baldas netelpa)' : 'standartinis kambarys');

// Audiniai pagal baldo gamintoją: DESO siuva Wersal, kitas kolekcijas — IWC. savi — baldo gamintojo, kiti — likę.
function audiniaiBaldui(sarasas) {
    const gamintojai = new Set(lauko_moduliai().map((m) => (m.c === 'deso' ? 'Wersal' : 'IWC HOME')));
    const visi = (sarasas || []).filter(Boolean);
    const arSavas = (a) => !a.gamintojas || !gamintojai.size || gamintojai.has(a.gamintojas);
    return { savi: visi.filter(arSavas), kiti: visi.filter((a) => !arSavas(a)) };
}

// Audinys iš pasiūlymo lauko „Audinys“ (laisvas tekstas, pvz. „IWC Cini 01, šviesiai pilkas“) → turima tekstūra
// ({ id, pavadinimas, gamintojas } iš GET /blender/busena) arba null. Pirmas atpažintas „pavadinimas + numeris“, kuriam
// yra tekstūra; jei numerio nėra — „pavadinimas + spalva“ („Allegro Ash“). Pirmiau — baldo gamintojo audiniai, kad IWC
// kolekcijos CLOUD pavadinimas nebūtų palaikytas Wersal audiniu Cloud.
function atpazintiAudini(tekstas, sarasas) {
    const paprastas = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const t = paprastas(tekstas), { savi, kiti } = audiniaiBaldui(sarasas);
    for (const dalis of [savi, kiti]) {
        for (const m of t.matchAll(/([a-z]+)[\s._-]*(\d{1,3})(?!\d)/g)) {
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
function pasiulymoEiga({ pavadinimas = 'Ruošiamas pasiūlymas su tikrovišku 3D', etapai = ETAPAI } = {}) {
    const trukme = tikroviskoAplinka() === 'kambarys' ? '3–4' : '2';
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
        etapas(n) { // 1–3
            d.querySelectorAll('.etapai li').forEach((li, i) => {
                li.textContent = (i < n - 1 ? '✓ ' : '') + etapai[i];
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
const spalvosRaktas = () => audinioSpalva().spalva.toArray().map((x) => x.toFixed(4)).join(',');

// Užsako vaizdą vietiniam serveriui (jis paleidžia Blender'į). Grąžina { duomenys: PNG Blob, sekundes };
// atšaukus (signalas) — meta klaidą su atsaukta: true; nutraukus ryšį serveris sustabdo ir Blender'į.
async function uzsakytiBlender(scena, signalas) {
    let atsakas, duomenys;
    try {
        atsakas = await fetch('/blender/vaizdas', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(scena), signal: signalas,
        });
        duomenys = atsakas.ok ? await atsakas.blob() : null;
    } catch (e) {
        if (signalas.aborted) throw atsauktaKlaida();
        throw new Error('vietinis serveris neatsako (ar paleistas HOUMY pardavėjo įrankis?)');
    }
    if (!atsakas.ok) throw new Error((await atsakas.text()) || ('serverio klaida ' + atsakas.status));
    return { duomenys, sekundes: Number(atsakas.headers.get('X-Skaiciavimas-S')) || null };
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
    const kur = tikroviskoAplinka() === 'baltas' ? '' : ' · ' + kambarioTekstas({ matmenys: telpa ? k.w + ' × ' + k.h + ' cm' : '', netelpa: k && !telpa });
    const irasytas = !!String(audinioTekstas || '').trim();
    const spalva = audinioSpalva().neutrali ? 'neutrali spalva' : 'pasirinkta spalva (orientacinė)';
    const demesio = [];
    if (!audinys && irasytas) demesio.push('Šio audinio tekstūros nėra — tikroviškame 3D bus ' + spalva + '.');
    if (k && !telpa) demesio.push('Į įvestą kambarį baldas netelpa — tikroviškame 3D bus standartinis kambarys.');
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
    const kb = tikroviskoAplinka() === 'kambarys' ? kambarioScena(kryptis) : null;
    const scena = blenderScena(taikinys, kryptis, audinys ? audinys.id : null, kb ? kb.scena : null);
    if (audinys) scena.uzrasas = uzrasasSuAudiniu(audinys);
    eiga.audinys((audinys ? 'Audinys vaizde: ' + audinys.pavadinimas + ' (gamintojo tekstūra)'
        : (String(audinioTekstas || '').trim() ? 'Šio audinio tekstūros nėra — vaizde ' : 'Audinys nenurodytas — vaizde ') +
          (scena.neutrali ? 'neutrali spalva' : 'pasirinkta spalva')) + ' · ' + kambarioTekstas(kb));
    const pradinis = isdestymoRaktas(visi) + '#' + spalvosRaktas();
    if (eiga.signalas.aborted) throw atsauktaKlaida();
    eiga.etapas(2);
    const { duomenys, sekundes } = await uzsakytiBlender(scena, eiga.signalas);
    // Saugiklis: jei, kol skaičiuota, baldas ar spalva vis dėlto pasikeitė — šis vaizdas pasiūlymui netinka
    if (isdestymoRaktas(lauko_moduliai()) + '#' + spalvosRaktas() !== pradinis) {
        throw new Error('kol ruoštas vaizdas, baldas ar spalva buvo pakeisti — paspauskite mygtuką dar kartą');
    }
    eiga.etapas(3);
    const galutine = await sudetiTikroviskaVaizda(duomenys, scena.uzrasas, !!kb);
    return {
        vaizdas: galutine.toDataURL('image/jpeg', 0.92), pagalves: pasirinktosPagalves().length > 0, papildomosPagalves: papildomosPagalves(pasirinktosPagalves()), kampasIsLango: isLango,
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
    tikroviskoSarasas = sarasas;
    // Pradinis audinys — iš pasiūlymo lauko „Audinys“, jei jis pasikeitė; kitaip — paskutinis pasirinktas 3D lange
    let lauke = '';
    try { const a = atpazintiAudini(document.getElementById('client-fabric')?.value, sarasas); lauke = a ? a.id : ''; } catch (e) { }
    if (lauke !== laukoAudinys) { laukoAudinys = lauke; langoAudinys = lauke; }
    // Sąraše — baldo gamintojo audiniai (ir lauke įrašytas, jei jis kito gamintojo)
    const { savi, kiti } = audiniaiBaldui(sarasas);
    const rodomi = [...savi, ...kiti.filter((a) => a.id === lauke)];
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
    const eiga = pasiulymoEiga({ pavadinimas: 'Ruošiamas tikroviškas 3D vaizdas', etapai: LANGO_ETAPAI });
    try {
        const kb = tikroviskoAplinka() === 'kambarys' ? kambarioScena(kryptis) : null;
        const scena = blenderScena(taikinys, kryptis, audinys ? audinys.id : null, kb ? kb.scena : null);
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
        r.querySelector('.p3d-rez-info').textContent = 'Tikroviškas vaizdas · ' + kas + trukme + (kb && kb.scena.numatyta ? '. Kampas — interjero (3D lange baldo nepasukote).' : '. Kampas — kaip pasukote 3D lange.');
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
export { atidaryti3D, uzdaryti3D, ar3DGalimas, pasiulymoVaizdas3D, pasiulymoVaizdasBlender, pasiulymoEiga, atpazintiAudini, tikroviskoVaizdoAprasas, tikroviskoAplinka };
window.atidaryti3D = atidaryti3D;
window.uzdaryti3D = uzdaryti3D;
