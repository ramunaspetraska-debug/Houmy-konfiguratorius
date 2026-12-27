// ============================================================================
// klientams.js — KLIENTO režimo pritaikymai (klientams.html).
//
// Šis failas paleidžiamas PO funkcijos.js. Jis nieko nekeičia redagavimo
// variklyje — tik paslepia vidinius įrankius ir prideda „Gauti pasiūlymą"
// užklausos srautą houmy.lt lankytojams:
//   1. URL parametras ?kolekcija=cloud — rodomi tik tos kolekcijos moduliai,
//      kolekcijos pasirinkimas paslepiamas.
//   2. Audinio grupė visada bazinė (I gr.), pasirinkimas paslepiamas.
//   3. Paslepiami: admin, archyvas, tinklelis, grupavimas, PDF/brėžinio
//      mygtukai, specifikacijos eilutė, dalinimosi mygtukas.
//   4. Naujas mygtukas „Gauti pasiūlymą": kliento dėlionė išsaugoma debesyje
//      (houmy_proposals), o kontaktai — į apsaugotą houmy_uzklausos kelią.
// ============================================================================

(function () {
    // --- 1. Kolekcija iš URL (?kolekcija=cloud) ---
    const params = new URLSearchParams(location.search);
    const kolekcija = (params.get('kolekcija') || '').toLowerCase();
    const kolekcijosSelect = document.getElementById('model-select');
    const galimos = Array.from(kolekcijosSelect.options).map(o => o.value);

    if (galimos.includes(kolekcija)) {
        kolekcijosSelect.value = kolekcija;
        kolekcijosSelect.dispatchEvent(new Event('change'));
        kolekcijosSelect.style.display = 'none';
    }
    // Jei parametro nėra — pasirinkimas lieka matomas (atsarginis variantas).

    // --- Kolekcijų maišymosi apsauga ---
    // Naršyklė įsimena paskutinę dėlionę bendrai visiems puslapiams, todėl
    // atsidarius KITOS kolekcijos puslapį senas baldas "atsineštų" kartu.
    // Jei išsaugoti moduliai ne šios kolekcijos — pradedam tuščiu lapu.
    // Tos pačios kolekcijos darbas po puslapio atnaujinimo išlieka, o
    // ?s= nuoroda (pilno ekrano perdavimas) neliečiama.
    if (galimos.includes(kolekcija) && !params.has('s') && !params.has('proposal')) {
        const yraSvetimu = Array.from(document.querySelectorAll('.canvas-module'))
            .some(m => (m.dataset.collection || '') !== kolekcija)
            // V1.79: ir kitos kolekcijos pagalvėlės (jos brėžinyje nematomos)
            || (typeof pagalviuSarasas === 'function' && pagalviuSarasas().some(x => x.c !== kolekcija));
        if (yraSvetimu) {
            document.getElementById('canvas-area').innerHTML = '';
            if (typeof nustatytiPagalves === 'function') nustatytiPagalves([]);
            if (typeof piestiKambari === 'function') piestiKambari(); // kambarys lieka
            if (typeof currentPanX !== 'undefined') { currentPanX = 0; currentPanY = 0; }
            const cw = document.getElementById('canvas-wrapper');
            if (cw) cw.style.transform = 'translate(0px, 0px)';
            document.getElementById('workspace').style.backgroundPosition = '0px 0px';
            if (typeof updateOrderSummary === 'function') updateOrderSummary();
            if (typeof updateLabels === 'function') updateLabels();
            if (typeof updateDimensions === 'function') updateDimensions();
            if (typeof saveState === 'function') saveState();
            if (typeof pradetiIstorijaIsNaujo === 'function') pradetiIstorijaIsNaujo();
        }
    }

    // --- 3D mygtukas: kolekcijai be 3D modelių (BALMY) jis nerodomas. Jei darbo lauke yra modulių su 3D — rodomas ---
    const btn3d = document.getElementById('btn-3d');
    if (btn3d && typeof MODELIAI_3D !== 'undefined') {
        const lapas3d = document.getElementById('canvas-area');
        const rodyti3d = () => {
            const ant = Array.from(lapas3d.querySelectorAll('.canvas-module'));
            const yra = ant.length ? ant.some(m => MODELIAI_3D[m.dataset.collection]?.[m.dataset.id]) : !!MODELIAI_3D[kolekcijosSelect.value];
            btn3d.style.display = yra ? '' : 'none';
        };
        new MutationObserver(rodyti3d).observe(lapas3d, { childList: true });
        kolekcijosSelect.addEventListener('change', rodyti3d);
        rodyti3d();
    }

    // --- 2. Audinio grupė: bazinė (I gr.), pasirinkimas paslepiamas. Kitokia grupė (DESO L parduodamas tik II gr. audiniu) —
    //        tik kartu su ta sofa, kuriai ji priklauso:
    //        a) houmy.lt prekė — jos grupė (prekes.js PREKIU_GRUPES);
    //        b) nuoroda su ?g= arba atkurtas kliento darbas su grupe — lauke jau nustatė funkcijos.js (adresą jis išvalo);
    //        c) perkrautas puslapis be nuorodos, prekės ir pavyzdžio — sofa iš naršyklės atminties, todėl ir jos grupė iš atminties;
    //        kitaip (naujas ar pavyzdinis derinys) — I gr. Grupė įrašoma kiekvieną kartą, kad atmintyje ji atitiktų paskutinę sofą. ---
    const grupesSelect = document.getElementById('fabric-group-select');
    const vt = typeof klientoVieta !== 'undefined' ? klientoVieta : null;
    const kitaGrupe = (g) => ['2', '3', '4', '5'].includes(String(g));
    let grupe = '1';
    if (vt && vt.preke && vt.pradine) grupe = String(vt.grupe || 1);
    else if (kitaGrupe(grupesSelect.value)) grupe = grupesSelect.value;
    else if (vt && !vt.nuoroda && !vt.atkurta && !vt.pavyzdys && document.querySelector('.canvas-module')
        && typeof isimintaGrupe === 'function' && kitaGrupe(isimintaGrupe())) grupe = isimintaGrupe();
    if (grupesSelect.value !== grupe) {
        grupesSelect.value = grupe;
        grupesSelect.dispatchEvent(new Event('change')); // kainos perskaičiuojamos pagal naują grupę
    }
    if (typeof irasytiGrupe === 'function') irasytiGrupe();
    grupesSelect.style.display = 'none';

    // Antraštės „Kolekcija:" ir „Audinio grupė:" paslepiamos visada
    // (previousElementSibling nepatikimas, kai ?s= atkūrimas įterpia
    // kolekcijos ženkliuką prieš pasirinkimo sąrašą)
    document.querySelectorAll('.sidebar-header h2').forEach(h => { h.style.display = 'none'; });

    // --- 3. Įrankių juostos supaprastinimas ---
    document.querySelectorAll('#toolbar .tool-btn').forEach(btn => {
        const oc = btn.getAttribute('onclick') || '';
        if (oc.includes('toggleGrid') || oc.includes('openArchive') || oc.includes('openAdmin')) {
            btn.style.display = 'none';
        }
    });
    const grupavimas = document.getElementById('group-toggle');
    if (grupavimas && grupavimas.closest('label')) grupavimas.closest('label').style.display = 'none';

    // Kambario funkcija klientų versijoje IŠJUNGTA (mygtukas paslėptas CSS).
    // Kontūras nerodomas net jei anksčiau buvo nusibraižytas — kitaip klientas
    // jo nebeturėtų kaip pašalinti. Naršyklės atminties NEvalom: ją dalijasi ir
    // vidinė programa (tas pats adresas), o ten kambarys turi likti.
    if (typeof nustatytiKambariIsDuomenu === 'function') {
        nustatytiKambariIsDuomenu(null, false);
    }

    // --- 4. Dešinė pusė: vietoj PDF/brėžinio mygtukų — „Gauti pasiūlymą" ---
    document.querySelectorAll('#sidebar-right .action-btn').forEach(btn => {
        const oc = btn.getAttribute('onclick') || '';
        if (oc.includes('openClientModal') || oc.includes('openBlueprintModal')) {
            btn.style.display = 'none';
        }
    });
    const uzklausosBtn = document.createElement('button');
    uzklausosBtn.className = 'action-btn';
    uzklausosBtn.id = 'uzklausa-btn';
    uzklausosBtn.innerHTML = '💬 Gauti pasiūlymą';
    uzklausosBtn.onclick = atidarytiUzklausosModal;
    document.getElementById('sidebar-right').appendChild(uzklausosBtn);

    // Mygtukas „Kopijuoti nuorodą": klientas gali nusikopijuoti savo dėlionės
    // nuorodą (pvz., nusiųsti draugui ar per Messenger) be užklausos siuntimo.
    // Nuoroda atidaro dėlionę su galimybe toliau redaguoti.
    const dalinimosiBtn = document.createElement('button');
    dalinimosiBtn.className = 'action-btn';
    dalinimosiBtn.id = 'dalintis-btn';
    // Ikona ir tekstas atskirai: telefone rodoma tik ikona (žr. klientams.html)
    dalinimosiBtn.innerHTML = '<span class="ikona">🔗</span><span class="tekstas"> Kopijuoti nuorodą</span>';
    dalinimosiBtn.title = 'Kopijuoti nuorodą';
    dalinimosiBtn.setAttribute('aria-label', 'Kopijuoti nuorodą');
    dalinimosiBtn.style.cssText = 'background:#6c757d; font-size:12px; padding:9px; margin-top:6px;';
    dalinimosiBtn.onclick = function () { kopijuotiDalinimosiNuoroda(this); };
    document.getElementById('sidebar-right').appendChild(dalinimosiBtn);

    // --- Iš parduotuvės atėjusiam klientui: „← Grįžti“ ir pradinė sofa, jei viskas išvalyta (prekes.js) ---
    const vieta = typeof klientoVieta === 'undefined' ? null : klientoVieta;
    if (vieta && (vieta.preke || vieta.pavyzdys) && window.self === window.top) {
        const grizti = document.createElement('a');
        grizti.id = 'grizti-btn';
        grizti.textContent = vieta.preke ? '← Grįžti į prekę' : '← Grįžti';
        grizti.href = 'https://houmy.lt/' + (vieta.preke ? 'index.php?controller=product&id_product=' + vieta.preke : '41-moduliniai-baldai');
        // Atėjus iš houmy.lt — naršyklės „Atgal“: prekė lieka ten, kur buvo, su pasirinktu audiniu ir puse
        grizti.onclick = (e) => {
            if (/^https:\/\/(www\.)?houmy\.lt(\/|$)/.test(document.referrer) && history.length > 1) { e.preventDefault(); history.back(); }
        };
        document.getElementById('workspace').appendChild(grizti);
    }
    if (vieta) pazymetiKlientoPradzia();
    if (vieta && vieta.pradine) {
        const pradine = document.createElement('button');
        pradine.id = 'pradine-btn';
        pradine.textContent = 'Grąžinti pradinę sofą';
        pradine.onclick = () => location.reload(); // tuščias darbas neišsaugomas, todėl atsidaro prekės sofa
        document.getElementById('workspace').appendChild(pradine);
        const lapas = document.getElementById('canvas-area');
        const rodyti = () => { pradine.style.display = lapas.querySelector('.canvas-module') ? 'none' : 'block'; };
        new MutationObserver(rodyti).observe(lapas, { childList: true });
        rodyti();
    }
    // Atidaryta prekės sofa, bet klientas čia jau buvo susidėliojęs savo — jis nedingsta (prekes.js)
    if (vieta && vieta.ankstesnis) {
        const testi = document.createElement('button');
        testi.id = 'testi-btn';
        testi.textContent = 'Tęsti ankstesnį derinį';
        testi.onclick = testiAnkstesniDarba;
        document.getElementById('workspace').appendChild(testi);
    }

    // --- 5. „Per visą ekraną" mygtukas (rodomas TIK įterptame lange) ---
    // Naršyklės įterptam langui (iframe) skiria ATSKIRĄ atmintį nei atskiram
    // skirtukui, todėl paprastas mygtukas svetainėje atidaro ne tą būseną.
    // Šis mygtukas dabartinius modulius persiduoda per nuorodą (?s=...).
    if (window.self !== window.top) {
        // Telefone įterptame lange vienas pirštas tuščioje vietoje slenka houmy.lt
        // puslapį (kitaip klientas „įstrigtų" brėžinyje); brėžinys — dviem pirštais.
        if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
            window.HOUMY_VIENAS_PIRSTAS_SLENKA = true;
            document.documentElement.classList.add('vienas-pirstas-slenka');
        }
        const fsBtn = document.createElement('button');
        fsBtn.id = 'pilno-ekrano-btn';
        fsBtn.innerHTML = '⛶ Per visą ekraną';
        fsBtn.title = 'Atidaryti didesniame lange su jūsų sudėliotais moduliais';
        fsBtn.style.cssText = 'position:absolute; top:10px; left:10px; z-index:95; padding:8px 14px; background:#111; color:#fff; border:none; border-radius:6px; font-weight:bold; font-size:12px; cursor:pointer; box-shadow:0 2px 6px rgba(0,0,0,0.25);';
        fsBtn.onclick = atidarytiPilnaEkrana;
        document.getElementById('workspace').appendChild(fsBtn);
    }
})();

