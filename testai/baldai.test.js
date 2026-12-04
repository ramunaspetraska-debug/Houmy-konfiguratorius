// ============================================================================
// Baldų taisyklės patikra (V1.77, PLANAS-2D-VIENAS-BALDAS.md 3e). Paleidimas (iš projekto aplanko):
//     node --test testai/baldai.test.js
// Tikrina funkcijos.js „BALDŲ TAISYKLĖ" bloką (houmy-crm lib/baldu-taisykle.js kopija) tais pačiais atvejais
// kaip CRM scripts/bandymas-konfiguracija.mjs. Jei šalia yra CRM aplankas — dar ir tai, kad kopija nepakeista.
// ============================================================================
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const SAKNIS = path.join(__dirname, "..");
const funkcijos = fs.readFileSync(path.join(SAKNIS, "funkcijos.js"), "utf8").replace(/\r\n/g, "\n");
const PRADZIA = "// ===== BALDŲ TAISYKLĖ — PRADŽIA";
const PABAIGA = "// ===== BALDŲ TAISYKLĖ — PABAIGA =====";
const blokas = funkcijos.slice(funkcijos.indexOf(PRADZIA), funkcijos.indexOf(PABAIGA) + PABAIGA.length);
// isskleistiMatmenys — tikroji konfigūratoriaus funkcija (išskleisti matmenys iš duomenys.js)
const isskleistiTekstas = /function isskleistiMatmenys\(m\) \{[\s\S]*?\n\}\n/.exec(funkcijos)[0];

const kontekstas = { localStorage: { getItem: () => null, setItem: () => {} }, console };
vm.createContext(kontekstas);
vm.runInContext(fs.readFileSync(path.join(SAKNIS, "duomenys.js"), "utf8") + "\n" + blokas + "\n" + isskleistiTekstas +
    "\n;globalThis.__t = { baldai, suskleistaPadetis, isskleistiMatmenys };", kontekstas);
const { baldai, suskleistaPadetis, isskleistiMatmenys } = kontekstas.__t;

const isdestymoBaldai = (m) => baldai(m, isskleistiMatmenys);
const sk = (m) => isdestymoBaldai(m).grupes.length;
// Rezultatai iš vm konteksto — paprasti objektai palyginimui
const paprastas = (x) => JSON.parse(JSON.stringify(x));

test("kopija: blokas rastas ir turi visas konstantas", () => {
    assert.ok(blokas.startsWith(PRADZIA) && blokas.endsWith(PABAIGA));
    for (const k of ["BALDU_TARPAS_CM = 2;", "BALDU_KONTAKTAS_CM = 10;", "BALDU_PERSIDENGIMAS_CM = 2;", "BALDU_PAKLAIDA_CM = 0.15;"])
        assert.ok(blokas.includes("const " + k), k);
});

test("kopija sutampa su CRM lib/baldu-taisykle.js (jei CRM aplankas šalia)", (t) => {
    const kandidatai = [process.env.HOUMY_CRM, ...["houmy-crm-claude", "houmy-crm-kopija", "houmy-crm-2d", "houmy-crm"].map((d) => path.join(SAKNIS, "..", d))]
        .filter(Boolean).map((d) => path.join(d, "lib", "baldu-taisykle.js")).filter((f) => fs.existsSync(f));
    if (!kandidatai.length) { t.skip("CRM aplanko nėra"); return; }
    const crm = fs.readFileSync(kandidatai[0], "utf8").replace(/\r\n/g, "\n");
    const kodas = (s) => s.slice(s.indexOf("const BALDU_TARPAS_CM")).replace(/^export /gm, "").trim();
    const musu = blokas.slice(0, blokas.indexOf(PABAIGA));
    assert.strictEqual(kodas(musu), kodas(crm), "funkcijos.js taisyklė skiriasi nuo " + kandidatai[0]);
});

