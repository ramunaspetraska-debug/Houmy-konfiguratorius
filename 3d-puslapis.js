// V2.08: 3d.html — baldo peržiūra klientui pagal nuorodą iš HOUMY laiško (2026-12-17; dizainas ir tekstai — Codex). Nuorodą sudaro CRM (lib/perziura-3d.js):
//   s — išdėstymas, tas pats formatas kaip konfigūratoriaus ?s= (kolekcija:id,x,y,kampas,išskleistas,jungtys!…~…; pagalvėlės ir kojelės — tik ID);
//   m — baldo matmenys cm iš dokumento, „342x302"; V2.16: keli atskiri baldai (konfigūratoriaus pasiūlymo QR kodas) — „342x410x2": jų bendras
//       plotas ir baldų skaičius. Plotas tik patikrai — klientui nerodomas, nes tarpai tarp baldų atsitiktiniai;
//   k — kontrolinė suma (kontrole): nukirpta ar pakeista nuoroda negalioja — klientas niekada nepamato ne savo ar nepilno baldo (Codex peržiūra).
// Pavadinimas sudaromas iš kolekcijos, ne iš nuorodos: laisvo teksto nuorodoje nėra. Nieko niekur nesiunčia ir neįsimena.
// funkcijos.js (konfigūratorius) čia nekraunamas; modulių duomenys — duomenys.js, 3D — 3d-perziura.js (tas pats vaizdas kaip konfigūratoriuje).
const PAKLAIDA_CM = 5; // tiek gali skirtis suapvalinti matmenys; daugiau — nukirpta ar sugadinta nuoroda
const KOJELIU_IRASAI = { kojos_sviesios: 'sviesios', kojos_juodos: 'juodos' };
const PUFAS = /^(PF[\d,]*|PUFAS)\b/; // kaip CRM lib/konfiguracija.js baldoRusis

// Išdėstymo ir matmenų kontrolinė suma (FNV-1a, 32 bitai) — TA PATI funkcija kaip CRM lib/perziura-3d.js; saugo nuo sugadinimo, ne nuo tyčinio keitimo.
function kontrole(s, m) {
    let h = 0x811c9dc5;
    for (const z of `${s}|${m}`) h = Math.imul(h ^ z.charCodeAt(0), 0x01000193) >>> 0;
    return h.toString(36);
}
const turi = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const RAD = Math.PI / 180;
// Vieta, pasukta apie modulio centrą (2D: y žemyn, kampas — pagal laikrodžio rodyklę)
const pasukti = (m, x, y) => ({ x: m.cx + x * Math.cos(m.kampas * RAD) - y * Math.sin(m.kampas * RAD), y: m.cy + x * Math.sin(m.kampas * RAD) + y * Math.cos(m.kampas * RAD) });

function ribos(taskai) {
    const x = taskai.map((t) => t.x), y = taskai.map((t) => t.y);
    const r = { x1: Math.min(...x), x2: Math.max(...x), y1: Math.min(...y), y2: Math.max(...y) };
    return { ...r, w: r.x2 - r.x1, h: r.y2 - r.y1 };
}
const staciakampis = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
// Suskleisto modulio kontūras (kaip funkcijos.js modulioForma ir baldai): tikroji forma, jei žinoma, kitaip stačiakampis
function konturas(m) {
    const forma = m.b.forma || (m.kampas % 90 ? m.b.formaKampu : null);
    const k = forma ? forma.map(([x, y]) => [x - m.b.w / 2, y - m.b.h / 2]) : staciakampis(m.b.w, m.b.h);
    return k.map(([x, y]) => pasukti(m, x, y));
}