// Sudaro pilno ekrano nuorodą: kolekcija + dabartiniai moduliai (?s= formatu,
// tokiu pačiu kaip dalinimosi nuoroda — atkūrimo kodas jau moka jį perskaityti).
function pilnoEkranoNuoroda() {
    const baseUrl = window.location.href.split('?')[0];
    const kolekcijosRaktas = document.getElementById('model-select').value;
    let url = baseUrl + '?kolekcija=' + encodeURIComponent(kolekcijosRaktas);

    if (document.querySelector('.canvas-module')) {
        // Tas pats kodas kaip „Dalintis nuoroda“ (funkcijos.js derinioKodas) — V1.90: kartu ir pagalvėlės bei spalva, kurios iki tol dingdavo.
        // encodeURIComponent BŪTINAS: base64 gali turėti +/= simbolius,
        // kurie be kodavimo URL'e virstų tarpais ir sugadintų atkūrimą.
        url += '&s=' + encodeURIComponent(derinioKodas()) + spalvosDalis();
        // Ne I audinio grupė (houmy.lt prekė, parduodama brangesnės grupės audiniu) — nuoroda atsidaro su ta pačia kaina
        const grupe = document.getElementById('fabric-group-select').value;
        if (['2', '3', '4', '5'].includes(grupe)) url += '&g=' + grupe;
    }
    // Kambarys keliauja kartu su dėlione
    if (typeof kambarys !== 'undefined' && kambarys) {
        url += `&k=${kambarys.w},${kambarys.h},${kambarys.x},${kambarys.y}`;
    }
    return url;
}

