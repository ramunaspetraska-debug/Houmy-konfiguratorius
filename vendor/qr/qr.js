// QR kodas pasiūlymo PDF (V1.99). Savas, be bibliotekų ir be interneto: kliento nuoroda niekam neperduodama.
// Standartas ISO/IEC 18004: baitų režimas, klaidų taisymas M (atkuria iki ~15 %), 1–15 versijos — iki 412 ženklų (V2.16; anksčiau 1–6, iki 106).
// 15 versija — 77 langeliai: 30 mm kvadrate langelis ~0,35 mm, telefonas dar nuskaito ir atspausdintą. Ta pati riba — CRM brėžinio priede.
const ECC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24], BLOKAI = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10]; // pagal versiją
const VISO = [26, 44, 70, 100, 134, 172, 196, 242, 292, 346, 404, 466, 532, 581, 655]; // kodinių žodžių pagal versiją
const KAUKES = [(r, s) => (r + s) % 2, (r) => r % 2, (r, s) => s % 3, (r, s) => (r + s) % 3, (r, s) => ((r >> 1) + Math.floor(s / 3)) % 2,
    (r, s) => (r * s) % 2 + (r * s) % 3, (r, s) => ((r * s) % 2 + (r * s) % 3) % 2, (r, s) => ((r + s) % 2 + (r * s) % 3) % 2];

// Reed–Solomon, GF(256), daugianaris 0x11D
function sandauga(a, b) { let z = 0; for (let i = 7; i >= 0; i--) z = (z << 1) ^ ((z >>> 7) * 0x11D) ^ (((b >>> i) & 1) * a); return z; }
function daliklis(n) {
    const d = new Array(n).fill(0); d[n - 1] = 1;
    for (let i = 0, sak = 1; i < n; i++, sak = sandauga(sak, 2)) for (let j = 0; j < n; j++) d[j] = sandauga(d[j], sak) ^ (d[j + 1] || 0);
    return d;
}
function liekana(duom, d) {
    const r = new Array(d.length).fill(0);
    for (const b of duom) { const k = b ^ r.shift(); r.push(0); d.forEach((x, i) => { r[i] ^= sandauga(x, k); }); }
    return r;
}

// Tekstas → kodiniai žodžiai (duomenys ir klaidų taisymas, blokai supinti)
function zodziai(tekstas) {
    const baitai = [...new TextEncoder().encode(tekstas)];
    const v = VISO.findIndex((x, i) => x - ECC[i] * BLOKAI[i] >= baitai.length + (i < 9 ? 2 : 3)); // 4 b režimas + 8 b ilgis (nuo 10 versijos — 16 b) + pabaiga
    if (v < 0) throw new Error('QR kodui tekstas per ilgas');
    const talpa = VISO[v] - ECC[v] * BLOKAI[v], bitai = [];
    const deti = (x, n) => { for (let i = n - 1; i >= 0; i--) bitai.push((x >>> i) & 1); };
    deti(4, 4); deti(baitai.length, v < 9 ? 8 : 16); baitai.forEach((b) => deti(b, 8)); deti(0, 4);
    const duom = []; for (let i = 0; i < bitai.length; i += 8) duom.push(parseInt(bitai.slice(i, i + 8).join(''), 2));
    for (let k = 0xEC; duom.length < talpa; k ^= 0xEC ^ 0x11) duom.push(k);
    const n = BLOKAI[v], ilgis = Math.floor(talpa / n), ilgesni = talpa % n, d = daliklis(ECC[v]), blokai = [];
    for (let i = 0, nuo = 0; i < n; i++) { const iki = nuo + ilgis + (i >= n - ilgesni ? 1 : 0), b = duom.slice(nuo, iki); blokai.push([b, liekana(b, d)]); nuo = iki; }
    const r = [];
    for (let i = 0; i <= ilgis; i++) blokai.forEach(([b]) => { if (i < b.length) r.push(b[i]); });
    for (let i = 0; i < ECC[v]; i++) blokai.forEach(([, e]) => r.push(e[i]));
    return { v: v + 1, r };
}

// Bauda už nuskaitymui nepatogius raštus — parenkama mažiausiai baudų surinkusi kaukė
function bauda(m) {
    const n = m.length; let b = 0, juodu = 0;
    for (const e of [m, m[0].map((_, s) => m.map((x) => x[s]))]) for (const x of e) {
        let t = x.join('');
        for (const [g] of t.matchAll(/0{5,}|1{5,}/g)) b += g.length - 2;
        t = '0000' + t + '0000'; // raštas, panašus į kampinį ženklą
        for (let i = 0; i + 11 <= t.length; i++) { const g = t.slice(i, i + 11); if (g === '10111010000' || g === '00001011101') b += 40; }
    }
    for (let r = 0; r < n; r++) for (let s = 0; s < n; s++) {
        juodu += m[r][s];
        if (r && s && m[r][s] === m[r - 1][s] && m[r][s] === m[r][s - 1] && m[r][s] === m[r - 1][s - 1]) b += 3;
    }
    return b + Math.floor(Math.abs(juodu * 20 - n * n * 10) / (n * n)) * 10;
}