// Nuoroda → { moduliai, pagalves, kojeles, matmenys, baldu, matmenuTekstas, pavadinimas }; netinkama, nepilna ar su nežinomu moduliu — null (nepilno baldo nerodome).
function skaitytiNuoroda(paieska) {
    const p = new URLSearchParams(paieska), s = p.get('s') || '', m = /^([1-9]\d{1,3})x([1-9]\d{1,3})(?:x([2-9]))?$/.exec(p.get('m') || '');
    if (!s || !m || s.length > 4000 || p.get('k') !== kontrole(s, m[0])) return null;
    let kolekcijos;
    try { kolekcijos = atob(s).split('~').map((k) => k.split(':')); } catch (e) { return null; }
    const moduliai = [], pagalves = [];
    let kojeles = '';
    for (const [c, irasai, ...kita] of kolekcijos) {
        if (!turi(rawModels, c) || !irasai || kita.length) return null;
        for (const irasas of irasai.split('!')) {
            if (!irasas.includes(',')) {
                if (c === 'dizy' && turi(KOJELIU_IRASAI, irasas)) kojeles = KOJELIU_IRASAI[irasas];
                else if (!/^[a-z0-9_]{1,40}$/.test(irasas)) return null;
                else pagalves.push({ c, id: irasas }); // atskiros pagalvėlės nerodomos — tik pastaba, todėl ir vėliau pašalinta iš katalogo nuorodos negadina
                continue;
            }
            const d = /^([^,]+),(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?),(-?\d{1,4}),([01]),\d$/.exec(irasas);
            const b = d && rawModels[c].find((x) => x.id === d[1]);
            if (!b || !MODELIAI_3D[c]?.[b.id]) return null; // V2.09: modulis be 3D modelio (BALMY) — nepilno baldo nerodome
            const l = Number(d[2]), t = Number(d[3]), kampas = ((Number(d[4]) % 360) + 360) % 360, isskleistas = d[5] === '1' && !!b.expandable;
            const w = isskleistas ? b.expW : b.w, h = isskleistas ? b.expH : b.h;
            // Išskleisto (miegama dalis) modulio atlošas lieka vietoje — suskleisto centras kaip 3d-perziura.js suskleisti()
            const pilnas = { cx: l + w / 2, cy: t + h / 2, kampas }, c0 = pasukti(pilnas, -(w - b.w) / 2, -(h - b.h) / 2);
            moduliai.push({ c, id: b.id, vardas: b.name, b, kampas, isskleistas, cx: c0.x, cy: c0.y, plane: { ...pilnas, w, h } });
        }
    }
    if (!moduliai.length || moduliai.length > 60) return null;
    const matmenys = { plotis: Number(m[1]), gylis: Number(m[2]) }, r = ribos(moduliai.flatMap(konturas));
    if (Math.abs(r.w - matmenys.plotis) > PAKLAIDA_CM || Math.abs(r.h - matmenys.gylis) > PAKLAIDA_CM) return null;
    const baldu = Number(m[3] || 1);
    if (baldu > moduliai.length) return null;
    const pufas = moduliai.length === 1 && PUFAS.test(moduliai[0].vardas.toUpperCase());
    const vardai = [...new Set(moduliai.map((x) => x.c.toUpperCase()))].join(' + ');
    return { moduliai, pagalves, kojeles, matmenys, baldu, baldas: r, matmenuTekstas: baldu > 1 ? `${baldu} baldai` : `${matmenys.plotis} × ${matmenys.gylis} cm`,
        pavadinimas: `${baldu > 1 ? 'Baldų komplektas' : pufas ? 'Pufas' : 'Modulinė sofa'} ${vardai}` };
}