function atidarytiPilnaEkrana() {
    window.open(pilnoEkranoNuoroda(), '_blank');
}

// Trumpas pranešimas puslapio apačioje (vietoj naršyklės iššokančio lango —
// įterptame houmy.lt lange toks langas rodytų svetimą adresą ir atrodytų įtartinai).
function rodytiZinute(tekstas, trukmeMs) {
    let z = document.getElementById('houmy-zinute');
    if (!z) {
        z = document.createElement('div');
        z.id = 'houmy-zinute';
        z.setAttribute('role', 'status');
        z.style.cssText = 'position:fixed; left:50%; bottom:20px; transform:translateX(-50%); max-width:90%; z-index:10050; background:#222; color:#fff; padding:12px 16px; border-radius:8px; font-size:14px; line-height:1.4; box-shadow:0 4px 14px rgba(0,0,0,0.3); text-align:center; display:none;';
        document.body.appendChild(z);
    }
    z.textContent = tekstas;
    z.style.display = 'block';
    clearTimeout(z._laikmatis);
    z._laikmatis = setTimeout(() => { z.style.display = 'none'; }, trukmeMs || 4000);
}

// 3D peržiūra: tas pats langas kaip pardavėjo versijoje (3d-perziura.js), be pardavėjo pasirinkimų.
// Three.js ir modeliai kraunami tik paspaudus — puslapis nuo to nelėtėja.
async function atidarytiKliento3D() {
    if (!document.querySelector('.canvas-module')) {
        return rodytiZinute('Pirmiausia sudėliokite baldą — tada galėsite jį pamatyti 3D.');
    }
    const btn = document.getElementById('btn-3d');
    btn.disabled = true; // lėtame ryšyje langas atsidaro ne iškart — kad nebūtų spaudžiama kelis kartus
    const laukiama = setTimeout(() => rodytiZinute('Kraunama 3D peržiūra…', 15000), 600);
    try {
        const m = await ikelti3D();
        clearTimeout(laukiama);
        const zinute = document.getElementById('houmy-zinute');
        if (zinute) zinute.style.display = 'none'; // toliau eigą rodo pats 3D langas
        await m.atidaryti3D();
    } catch (e) {
        clearTimeout(laukiama);
        console.error('3D:', e);
        rodytiZinute('Nepavyko atidaryti 3D peržiūros. Patikrinkite interneto ryšį ir bandykite dar kartą.', 6000);
    } finally {
        btn.disabled = false;
    }
}

