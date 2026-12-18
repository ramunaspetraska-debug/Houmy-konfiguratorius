// ============================================================================
// houmy-parduotuvei.js — sofos dėliojimo programa houmy.lt parduotuvėje.
//
// Parduotuvės temoje užtenka VIENOS eilutės (prieš </head>):
//   <script src="https://konfiguratorius.houmy.lt/houmy-parduotuvei.js" defer data-cookieconsent="ignore"></script>
// Visa kita valdoma čia. Skriptas slapukų nenaudoja ir asmens duomenų nerenka.
//
// Rodoma TIK dviejose vietose (Ramūnas, 2026-12-16: meniu ir pradžios puslapyje nuorodų nereikia):
//   1. modulinės sofos puslapyje (lentelė PREKES) — „Susikurk savo sofą“ po pasirinkimais, prieš kainą; programa
//      atsidaro su ta pačia sofa ir pasirinkta puse;
//   2. kategorijoje „Moduliniai baldai“ — „Dėliokite sofą“; paspaudus ten pat atsiveria kolekcijos.
//
// KAM RODOMA (RODYTI): [] — niekam; [732, …] — tik prie šių prekių; 'visur' — prie visų sofų ir kategorijoje.
// Kol prekė neįjungta, jos puslapis lieka toks, koks buvo. Pasižiūrėti neįjungus: prie houmy.lt puslapio adreso pridėti
//   ?houmy-bandymas=1 (galioja tik šiame naršyklės skirtuke).
// ============================================================================
(function () {
    'use strict';
    if (window.houmyParduotuvei) return;
    window.houmyParduotuvei = true;

    // Lentelės PREKES sofos, patikrintos 2026-12-16 (869, BALMY 1301–1304 ir PILLOVE 1275–1279 — 2026-12-17, DESO 44, 119, 120, 180, 1039 — 2026-12-18).
    const RODYTI = [713, 732, 1181, 1182, 1183, 1184, 1241, 1242, 1251, 1098, 1099, 1100, 1077, 1078, 1079, 1289, 882, 886, 841, 842, 847, 848, 869, 708, 714, 709, 710, 715, 1158, 1159, 1172, 1173, 1281, 1292, 1293, 1294, 1297, 1298, 1299, 1300, 1301, 1302, 1303, 1304, 1275, 1276, 1278, 1279, 44, 119, 120, 180, 1039];

    const PROGRAMA = 'https://konfiguratorius.houmy.lt/klientams.html';
    // PrestaShop prekės numeris → kolekcija. Sofų sudėtys — prekes.js (ar sutampa, tikrina testai/prekes.test.js)
    const PREKES = {
        dizy: [713, 732], core: [1181, 1182, 1183, 1184, 1241, 1242, 1251], stone: [1098, 1099, 1100], cloud: [1077, 1078, 1079, 1289],
        lazy: [882, 886], muto: [841, 842, 847, 848, 869], cushy: [708, 714], dream: [709, 710, 715], hola: [1158, 1159, 1172, 1173],
        dove: [1281, 1292, 1293, 1294, 1297, 1298, 1299, 1300], balmy: [1301, 1302, 1303, 1304], pillove: [1275, 1276, 1278, 1279],
        deso: [44, 119, 120, 180, 1039],
    };
    const KATEGORIJA = 41; // „Moduliniai baldai“
    // Kolekcija → jos nuotrauka parduotuvėje (tvarka — kaip rodoma)
    const KOLEKCIJOS = {
        dizy: '7896-large_default/modulinis-minkstas-kampas-dizy-m.jpg', core: '14405-large_default/modulinis-kampas-core.jpg',
        stone: '12572-large_default/modulinis-kampas-stone-m.jpg', cloud: '12228-large_default/modulinis-minkstas-kampas-cloud-s.jpg',
        lazy: '9721-large_default/modulinis-minkstas-kampas-lazy-s.jpg', muto: '9100-large_default/modulinis-minkstas-kampas-muto-m.jpg',
        cushy: '7824-large_default/modulinis-minkstas-kampas-cushy.jpg', dream: '7916-large_default/minkstas-kampas-dream.jpg',
        hola: '13469-large_default/minkstas-kampas-hola.jpg', mint: '7878-large_default/minkstas-kampas-mint.jpg',
        deso: '849-large_default/minkstas-kampas-deso-l.jpg', dove: '15325-large_default/modulinis-kampas-dove-su-porankiu.jpg',
        balmy: '15416-large_default/modulinis-kampas-balmy.jpg', pillove: '15026-large_default/didelis-modulinis-kampas-pillo-ve.jpg',
    };
    // Prekės pasirinkimai (PrestaShop požymio reikšmė → varianto dalis prekes.js raktuose)
    const POZYMIAI = {
        29: 'kaire', 30: 'desine', // Kampo pusė
        2065: 'su', 2066: 'be', // Miegama dalis
        2030: 'be', 2031: 'kaireje', 2032: 'desineje', // Staliukas (STONE)
        2007: '275', 2008: '293', // Plotis (DREAM)
    };

    const IKONA = '<svg viewBox="0 0 32 28" width="28" height="24" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true"><rect x="2" y="3" rx="2" width="13" height="22"/><rect x="15" y="3" width="15" height="14" rx="2"/><path d="M2 8h28M7 3v5M25 3v5M19 22h11m-3-3 3 3-3 3"/></svg>';
    const RODYKLE = '<svg class="houmy-rodykle" viewBox="0 0 22 22" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m4 8 7 7 7-7"/></svg>';
    // Dizainas — Codex (2026-12-16), pagal houmy.lt stilių: Gotham 400 / 700, #2c2b29, statūs kampai. Dydžiai — prieš temos zoom.
    const STILIUS = `
      .houmy-delioti,.houmy-kategorija,.houmy-kolekcijos a {
        box-sizing:border-box; border-radius:0; box-shadow:none; text-decoration:none;
        text-transform:none; letter-spacing:normal; color:#2c2b29; cursor:pointer;
        font-family:Gotham,Poppins,sans-serif; font-weight:700;
        transition:background-color .15s,color .15s,border-color .15s;
      }
      .houmy-delioti {
        display:flex; align-items:center; justify-content:center; gap:10px;
        width:fit-content; max-width:100%; min-height:42px; padding:6px 16px;
        margin:4px 0; border:1px solid #2c2b29; background:#2c2b29; color:#fff!important; /* !important — temos nuorodų spalva stipresnė */
        font-size:15px; line-height:1.25;
      }
      .houmy-delioti svg {width:24px;height:auto}
      .houmy-delioti svg,.houmy-kategorija svg { flex:none; }
      .houmy-kategorijos-eile {
        display:flex; align-items:baseline; justify-content:space-between; column-gap:16px;
      }
      .houmy-kategorijos-eile h1 {flex:1 1 auto;min-width:0}
      .houmy-kategorija {
        position:relative; flex:none; display:inline-flex; align-items:center;
        gap:12px; margin:0; padding:8px 0; border:0; background:transparent;
        font-size:17px; line-height:1.4;
      }
      .houmy-kategorija::before { content:"";position:absolute;inset:-5px 0; }
      .houmy-rodykle { transition:transform .15s; }
      .houmy-kategorija[aria-expanded="true"] .houmy-rodykle { transform:rotate(180deg); }
      .houmy-kolekcijos {
        display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:12px; margin:0 0 26px;
      }
      .houmy-kolekcijos[hidden] {display:none!important}
      .houmy-kolekcijos a {
        position:relative;display:block;background:#fff;font-size:15px;line-height:1.4;
        text-align:center;
      }
      .houmy-kolekcijos a::after {
        content:"";position:absolute;inset:0;border:1px solid #f0f0f0;pointer-events:none;
        transition:border-color .15s;
      }
      .houmy-kolekcijos img {display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:cover}
      .houmy-kolekcijos span {display:block;padding:9px 6px}
      .houmy-kolekcijos a:hover,.houmy-kolekcijos a:focus {
        text-decoration:none;color:#2c2b29;
      }
      .houmy-delioti:focus {text-decoration:none}
      @media (hover:hover) {
        .houmy-delioti:hover {background:#fff;color:#2c2b29!important;text-decoration:none}
        .houmy-kategorija:hover {text-decoration:underline;text-underline-offset:4px}
        .houmy-kolekcijos a:hover::after {border-color:#414141}
      }
      .houmy-delioti:focus-visible,.houmy-kategorija:focus-visible,.houmy-kolekcijos a:focus-visible {
        outline:2px solid #2c2b29; outline-offset:3px;
      }
      .houmy-delioti:active {background:#000;color:#fff!important;border-color:#000}
      .houmy-kategorija:active {color:#000;text-decoration:underline;text-underline-offset:4px}
      .houmy-kolekcijos a:active {background:#eaeae7}
      .houmy-kolekcijos a:active::after {border-color:#000}
      @media(max-width:991px){
        .houmy-delioti {min-height:49px;font-size:14px}
        .houmy-kategorijos-eile {flex-wrap:wrap}
        .houmy-kategorijos-eile h1 {flex-basis:100%;margin-bottom:4px!important}
        .houmy-kategorija {margin-bottom:14px}
        .houmy-kolekcijos {grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
      }
      @media(max-width:359px){
        .houmy-kolekcijos {grid-template-columns:repeat(2,minmax(0,1fr))}
      }
      @media(prefers-reduced-motion:reduce){
        .houmy-delioti,.houmy-kategorija,.houmy-rodykle,.houmy-kolekcijos a,.houmy-kolekcijos a::after{transition:none}
      }`;

    // Bandymo žyma galioja tik šiame skirtuke
    function bandymas() {
        try {
            const p = new URLSearchParams(location.search).get('houmy-bandymas');
            if (p !== null) sessionStorage.setItem('houmyBandymas', p === '1' ? '1' : '');
            return sessionStorage.getItem('houmyBandymas') === '1';
        } catch (e) { return false; }
    }

    const bando = bandymas();
    const rodoma = (preke) => bando || RODYTI === 'visur' || (Array.isArray(RODYTI) && RODYTI.includes(preke));

    // Matavimui (GTM / GA4): kiek kartų mygtukas pamatytas ir paspaustas. Be asmens duomenų; mūsų bandymai neskaičiuojami.
    function pranesti(ivykis, vieta) {
        if (bando) return;
        try { (window.dataLayer = window.dataLayer || []).push({ event: ivykis, houmy_vieta: vieta }); } catch (e) {}
    }
    function stebeti(el, vieta) {
        el.addEventListener('click', () => pranesti('houmy_programa_paspausta', vieta));
        if (!window.IntersectionObserver) return;
        const st = new IntersectionObserver((x) => {
            if (x.some((i) => i.isIntersecting && i.intersectionRatio >= 0.5)) { st.disconnect(); pranesti('houmy_programa_matyta', vieta); }
        }, { threshold: 0.5 });
        st.observe(el);
    }

    // Pasirinktas variantas, pvz. „desine-su“ (tvarka — kaip POZYMIAI grupės prekes.js raktuose)
    function variantas() {
        const eile = [6, 198, 187, 145]; // kampo pusė, miegama dalis, staliukas, plotis
        return eile.map((g) => {
            const el = document.querySelector(`.product-variants [name="group[${g}]"]:checked, .product-variants select[name="group[${g}]"]`);
            return el ? POZYMIAI[el.value] : '';
        }).filter(Boolean).join('-');
    }

    function pridetiStiliu() {
        const st = document.createElement('style');
        st.textContent = STILIUS;
        document.head.append(st);
    }

    function mygtukas() {
        const id = Number((document.body.className.match(/(?:^|\s)product-id-(\d+)(?:\s|$)/) || [])[1]);
        const kolekcija = Object.keys(PREKES).find((k) => PREKES[k].includes(id));
        const antraste = document.querySelector('#col-product-info .product_header_container');
        if (!kolekcija || !antraste || !rodoma(id)) return;
        pridetiStiliu();
        const adresas = () => {
            const v = variantas();
            return `${PROGRAMA}?kolekcija=${kolekcija}&preke=${id}${v ? '&v=' + v : ''}`;
        };
        const a = document.createElement('a');
        a.className = 'houmy-delioti';
        a.href = adresas();
        a.innerHTML = IKONA + 'Susikurk savo sofą';
        // Variantas galėjo pasikeisti — adresas atnaujinamas prieš pat paspaudimą (ir atidarant naujame skirtuke)
        ['pointerdown', 'focus', 'click'].forEach((i) => a.addEventListener(i, () => { a.href = adresas(); }));
        // Po pasirinkimais (audinys, kampo pusė), prieš kainą. Ne pačiame bloke: PrestaShop jį perrašo kaskart pakeitus variantą
        (document.querySelector('#col-product-info .product-variants') || antraste).after(a);
        stebeti(a, 'preke ' + id);
        // Aprašyme esantis langas nebereikalingas: jis krautųsi visiems, nors matosi tik atvėrus „Aprašymą“.
        // Iki slapukų sprendimo „Cookiebot“ jo adresą laiko data-cookieblock-src ir vėliau grąžina į src.
        const LANGAS = '*="konfiguratorius.houmy.lt/klientams.html"]';
        document.querySelectorAll(`iframe[src${LANGAS}, iframe[data-cookieblock-src${LANGAS}`).forEach((f) => {
            const p = f.closest('p');
            (p && !p.textContent.trim() && p.children.length === 1 ? p : f).remove();
        });
    }

    // Kategorijoje „Moduliniai baldai“: kolekcijos atsiveria vietoje, virš prekių sąrašo
    function kategorija() {
        const h1 = document.querySelector('#js-product-list-header h1');
        if (!h1 || !document.body.classList.contains('category-id-' + KATEGORIJA) || !rodoma()) return;
        pridetiStiliu();
        const eile = document.createElement('div'), b = document.createElement('button'), kol = document.createElement('div');
        eile.className = 'houmy-kategorijos-eile';
        b.type = 'button';
        b.className = 'houmy-kategorija';
        b.innerHTML = IKONA + 'Dėliokite sofą' + RODYKLE;
        kol.className = 'houmy-kolekcijos';
        const rodyti = (ar) => {
            if (ar && !kol.firstChild) { // nuotraukos kraunamos tik atvėrus
                kol.innerHTML = Object.entries(KOLEKCIJOS).map(([k, f]) => `<a href="${PROGRAMA}?kolekcija=${k}&amp;pavyzdys=1"><img src="https://houmy.lt/${f}" alt="" width="400" height="300">`
                    + `<span>${k.toUpperCase()}</span></a>`).join('');
                kol.querySelectorAll('a').forEach((a, i) => a.addEventListener('click', () => pranesti('houmy_programa_paspausta', 'kolekcija ' + Object.keys(KOLEKCIJOS)[i])));
            }
            kol.hidden = !ar;
            b.setAttribute('aria-expanded', ar);
            try { sessionStorage.setItem('houmyKolekcijos', ar ? '1' : ''); } catch (e) {}
        };
        b.addEventListener('click', () => rodyti(kol.hidden));
        h1.before(eile);
        eile.append(h1, b);
        eile.after(kol);
        // Grįžus iš programos kolekcijos lieka atvertos
        let buvo = false;
        try { buvo = sessionStorage.getItem('houmyKolekcijos') === '1'; } catch (e) {}
        rodyti(buvo);
        stebeti(b, 'kategorija');
    }

    function paleisti() {
        // Pasikeitus temai ir neradus vietos — mygtuko tiesiog nėra, puslapis lieka sveikas
        [mygtukas, kategorija].forEach((f) => { try { f(); } catch (e) { console.warn('houmy-parduotuvei:', e); } });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paleisti, { once: true }); // „Cookiebot“ šį įvykį pakartoja
    else paleisti();
})();
