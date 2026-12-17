// ============================================================================
// Audinių sąrašo ir atpažinimo patikra (V2.04). Paleidimas: node --test testai/audiniai.test.js
// ============================================================================
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const k = { localStorage: { getItem: () => null, setItem: () => {} }, console };
vm.createContext(k);
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "duomenys.js"), "utf8") +
    "\n;Object.assign(globalThis, { rawModels, AUDINIAI, audiniuSarasas, atpazintiAudinioTeksta, audiniuPaieska, audiniuGamintojas, AUDINIU_SPALVOS, audinioSpalvos, rastiSpalva, spalvuPaieska, kortelesKodas, spalvosKlaida });", k);
const iwc = k.audiniuSarasas(["cloud", "dizy"]), wersal = k.audiniuSarasas(["deso"]), abu = k.audiniuSarasas(["deso", "cloud"]);
const rasti = (t, s = iwc) => { const r = k.atpazintiAudinioTeksta(t, s); return r && [r.audinys.vardas, r.audinys.grupe, r.likutis]; };

test("sąrašas: kiekiai, be dublikatų, gamintojas pagal kolekciją", () => {
    assert.equal(iwc.length, 327);
    assert.equal(iwc.filter((a) => a.kaina).length, 319);
    assert.equal(wersal.length, 50);
    assert.equal(abu.length, 377);
    for (const s of [iwc, wersal]) assert.equal(new Set(s.map((a) => a.raktas)).size, s.length);
    for (const kolekcija of Object.keys(k.rawModels)) assert.equal(k.audiniuGamintojas(kolekcija), kolekcija === "deso" ? "Wersal" : "IWC");
    assert.ok(iwc.every((a) => a.vardas === a.vardas.trim() && a.raktas));
});

test("atpažinimas: pavadinimas, spalvos numeris, ilgiausias atitikmuo", () => {
    assert.deepEqual(rasti("Moly"), ["Moly", 1, ""]);
    assert.deepEqual(rasti("moly 05"), ["Moly", 1, "05"]);
    assert.deepEqual(rasti("IWC Moly 02, smėlio"), ["Moly", 1, "02, smėlio"]);
    assert.deepEqual(rasti("Audinys Sneak 12"), ["Sneak", 2, "12"]);
    assert.deepEqual(rasti("Nordic 3"), ["Nordic", 1, "3"]);
    assert.deepEqual(rasti("nordic ac 3"), ["Nordic-AC", 4, "3"]);
    assert.deepEqual(rasti("Nordic-AC"), ["Nordic-AC", 4, ""]);
    assert.deepEqual(rasti("Persempra 4,0 12"), ["Persempra 4.0", 4, "12"]);
    assert.deepEqual(rasti("Persempra 2.0"), ["Persempra 2.0", 5, ""]);
    assert.deepEqual(rasti("Lincoln D 7"), ["Lincoln D", 1, "7"]);
    assert.deepEqual(rasti("Macau anti stain 10"), ["Macau - Anti-Stain", 1, "10"]);
    assert.deepEqual(rasti("Mito Textaafoam 4"), ["Mito Textaafoam", 2, "4"]);
    assert.deepEqual(rasti("Climbing 1"), ["Climbing", 6, "1"]);
    for (const t of ["", "Mito 05", "Persempra 12", "Molyx", "Mol", "smėlio spalvos", "Loop 12"]) assert.equal(rasti(t), null, t);
});

test("atpažinimas: kiekvienas audinys atpažįsta pats save, ir su numeriu", () => {
    for (const s of [iwc, wersal]) for (const a of s) {
        assert.deepEqual(rasti(a.vardas, s), [a.vardas, a.grupe, ""]);
        assert.deepEqual(rasti(a.vardas + " 07", s), [a.vardas, a.grupe, "07"]);
    }
});