// Nukopijuoja dabartinės dėlionės nuorodą (redaguojamą) į iškarpinę
function kopijuotiDalinimosiNuoroda(btn) {
    if (document.querySelectorAll('.canvas-module').length === 0) {
        return rodytiZinute('Pirmiausia sudėliokite baldą — tada galėsite nusikopijuoti jo nuorodą.');
    }
    const nuoroda = pilnoEkranoNuoroda();
    const originalusTekstas = btn.innerHTML;
    const pavyko = () => {
        btn.innerHTML = '<span class="ikona">✅</span><span class="tekstas"> Nukopijuota!</span>';
        rodytiZinute('Nuoroda nukopijuota — galite ją įklijuoti ir nusiųsti.', 2500);
        setTimeout(() => { btn.innerHTML = originalusTekstas; }, 2000);
    };
    navigator.clipboard.writeText(nuoroda).then(pavyko).catch(() => {
        // Atsarginis kelias senesnėms naršyklėms
        try {
            const laukas = document.createElement('textarea');
            laukas.value = nuoroda;
            document.body.appendChild(laukas);
            laukas.select();
            const ok = document.execCommand('copy');
            laukas.remove();
            if (ok) pavyko(); else throw new Error('copy');
        } catch (e) {
            rodytiZinute('Nepavyko nukopijuoti automatiškai. Paspauskite „Per visą ekraną" ir nukopijuokite adresą iš naršyklės.', 6000);
        }
    });
}