// 2D: modulių išdėstymas iš viršaus su bendrais matmenimis (kaip sutarties priede); kelių baldų — be matmenų
function breziniai2D(d, W, H) {
    const visas = ribos(d.moduliai.flatMap((m) => staciakampis(m.plane.w, m.plane.h).map(([x, y]) => pasukti(m.plane, x, y))));
    const krastas = 46, k = Math.max(0.1, Math.min((W - 2 * krastas - 16) / visas.w, (H - 2 * krastas) / visas.h, 3));
    const x0 = (W - visas.w * k) / 2 + 12 - visas.x1 * k, y0 = (H - visas.h * k) / 2 - 8 - visas.y1 * k;
    const X = (x) => +(x0 + x * k).toFixed(1), Y = (y) => +(y0 + y * k).toFixed(1);
    const sriftas = Math.max(9, Math.min(13, 6 * k));
    const tekstas = (x, y, t, dydis, spalva = '#48515e', papildomai = '') => `<text x="${x}" y="${y}" font-size="${dydis}" font-weight="600" fill="${spalva}" text-anchor="middle" dominant-baseline="central" ${papildomai}>${t}</text>`;
    // Modulio pavadinimas — baltame langelyje, kad piešinio linijos jo nekirstų (kaip konfigūratoriuje)
    const zyma = (x, y, t) => { const w = t.length * sriftas * 0.58 + 10, h = sriftas + 8; return `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="3" fill="#fff" stroke="#d5dae0"/>` + tekstas(x, y, t, sriftas, '#282c32'); };
    const r = d.baldas, linija = 'stroke="#8a8d94" stroke-width="1"', apacia = Y(visas.y2) + 20, kaire = X(visas.x1) - 20;
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${d.pavadinimas}, ${d.matmenuTekstas}, vaizdas iš viršaus">`
        + d.moduliai.map(({ b, isskleistas, plane: p }) => `<g transform="translate(${X(p.cx)} ${Y(p.cy)}) rotate(${p.kampas}) scale(${k.toFixed(4)}) translate(${-p.w / 2} ${-p.h / 2})" class="modulis" stroke="#222" stroke-width="1.5" fill="#fff">${(isskleistas && b.svgExpanded) || b.svg}</g>`).join('')
        + d.moduliai.map((m) => zyma(X(m.plane.cx), Y(m.plane.cy), m.vardas)).join('')
        + (d.baldu > 1 ? '' : `<path d="M${X(r.x1)} ${apacia}H${X(r.x2)}M${X(r.x1)} ${apacia - 5}v10M${X(r.x2)} ${apacia - 5}v10M${kaire} ${Y(r.y1)}V${Y(r.y2)}M${kaire - 5} ${Y(r.y1)}h10M${kaire - 5} ${Y(r.y2)}h10" fill="none" ${linija}/>`
        + tekstas((X(r.x1) + X(r.x2)) / 2, apacia + 15, `${d.matmenys.plotis} cm`, 13)
        + tekstas(kaire - 14, (Y(r.y1) + Y(r.y2)) / 2, `${d.matmenys.gylis} cm`, 13, '#48515e', `transform="rotate(-90 ${kaire - 14} ${(Y(r.y1) + Y(r.y2)) / 2})"`))
        + '</svg>';
}