// Produkcijos 2D eilutės (#44, #46, #47, #51) — po vieną baldą; matmenys kaip išsaugoti CRM.
const P = {
    p44: [{ a: 0, c: "dizy", h: 110, l: 144.7, n: "ES1,5 L", t: 100, w: 115, id: "es15l" }, { a: 0, c: "dizy", h: 110, l: 259.7, n: "ES1,5", t: 100, w: 91, id: "es15" },
        { a: 0, c: "dizy", h: 120, l: 350.7, n: "ENS P", t: 100, w: 136, id: "ensp" }, { a: 90, c: "dizy", h: 110, l: 386.2, n: "PF1", t: 210.5, w: 91, id: "pf1" }],
    p46: [{ a: 0, c: "core", h: 110, l: 56.2, n: "ES1,5 A L", t: -40.8, w: 124, id: "es15_a_l" }, { a: 0, c: "core", h: 110, l: 280.2, n: "ES1,5 A P", t: -40.8, w: 124, id: "es15_a_p" },
        { a: 0, c: "core", h: 110, l: 180.2, n: "ESF1,5", t: -40.8, w: 100, id: "esf15" }],
    p47: [{ a: 0, c: "dizy", h: 110, l: 76, n: "ES1,5 L", t: -61.5, w: 115, id: "es15l" }, { a: 0, c: "dizy", h: 110, l: 191, n: "ES1,5", t: -61.5, w: 91, id: "es15" },
        { a: 0, c: "dizy", h: 120, l: 282, n: "ENS P", t: -61.5, w: 136, id: "ensp" }, { a: 90, c: "dizy", h: 110, l: 317.5, n: "ES1,5", t: 49, w: 91, id: "es15" },
        { a: 90, c: "dizy", h: 110, l: 317.5, n: "PF1", t: 140, w: 91, id: "pf1" }],
    p51: [{ a: 0, c: "dizy", h: 110, l: 63.8, n: "ES1,5 L", t: -13.9, w: 115, id: "es15l" }, { a: 0, c: "dizy", h: 110, l: 178.8, n: "ES1,5", t: -13.9, w: 91, id: "es15" },
        { a: 0, c: "dizy", h: 120, l: 269.8, n: "ENS P", t: -13.9, w: 136, id: "ensp" }, { a: 90, c: "dizy", h: 110, l: 305.3, n: "ES1,5", t: 96.6, w: 91, id: "es15" },
        { a: 90, c: "dizy", h: 110, l: 310.3, n: "PF4", t: 182.6, w: 81, id: "pf4" }],
};
const pf15 = (t2) => ({ a: 0, c: "core", h: 70, l: 180.2, n: "PF1,5", t: t2, w: 100, id: "pf15" });
const isskl46 = P.p46.map((m) => (m.id === "esf15" ? { ...m, exp: true } : m));
const pufoPoslinkis = (d) => P.p44.map((m) => (m.id === "pf1" ? { ...m, t: m.t + d } : m));

test("produkcijos #44, #46, #47, #51 — po 1 baldą, matmenys kaip išsaugoti", () => {
    assert.deepStrictEqual(["p44", "p46", "p47", "p51"].map((x) => [sk(P[x]), ...Object.values(isdestymoBaldai(P[x]).matmenys[0])]),
        [[1, 342, 211], [1, 348, 110], [1, 342, 302], [1, 342, 292]]);
});

test("DIZY #47 + CORE #46 atskirai — 2 baldai", () => {
    assert.strictEqual(sk([...P.p47, ...P.p46.map((m) => ({ ...m, l: m.l + 500, t: m.t + 100 }))]), 2);
});

test("pufas atitrauktas 30 cm ir 3 cm — 2 baldai, 2 cm — 1", () => {
    assert.deepStrictEqual([sk(pufoPoslinkis(30)), sk(pufoPoslinkis(3)), sk(pufoPoslinkis(2))], [2, 2, 1]);
});

test("išskleista CORE sofa-lova: atskiras pufas — 2, prijungtas prie suskleistos — 1, suskleista + atskiras — 2", () => {
    assert.deepStrictEqual([sk([...isskl46, pf15(89.2)]), sk([...isskl46, pf15(69.2)]), sk([...P.p46, pf15(89.2)])], [2, 1, 2]);
});

test("išskleistos sofos matmenys — suskleistos (348 × 110, ne 348 × 152 ir ne 348 × 131)", () => {
    assert.deepStrictEqual(paprastas(isdestymoBaldai(isskl46).matmenys), [{ plotis: 348, gylis: 110 }]);
});

test("CORE ESF1,5 išskleisti matmenys iš duomenys.js — 100 × 152; neišskleidžiamas — nėra", () => {
    assert.deepStrictEqual([paprastas(isskleistiMatmenys({ c: "core", id: "esf15" })), isskleistiMatmenys({ c: "core", id: "es15" })], [[100, 152], null]);
});