// Nukopijuoja kliento varianto nuorodą iš padėkos lango vienu paspaudimu
function kopijuotiUzklausosNuoroda(btn) {
    const laukas = document.getElementById('uzklausa-nuoroda');
    const originalusTekstas = btn.innerHTML;
    const pavyko = () => {
        btn.innerHTML = '✅ Nukopijuota!';
        setTimeout(() => { btn.innerHTML = originalusTekstas; }, 2000);
    };
    navigator.clipboard.writeText(laukas.value).then(pavyko).catch(() => {
        // Atsarginis kelias senesnėms naršyklėms
        try { laukas.select(); document.execCommand('copy'); pavyko(); } catch (e) {}
    });
}

// --- 5. Modulių brėžinukai pasirinkimų meniu ---
// Bendra logika perkelta į meniu-breziniai.js (ją naudoja ir vidinė programa).
// Kliento versijoje papildomai valdomas kairės juostos plotis (true).
ijungtiMeniuBrezinius(true);

// Pranešimas užklausos formoje (klaida arba pastaba) — be iššokančių langų
function formosPranesimas(id, html) {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = html || '';
    el.style.display = html ? 'block' : 'none';
}
const ATSARGINIAI_KONTAKTAI = 'Susisiekite tiesiogiai: <a href="tel:+37067504607">+370 675 04607</a> · <a href="mailto:info@houmy.lt">info@houmy.lt</a>';

// Atidaro užklausos langą (jei baldas sudėliotas). Jei darbo lauke yra
// persidengiančių ar atsiskyrusių modulių — tai parodoma formoje kaip pastaba
// (klientas gali patikslinti arba vis tiek siųsti).
function atidarytiUzklausosModal() {
    const moduliai = document.querySelectorAll('.canvas-module');
    if (moduliai.length === 0) {
        return rodytiZinute('Pirmiausia sudėliokite baldą — paspauskite norimą modulį kairėje.');
    }
    let pastaba = '';
    if (typeof rastiDarboProblemas === 'function') {
        const p = rastiDarboProblemas();
        if (p.persidengia) pastaba = 'Dėmesio: kai kurie moduliai užlipę vienas ant kito. Galite patikslinti arba siųsti taip — mes pasitikslinsime.';
        else if (p.atsiskyre) pastaba = 'Dėmesio: ne visi moduliai sujungti į vieną baldą. Galite patikslinti arba siųsti taip — mes pasitikslinsime.';
    }
    formosPranesimas('uzklausa-pastaba', pastaba);
    formosPranesimas('uzklausa-klaida', '');
    // Rodom formą (jei prieš tai buvo sėkmės žinutė — grąžinam formą)
    document.getElementById('uzklausa-forma').style.display = 'flex';
    document.getElementById('uzklausa-sekme').style.display = 'none';
    document.getElementById('uzklausa-modal').style.display = 'flex';
}

// Laukia, kol užsikraus debesies ryšys (iki 8 s) — kad lėtame ryšyje
// klientas negautų klaidingo „nėra interneto".
async function lauktiDebesies() {
    for (let i = 0; i < 40; i++) {
        if (window.houmyCloud && window.houmyCloud.issaugotiUzklausaSuPasiulymu) return true;
        await new Promise(r => setTimeout(r, 200));
    }
    return false;
}