(function () {
    const $ = (id) => document.getElementById(id);
    const busena = $('busena'), vieta3D = $('vaizdas-3d'), vieta2D = $('vaizdas-2d');
    const duomenys = skaitytiNuoroda(location.search);

    // Pranešimas vaizdo vietoje; mygtukai — [tekstas, veiksmas | adresas]
    function rodytiBusena(tekstas, mygtukai = [], kraunama = false) {
        busena.hidden = !tekstas;
        busena.replaceChildren();
        if (!tekstas) return;
        const p = document.createElement('p');
        p.textContent = tekstas;
        if (kraunama) p.className = 'krauna';
        const eile = document.createElement('div');
        eile.className = 'mygtukai';
        for (const [pav, veiksmas] of mygtukai) {
            const b = document.createElement(typeof veiksmas === 'string' ? 'a' : 'button');
            b.textContent = pav;
            if (typeof veiksmas === 'string') { b.href = veiksmas; b.className = 'mygtukas'; } else { b.type = 'button'; b.addEventListener('click', veiksmas); }
            eile.append(b);
        }
        busena.append(p, ...(mygtukai.length ? [eile] : []));
    }
    if (!duomenys) {
        rodytiBusena('Ši peržiūros nuoroda negalioja. Susisiekite su mumis dėl naujos nuorodos.', [['Susisiekti', 'mailto:info@houmy.lt']]);
        return;
    }

    document.title = duomenys.pavadinimas + ' · HOUMY';
    const galva = $('pavadinimas');
    galva.hidden = false;
    galva.querySelector('h1').textContent = duomenys.pavadinimas;
    galva.querySelector('.matmenys').textContent = duomenys.matmenuTekstas;
    window.dizyKojos = () => duomenys.kojeles || 'sviesios'; // 3d-perziura.js
    const isskleista = duomenys.moduliai.some((m) => m.isskleistas);
    const papildomos = duomenys.pagalves.length && !duomenys.pagalves.some((p) => PAGALVES_ATSKIRAI.includes(p.c)); // su moduliais esančios pagalvėlės vaizde yra
    const pastabos = ['Baldas pavaizduotas su pavyzdiniu audiniu.', duomenys.pagalves.length ? (papildomos ? 'Papildomos pagalvėlės' : 'Pagalvėlės') + ' nerodomos.' : '',
        isskleista ? 'Miegamoji dalis pavaizduota suskleista.' : ''].filter(Boolean).join(' ');

    let vaizdas = '3d', programa = null, paruosta = false, kraunama = false, klaida = '';
    const palaiko3D = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } };
    function piesti2D() {
        if (vaizdas === '2d') vieta2D.innerHTML = breziniai2D(duomenys, vieta2D.clientWidth || 320, vieta2D.clientHeight || 240);
    }
    function rodyti(naujas) {
        vaizdas = naujas;
        const yra3D = naujas === '3d';
        $('rodyti-2d').setAttribute('aria-pressed', String(!yra3D));
        $('rodyti-3d').setAttribute('aria-pressed', String(yra3D));
        vieta2D.hidden = yra3D;
        vieta3D.hidden = !(yra3D && paruosta);
        $('valdymas').hidden = !(yra3D && paruosta);
        $('pastabos').textContent = yra3D ? (paruosta ? pastabos : '') : isskleista && duomenys.baldu === 1 ? 'Nurodyti suskleisto baldo matmenys.' : '';
        if (paruosta) programa.rodytiPasiulymo3D(yra3D);
        piesti2D();
        if (!yra3D || paruosta) return rodytiBusena('');
        const i2D = ['Peržiūrėti 2D brėžinį', () => rodyti('2d')];
        if (klaida === 'nepalaiko') rodytiBusena('Ši naršyklė nepalaiko 3D peržiūros.', [i2D]);
        else if (klaida) rodytiBusena('Nepavyko įkelti baldo vaizdo.', [['Bandyti dar kartą', kartoti], i2D]);
        else { rodytiBusena('Ruošiama 3D peržiūra…', [], true); paruosti(); }
    }
    async function paruosti() {
        if (kraunama) return;
        kraunama = true;
        try {
            if (!palaiko3D()) klaida = 'nepalaiko';
            else {
                programa = programa || await import('./3d-perziura.js?v=2.21');
                await programa.paruostiPasiulymo3D(vieta3D, '', duomenys.moduliai);
                paruosta = true;
            }
        } catch (e) {
            console.error('3D:', e);
            klaida = 'nepavyko';
        }
        kraunama = false;
        if (vaizdas === '3d') rodyti('3d');
    }
    // Nepavykusį programos failą naršyklė laiko nepavykusiu iki puslapio perkrovimo, o nepavykusį modelį galima kartoti iš karto
    function kartoti() {
        if (!programa) return location.reload();
        klaida = '';
        rodyti('3d');
    }
    $('rodyti-2d').addEventListener('click', () => rodyti('2d'));
    $('rodyti-3d').addEventListener('click', () => { if (vaizdas !== '3d') rodyti('3d'); });
    $('valdymas').addEventListener('click', (e) => {
        const kas = e.target.closest('button')?.dataset.kas;
        if (kas === 'pradzia') programa.atkurtiPasiulymo3D(); else if (kas) programa.artintiPasiulymo3D(kas === 'arciau' ? 1 : -1);
    });
    window.addEventListener('resize', piesti2D);
    rodyti('3d');
})();