test("išskleistas pasuktas 90°, 180°, 270° — suskleista padėtis tiksli (kaip toggleExpand)", () => {
    // konfigūratoriaus toggleExpand: kampas (−w/2, −h/2) pasuktas apie centrą lieka vietoje
    const isskleisti = (m, W, H) => {
        const r = (m.a * Math.PI) / 180; const k = (dx, dy, cx, cy) => [cx + dx * Math.cos(r) - dy * Math.sin(r), cy + dx * Math.sin(r) + dy * Math.cos(r)];
        const [kx, ky] = k(-m.w / 2, -m.h / 2, m.l + m.w / 2, m.t + m.h / 2);
        const [ox, oy] = [Math.cos(r) * (W / 2) - Math.sin(r) * (H / 2), Math.sin(r) * (W / 2) + Math.cos(r) * (H / 2)];
        return { ...m, exp: true, l: kx + ox - W / 2, t: ky + oy - H / 2 };
    };
    assert.deepStrictEqual([90, 180, 270].map((a) => {
        const m = { c: "core", n: "ESF1,5", id: "esf15", w: 100, h: 110, l: 40, t: 25, a };
        const p = suskleistaPadetis(isskleisti(m, 100, 152), [100, 152]);
        return Math.abs(p.l - 40) < 1e-9 && Math.abs(p.t - 25) < 1e-9;
    }), [true, true, true]);
});

const M = (l, t2, a = 0, w = 100, h = 100) => ({ c: "core", n: "X", id: `m${l}_${t2}`, w, h, l, t: t2, a });
const s45 = 100 / Math.SQRT2;

test("45°: atskiri (ribos persidengia) — 2, suglausti kraštu — 1", () => {
    assert.deepStrictEqual([sk([M(0, 0, 45), M(105, 105, 45)]), sk([M(0, 0, 45), M(s45, s45, 45)])], [2, 1]);
});

// Du lygiagretūs moduliai 100 × 90, pasukti kampu a, tarp jų — tarpas (cm). apvalinti — l, t 0,1 cm tikslumu (kaip siunčiama į CRM).
const pora = (a, tarpas, apvalinti = false) => {
    const r = (a * Math.PI) / 180; const w = 100; const h = 90; const f = (v) => (apvalinti ? Math.round(v * 10) / 10 : v);
    const cx = 300 + (w + tarpas) * Math.cos(r); const cy = 300 + (w + tarpas) * Math.sin(r);
    return [M(f(300 - w / 2), f(300 - h / 2), a, w, h), M(f(cx - w / 2), f(cy - h / 2), a, w, h)];
};
const visiKampai = (tarpas, apvalinti, laukta) => Array.from({ length: 360 }, (_, a) => sk(pora(a, tarpas, apvalinti))).every((n) => n === laukta);

test("lygiai 2 cm tarpas: 45° ir 60° — 1 baldas; visi 0–359° — 1 (ir po 0,1 cm apvalinimo)", () => {
    assert.deepStrictEqual([sk(pora(45, 2)), sk(pora(60, 2)), sk(pora(45, 2, true)), sk(pora(60, 2, true)), visiKampai(2, false, 1), visiKampai(2, true, 1)],
        [1, 1, 1, 1, true, true]);
});

test("2,3 ir 2,5 cm tarpas: 45° ir 60° — 2 baldai; visi kampai — 2 (ir po apvalinimo)", () => {
    assert.deepStrictEqual([sk(pora(45, 2.3)), sk(pora(60, 2.3)), sk(pora(45, 2.5, true)), sk(pora(60, 2.5, true)),
        visiKampai(2.3, false, 2), visiKampai(2.3, true, 2), visiKampai(2.5, true, 2)], [2, 2, 2, 2, true, true, true]);
});

test("pufas liečia sofą tik kampu — 2; prie šono 5 cm — 2, 40 cm — 1", () => {
    assert.deepStrictEqual([sk([M(0, 0, 0, 200, 100), M(200, 100, 0, 80, 80)]), sk([M(0, 0, 0, 200, 100), M(195, 100, 0, 80, 80)]),
        sk([M(0, 0, 0, 200, 100), M(160, 100, 0, 80, 80)])], [2, 2, 1]);
});

test("modulių tvarka ir viso lauko poslinkis rezultato nekeičia", () => {
    const sar = [...P.p47, ...P.p46.map((m) => ({ ...m, l: m.l + 500, t: m.t + 100 }))];
    const atv = [...sar].reverse();
    const pastumta = sar.map((m) => ({ ...m, l: m.l + 1234.5, t: m.t - 777.3 }));
    assert.deepStrictEqual([sk(atv), paprastas(isdestymoBaldai(pastumta).matmenys)], [2, paprastas(isdestymoBaldai(sar).matmenys)]);
});