// Išsiunčia užklausą: dėlionė (houmy_proposals) ir kontaktai (houmy_uzklausos)
// įrašomi VIENU veiksmu.
async function siustiUzklausa(btn) {
    const vardas = document.getElementById('uzklausa-vardas').value.trim();
    const pastas = document.getElementById('uzklausa-pastas').value.trim();
    const telefonas = document.getElementById('uzklausa-telefonas').value.trim();
    const komentaras = document.getElementById('uzklausa-komentaras').value.trim();
    const kopija = !!(document.getElementById('uzklausa-kopija') || {}).checked;
    formosPranesimas('uzklausa-klaida', '');

    // Tos pačios ribos kaip duomenų bazės taisyklėse (kitaip užklausa būtų atmesta)
    if (!/^[^@\s,;<>]+@[^@\s,;<>]+\.[^@\s,;<>]+$/.test(pastas) || pastas.length > 100) {
        return formosPranesimas('uzklausa-klaida', 'Įveskite teisingą el. pašto adresą.');
    }
    if (vardas.length > 150 || telefonas.length > 30 || komentaras.length > 1500) {
        return formosPranesimas('uzklausa-klaida', 'Per ilgas tekstas: vardas iki 150, telefonas iki 30, komentaras iki 1500 simbolių.');
    }

    // Spąstai robotams: nematomą laukelį užpildo tik automatinės programos.
    // Joms parodom „sėkmę", bet nieko nesiunčiam.
    const spastai = document.getElementById('uzklausa-svetaine');
    if (spastai && spastai.value) {
        document.getElementById('uzklausa-forma').style.display = 'none';
        document.getElementById('uzklausa-sekme').style.display = 'flex';
        return;
    }

    // Ne dažniau kaip kartą per minutę iš tos pačios naršyklės
    // (apsauga nuo dvigubo paspaudimo ir paprasto kartojimo).
    let paskutine = 0;
    try { paskutine = parseInt(localStorage.getItem('houmyPaskutineUzklausa') || '0', 10); } catch (e) {}
    if (Date.now() - paskutine < 60000) {
        return formosPranesimas('uzklausa-klaida', 'Užklausa ką tik išsiųsta. Jei norite siųsti dar vieną — palaukite minutę.');
    }

    const originalusTekstas = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '⏳ Siunčiama...';

    try {
        if (!await lauktiDebesies()) throw new Error('Debesies ryšys neužsikrovė');

        // Klientas siunčia tik savo dėlionę: be laisvo teksto (jį gali įrašyti tik
        // administratorius) ir be asmens duomenų (jie lieka tik užklausoje).
        const pilnas = surinktiPasiulymoDuomenis();
        const pasiulymas = {
            modules: pilnas.modules,
            breakdown: pilnas.breakdown,
            total: pilnas.total,
            finalTotal: pilnas.total,
            fabricGroup: document.getElementById('fabric-group-select').value || '1', // ta pati, kuria skaičiuota suma
            fabricColor: pilnas.fabricColor
        };

        const uzklausa = {
            name: vardas,
            email: pastas,
            phone: telefonas,
            comment: komentaras,
            collection: document.getElementById('model-select').value,
            total: pilnas.total
        };
        if (kopija) uzklausa.kopija = true; // klientas pats pasirinko gauti nuorodą el. paštu
        const proposalId = await window.houmyCloud.issaugotiUzklausaSuPasiulymu(pasiulymas, uzklausa);

        try { localStorage.setItem('houmyPaskutineUzklausa', String(Date.now())); } catch (e) {}

        // Kliento nuoroda į jo dėlionę (atsidaro per pagrindinį peržiūros puslapį)
        const perziurosNuoroda = new URL('./', location.href).href + '?proposal=' + proposalId;
        document.getElementById('uzklausa-nuoroda').value = perziurosNuoroda;
        const kopijosTekstas = document.getElementById('uzklausa-kopijos-tekstas');
        if (kopijosTekstas) kopijosTekstas.style.display = kopija ? 'block' : 'none';
        document.getElementById('uzklausa-forma').style.display = 'none';
        document.getElementById('uzklausa-sekme').style.display = 'flex';
    } catch (klaida) {
        console.error('Užklausos siuntimo klaida:', klaida);
        formosPranesimas('uzklausa-klaida', 'Nepavyko išsiųsti užklausos — bandykite dar kartą po minutės.<br>' + ATSARGINIAI_KONTAKTAI);
    } finally {
        btn.disabled = false;
        btn.innerHTML = originalusTekstas;
    }
}
