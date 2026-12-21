// ============================================================================
// QR kodas į baldo 2D ir 3D peržiūrą pasiūlymo PDF (V2.16). Paleidimas:  node --test testai/perziuros-qr.test.js
// funkcijos.js perziuros3DAdresas() sudaro adresą, 3d-puslapis.js skaitytiNuoroda() jį perskaito. Svarbiausia: klientas mato TĄ PATĮ baldą,
// o jei to padaryti negalima — QR kodo nėra. Adrese nėra kainų ir kliento duomenų.
// ============================================================================
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { pathToFileURL } = require("url");

const SAKNIS = path.join(__dirname, "..");
const skaityti = (f) => fs.readFileSync(path.join(SAKNIS, f), "utf8").replace(/\r\n/g, "\n");
const kodas = skaityti("funkcijos.js"), puslapis = skaityti("3d-puslapis.js");
const tarp = (nuo, iki) => { const a = kodas.indexOf(nuo), b = kodas.indexOf(iki, a); assert.ok(a >= 0 && b > a, nuo); return kodas.slice(a, b); };
const pasaulis = () => ({ localStorage: { getItem: () => null, setItem: () => {} }, console, document: {}, window: {}, URLSearchParams, atob, btoa, setTimeout, clearTimeout });

// Programa: tikras adreso kodas ir tikra baldų taisyklė; pagalvėlės ir kojelės — iš bandymo
const programa = vm.createContext({ ...pasaulis(), pagalves: [], kojeles: "" });
vm.runInContext(skaityti("duomenys.js") + "\nlet scale = 1.5; const VIESAS_KONFIGURATORIUS = 'https://konfiguratorius.houmy.lt';\n"
    + "const pagalviuSarasas = () => pagalves, kojuBusena = () => (kojeles ? [{ c: 'dizy', id: kojeles }] : []);\n"
    + tarp("const JUNGCIU_SEKA", "\n") + "\n"
    + tarp("// ===== BALDŲ TAISYKLĖ — PRADŽIA", "// Specifikacija pagal baldus:").replace(/^const nuozulnus = /m, "var nuozulnus = ") + "\n"
    + tarp("function padetisCm", "function derinioKodas") + "\n"
    + tarp("const PERZIUROS_MODULIU", "// { adresas, qr } arba null.")
    + "\n;globalThis.__p = { rawModels, MODELIAI_3D, perziuros3DAdresas, perziurosKontrole, mastelis: (x) => { scale = x; } };", programa);
const { rawModels, MODELIAI_3D, perziuros3DAdresas, perziurosKontrole, mastelis } = programa.__p;

const svetaine = vm.createContext(pasaulis());
vm.runInContext(skaityti("duomenys.js") + "\n" + puslapis.slice(0, puslapis.indexOf("\n(function () {")) + "\n;globalThis.__s = { skaitytiNuoroda, kontrole, breziniai2D };", svetaine);
const { skaitytiNuoroda, kontrole, breziniai2D } = svetaine.__s;

// Darbo lauko modulis (kaip .canvas-module): l, t cm; exp — išskleistas
function modulis(c, id, l, t, { a = 0, exp = false, j = "", px = 1.5 } = {}) {
    const b = rawModels[c].find((m) => m.id === id);
    assert.ok(b, `${c} ${id}`);
    const w = exp ? b.expW : b.w, h = exp ? b.expH : b.h;
    return { dataset: { id, name: b.name, collection: c, w: String(b.w), h: String(b.h), angle: String(a), isExpanded: String(exp), jungtys: j },
        style: { left: l * px + "px", top: t * px + "px", width: w * px + "px", height: h * px + "px" } };
}
const paieska = (adresas) => { assert.ok(adresas.startsWith("https://konfiguratorius.houmy.lt/3d.html?")); return new URL(adresas).search; };
const DIZY = () => [modulis("dizy", "es15l", 40, 70), modulis("dizy", "es15", 155, 70), modulis("dizy", "ensp", 246, 70)];

