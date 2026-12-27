// CRM REŽIMAS (2026-11-26, V1.68). Konfigūratorius atidaromas HOUMY CRM lange (rėmelyje) adresu ?crm=1&kilme=<CRM adresas>.
// Įsijungia TIK kai: yra ?crm=1, puslapis yra rėmelyje ir kilme — leidžiamas CRM adresas. Kitaip šis failas nieko nedaro — svetainė
// houmy.lt ir konfiguratorius.houmy.lt veikia kaip anksčiau.
//
// V1.70 (2026-11-28, Ramūno sprendimas pagal ChatGPT): CRM atidaro konfigūratorių PER VISĄ EKRANĄ ir jis atrodo bei veikia kaip įprastas —
// „Dalintis nuoroda", „Komercinis pasiūlymas", „Gamybos brėžinys" lieka savo vietose (paslepiami tik nustatymai ⚙️). Papildomai:
//   įrankių juostos pradžioje — „← Grįžti į užsakymą" (neperkėlus pakeitimų — klausiama, ar juos atmesti);
//   aplanko mygtukas 📂 — „Atidaryti pasiūlymą" (nuoroda arba ID; vietinis archyvas CRM rėmelyje nenaudojamas);
//   dešinės apačioje (prilipęs) — „Perkelti į užsakymą" (?veiksmas=keisti — „Taikyti pakeitimus").
// Čia sukūrus komercinio pasiūlymo nuorodą, perkeliama BŪTENT klientui pasiūlyta suma (kaip atidarius anksčiau paruoštą pasiūlymą).
// Žinutės siunčiamos TIK nurodytai CRM kilmei; priimamos TIK iš jos (tėvinio lango). Kliento kontaktai į CRM nekeliauja.
// V1.78 (2026-12-04, CRM KONFIGURATORIUI-V1.77.md c dalis): „paruostas" praneša galimybę 'automatinis'. CRM katalogo brėžiniui atsiuntus
// „ikelti" su automatinis: true, išdėstymas atkuriamas toks, kokį sudėjo CRM (padėtys netaisomos), ir perkeliamas be paspaudimo ir be langų;
// nepavykus — CRM siunčiama „klaida" su priežastimi, o modulius galima sutvarkyti ir perkelti ranka.
// V1.79 (2026-12-09): ATSKIROS PAGALVĖLĖS (funkcijos.js „PAGALVĖLĖS") — ne brėžinyje, todėl ne „moduliai". Perkeliant siunčiamas
// atskiras „pagalves" [{ id, c, n, trumpas, gamykla, kiekis }], o kainos.moduliu — visa kainininko suma (moduliai + pagalvėlės); kai žinomos
// vieneto kainos — ir kainos.pagalves [{ id, c, n, kiekis, vnt }] (Σ kainos.moduliai + Σ kainos.pagalves = kainos.moduliu).
// CRM, kuri pagalvėles priima, rėmelio adrese nurodo &galimybes=pagalves; kitaip baldas su pagalvėlėmis neperkeliamas (kad jos
// nedingtų). „ikelti" CRM gali atsiųsti išsaugotas „pagalves" (ir kainos.pagalves) — jos atkuriamos kartu su moduliais.
// V1.91 (2026-12-13): DIZY KOJELĖS. CRM, kuri jas priima, nurodo &galimybes=…,kojeles: tada skydelyje yra pasirinkimas „DIZY kojelės", o perkeliant
// siunčiama „kojeles" ('sviesios' / 'juodos'; nepasirinkta — lauko nėra, tik primenama). „ikelti" su „kojeles" jas atkuria. Kainos nekeičia.
// V2.04 (2026-12-16, Ramūno prašymas): DEŠINĖ JUOSTA — kaip įprastoje programoje (spalvos, sąmata, specifikacija, suma, mygtukai), jos apačioje tik
// „Perkelti į užsakymą". Audinys — bendras kairės juostos laukas (funkcijos.js), CRM siunčiamas jo tekstas. DIZY kojeles renkasi pati CRM: ji tai praneša
// &galimybes=…,kojeles_crm; kitai CRM — pasirinkimas kairėje (nepasirinkta — gintarinis). Įkeltos kojelės saugomos ir grąžinamos visada.
(function () {
    'use strict';
    const LEIDZIAMOS_KILMES = [
        /^https:\/\/houmy-crm\.vercel\.app$/,
        /^https:\/\/houmy-[a-z0-9-]+-ramunas-projects-68ee6e6b\.vercel\.app$/,   // CRM bandomosios versijos (Vercel peržiūros)
        /^http:\/\/(localhost|127\.0\.0\.1):(3000|3002|3107)$/  // vietinis CRM kūrimas ir bandymai
    ];
    const p = new URLSearchParams(location.search);
    const kilme = p.get('kilme') || '';
    if (p.get('crm') !== '1' || window.parent === window || !LEIDZIAMOS_KILMES.some(r => r.test(kilme))) return;

    const TIPAS = 'houmy-konfiguratorius';
    const KOMERCINIU_PASIULYMU_RIBA = 1790746310186; // kaip firebase-init.js yraKomercinis
    // Anksčiau paruoštas pasiūlymas: { id, komercinis, parasas, kainos, moduliai?, baldu?, apskaiciuota?, vntKainos? }.
    // V1.77: moduliai — VISI atidaryto pasiūlymo moduliai (kaip „moduliai"), baldu — kiek jame baldų, apskaiciuota — jo suma pagal
    // dabartines kainas, vntKainos(els) → (modulio elementas → vieneto kaina, buvusi pasiūlyme).
    let atidarytas = null;
    let siunciama = false;
    let pradinisParasas = null; // išdėstymas atidarius / įkėlus — „Grįžti" klausia tik kai yra neperkeltų pakeitimų
    const keisti = p.get('veiksmas') === 'keisti';
    // V1.71 (2026-11-30): atidarius iš CRM pasiūlymo (?tikslas=pasiulymas) — „Perkelti į pasiūlymą" ir „← Grįžti į pasiūlymą".
    // V2.20: iš katalogo (?tikslas=katalogas) – „← Grįžti į katalogą“; nežinoma reikšmė (senesnė CRM) – „užsakymą“.
    const KUR = { pasiulymas: 'pasiūlymą', katalogas: 'katalogą' }[p.get('tikslas')] || 'užsakymą';
    const PERKELTI = keisti ? 'Taikyti pakeitimus' : `Perkelti į ${KUR}`;
    // V1.79: ar ši CRM priima atskiras pagalvėles (&galimybes=pagalves rėmelio adrese).
    const CRM_GALIMYBES = (p.get('galimybes') || '').split(',').map(x => x.trim());
    const CRM_PAGALVES = CRM_GALIMYBES.includes('pagalves');
    const CRM_KOJELES = CRM_GALIMYBES.includes('kojeles'); // V1.91
    const KOJELES_RENKASI_CRM = CRM_GALIMYBES.includes('kojeles_crm'); // V2.04: spalva renkamasi CRM prekės lange

    document.documentElement.classList.add('houmy-crm');
    const siusti = (veiksmas, duomenys) => window.parent.postMessage({ tipas: TIPAS, veiksmas, duomenys: duomenys || null }, kilme);

    const stilius = document.createElement('style');
    stilius.textContent = `
      html.houmy-crm .tool-btn[onclick="openAdmin()"] { display: none !important; }
      #crm-grizti { width: auto; padding: 0 12px; font-weight: bold; white-space: nowrap; margin-right: 6px; }
      /* Dešinė juosta slenka, o CRM skydelis su „Perkelti į užsakymą" visada matomas jos apačioje (ir žemame lange). */
      html.houmy-crm #sidebar-right { overflow-y: auto; min-height: 0; }
      @media (min-width: 769px) { html.houmy-crm #sidebar-right { max-height: 100vh; } }
      /* V2.04: sąmata — bent kelios eilutės; kai netelpa, slenka visa juosta, o ne vienos eilutės langelis. */
      html.houmy-crm #order-list { flex-basis: auto; min-height: 92px; }
      html.houmy-crm #module-chain-display { flex: 0 0 auto; }
      #crm-kojeliu-laukas[hidden] { display: none; }
      #crm-kojeliu-laukas select.nepasirinkta { border-color: #d98a00; background: #fff4e0; }
      @media (max-width: 768px) { html.houmy-crm #order-list { min-height: 0; } }
      #crm-skydelis { margin-top: auto; padding: 6px 0 0; display: flex; flex-direction: column; gap: 8px; font-size: 13px; flex: 0 0 auto;
        position: sticky; bottom: 0; background: #fff; z-index: 2; }
      #crm-skydelis input { padding: 7px; border: 1px solid #ccc; border-radius: 4px; font: inherit; font-weight: normal; background: #fff; }
      #crm-skydelis .crm-perkelti { background: #1f4d3d; color: #fff; border: 0; border-radius: 6px; padding: 11px; font-weight: bold; cursor: pointer; font-size: 14px; }
      #crm-skydelis .crm-perkelti:disabled { opacity: .6; cursor: wait; }
      #crm-skydelis .crm-antrinis { background: #fff; border: 1px solid #ccc; border-radius: 6px; padding: 8px; cursor: pointer; }
      #crm-pasiulymas { border: 1px solid #e3e3e3; border-radius: 6px; padding: 6px 8px; }
      #crm-pasiulymas[hidden] { display: none; }
      #crm-pasiulymas b { display: block; margin-bottom: 6px; }
      #crm-pasiulymo-info { background: #eef5f1; border-radius: 6px; padding: 8px; line-height: 1.45; }
      #crm-pasiulymo-info:empty { display: none; }
      #crm-kojeles { background: #fff4e0; border-radius: 6px; padding: 8px; line-height: 1.45; }
      #crm-kojeles:empty { display: none; }
      #crm-klaida { color: #b42318; }
      #crm-klaida:empty { display: none; }`;
    document.head.appendChild(stilius);

    const pinigai = v => (Math.round(Number(v || 0) * 100) / 100).toLocaleString('lt-LT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
    const moduliuElementai = () => Array.from(document.querySelectorAll('.canvas-module'));
    // Moduliai — tas pats formatas kaip saveState() / pasiūlymuose (l, t — centimetrais, 0,1 cm tikslumu).
    // V1.77: ta pati funkcija (funkcijos.js moduliuDuomenysCm) skaičiuoja ir baldus — CRM ir konfigūratorius gauna tą patį atsakymą.
    const moduliai = () => moduliuDuomenysCm(moduliuElementai());
    const grupe = () => parseInt(document.getElementById('fabric-group-select').value) || 1;
    // Išdėstymo parašas — ar po pasiūlymo atidarymo kas nors pakeista (tada sutarta suma nebegalioja).
    // V1.79: ir pagalvėlių kiekiai (pakeitus juos sutarta suma irgi nebegalioja).
    const parasas = () => JSON.stringify([grupe(), moduliai().map(m => [m.c, m.id, Math.round(m.l), Math.round(m.t), m.a, m.exp]).sort(),
        pagalviuSarasas().map(x => [x.c, x.id, x.kiekis])]);
    // V1.79: visa kainininko suma — moduliai ir pagalvėlės (kaip sąmatoje).
    const visaSuma = () => moduliuElementai().reduce((s, m) => s + getModulePrice(m.dataset.collection, m.dataset.id), 0)
        + pagalviuSarasas().reduce((s, x) => s + getModulePrice(x.c, x.id) * x.kiekis, 0);
    // V1.79: pasirinktos pagalvėlės CRM — [{ id, c, n, trumpas, gamykla, kiekis }] (kas gaminama; gamykla — IWC kainininko pavadinimas;
    // kainos — atskirai kainos.pagalves).
    const pagalviuDuomenys = () => pagalviuSarasas().map(x => ({ id: x.id, c: x.c, n: x.irasas.name, trumpas: x.irasas.trumpas, gamykla: x.irasas.gamykla, kiekis: x.kiekis }));
    const yraPagalve = x => !!(x && x.irasas); // kainos funkcijoms: pagalvėlė { c, id, kiekis, irasas } ar modulio elementas
    // V1.77: tas pats tekstas kaip CRM (lib/konfiguracija.js vienoBaldoTekstas).
    const vienoBaldoTekstas = () => KUR === 'katalogą' ? 'Katalogo brėžinyje – vienas baldas. Palikite lauke vieną baldą ir perkelkite jį.' : `CRM ${KUR === 'pasiūlymą' ? 'pasiūlyme' : 'užsakyme'} kiekvienas baldas — atskira prekė. `
        + 'Palikite lauke vieną baldą ir perkelkite jį — originalus pasiūlymas nepasikeis. Kitą baldą pridėkite CRM mygtuku „+ Pridėti prekę" → „Įkelti iš 2D pasiūlymo".';
    const balduZodis = n => (n % 10 === 0 || (n % 100 > 10 && n % 100 < 20)) ? 'baldų' : (n % 10 === 1 ? 'baldas' : 'baldai');

    // V1.77: MODULIŲ VIENETO KAINOS (kainos.moduliai) — [{ id, n, c, kiekis, vnt }], vnt — su PVM, eurais.
    // Tvarka — kaip specifikacijoje (pirmo pasirodymo); tas pats modulis su ta pačia kaina — viena eilutė su kiekiu.
    // kainaPagal(el) — modulio vieneto kaina; jei kurios nors nežinoma — null.
    function moduliuKainos(els, kainaPagal) {
        const eil = [];
        for (const m of orderModulesReadingOrder(els)) {
            const k = Number(kainaPagal(m));
            if (!Number.isFinite(k) || k < 0) return null;
            const vnt = Math.round(k * 100) / 100;
            const buvo = eil.find(x => x.c === m.dataset.collection && x.id === m.dataset.id && x.vnt === vnt);
            if (buvo) buvo.kiekis++;
            else eil.push({ id: m.dataset.id, n: m.dataset.name, c: m.dataset.collection, kiekis: 1, vnt });
        }
        return eil;
    }
    const centais = eil => eil.reduce((s, x) => s + Math.round(x.vnt * 100) * x.kiekis, 0);
    // V1.79: pagalvėlių vieneto kainos — [{ id, c, n, kiekis, vnt }], ta pati kainaPagal kaip moduliams; jei kurios nežinoma — null.
    function pagalviuKainos(kainaPagal) {
        const eil = [];
        for (const x of pagalviuSarasas()) {
            const k = Number(kainaPagal(x));
            if (!Number.isFinite(k) || k < 0) return null;
            eil.push({ id: x.id, c: x.c, n: x.irasas.name, kiekis: x.kiekis, vnt: Math.round(k * 100) / 100 });
        }
        return eil;
    }
    // Kainos, iš kurių sudaryta moduliu suma: sutartam pasiūlymui — buvusios pasiūlyme, kitaip (ar jų atkurti nepavyko) — dabartinės.
    // Siunčiama TIK jei Σ kiekis × vnt (moduliai ir V1.79 pagalvėlės) = moduliu (iki cento); kitaip null — CRM dokumentuose rodys tik
    // modulius, pagalvėles ir kiekius. → { moduliai, pagalves } arba null.
    function kainuEilutes(els, moduliu, sutarta) {
        const tikslas = Math.round(Number(moduliu) * 100);
        const variantai = [];
        if (sutarta && atidarytas && typeof atidarytas.vntKainos === 'function') variantai.push(() => atidarytas.vntKainos(els));
        variantai.push(() => x => yraPagalve(x) ? getModulePrice(x.c, x.id) : getModulePrice(x.dataset.collection, x.dataset.id));
        for (const v of variantai) {
            const kaina = v();
            const mod = moduliuKainos(els, kaina), pag = pagalviuKainos(kaina);
            if (mod && mod.length && pag && centais(mod) + centais(pag) === tikslas) return { moduliai: mod, pagalves: pag };
        }
        return null;
    }
    // V2.13: DABARTINĖS kainos kiekvienai audinio grupei (grupių sąrašas — #fabric-group-select): { "1": { moduliu, moduliai?, pagalves? }, … }.
    // moduliu — modulių ir pagalvėlių suma (centais suapvalinta); moduliai / pagalves (kaip kainos.moduliai) — tik kai jų Σ sutampa iki cento.
    // Bent vienas lauko modulis ar pagalvėlė nežinomi (getModulePrice jiems grąžintų 0) — null: tokia kaina nepatikima, CRM perskaičiuos per konfigūratorių.
    function kainosPagalGrupe(els) {
        const zinomas = (c, id) => !!(rawModels[c]?.find(m => m.id === id) || pagalvesIrasas(c, id));
        if (!els.every(m => zinomas(m.dataset.collection, m.dataset.id)) || !pagalviuSarasas().every(x => zinomas(x.c, x.id))) return null;
        // V2.15: tik rodomos grupės (vien DESO baldui V gr. paslėpta — Wersal jos neturi)
        const grupes = Array.from(document.getElementById('fabric-group-select').options).filter(o => !o.disabled).map(o => parseInt(o.value)).filter(g => Number.isInteger(g) && g >= 1);
        if (!grupes.length) return null;
        const rez = {};
        for (const g of grupes) {
            const kaina = x => yraPagalve(x) ? getModulePrice(x.c, x.id, g) : getModulePrice(x.dataset.collection, x.dataset.id, g);
            const suma = els.reduce((s, m) => s + kaina(m), 0) + pagalviuSarasas().reduce((s, x) => s + kaina(x) * x.kiekis, 0);
            if (!Number.isFinite(suma) || suma < 0) return null;
            const irasas = { moduliu: Math.round(suma * 100) / 100 };
            const mod = moduliuKainos(els, kaina), pag = pagalviuKainos(kaina);
            if (mod && mod.length && pag && centais(mod) + centais(pag) === Math.round(suma * 100)) {
                irasas.moduliai = mod;
                if (pag.length) irasas.pagalves = pag;
            }
            rez[g] = irasas;
        }
        return rez;
    }
    // Pasiūlyme buvusios kainos: iš pasiūlymo „breakdown" [{ name, qty, unit }] (pagal rodomą pavadinimą, kaip PDF lentelėje).
    // V1.79: ir pagalvėlių; kolekcija pavadinime — kai lauke ir tarp pagalvėlių 2+ kolekcijos (kaip sąmatoje).
    const kainosIsPasiulymo = breakdown => Array.isArray(breakdown) && breakdown.length ? (els => {
        const misrus = kolekcijuSkaicius(els) > 1;
        return x => {
            const vardas = yraPagalve(x) ? getDisplayName({ collection: x.c, name: x.irasas.name }, misrus)
                : getDisplayName({ collection: x.dataset.collection, name: x.dataset.name }, misrus);
            const b = breakdown.find(e => e && e.name === vardas);
            return b ? Number(b.unit) : NaN;
        };
    }) : null;
    // CRM išsaugotos kainos.moduliai [{ id, kiekis, vnt }] („Keisti išdėstymą" sutartam pasiūlymui) — pagal modulio id ir kiekį;
    // V1.79: pagalvėlių — kainos.pagalves [{ id, c, kiekis, vnt }] pagal kolekciją ir id.
    const kainosIsCrm = (eil, pag) => Array.isArray(eil) && eil.length ? (() => {
        const liko = eil.map(x => ({ id: String(x && x.id), vnt: Number(x && x.vnt), kiek: Number(x && x.kiekis) || 0 }));
        const pagalves = (Array.isArray(pag) ? pag : []).map(x => ({ c: String(x && x.c), id: String(x && x.id), vnt: Number(x && x.vnt) }));
        return m => {
            if (yraPagalve(m)) { const x = pagalves.find(e => e.c === m.c && e.id === m.id); return x ? x.vnt : NaN; }
            const x = liko.find(e => e.id === m.dataset.id && e.kiek > 0); if (!x) return NaN; x.kiek--; return x.vnt;
        };
    }) : null;
    // Atidaryto pasiūlymo informacija CRM (pasiulymas): visi jo moduliai, (V1.79) pagalvėlės, kiek baldų ir jo suma pagal dabartines kainas.
    const pasiulymoVaizdas = () => ({ moduliai: moduliai(), pagalves: pagalviuDuomenys(), baldu: grupuotiBaldus(moduliuElementai()).length, apskaiciuota: visaSuma() });

    function atnaujintiInfo() {
        const info = document.getElementById('crm-pasiulymo-info');
        if (!info) return;
        // V1.91: DIZY kojelės — pasirinkimas ir priminimas, kai nepasirinkta (perkelti galima; V2.04 — gintarinis laukas kairėje). V1.90: CRM, kuri
        // kojelių nepriima, — aiškiai pasakoma, kad užsakyme jos nedingtų tyliai.
        const kojeles = document.getElementById('crm-kojeles'), kojuLaukas = document.getElementById('crm-kojeliu-laukas');
        if (kojuLaukas) {
            const sel = kojuLaukas.querySelector('select');
            kojuLaukas.hidden = !(CRM_KOJELES && yraDizy()) || KOJELES_RENKASI_CRM;
            sel.value = dizyKojosPasirinktos();
            sel.classList.toggle('nepasirinkta', !sel.value);
            sel.title = sel.value ? '' : 'Kojelės nepasirinktos — pasirinkite, jei spalva jau žinoma.';
        }
        if (kojeles) kojeles.textContent = !CRM_KOJELES && kojuTekstas(false) ? kojuTekstas(false) + '. CRM jų dar nepriima — įrašykite į užsakymą ranka.' : '';
        if (!atidarytas) { info.innerHTML = ''; return; }
        const k = atidarytas.kainos;
        // V1.77: pasiūlyme 2+ baldai — CRM perkeliama po vieną; „sutarta" — tik komerciniam (su klientu sutarta bendra kaina).
        if (atidarytas.baldu > 1) {
            const id = escapeHtml(atidarytas.id);
            const viso = atidarytas.komercinis ? 'Klientui už visą pasiūlymą sutarta ' + pinigai(k.galutine) + '.'
                : 'Pradinio pasiūlymo suma – ' + pinigai(atidarytas.apskaiciuota) + '.';
            const lauke = grupuotiBaldus(moduliuElementai()).length;
            info.innerHTML = lauke > 1
                ? '<b>Pasiūlymas ' + id + '</b><br>Pasiūlyme ' + atidarytas.baldu + ' ' + balduZodis(atidarytas.baldu) + '. ' + viso
                    + '<br>Palikite lauke vieną baldą ir perkelkite jį.'
                : '<b>Pasiūlymas ' + id + '</b><br>Perkeliate vieną pasiūlymo ' + id + ' baldą. ' + viso + ' Šio baldo kainą CRM patikslinkite ranka.'
                    + (pagalviuSarasas().length ? '<br>Pagalvėlės bus perkeltos kartu su šiuo baldu — jei jos kitam baldui, pakeiskite jų kiekį.' : '')
                    + '<br><small>Bus perkelta kaina pagal dabartines kainas: ' + pinigai(visaSuma()) + '.</small>';
            return;
        }
        if (atidarytas.komercinis && parasas() === atidarytas.parasas) {
            info.innerHTML = '<b>Pasiūlymas ' + escapeHtml(atidarytas.id) + '</b><br>' + (pagalviuSarasas().length ? 'Moduliai ir pagalvėlės: ' : 'Moduliai: ') + pinigai(k.moduliu)
                + (k.nuolaida_proc ? '<br>Nuolaida: ' + k.nuolaida_proc + ' %' : '')
                + (k.rankine ? '<br>Sutarta kaina: ' + pinigai(k.rankine) : '')
                + '<br><b>Klientui pasiūlyta: ' + pinigai(k.galutine) + '</b><br><small>Perkeliant išlaikoma ši suma.</small>';
        } else if (atidarytas.komercinis) {
            info.innerHTML = '<b>Pasiūlymas ' + escapeHtml(atidarytas.id) + ' pakeistas</b><br>Klientui buvo pasiūlyta ' + pinigai(k.galutine)
                + '.<br>Išdėstymas, pagalvėlės ar audinio grupė pakeisti — bus perkelta nauja kaina ' + pinigai(visaSuma()) + '.';
        } else {
            info.innerHTML = '<b>Kliento sudėliotas variantas ' + escapeHtml(atidarytas.id) + '</b><br>Kaina skaičiuojama pagal dabartines kainas.';
        }
    }

    // V1.77: plotis ir gylis — suskleisto baldo (bendra taisyklė, kaip CRM); išskleista sofa-lova matmenų nekeičia.
    function baldoMatmenys() {
        const els = moduliuElementai();
        const b = els.length ? balduSkaiciavimas(els).matmenys : [];
        const d = document.createElement('div'); // V2.05: pilnas matmenų tekstas (ekrano langelis trumpesnis)
        const eil = pilniMatmenys.split('<br>').map(x => { d.innerHTML = x; return d.textContent.trim(); })
            .filter(x => x && !/^(Kambarys|Iki sienų|Dėmesio|Įdėkite)/.test(x));
        return { plotis: b.length === 1 ? b[0].plotis : null, gylis: b.length === 1 ? b[0].gylis : null, tekstas: eil.join('; ').slice(0, 400) };
    }

    async function brezinys() {
        if (typeof html2canvas !== 'function') return null;
        // Brėžinyje — tik baldas (kambarys laikinai išjungiamas), matmenų rodyklės lieka.
        const buvesKambarys = kambarys;
        kambarys = null; piestiKambari();
        try {
            const v = await _captureCanvasSofaImage();
            if (!v) return null;
            // Mažinama iki ~1600 px pločio — CRM užtenka, failas nedidelis.
            const img = new Image();
            await new Promise((ok, ne) => { img.onload = ok; img.onerror = ne; img.src = v.imgData; });
            const k = Math.min(1, 1600 / img.width);
            const c = document.createElement('canvas');
            c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
            const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
            return c.toDataURL('image/jpeg', 0.88);
        } finally {
            kambarys = buvesKambarys; piestiKambari(); updateDimensions();
        }
    }

    // V1.78: automatinis = true — CRM pati sudėjo išdėstymą ir perkeliama be paspaudimo, BE JOKIŲ alert / confirm langų.
    // Nepavykus CRM siunčiama „klaida" su trumpa priežastimi (ji rodoma ir čia), o modulius žmogus gali sutvarkyti ir perkelti ranka.
    async function perkelti(automatinis = false) {
        const klaida = document.getElementById('crm-klaida');
        klaida.textContent = '';
        if (siunciama) return;
        const nepavyko = priezastis => {
            klaida.textContent = `Automatiškai perkelti nepavyko: ${priezastis}. Sutvarkykite modulius ir spauskite „${PERKELTI}".`;
            siusti('klaida', { priezastis });
        };
        const els = moduliuElementai();
        if (!els.length) { if (automatinis) nepavyko('nėra modulių'); else klaida.textContent = 'Sudėliokite baldą — nėra modulių.'; return; }
        // V1.73: CRM kiekvienas baldas — atskira prekė (seka, kolekcija ir matmenys — vienam baldui), todėl perkeliama po vieną.
        // V1.77: baldai skaičiuojami ta pačia taisykle kaip CRM (centimetrais, ne ekrano taškais); tekstas — toks pat kaip CRM.
        const baldu = grupuotiBaldus(els).length;
        if (baldu > 1) {
            if (automatinis) nepavyko(`moduliai nesusijungė į vieną baldą (lauke ${baldu} ${balduZodis(baldu)})`);
            else klaida.textContent = vienoBaldoTekstas();
            return;
        }
        // V1.79: CRM, kuri pagalvėlių nepriima, jos neperkeliamos — kad užsakyme nedingtų (ir kaina neliktų su jomis, o sąrašas be jų).
        if (pagalviuSarasas().length && !CRM_PAGALVES) {
            if (automatinis) nepavyko('ši CRM versija dar nepriima pagalvėlių');
            else klaida.textContent = KUR === 'katalogą' ? 'Katalogo brėžinyje pagalvėlių nėra. Sumažinkite jų kiekį iki 0.' : 'Ši CRM versija dar nepriima pagalvėlių. Sumažinkite jų kiekį iki 0 ir įrašykite pagalvėles CRM ranka.';
            return;
        }
        // Automatiškai — ta pati patikra kaip validateWorkspace(), tik be klausimų: persidengiantys moduliai — klaida.
        if (automatinis) { if (rastiDarboProblemas().persidengia) { nepavyko('moduliai užlipa vienas ant kito'); return; } }
        else if (!validateWorkspace()) return;
        const mygtukas = document.getElementById('crm-perkelti');
        siunciama = true; mygtukas.disabled = true; mygtukas.textContent = 'Ruošiamas brėžinys…';
        try {
            const isMixed = new Set(els.map(m => m.dataset.collection)).size > 1;
            const suma = visaSuma(); // V1.79: su pagalvėlėmis
            const sutarta = !!(atidarytas && atidarytas.komercinis && parasas() === atidarytas.parasas);
            const kainos = sutarta
                ? { moduliu: atidarytas.kainos.moduliu, nuolaida_proc: atidarytas.kainos.nuolaida_proc, rankine: atidarytas.kainos.rankine, galutine: atidarytas.kainos.galutine, sutarta: true }
                : { moduliu: suma, nuolaida_proc: 0, rankine: 0, galutine: suma, sutarta: false };
            // V1.77: modulių vieneto kainos — tik kai jų suma lygi kainos.moduliu (kitaip laukas nesiunčiamas).
            // V1.79: kartu ir pagalvėlių (kainos.pagalves) — tik kai yra pagalvėlių.
            const kainuEil = kainuEilutes(els, kainos.moduliu, sutarta);
            if (kainuEil) { kainos.moduliai = kainuEil.moduliai; if (kainuEil.pagalves.length) kainos.pagalves = kainuEil.pagalves; }
            // V2.13: sumos visoms audinio grupėms — CRM pakeitus audinį kainą perskaičiuoja pati (ir sutartam pasiūlymui — Ramūno sprendimas).
            const pagalGrupe = kainosPagalGrupe(els);
            if (pagalGrupe) kainos.pagal_grupe = pagalGrupe;
            const pagalves = pagalviuDuomenys();
            const duomenys = {
                moduliai: moduliai(),
                ...(pagalves.length ? { pagalves } : {}),
                ...(CRM_KOJELES && dizyKojosPasirinktos() ? { kojeles: dizyKojosPasirinktos() } : {}), // V1.91
                seka: generateModuleChainText(els, isMixed),
                grupe: grupe(),
                audinys: audinioTekstas().slice(0, 120),
                matmenys: baldoMatmenys(),
                kainos,
                pasiulymo_id: atidarytas ? atidarytas.id : null,
                // V1.77: perkeliant iš atidaryto pasiūlymo — visa jo suma, ar kaina su klientu sutarta (komercinis) ir VISI jo moduliai
                // (tos pačios koordinatės), kad CRM atpažintų, kuris pasiūlymo baldas perkeliamas, ir parodytų pradinio pasiūlymo sumą.
                ...(atidarytas && Array.isArray(atidarytas.moduliai) && atidarytas.moduliai.length ? { pasiulymas: {
                    galutine: atidarytas.komercinis ? atidarytas.kainos.galutine : atidarytas.apskaiciuota,
                    komercinis: atidarytas.komercinis === true,
                    moduliai: atidarytas.moduliai,
                    ...(Array.isArray(atidarytas.pagalves) && atidarytas.pagalves.length ? { pagalves: atidarytas.pagalves } : {}) } } : {}),
                brezinys: await brezinys(),
                versija: typeof APP_VERSION !== 'undefined' ? APP_VERSION : ''
            };
            if (automatinis && !duomenys.brezinys) throw new Error('');
            mygtukas.textContent = 'Perkeliama…';
            siusti('perkelti', duomenys);
        } catch (e) {
            siunciama = false; mygtukas.disabled = false; mygtukas.textContent = PERKELTI;
            if (automatinis) nepavyko('nepavyko sukurti brėžinio' + (e && e.message ? ` (${e.message})` : ''));
            else klaida.textContent = 'Nepavyko paruošti: ' + (e && e.message ? e.message : e);
        }
    }

    // V1.78: CRM sudėto išdėstymo patikra PRIEŠ atkuriant. restoreState nežinomą modulį tyliai praleistų, o kitokio dydžio modulis
    // (CRM ir konfigūratoriaus duomenys išsiskyrę) stovėtų ne ten, kur jį dėjo CRM. Padėtys netaisomos — tik tikrinama. → priežastis arba null.
    function automatinioIsdestymoKlaida(sarasas) {
        if (!sarasas.length) return 'nėra modulių';
        const skaicius = v => (typeof v === 'number' || (typeof v === 'string' && v.trim() !== '')) && Number.isFinite(Number(v));
        for (const x of sarasas) {
            const c = String((x && x.c) || ''), id = String((x && x.id) || '');
            const vardas = String((x && x.n) || id).slice(0, 40);
            if (pagalvesIrasas(c, id)) continue; // V1.79: pagalvėlė (pvz. senas LAZY P1 … WAŁEK) — ne brėžinyje, tampa kiekiu
            const mod = (furnitureModels[c] || []).find(m => m.id === id);
            if (!mod) return `modulio „${vardas}" (${c.toUpperCase() || 'be kolekcijos'}) nėra 2D konfigūratoriuje`;
            if (!skaicius(x.l) || !skaicius(x.t) || !skaicius(x.a)) return `modulio „${mod.name}" padėtis neaiški`;
            if (skaicius(x.w) && skaicius(x.h) && (Math.abs(Number(x.w) - mod.w) > 0.05 || Math.abs(Number(x.h) - mod.h) > 0.05))
                return `modulio „${mod.name}" dydis CRM ${Number(x.w)} × ${Number(x.h)} cm, o konfigūratoriuje ${mod.w} × ${mod.h} cm`;
        }
        return null;
    }
    // Atkurtas išdėstymas perkeliamas, kai nupieštas: restoreState matmenis atnaujina po 50 ms, „sutarto" pasiūlymo duomenys — po 120 ms;
    // šriftai — kad brėžinio užrašai būtų tikri. Klaida (priezastis) — tik pranešama, nieko neperkeliama.
    async function automatiskaiPerkelti(priezastis) {
        if (priezastis) {
            document.getElementById('crm-klaida').textContent = `Automatiškai perkelti nepavyko: ${priezastis}. Sutvarkykite modulius ir spauskite „${PERKELTI}".`;
            siusti('klaida', { priezastis });
            return;
        }
        await new Promise(r => setTimeout(r, 200));
        try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (e) { /* be šriftų laukimo */ }
        await perkelti(true);
    }

    // V2.15: sąmata čia neperskaičiuojama — lauke dar senas baldas (vien DESO jis apribotų naujo IWC baldo V gr. iki IV, Codex 2026-12-18);
    // po šios visada kviečiama ikeltiModulius → restoreState, kuri perskaičiuoja jau su naujais moduliais.
    function nustatytiGrupe(g) {
        const sel = document.getElementById('fabric-group-select');
        if (sel && g && Array.from(sel.options).some(o => o.value === String(g))) { sel.value = String(g); loadModel(modelSelect.value); }
    }
    // V1.79: pagalves — CRM išsaugotos [{ id, c, kiekis }] (pasiūlymuose pagalvėlės jau yra modulių sąraše — tada nepaduodama).
    // V1.91: kojeles — CRM išsaugota DIZY kojelių spalva (pasiūlymuose ji — taip pat tarp modulių įrašų).
    function ikeltiModulius(m, pagalves, kojeles) {
        const papildomos = [];
        if (DIZY_KOJU_IRASAI[kojeles]) papildomos.push({ id: DIZY_KOJU_IRASAI[kojeles], c: 'dizy' });
        (Array.isArray(pagalves) ? pagalves : []).forEach(x => {
            const kiek = Math.min(PAGALVIU_RIBA, Math.max(0, parseInt(x && x.kiekis) || 0));
            for (let i = 0; i < kiek; i++) papildomos.push({ id: String(x.id), c: String(x.c) });
        });
        rodytiKolekcija(m);
        restoreState((m || []).map(x => ({ ...x, exp: x.exp === true || x.exp === 'true' ? 'true' : 'false' })).concat(papildomos), true);
        saveState();
    }

    // V2.19: kairėje — atveriamo baldo kolekcija, ne paskutinio šiame kompiuteryje dėlioto (atvėrus MUTO brėžinį po DESO, buvo siūlomi DESO moduliai).
    // Kelių kolekcijų baldui — pirmojo modulio, kaip atkuriant sesiją ir archyvą (funkcijos.js).
    function rodytiKolekcija(m) {
        const c = String((m || []).find(x => x && x.c)?.c || '');
        if (modelSelect.value === c || !Array.from(modelSelect.options).some(o => o.value === c)) return;
        modelSelect.value = c;
        loadModel(c);
    }

    function pasiulymoGalutine(pas) {
        const g = pas ? pas.finalTotal : null;
        if (g !== null && g !== undefined && g !== '' && Number.isFinite(Number(g))) return Number(g);
        return Number(pas && pas.total) || 0;
    }

    async function atidarytiPasiulyma() {
        const klaida = document.getElementById('crm-klaida');
        klaida.textContent = '';
        const t = document.getElementById('crm-pasiulymo-id').value.trim();
        const id = (/[?&]proposal=([A-Za-z0-9_-]+)/.exec(t) || [])[1] || (/^[A-Za-z0-9_-]{1,40}$/.test(t) ? t : null);
        if (!id) { klaida.textContent = 'Įklijuokite pasiūlymo nuorodą arba jo ID.'; return; }
        if (!window.houmyCloud || !window.houmyCloud.gautiPasiulyma) { klaida.textContent = 'Nėra ryšio su debesimi — bandykite po akimirkos.'; return; }
        try {
            const pas = await window.houmyCloud.gautiPasiulyma(id);
            if (!pas || !Array.isArray(pas.modules)) { klaida.textContent = 'Pasiūlymas nerastas arba nebegalioja.'; return; }
            nustatytiGrupe(pas.fabricGroup);
            nustatytiAudinioTeksta(String(pas.fabricName || '').slice(0, 120));
            ikeltiModulius(pas.modules);
            await new Promise(r => setTimeout(r, 120)); // restoreState atnaujina matmenis po 50 ms
            const komercinis = pas.admin === true || (typeof pas.createdAt === 'number' && pas.createdAt < KOMERCINIU_PASIULYMU_RIBA);
            atidarytas = { id, komercinis, parasas: parasas(), kainos: {
                moduliu: Number(pas.total) || 0, nuolaida_proc: Number(pas.discountVal) || 0,
                rankine: Number(pas.manualPriceVal) || 0,
                // V1.69: išsaugota 0 € (pvz. 100 % nuolaida) — galiojanti kaina; pradinė suma tik kai galutinės NĖRA.
                galutine: pasiulymoGalutine(pas) },
                ...pasiulymoVaizdas(), vntKainos: komercinis ? kainosIsPasiulymo(pas.breakdown) : null };
            atnaujintiInfo();
        } catch (e) {
            klaida.textContent = 'Nepavyko atidaryti pasiūlymo: ' + (e && e.message ? e.message : e);
        }
    }

    function skydelis() {
        document.querySelector('#sidebar-left .sidebar-header').insertAdjacentHTML('beforeend', `
          <div id="crm-kojeliu-laukas" hidden>
            <h2><label for="crm-kojeliu-pasirinkimas">DIZY kojelės:</label></h2>
            <select id="crm-kojeliu-pasirinkimas"><option value="">Nepasirinkta</option><option value="sviesios">Šviesios</option><option value="juodos">Juodos</option></select>
          </div>`);
        const d = document.createElement('div');
        d.id = 'crm-skydelis';
        d.innerHTML = `
          <div id="crm-kojeles"></div>
          <div id="crm-pasiulymo-info"></div>
          <div id="crm-klaida" role="alert"></div>
          <div id="crm-pasiulymas" hidden>
            <b>Atidaryti pasiūlymą</b>
            <div style="display:flex; gap:6px;">
              <input id="crm-pasiulymo-id" placeholder="Nuoroda arba ID" style="flex:1; min-width:0;">
              <button type="button" class="crm-antrinis" id="crm-atidaryti">Atidaryti</button>
            </div>
          </div>
          <button type="button" id="crm-perkelti" class="crm-perkelti">${PERKELTI}</button>`;
        document.getElementById('sidebar-right').appendChild(d);
        document.getElementById('crm-perkelti').onclick = () => perkelti(); // be argumentų — paspaudimas niekada nėra „automatinis"
        document.getElementById('crm-atidaryti').onclick = atidarytiPasiulyma;
        document.querySelector('#crm-kojeliu-laukas select').addEventListener('change', e => { dizyKojos(e.target.value); atnaujintiInfo(); });
        document.getElementById('crm-pasiulymo-id').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); atidarytiPasiulyma(); } });

        // Įrankių juosta: „← Grįžti į užsakymą" pradžioje; 📂 — „Atidaryti pasiūlymą" (vietoj vietinio archyvo).
        const juosta = document.getElementById('toolbar');
        const grizti = document.createElement('button');
        grizti.type = 'button'; grizti.id = 'crm-grizti'; grizti.className = 'tool-btn'; grizti.textContent = `← Grįžti į ${KUR}`;
        grizti.title = `Grįžti į ${KUR} (neperkelti pakeitimai bus atmesti)`;
        grizti.onclick = griztiIUzsakyma;
        juosta.insertBefore(grizti, juosta.firstChild);
        const aplankas = juosta.querySelector('.tool-btn[onclick="openArchive()"]');
        if (aplankas) {
            aplankas.removeAttribute('onclick');
            aplankas.title = 'Atidaryti pasiūlymą (nuoroda arba ID)';
            aplankas.onclick = () => {
                const b = document.getElementById('crm-pasiulymas');
                b.hidden = !b.hidden;
                if (!b.hidden) document.getElementById('crm-pasiulymo-id').focus();
            };
        }
    }

    // „Grįžti": neperkėlus pakeitimų — patvirtinimas (užsakymo forma CRM lieka nepakeista).
    function griztiIUzsakyma() {
        if (siunciama) return;
        const pakeista = pradinisParasas !== null && keitimoParasas() !== pradinisParasas;
        if (pakeista && !confirm(`Sofos pakeitimai neperkelti į ${KUR}. Grįžti ir juos atmesti?`)) return;
        siusti('atsaukti');
    }
    // V1.91: ir kojelės (kainai jos įtakos neturi, todėl parasas() jų neskaičiuoja).
    const keitimoParasas = () => parasas() + '|' + audinioTekstas() + (CRM_KOJELES ? '|' + dizyKojosPasirinktos() : '');
    const prisimintiPradzia = () => setTimeout(() => { pradinisParasas = keitimoParasas(); }, 150);

    // Čia sukurtas komercinio pasiūlymo nuoroda — perkeliama klientui pasiūlyta suma (kaip atidarius paruoštą pasiūlymą).
    function stebetiPasiulymoKurima() {
        const originalus = window.createClientProposalLink;
        if (typeof originalus !== 'function') return;
        window.createClientProposalLink = async function (btn) {
            const pries = (document.getElementById('proposal-link-input') || {}).value || '';
            await originalus.apply(this, arguments);
            const po = (document.getElementById('proposal-link-input') || {}).value || '';
            const id = (/[?&]proposal=([A-Za-z0-9_-]+)/.exec(po) || [])[1];
            if (!id || po === pries || typeof surinktiPasiulymoDuomenis !== 'function') return;
            const pas = surinktiPasiulymoDuomenis();
            atidarytas = { id, komercinis: true, parasas: parasas(), kainos: {
                moduliu: Number(pas.total) || 0, nuolaida_proc: Number(pas.discountVal) || 0, rankine: Number(pas.manualPriceVal) || 0,
                galutine: Number(pas.finalTotal) || 0 },
                ...pasiulymoVaizdas(), vntKainos: kainosIsPasiulymo(pas.breakdown) };
            atnaujintiInfo();
        };
    }

    window.addEventListener('message', ev => {
        if (ev.origin !== kilme || ev.source !== window.parent) return;
        const d = ev.data;
        if (!d || d.tipas !== 'houmy-crm') return;
        if (d.veiksmas === 'ikelti' && d.duomenys && Array.isArray(d.duomenys.moduliai)) {
            // „Keisti išdėstymą": išsaugota CRM konfigūracija. V1.78: automatinis — CRM sudėtas katalogo išdėstymas, perkeliamas be paspaudimo
            // (patikra — prieš atkuriant, nes restoreState nežinomus modulius praleidžia; žinomi atkuriami bet kuriuo atveju, kad būtų ką taisyti ranka).
            const automatinis = d.duomenys.automatinis === true;
            const autoKlaida = automatinis ? automatinioIsdestymoKlaida(d.duomenys.moduliai) : null;
            nustatytiGrupe(d.duomenys.grupe);
            nustatytiAudinioTeksta(String(d.duomenys.audinys || '').slice(0, 120));
            ikeltiModulius(d.duomenys.moduliai, d.duomenys.pagalves, d.duomenys.kojeles);
            atidarytas = null;
            const k = d.duomenys.kainos;
            if (k && k.sutarta && d.duomenys.pasiulymo_id) {
                setTimeout(() => {
                    // Pradinio pasiūlymo moduliai čia nežinomi — „pasiulymas" nesiunčiamas (CRM palieka jau išsaugotą informaciją).
                    atidarytas = { id: String(d.duomenys.pasiulymo_id), komercinis: true, parasas: parasas(), kainos: {
                        moduliu: Number(k.moduliu) || 0, nuolaida_proc: Number(k.nuolaida_proc) || 0, rankine: Number(k.rankine) || 0, galutine: Number(k.galutine) || 0 },
                        vntKainos: kainosIsCrm(k.moduliai, k.pagalves) };
                    atnaujintiInfo();
                }, 120);
            }
            atnaujintiInfo();
            prisimintiPradzia();
            if (automatinis) automatiskaiPerkelti(autoKlaida);
        } else if (d.veiksmas === 'klaida') {
            siunciama = false;
            const m = document.getElementById('crm-perkelti');
            if (m) { m.disabled = false; m.textContent = PERKELTI; }
        }
    });

    function pradeti() {
        skydelis();
        // Kiekvienas CRM langas pradedamas tuščias (anksčiau šiame rėmelyje dėliota sofa neperkeliama į kitą užsakymą).
        kambarys = null;
        restoreState([], false);
        // Pakeitus išdėstymą ar grupę — atnaujinama pasiūlymo informacija.
        new MutationObserver(() => atnaujintiInfo()).observe(document.getElementById('order-list'), { childList: true, subtree: true, characterData: true });
        document.getElementById('fabric-group-select').addEventListener('change', atnaujintiInfo);
        ['mouseup', 'touchend'].forEach(t => document.addEventListener(t, () => setTimeout(atnaujintiInfo, 0)));
        stebetiPasiulymoKurima();
        prisimintiPradzia();
        // V1.78: CRM sužino, kad šis konfigūratorius moka pats perkelti CRM sudėtą išdėstymą (senesnės versijos tik įkelia).
        // V1.79: ir kad moka atskiras pagalvėles (CRM gali jas atsiųsti „ikelti" ir priimti „perkelti").
        // V1.91: ir DIZY kojeles.
        siusti('paruostas', { galimybes: ['automatinis', 'pagalves', 'kojeles'] });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pradeti); else pradeti();
})();