test("Wersal ir sumaišytas baldas: skirtinga grupė — nespėjama", () => {
    assert.deepEqual(rasti("Loop 12", wersal), ["Loop", 2, "12"]);
    assert.equal(rasti("Corto", wersal), null); // tik pagalvėlėms
    assert.deepEqual(rasti("Aurora", abu), ["Aurora", 1, ""]);
    assert.equal(rasti("Whisper 2", abu), null); // Wersal 1 gr., IWC 4 gr.
    assert.equal(rasti("Puente", abu), null);
});

test("paieška: prasidedantys — pirmi; su numeriu — atpažintas", () => {
    const v = (t, s = iwc) => [...k.audiniuPaieska(t, s)].map((a) => a.vardas);
    assert.equal(v("").length, 327);
    assert.deepEqual(v("mol"), ["Moly"]);
    assert.deepEqual(v("velv").slice(0, 1), ["Velvelux"]);
    assert.ok(v("velv").includes("Magic Velvet"));
    assert.deepEqual(v("nordic"), ["Nordic", "Nordic-AC"]);
    assert.deepEqual(v("moly 05"), ["Moly"]);
    assert.deepEqual(v("nėra tokio"), []);
});

// Ar sąrašas toks pat kaip CRM Kaininke („Audiniai“): bandymas CRM duomenų bazės nepasiekia, todėl PRIEŠ IŠLEIDŽIANT ši suma palyginama su CRM:
//   select g.pavadinimas, count(*), md5(string_agg(a.grupe || '|' || a.kolekcija, chr(10) order by a.grupe, a.kolekcija collate "C"))
//     from gamintoju_audiniai a join gamintojai g on g.id = a.gamintojas_id
//    where a.galioja and g.pavadinimas in ('IWC', 'Wersal') and coalesce(a.pastaba, '') not ilike '%pagalvėms%' group by 1;
test("sąrašo suma — palyginti su CRM Kaininku", (t) => {
    const suma = (g) => {
        const e = Object.entries(k.AUDINIAI[g]).flatMap(([grupe, v]) => v.split("|").map((x) => [grupe, x]));
        e.sort(([a, x], [b, y]) => a - b || Buffer.compare(Buffer.from(x), Buffer.from(y)));
        return e.length + " " + require("crypto").createHash("md5").update(e.map((x) => x.join("|")).join("\n")).digest("hex");
    };
    assert.equal(suma("IWC"), "327 b032b7a18edbc814137d84da8f4359ba"); // CRM produkcija 2026-12-16
    assert.equal(suma("Wersal"), "50 fce051775722a6de1afb4a3b9b81015c");
});

// ---- V2.10: Wersal spalvų kodai (kopija iš CRM gamintoju_audiniai.spalvos). PRIEŠ IŠLEIDŽIANT suma palyginama su CRM:
//   select count(*), sum(jsonb_array_length(a.spalvos)), md5(string_agg(a.kolekcija || '|' || (select string_agg((x->>'kodas') || coalesce(' ' || (x->>'pav'), ''),
//     ',' order by o) from jsonb_array_elements(a.spalvos) with ordinality e(x, o)), chr(10) order by a.kolekcija collate "C"))
//     from gamintoju_audiniai a join gamintojai g on g.id = a.gamintojas_id
//    where a.galioja and g.pavadinimas = 'Wersal' and coalesce(a.pastaba, '') not ilike '%pagalvėms%';
test("Wersal spalvos: tie patys audiniai, suma — palyginti su CRM", () => {
    const sp = k.AUDINIU_SPALVOS.Wersal, vardai = Object.values(k.AUDINIAI.Wersal).flatMap((v) => v.split("|"));
    assert.deepEqual(Object.keys(sp).sort(), [...vardai].sort(), "kiekvienas sofų Wersal audinys turi spalvų sąrašą");
    for (const [a, s] of Object.entries(sp)) {
        assert.ok(s.length && s.every((x) => typeof x.kodas === "string" && /^\d+$/.test(x.kodas) && (x.pav === undefined || x.pav.trim() === x.pav)), a);
        assert.equal(new Set(s.map((x) => String(Number(x.kodas)))).size, s.length, a + " — kodai nesikartoja");
    }
    const e = Object.entries(sp).sort(([x], [y]) => Buffer.compare(Buffer.from(x), Buffer.from(y)));
    const tekstas = e.map(([a, s]) => a + "|" + s.map((x) => x.kodas + (x.pav ? " " + x.pav : "")).join(",")).join("\n");
    assert.equal(e.length + " " + e.reduce((n, [, s]) => n + s.length, 0) + " " + require("crypto").createHash("md5").update(tekstas).digest("hex"),
        "50 705 07f6b5f6abc10617b52ef7f62b71c678"); // CRM produkcija 2026-12-17
});