test("kontrolinė suma — ta pati kaip 3d-puslapis.js ir CRM", () => {
    assert.equal(perziurosKontrole("ZGl6eTplczE1LDAsMCwwLDAsMA==", "91x110"), "o93fw8");
    for (const [s, m] of [["", ""], ["abc", "342x302"], ["ZGl6eTplczE1", "342x410x2"]]) assert.equal(perziurosKontrole(s, m), kontrole(s, m));
});
test("sofa iš darbo lauko atsidaro tokia pati: moduliai, matmenys, kojelės, pagalvėlės", () => {
    programa.kojeles = "kojos_juodos"; programa.pagalves = [{ c: "lazy", id: "p1", kiekis: 3 }];
    const d = skaitytiNuoroda(paieska(perziuros3DAdresas(DIZY())));
    programa.kojeles = ""; programa.pagalves = [];
    assert.deepEqual([d.pavadinimas, d.matmenuTekstas, d.kojeles, d.baldu], ["Modulinė sofa DIZY", "342 × 120 cm", "juodos", 1]);
    assert.equal(d.moduliai.map((m) => `${m.id}@${m.plane.cx - m.plane.w / 2}`).join(), "es15l@0,es15@115,ensp@206");
    assert.equal(d.pagalves.map((p) => `${p.c}:${p.id}`).join(), "lazy:p1"); // rūšis — vieną kartą, kad QR būtų retesnis
});
test("adresas nepriklauso nuo vietos lauke ir priartinimo", () => {
    const a = perziuros3DAdresas(DIZY());
    assert.equal(perziuros3DAdresas([modulis("dizy", "es15l", -310.4, 12.3), modulis("dizy", "es15", -195.4, 12.3), modulis("dizy", "ensp", -104.4, 12.3)]), a);
    mastelis(0.7);
    assert.equal(perziuros3DAdresas([modulis("dizy", "es15l", 9, 5, { px: 0.7 }), modulis("dizy", "es15", 124, 5, { px: 0.7 }), modulis("dizy", "ensp", 215, 5, { px: 0.7 })]), a);
    mastelis(1.5);
});
test("adrese — tik išdėstymas ir matmenys: jokių kainų, vardų ar pasiūlymo numerio", () => {
    const u = new URL(perziuros3DAdresas(DIZY()));
    assert.deepEqual([...u.searchParams.keys()], ["s", "m", "k"]);
    assert.match(atob(u.searchParams.get("s")), /^dizy(:|!)?[a-z0-9_,.!:-]+$/);
});
test("kiekvienas modulis, pasuktas ir išskleistas, perskaitomas; be 3D modelio (BALMY) — QR nėra", () => {
    let kiek = 0;
    for (const [c, sar] of Object.entries(rawModels)) for (const b of sar) for (const a of [0, 90, 180, 270, 45]) for (const exp of b.expandable ? [false, true] : [false]) {
        const adresas = perziuros3DAdresas([modulis(c, b.id, 33.3, 71.8, { a, exp })]);
        if (!MODELIAI_3D[c]?.[b.id]) { assert.equal(c, "balmy"); assert.equal(adresas, null); continue; }
        if (Math.min(b.w, b.h) < 10 && !(a % 90)) { assert.equal(adresas, null); continue; }
        const d = adresas && skaitytiNuoroda(paieska(adresas));
        assert.ok(d, `${c} ${b.id} ${a} ${exp}`);
        assert.deepEqual([d.moduliai[0].id, d.moduliai[0].kampas, d.moduliai[0].isskleistas], [b.id, a, exp]);
        kiek++;
    }
    assert.ok(kiek > 800, String(kiek));
    assert.equal(perziuros3DAdresas([...DIZY(), modulis("balmy", rawModels.balmy[0].id, 600, 70)]), null, "dalis baldo be 3D — nerodoma nieko");
});
test("sofa su atskiru pufu — vienas komplektas, be klaidinančių bendrų matmenų", () => {
    const adresas = perziuros3DAdresas([...DIZY(), modulis("dizy", "pf1", 120, 300)]);
    assert.match(new URL(adresas).searchParams.get("m"), /^342x\d+x2$/);
    const d = skaitytiNuoroda(paieska(adresas)), b = breziniai2D(d, 1000, 600);
    assert.deepEqual([d.pavadinimas, d.matmenuTekstas, d.moduliai.length], ["Baldų komplektas DIZY", "2 baldai", 4]);
    assert.ok(!/\d cm</.test(b) && b.includes(">ES1,5 L<"));
    const u = new URL(adresas); u.searchParams.set("m", u.searchParams.get("m").replace("x2", "x3"));
    assert.equal(skaitytiNuoroda(u.search), null, "pakeistas skaičius negalioja");
});
test("pasikeitęs katalogo matmuo, nežinomas modulis, tuščias ar per didelis laukas — QR nėra", () => {
    const m = modulis("dizy", "es15", 0, 0); m.dataset.w = "95";
    assert.equal(perziuros3DAdresas([m]), null);
    const n = modulis("dizy", "es15", 0, 0); n.dataset.id = "nera";
    assert.equal(perziuros3DAdresas([n]), null);
    assert.equal(perziuros3DAdresas([]), null);
    assert.equal(perziuros3DAdresas(Array.from({ length: 61 }, (_, i) => modulis("dizy", "es15", i * 91, 0))), null);
    assert.equal(perziuros3DAdresas(Array.from({ length: 10 }, (_, i) => modulis("dizy", "pf1", i * 300, 0))), null, "daugiau kaip 9 atskiri baldai");
});
test("QR klaida ar per ilgas adresas pasiūlymo nestabdo", async () => {
    const qr = await import(pathToFileURL(path.join(SAKNIS, "vendor", "qr", "qr.js")).href);
    const kurti = (adresas, ikelti) => {
        const c = vm.createContext({ setTimeout, clearTimeout, console: { error() {} }, perziuros3DAdresas: adresas, ikelti });
        vm.runInContext("const PERZIUROS_LAUKIMAS_MS = 30;" + tarp("async function perziurosQr", "\n}\n").replace(/import\('\.\/vendor\/qr\/qr\.js\?v=[\d.]+'\)/, "ikelti()") + "\n}\n;globalThis.f = perziurosQr;", c);
        return c.f([]);
    };
    assert.ok((await kurti(() => "https://konfiguratorius.houmy.lt/3d.html?s=a", async () => qr)).qr.startsWith("<svg "));
    assert.equal(await kurti(() => null, async () => qr), null);
    assert.equal(await kurti(() => "a".repeat(413), async () => qr), null);
    assert.equal(await kurti(() => { throw new Error("x"); }, async () => qr), null);
    assert.equal(await kurti(() => "a", () => Promise.reject(new Error("nėra ryšio"))), null);
    assert.equal(await kurti(() => "a", () => new Promise(() => {})), null, "ryšys pakibo");
});