// Lygiavimo ženklų centrai (ta pati eilučių ir stulpelių aibė)
function lygiavimoVietos(v) {
    if (v === 1) return [];
    const kiek = Math.floor(v / 7) + 2, zingsnis = Math.floor((v * 8 + kiek * 3 + 5) / (kiek * 4 - 4)) * 2, r = [6];
    for (let p = 4 * v + 10; r.length < kiek; p -= zingsnis) r.splice(1, 0, p);
    return r;
}

// Tekstas → kvadratinis 0/1 tinklelis (1 — juodas), be balto krašto
export function qrTinklelis(tekstas) {
    const { v, r: kodas } = zodziai(tekstas), n = 17 + 4 * v;
    const m = Array.from({ length: n }, () => new Array(n).fill(0)), uzimta = m.map((x) => x.slice());
    const deti = (r, s, x) => { if (r >= 0 && s >= 0 && r < n && s < n) { m[r][s] = x ? 1 : 0; uzimta[r][s] = 1; } };
    for (let i = 0; i < n; i++) { deti(6, i, i % 2 === 0); deti(i, 6, i % 2 === 0); }
    for (const [r, s] of [[3, 3], [3, n - 4], [n - 4, 3]]) for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const a = Math.max(Math.abs(i), Math.abs(j)); deti(r + i, s + j, a !== 2 && a !== 4); }
    const vietos = lygiavimoVietos(v);
    for (const r of vietos) for (const s of vietos) {
        if ((r === 6 && s === 6) || (r === 6 && s === n - 7) || (r === n - 7 && s === 6)) continue; // ten kampinis ženklas
        for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) deti(r + i, s + j, Math.max(Math.abs(i), Math.abs(j)) !== 1);
    }
    const formatas = (kauke) => {
        let l = kauke; for (let i = 0; i < 10; i++) l = (l << 1) ^ ((l >>> 9) * 0x537);
        const f = ((kauke << 10) | l) ^ 0x5412, bit = (i) => (f >>> i) & 1; // M lygis — 00
        for (let i = 0; i < 6; i++) deti(i, 8, bit(i));
        deti(7, 8, bit(6)); deti(8, 8, bit(7)); deti(8, 7, bit(8));
        for (let i = 9; i < 15; i++) deti(8, 14 - i, bit(i));
        for (let i = 0; i < 8; i++) deti(8, n - 1 - i, bit(i));
        for (let i = 8; i < 15; i++) deti(n - 15 + i, 8, bit(i));
        deti(n - 8, 8, 1);
    };
    formatas(0);
    if (v >= 7) { // versijos informacija (BCH 18,6)
        let l = v; for (let i = 0; i < 12; i++) l = (l << 1) ^ ((l >>> 11) * 0x1F25);
        const f = (v << 12) | l;
        for (let i = 0; i < 18; i++) { const a = n - 11 + i % 3, b = Math.floor(i / 3); deti(a, b, (f >>> i) & 1); deti(b, a, (f >>> i) & 1); }
    }
    let k = 0;
    for (let d = n - 1; d >= 1; d -= 2) {
        if (d === 6) d = 5;
        for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) {
            const s = d - j, r = ((d + 1) & 2) === 0 ? n - 1 - i : i;
            if (!uzimta[r][s]) { m[r][s] = ((kodas[k >> 3] || 0) >>> (7 - (k & 7))) & 1; k++; }
        }
    }
    const sukeisti = (kauke) => { for (let r = 0; r < n; r++) for (let s = 0; s < n; s++) if (!uzimta[r][s] && KAUKES[kauke](r, s) === 0) m[r][s] ^= 1; };
    let geriausia = 0, maziausia = Infinity;
    for (let i = 0; i < 8; i++) { sukeisti(i); formatas(i); const b = bauda(m); if (b < maziausia) { maziausia = b; geriausia = i; } sukeisti(i); }
    sukeisti(geriausia); formatas(geriausia);
    return m;
}

// SVG (vektorinis — spausdinant ryškus bet kokio dydžio) su standartiniu 4 langelių baltu kraštu
export function qrSvg(tekstas) {
    const m = qrTinklelis(tekstas), n = m.length + 8;
    let d = '';
    m.forEach((x, r) => { for (const g of x.join('').matchAll(/1+/g)) d += `M${g.index + 4} ${r + 4}h${g[0].length}v1h-${g[0].length}z`; });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path d="${d}"/></svg>`;
}