test("Wersal spalvos: tik sąrašo kodai, tuščia spalva leidžiama, IWC — laisvai", () => {
    const klaida = (t, kol = ["deso"]) => k.spalvosKlaida(t, kol)?.t ?? null;
    assert.equal(klaida("Anthology 55"), "Anthology spalvos „55“ nėra. Pasirinkite iš sąrašo.");
    for (const t of ["Anthology55", "Anthology-55", "Anthology: 55", "anthology 055", "Wersal Anthology 55"]) assert.ok(klaida(t), t);
    for (const t of ["Anthology", "Anthology 2", "Anthology 02", "Anthology 2 Beige", "Anthology beige", "Aragon 3", "Aragon 03", "Buffalo 1750", "Loop 20"]) assert.equal(klaida(t), null, t);
    assert.ok(klaida("Anthology Red Wine"), "spalvos vardas, kurio nėra");
    assert.equal(klaida("Anthology 55", ["cloud"]), null, "IWC Anthology — sąrašo nėra");
    assert.equal(klaida("Moly 99", ["deso", "cloud"]), null, "IWC audinys sumaišytame balde");
    assert.ok(klaida("Anthology 55", ["deso", "cloud"]), "sumaišytame balde audinys taikomas ir DESO");
    assert.equal(klaida("Nėra tokio 5"), null);
});

test("Wersal spalvos: kodas kaip kortelėje, paieška sąraše", () => {
    const kodas = (t) => k.kortelesKodas(t, ["deso"]);
    assert.equal(kodas("Aragon 3"), "03");
    assert.equal(kodas("Anthology beige"), "2");
    assert.equal(kodas("Anthology 2 Beige"), "2");
    assert.equal(kodas("Anthology 55"), null);
    assert.equal(kodas("Anthology"), null);
    assert.equal(k.kortelesKodas("Aragon 3", ["cloud"]), null);
    const anth = k.audinioSpalvos("Anthology", ["deso"]);
    assert.equal(anth.audinys.vardas, "Anthology");
    assert.equal(anth.spalvos.length, 12);
    const kodai = (q, s = anth.spalvos) => [...k.spalvuPaieska(s, q)].map((x) => x.kodas);
    assert.equal(kodai("").length, 12);
    assert.deepEqual(kodai("1"), ["1", "10", "12", "14", "15", "16", "17", "18"]);
    assert.deepEqual(kodai("gr"), ["17", "18"]); // Grey, Graphite
    assert.deepEqual(kodai("3", k.audinioSpalvos("Aragon", ["deso"]).spalvos), ["03", "39", "93"]);
    assert.deepEqual(kodai("55"), []);
    assert.equal(k.rastiSpalva("Anthology 4", anth.spalvos, "Anthology").pav, "Antelope");
});

test("atpažinimas: ir be tarpo prieš numerį", () => {
    assert.deepEqual(rasti("Moly05"), ["Moly", 1, "05"]);
    assert.deepEqual(rasti("Anthology55", k.audiniuSarasas(["deso"])), ["Anthology", 2, "55"]);
    assert.deepEqual(rasti("Anthology: 55", k.audiniuSarasas(["deso"])), ["Anthology", 2, "55"]);
    assert.equal(rasti("Molyx"), null);
});
