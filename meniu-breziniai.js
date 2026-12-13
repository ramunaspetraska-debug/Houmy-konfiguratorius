// ============================================================================
// meniu-breziniai.js — modulių brėžinukai pasirinkimų meniu.
//
// BENDRAS failas abiem versijoms:
//   - klientams.html (kliento konfigūratorius) — ijungtiMeniuBrezinius(true):
//     papildomai valdomas kairės juostos plotis (pritaikomas kolekcijai);
//   - index.html (vidinė programa) — ijungtiMeniuBrezinius(false):
//     juostos plotis paliekamas standartinis (styles.css), nes vidinėje
//     versijoje kolekcijos dažnai perjunginėjamos.
//
// Kiekvieno modulio SVG piešinys (tas pats, kuris piešiamas ant stalo)
// rodomas meniu kortelėje. VIENODAS mastelis visiems kolekcijos moduliams,
// todėl proporcijos tikros: siauras porankis atrodo siauras, platus — platus.
// ============================================================================

// Ar dabar telefono režimas? matchMedia — tas pats matavimas kaip CSS,
// todėl JS sudėliotas turinys visada sutampa su CSS išdėstymu.
const mobilausEkranoMedia = window.matchMedia('(max-width: 768px)');

// Ar šioje versijoje valdyti kairės juostos plotį (nustatoma per ijungti...)
let _valdytiJuostosPloti = false;

// V1.89: PAGALVĖLIŲ PIKTOGRAMOS MENIU (Ramūno ir Codex rinkinys „HOUMY 2D v3“, 2026-12-13). Kolekcija ir id kartu
// (pag_lumbar, pag_roller kartojasi). Kontūrai — iš modulio piešinio iš viršaus (1 vnt. = 1 cm), todėl vienos kolekcijos
// pagalvėlės tarpusavyje proporcingos. DIZY galinės 110, 86, 98,5 — pagal panašią modulio pagalvėlę, volelis — sutartinis ženklas,
// DREAM priekinė — CH3 plotis. TIK meniu paveikslėliui: matmenų meniu nerodo, į brėžinį, PDF ir gamybai nenaudojama (ten — p.svg).
const PAGALVIU_PIKTOGRAMOS = {
    'cloud:pag_lumbar': { vb: '15 27 70 21', bendra: 'stroke="#252525" stroke-width="1.45" stroke-linejoin="round" fill="white"', svg: '<rect x="18" y="30" width="64" height="15" rx="6" fill="#fff" stroke="#111" stroke-width="1.5" />' },
    'dizy:pag_front90': { vb: '-8 5 108 64', bendra: 'fill="white" stroke="#262626" stroke-width="1.45" stroke-linejoin="round"', svg: '<path d="M 16.5,21.28 C 18.18,19.14 22.97,19.85 27.31,19.47 C 35.23,18.82 44.97,19 51.64,18.77 C 57.45,18.65 67.29,18.88 72.61,18.77 C 74.31,18.79 76.48,19.17 77.93,20.21 C 81.24,22.77 79.19,30.72 79.41,34.72 C 79.32,39.02 79.82,44.77 79.16,49.04 C 78.08,53.26 73.8,52.45 69.94,52.99 C 64.19,53.47 59.07,53.45 53.67,53.35 C 47.96,53.25 44.42,53.63 39.35,53.33 C 36.85,53.06 29.95,53.41 27.31,53.11 C 23.27,52.64 19.9,53.35 16.98,50.52 C 15.3,49.01 15.37,45.01 15.57,42.92 C 15.67,40.99 15.73,39.14 15.76,37.22 C 15.77,36.47 15.79,32.85 15.61,29.33 C 15.6,29.1 15.59,28.9 15.58,28.59 C 15.56,26.48 15.78,22.19 16.5,21.28" fill="#fff" stroke-linejoin="round" /><path d="M 18.37,23.5 C 29.14,23.18 37.78,23.31 43.82,23.5 C 52.1,23.75 58.03,23.34 65.3,23.5 C 66.11,23.51 69.97,22.76 75.18,22.71 C 75.75,22.7 76.21,22.7 76.5,22.71" fill="none" stroke="#888" stroke-width="0.8" stroke-dasharray="5,4" /><path d="M 17.6,25.94 C 17.88,24.88 18.15,23.76 18.37,22.56 C 18.49,21.93 18.59,21.32 18.68,20.73" fill="none" stroke="#888" stroke-width="0.8" stroke-dasharray="5,4" /><path d="M 77.71,25.06 C 77.32,24.5 76.8,23.59 76.5,22.36 C 76.25,21.31 76.24,20.41 76.29,19.79" fill="none" stroke="#888" stroke-width="0.8" stroke-dasharray="5,4" />' },
    'dizy:pag_fronten': { vb: '-8 16 108 64', bendra: 'fill="white" stroke="#262626" stroke-width="1.45" stroke-linejoin="round"', svg: '<path d="M 23.28,49.6 C 22.4,47.4 24.82,45.94 26.28,43.9 C 28.96,40.2 32.98,36.34 35.47,33.45 C 37.7,30.99 41.79,27.12 43.82,24.87 C 44.52,24.19 45.66,23.58 46.99,23.71 C 50.16,24.17 55.1,30.61 58.09,33.35 C 61.16,36.42 65.53,40.27 68.36,43.56 C 70.99,46.97 68.69,48.15 67.54,50.11 C 65.6,52.8 63.54,54.88 61.32,57.02 C 58.98,59.29 57.84,61 55.6,62.86 C 54.4,63.69 51.91,66.77 50.64,67.63 C 48.69,68.96 47.86,70.84 44.65,70.03 C 42.88,69.65 40.01,66.8 38.58,65.25 C 37.23,63.85 35.91,62.51 34.53,61.15 C 33.99,60.61 31.38,58.05 28.76,55.64 C 28.59,55.48 28.43,55.35 28.21,55.13 C 26.67,53.65 23.66,50.54 23.28,49.6" fill="#fff" stroke-linejoin="round" /><path d="M 25.63,50.39 C 29.69,45.77 33.24,42.32 35.78,39.98 C 39.26,36.78 41.32,34.06 44.33,31.2 C 44.67,30.88 45.66,28.76 47.7,26.6 C 47.92,26.36 48.11,26.17 48.23,26.06" fill="none" stroke="#888" stroke-width="0.8" stroke-dasharray="5,4" /><path d="M 27.09,52.43 C 26.44,51.58 25.73,50.67 24.95,49.73 C 24.55,49.24 24.14,48.77 23.75,48.32" fill="none" stroke="#888" stroke-width="0.8" stroke-dasharray="5,4" /><path d="M 50.41,27.22 C 49.86,26.99 48.98,26.56 47.97,25.81 C 47.12,25.18 46.47,24.55 46.03,24.09" fill="none" stroke="#888" stroke-width="0.8" stroke-dasharray="5,4" />' },
    'dizy:pag_back110': { vb: '33 -8 108 64', bendra: 'fill="white" stroke="#262626" stroke-width="1.45" stroke-linejoin="round"', svg: '<path d="M 44.81,40.46 C 45.16,40.95 45.67,41.17 46.26,41.15 C 69.12,41 104.96,40.89 126.19,40.33 C 129.54,40.57 129.57,39.42 129.53,36.15 C 129.52,32.76 129.51,27.64 129.5,24.82 C 129.43,20.48 129.76,16.06 129.23,11.74 C 129,9.9 128.92,7.14 126.55,6.99 C 114.86,6.82 101.48,6.48 90.18,6.75 C 77.94,7.03 62.28,7.66 54.52,7.61 C 52.92,7.58 50.38,7.53 48.44,7.5 C 47.15,7.55 45.69,7.34 44.58,8.01 C 43.07,9.5 43.75,12.72 43.59,14.87 C 43.58,15.07 43.6,15.77 43.6,16.42 C 43.62,18.45 43.64,19.91 43.65,20.19 C 43.73,25.46 43.76,30.15 43.98,36.58 C 44.03,37.88 44.11,39.39 44.79,40.44 L 44.81,40.46" fill="#fff" stroke-linejoin="round" /><path d="M 46.11,12.22 C 58.33,12.06 67.85,11.96 74.73,12.05 C 95.11,12.32 105.3,12.46 105.31,12.46 C 106.95,12.52 111.54,12.72 117.65,12.46 C 120.91,12.33 123.55,12.11 125.22,11.96" fill="none" stroke="#888" stroke-width="0.8" stroke-dasharray="5,4" /><path d="M 124.72,7.82 C 125.14,9.01 125.1,10.65 125.77,11.99 C 126.12,12.71 127.37,15.12 127.74,15.74" fill="none" stroke="#888" stroke-width="0.8" stroke-dasharray="5,4" /><path d="M 47.05,8.05 C 46.68,9.23 46.71,10.88 46.1,12.22 C 45.78,12.94 44.64,15.35 44.31,15.97" fill="none" stroke="#888" stroke-width="0.8" stroke-dasharray="5,4" />' },
    'dizy:pag_back86': { vb: '-13 -8 108 64', bendra: 'fill="white" stroke="#262626" stroke-width="1.45" stroke-linejoin="round"', svg: '<path d="M 4.74,40.1 C 5.04,40.57 5.47,40.79 5.97,40.77 C 25.3,40.63 55.63,40.52 73.59,39.97 C 76.43,40.2 76.44,39.08 76.41,35.9 C 76.41,32.59 76.4,27.61 76.39,24.85 C 76.33,20.63 76.61,16.32 76.17,12.11 C 75.97,10.32 75.9,7.63 73.89,7.47 C 64,7.31 52.69,6.99 43.13,7.25 C 32.77,7.52 19.52,8.13 12.96,8.08 C 11.6,8.06 9.46,8.01 7.81,7.98 C 6.72,8.02 5.49,7.82 4.54,8.47 C 3.27,9.93 3.84,13.06 3.71,15.16 C 3.7,15.35 3.71,16.03 3.72,16.66 C 3.73,18.65 3.75,20.07 3.76,20.35 C 3.83,25.48 3.86,30.05 4.04,36.31 C 4.08,37.58 4.15,39.05 4.72,40.07 L 4.74,40.1" fill="#fff" stroke-linejoin="round" /><path d="M 6.08,12.58 C 16.58,12.42 24.75,12.32 30.66,12.41 C 48.16,12.68 56.9,12.81 56.91,12.81 C 58.32,12.87 62.26,13.06 67.51,12.81 C 70.31,12.68 72.58,12.47 74,12.32" fill="none" stroke="#888" stroke-width="0.8" stroke-dasharray="5,4" /><path d="M 73.58,8.29 C 73.94,9.44 73.91,11.05 74.47,12.36 C 74.78,13.06 75.85,15.4 76.17,16.01" fill="none" stroke="#888" stroke-width="0.8" stroke-dasharray="5,4" />' },
    'dizy:pag_back985': { vb: '-8 -8 108 64', bendra: 'fill="white" stroke="#262626" stroke-width="1.45" stroke-linejoin="round"', svg: '<path d="M 4.97,40.1 C 5.32,40.57 5.81,40.79 6.39,40.77 C 28.57,40.63 63.36,40.52 83.98,39.97 C 87.23,40.2 87.25,39.08 87.21,35.9 C 87.21,32.59 87.2,27.6 87.19,24.85 C 87.12,20.63 87.44,16.32 86.93,12.11 C 86.71,10.32 86.62,7.63 84.32,7.47 C 72.97,7.31 59.99,6.99 49.02,7.25 C 37.14,7.52 21.93,8.13 14.4,8.08 C 12.84,8.05 10.38,8.01 8.5,7.98 C 7.25,8.02 5.83,7.82 4.75,8.47 C 3.29,9.93 3.94,13.06 3.79,15.16 C 3.78,15.35 3.8,16.03 3.8,16.66 C 3.82,18.65 3.84,20.07 3.85,20.35 C 3.93,25.48 3.96,30.05 4.17,36.31 C 4.21,37.58 4.3,39.05 4.95,40.07 L 4.97,40.1" fill="#fff" stroke-linejoin="round" /><path d="M 6.23,12.58 C 18.1,12.42 27.33,12.32 34.02,12.41 C 53.8,12.68 63.69,12.81 63.7,12.81 C 65.3,12.87 69.75,13.06 75.69,12.81 C 78.85,12.68 81.41,12.47 83.03,12.32" fill="none" stroke="#888" stroke-width="0.8" stroke-dasharray="5,4" /><path d="M 82.55,8.29 C 82.95,9.44 82.92,11.05 83.56,12.36 C 83.91,13.06 85.12,15.4 85.47,16.01" fill="none" stroke="#888" stroke-width="0.8" stroke-dasharray="5,4" />' },
    'dizy:pag_roller': { vb: '-21 -21 108 64', bendra: 'fill="white" stroke="#262626" stroke-width="1.45" stroke-linejoin="round"', svg: '<path d="M60.8,4.5L5.8,0C2.4,0 0,3.6 0,8.3C0,12.9 1.9,15.2 5.8,15.9L60.6,21.3"/><path d="M66,12.6C65.9,7.8 63.9,4.5 60.6,4.5C57.2,4.5 55.2,8.7 55.2,13.4C55.2,18.1 57.2,21.6 60.6,21.3C64.1,21 66,17.4 66,12.6Z"/><path d="M56.34,6.45L55.85,6.07C55.63,6.34 55.45,6.64 55.27,6.94L55.8,7.24C55.97,6.97 56.13,6.69 56.34,6.45ZM57.58,5.29L57.26,4.77C56.94,4.95 56.67,5.2 56.41,5.44L56.84,5.88C57.07,5.66 57.31,5.44 57.58,5.29ZM59.15,4.74L59.09,4.13C58.73,4.16 58.36,4.25 58.03,4.38L58.24,4.96C58.54,4.84 58.84,4.76 59.15,4.74ZM54.51,11.31L53.9,11.22C53.84,11.56 53.82,11.9 53.79,12.24L54.4,12.28C54.43,11.96 54.45,11.63 54.51,11.31ZM54.85,9.58L54.26,9.42C54.17,9.75 54.09,10.09 54.03,10.42L54.63,10.54C54.69,10.22 54.77,9.9 54.85,9.58ZM55.44,7.94L54.88,7.69C54.75,8.01 54.6,8.32 54.5,8.65L55.08,8.85C55.17,8.54 55.32,8.24 55.44,7.94ZM54.66,16.57L54.06,16.7C54.13,17.04 54.22,17.37 54.34,17.7L54.92,17.5C54.81,17.2 54.72,16.89 54.66,16.57ZM54.41,14.83L53.8,14.88C53.82,15.22 53.87,15.56 53.91,15.9L54.52,15.81C54.48,15.48 54.43,15.16 54.41,14.83ZM54.37,13.07L53.75,13.06C53.74,13.4 53.75,13.74 53.76,14.08L54.37,14.06C54.37,13.73 54.35,13.4 54.37,13.07ZM57.61,20.55L57.36,21.11C57.68,21.25 58.02,21.37 58.36,21.45L58.51,20.86C58.2,20.78 57.9,20.67 57.61,20.55ZM56.19,19.61L55.76,20.04C56.02,20.3 56.31,20.52 56.61,20.71L56.94,20.19C56.67,20.02 56.41,19.83 56.19,19.61ZM55.21,18.22L54.66,18.49C54.81,18.81 54.99,19.12 55.2,19.41L55.7,19.04C55.51,18.79 55.35,18.51 55.21,18.22ZM4.4,1.15L4.2,0.84C4.03,0.95 3.88,1.07 3.71,1.19L3.94,1.48C4.09,1.37 4.24,1.25 4.4,1.15ZM5.29,0.67L5.15,0.34C4.97,0.42 4.78,0.5 4.61,0.6L4.79,0.92C4.95,0.83 5.12,0.75 5.29,0.67ZM6.25,0.35L6.16,-0.01C5.97,0.04 5.77,0.09 5.58,0.16L5.71,0.51C5.88,0.44 6.06,0.4 6.25,0.35ZM2.27,3.3L1.96,3.1C1.84,3.26 1.75,3.44 1.66,3.61L1.98,3.79C2.07,3.62 2.16,3.45 2.27,3.3ZM2.87,2.49L2.6,2.25L2.22,2.71L2.52,2.93L2.87,2.49ZM3.59,1.77L3.35,1.49C3.19,1.62 3.05,1.76 2.92,1.9L3.18,2.16C3.31,2.02 3.44,1.89 3.59,1.77ZM1.14,6.12L0.78,6.05L0.69,6.64L1.05,6.68L1.14,6.12ZM1.4,5.14L1.05,5.02C0.97,5.21 0.94,5.4 0.89,5.59L1.24,5.68C1.29,5.5 1.33,5.31 1.4,5.14ZM1.77,4.19L1.44,4.04C1.36,4.22 1.27,4.4 1.2,4.58L1.54,4.71L1.77,4.19ZM1.09,9.18L0.73,9.21L0.78,9.79L1.15,9.75L1.09,9.18ZM1.02,8.15L0.65,8.18L0.69,8.75L1.06,8.73L1.02,8.15ZM1.02,7.14L0.66,7.12C0.64,7.31 0.63,7.51 0.64,7.71L1.01,7.7C1,7.52 1,7.33 1.02,7.14ZM1.64,12.19L1.3,12.32C1.37,12.51 1.44,12.7 1.54,12.87L1.87,12.71C1.78,12.55 1.71,12.37 1.64,12.19ZM1.37,11.22L1.01,11.29L1.15,11.87L1.51,11.77L1.37,11.22ZM1.2,10.21L0.84,10.26L0.92,10.84L1.29,10.78L1.2,10.21ZM3.46,14.58L3.22,14.86C3.37,14.99 3.53,15.11 3.69,15.22L3.91,14.93C3.75,14.82 3.6,14.7 3.46,14.58ZM2.7,13.89L2.44,14.15C2.58,14.29 2.72,14.43 2.87,14.56L3.11,14.29C2.97,14.16 2.84,14.03 2.7,13.89ZM2.09,13.1L1.77,13.3C1.88,13.47 2,13.63 2.13,13.79L2.41,13.56C2.3,13.41 2.18,13.26 2.09,13.1Z" fill="#222" stroke="none"/>' },
    'dream:pag_largeback': { vb: '1 14 91 30', bendra: 'stroke="#252525" stroke-width="1.45" stroke-linejoin="round" fill="white"', svg: '<rect x="4" y="17" width="85" height="24" rx="6" fill="#fff" stroke="#111" stroke-width="1.5" />' },
    'dream:pag_smallback': { vb: '1 14 68 30', bendra: 'stroke="#252525" stroke-width="1.45" stroke-linejoin="round" fill="white"', svg: '<rect x="4" y="17" width="62" height="24" rx="6" fill="#fff" stroke="#111" stroke-width="1.5" />' },
    'dream:pag_front': { vb: '6 33 81 18', bendra: 'stroke="#252525" stroke-width="1.45" stroke-linejoin="round" fill="white"', svg: '<rect x="9" y="36" width="75" height="12" rx="5" fill="#fff" stroke="#111" stroke-width="1.5" />' },
    'hola:pag_ch3': { vb: '-1 17 95 28', bendra: 'stroke="#252525" stroke-width="1.45" stroke-linejoin="round" fill="white"', svg: '<rect x="2" y="20" width="89" height="22" rx="4" fill="#fff" stroke="#111" stroke-width="1.5" />' },
    'hola:pag_es3': { vb: '-1 17 138 28', bendra: 'stroke="#252525" stroke-width="1.45" stroke-linejoin="round" fill="white"', svg: '<rect x="2" y="20" width="132" height="22" rx="4" fill="#fff" stroke="#111" stroke-width="1.5" />' },
    'hola:pag_es4': { vb: '-1 17 104 28', bendra: 'stroke="#252525" stroke-width="1.45" stroke-linejoin="round" fill="white"', svg: '<rect x="2" y="20" width="98" height="22" rx="4" fill="#fff" stroke="#111" stroke-width="1.5" />' },
    'mint:pag_es15l': { vb: '23 28 100 26', bendra: 'stroke="#252525" stroke-width="1.45" stroke-linejoin="round" fill="white"', svg: '<rect x="26" y="31" width="94" height="20" rx="6" fill="#fff" stroke="#111" stroke-width="1.5" />' },
    'mint:pag_es15p': { vb: '-1 28 100 26', bendra: 'stroke="#252525" stroke-width="1.45" stroke-linejoin="round" fill="white"', svg: '<rect x="2" y="31" width="94" height="20" rx="6" fill="#fff" stroke="#111" stroke-width="1.5" />' },
    'mint:pag_s4': { vb: '23 28 100 26', bendra: 'stroke="#252525" stroke-width="1.45" stroke-linejoin="round" fill="white"', svg: '<rect x="26" y="31" width="94" height="20" rx="6" fill="#fff" stroke="#111" stroke-width="1.5" />' },
    'stone:pag_lumbar': { vb: '9 26 80 18', bendra: 'stroke="#252525" stroke-width="1.45" stroke-linejoin="round" fill="white"', svg: '<rect x="12" y="29" width="74" height="12" rx="4" fill="#fff" stroke="#222" />' },
};
// V1.90: KUR PAGALVĖLĖ YRA MODULYJE — užvedus ant pagalvėlės (telefone — palietus) rodomas programos modulio piešinys, kuriame ji
// nuspalvinta. [modulio id, kelintas piešinio elementas (nuo 0), pastaba]. Pagal „HOUMY 2D v3“: visi 16 brėžinių sutapo su programos
// modulių piešiniais, todėl atskirų failų nereikia. Pakeitus modulio piešinį — testai/pagalves.test.js praneš, jei elementas nebe tas.
// Vietos brėžinio neturi LAZY (perkamos atskirai) ir voleliai.
const PAGALVES_VIETOJE_SPALVA = '#99dfc9';
const PAGALVIU_VIETA = {
    'cloud:pag_lumbar': ['e2', 4], 'stone:pag_lumbar': ['e2', 4],
    'dizy:pag_front90': ['es15', 8], 'dizy:pag_fronten': ['en', 9],
    'dizy:pag_back110': ['ensl', 3, 'orientacinis'], 'dizy:pag_back86': ['es1', 4, 'orientacinis'], 'dizy:pag_back985': ['es15', 6, 'orientacinis'],
    'dream:pag_largeback': ['ch3', 2], 'dream:pag_smallback': ['es3', 2, 'viena iš dviejų'], 'dream:pag_front': ['ch3', 3],
    'hola:pag_ch3': ['ch3', 4], 'hola:pag_es3': ['es3', 4], 'hola:pag_es4': ['es4', 5, 'viena iš dviejų'],
    'mint:pag_es15l': ['es15l', 5], 'mint:pag_es15p': ['es15p', 5], 'mint:pag_s4': ['s4', 7, 'viena iš dviejų'],
};
// Burbulo turinys (funkcijos.js „i“ burbulas). raktas — 'dizy:pag_front90'.
function pagalvesVietosVaizdas(raktas) {
    const [kolekcija, id] = String(raktas).split(':'), vieta = PAGALVIU_VIETA[raktas];
    const modulis = vieta && typeof furnitureModels !== 'undefined' && (furnitureModels[kolekcija] || []).find(m => m.id === vieta[0]);
    const pagalve = typeof pagalvesIrasas === 'function' && pagalvesIrasas(kolekcija, id);
    if (!modulis || !pagalve) return '';
    let nr = -1;
    const svg = modulis.svg.replace(/<(path|rect|line|circle|ellipse|polygon|polyline)\b/g, (z) => (++nr === vieta[1] ? z + ` style="fill:${PAGALVES_VIETOJE_SPALVA}"` : z));
    const K = Math.min(190 / modulis.w, 170 / modulis.h); // px / cm
    return `<b>${escapeHtml(pagalve.name)}</b>` +
        `<div style="position:relative; width:${(modulis.w * K).toFixed(1)}px; height:${(modulis.h * K).toFixed(1)}px; margin:9px auto 8px;">${svg}</div>` +
        `<small>Modulyje ${escapeHtml(modulis.name)}${vieta[2] ? ' · ' + vieta[2] : ''}</small>`;
}

const PIKTOGRAMOS_STULPELIS = 58, PIKTOGRAMOS_AUKSTIS = 34; // px — didžiausia kolekcijos piktograma

// Paprastas pagalvėlės eilutes (funkcijos.js pagalviuMeniu, be p.svg) paverčia kortelėmis su piktograma ir trumpu pavadinimu;
// visas pavadinimas — užvedus pele. Grąžina piktogramų stulpelį ir mastelį (arba null) — tuo pačiu masteliu rodomas ir DREAM volelis.
function pagalviuPiktogramos(kolekcija, mobilus) {
    const katalogas = (typeof pagalviuKatalogas === 'function') ? pagalviuKatalogas(kolekcija) : [];
    const dydis = (p) => { // cm
        const z = PAGALVIU_PIKTOGRAMOS[kolekcija + ':' + p.id];
        if (z) { const d = z.vb.split(' '); return { w: +d[2], h: +d[3] }; }
        return p.svg ? pagalvesPiesinys(p) : { w: 0, h: 0 };
    };
    if (!katalogas.some(p => PAGALVIU_PIKTOGRAMOS[kolekcija + ':' + p.id])) return null;
    const K = Math.min(0.6, PIKTOGRAMOS_STULPELIS / Math.max(...katalogas.map(p => dydis(p).w)), PIKTOGRAMOS_AUKSTIS / Math.max(...katalogas.map(p => dydis(p).h)));
    document.querySelectorAll('#module-list .pagalve-item:not(.pagalve-kortele)').forEach(el => {
        const z = PAGALVIU_PIKTOGRAMOS[el.dataset.c + ':' + el.dataset.id], p = katalogas.find(x => x.id === el.dataset.id);
        const vardas = el.querySelector('.pagalve-vardas');
        if (!z || !p || !vardas || el.dataset.c !== kolekcija) return;
        const d = dydis(p), vieta = document.createElement('div');
        vieta.className = 'pagalve-brezinys';
        vieta.style.cssText = `flex:0 0 ${mobilus ? 'auto' : PIKTOGRAMOS_STULPELIS + 'px'}; display:flex; align-items:center; justify-content:center;`;
        vieta.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${z.vb}" preserveAspectRatio="xMidYMid meet" aria-hidden="true" ${z.bendra} ` +
            `style="display:block; width:${(d.w * K).toFixed(1)}px; height:${(d.h * K).toFixed(1)}px;">${z.svg}</svg>`;
        vardas.innerHTML = `${p.trumpas.charAt(0).toUpperCase() + p.trumpas.slice(1)}<span class="menu-price">${getModulePrice(kolekcija, p.id)}€</span>`;
        if (PAGALVIU_VIETA[el.dataset.c + ':' + el.dataset.id]) {
            vieta.classList.add('pagalve-vieta'); vardas.classList.add('pagalve-vieta');
            vieta.dataset.vieta = vardas.dataset.vieta = el.dataset.c + ':' + el.dataset.id;
        } else el.title = p.name;
        el.classList.add('pagalve-kortele');
        el.prepend(vieta);
    });
    return { K, stulpelis: PIKTOGRAMOS_STULPELIS };
}

function dekoruotiMeniuBreziniais(kolekcijosRaktas) {
    // Kolekcija paduodama iš loadModel (kad visada sutaptų su nupieštu meniu);
    // jei nepaduota — imama iš pasirinkimo lauko.
    kolekcijosRaktas = kolekcijosRaktas || document.getElementById('model-select').value;
    const moduliai = (typeof furnitureModels !== 'undefined') ? furnitureModels[kolekcijosRaktas] : null;
    if (!moduliai || !moduliai.length) return;

    // V1.82: ir pagalvėlių piešiniai (P4 su šonu platesnis už modulius) — kad tilptų tame pačiame stulpelyje
    const piesiniai = [...moduliai.map(m => ({ w: m.w, h: m.h })),
        ...((typeof pagalviuKatalogas === 'function') ? pagalviuKatalogas(kolekcijosRaktas).filter(p => p.svg).map(pagalvesPiesinys) : [])];
    const didziausiasPlotis = Math.max(...piesiniai.map(m => m.w));
    const didziausiasAukstis = Math.max(...piesiniai.map(m => m.h));
    const mobilus = mobilausEkranoMedia.matches;

    // Kompiuteryje: kompaktiška eilutė — piešinys kairėje (fiksuotas stulpelis,
    // kad tekstas visose kortelėse lygiuotųsi), pavadinimas/matmenys/kaina dešinėje.
    // Mastelis: plačiausias modulis <=84px, aukščiausias <=76px.
    const K = Math.min(0.55, 84 / didziausiasPlotis, 76 / didziausiasAukstis);
    const stulpelisPx = Math.ceil(didziausiasPlotis * K);
    // Telefone: piešinys viršuje (kortelės siauros), mastelis procentais.
    const bazeProc = Math.min(55, 48 * didziausiasPlotis / didziausiasAukstis);

    document.querySelectorAll('#module-list .menu-item').forEach((btn, i) => {
        const mod = moduliai[i];
        if (!mod || btn.querySelector('.menu-thumb')) return;
        const kaina = getModulePrice(kolekcijosRaktas, mod.id);
        const vardas = `${mod.name}${mod.expandable ? ' ⇕' : ''}`;

        if (mobilus) {
            const plotisProc = (mod.w / didziausiasPlotis * bazeProc).toFixed(1);
            btn.innerHTML =
                `<div class="menu-thumb" style="position:relative; width:${plotisProc}%; aspect-ratio:${mod.w}/${mod.h}; margin:0 auto;">${mod.svg}</div>` +
                `<div style="width:100%; text-align:center; line-height:1.3;">` +
                `<div>${vardas} <span class="menu-price">${kaina}€</span></div>` +
                `<small style="color:#888; font-weight:normal; white-space:nowrap;">${matmenuTekstas(mod)} cm</small></div>`;
        } else {
            const w = (mod.w * K).toFixed(1), h = (mod.h * K).toFixed(1);
            btn.innerHTML =
                `<div style="flex:0 0 ${stulpelisPx}px; display:flex; align-items:center; justify-content:center;">` +
                `<div class="menu-thumb" style="position:relative; width:${w}px; height:${h}px;">${mod.svg}</div></div>` +
                `<div style="flex:1; min-width:0; text-align:left; line-height:1.4;">` +
                `<div>${vardas}</div>` +
                `<small style="color:#888; font-weight:normal; white-space:nowrap;">${matmenuTekstas(mod)} cm</small>` +
                `<div class="menu-price" style="margin-top:2px;">${kaina}€</div></div>`;
        }
    });

    // V1.80: pagalvėlių kortelės (funkcijos.js pagalviuMeniu, .pagalve-kortele) — tas pats piešinys ir
    // mastelis kaip moduliams; „− kiekis +" lieka kortelės dešinėje (telefone — apačioje).
    // V1.89: kolekcijose su piktogramomis — jų mastelis ir stulpelis (DREAM volelis sutampa su kitomis pagalvėlėmis).
    const pikt = pagalviuPiktogramos(kolekcijosRaktas, mobilus);
    document.querySelectorAll('#module-list .pagalve-kortele').forEach(el => {
        const p = (typeof pagalvesIrasas === 'function') ? pagalvesIrasas(el.dataset.c, el.dataset.id) : null;
        const vieta = el.querySelector('.pagalve-brezinys');
        if (!p || !p.svg || !vieta || vieta.firstChild) return;
        const pp = pagalvesPiesinys(p); // V1.82: visas piešinys (IWC: priekis + storis, P4 — ir šonas)
        const piesinys = createSVG(pp.w, pp.h, p.svg + (p.vaizdai || '')); // V1.83: priekis ir kiti vaizdai atskirai
        if (pikt) {
            vieta.style.cssText = `flex:0 0 ${mobilus ? 'auto' : pikt.stulpelis + 'px'}; display:flex; align-items:center; justify-content:center;`;
            vieta.innerHTML = `<div class="menu-thumb" style="position:relative; width:${(pp.w * pikt.K).toFixed(1)}px; height:${(pp.h * pikt.K).toFixed(1)}px;">${piesinys}</div>`;
        } else if (mobilus) {
            const plotisProc = (pp.w / didziausiasPlotis * bazeProc).toFixed(1);
            vieta.style.cssText = 'width:100%;';
            vieta.innerHTML = `<div class="menu-thumb" style="position:relative; width:${plotisProc}%; aspect-ratio:${pp.w}/${pp.h}; margin:0 auto;">${piesinys}</div>`;
        } else {
            const w = (pp.w * K).toFixed(1), h = (pp.h * K).toFixed(1);
            vieta.style.cssText = `flex:0 0 ${stulpelisPx}px; display:flex; align-items:center; justify-content:center;`;
            vieta.innerHTML = `<div class="menu-thumb" style="position:relative; width:${w}px; height:${h}px;">${piesinys}</div>`;
        }
    });

    // Kairės juostos plotis (tik kliento versijoje): piešinių stulpelis +
    // ILGIAUSIAS realus tekstas (išmatuojamas, ne spėjamas) + paraštės.
    if (!_valdytiJuostosPloti) return;
    const juosta = document.getElementById('sidebar-left');
    if (mobilus) {
        juosta.style.width = '';
    } else {
        const tekstuBlokai = document.querySelectorAll('#module-list .menu-item > div:last-child');
        let ilgiausiasTekstas = 0;
        tekstuBlokai.forEach(d => { d.style.width = 'max-content'; d.style.flex = 'none'; });
        tekstuBlokai.forEach(d => { ilgiausiasTekstas = Math.max(ilgiausiasTekstas, d.offsetWidth); });
        tekstuBlokai.forEach(d => { d.style.width = ''; d.style.flex = '1'; });
        // V1.80: pagalvėlių kortelėse šalia teksto dar „− kiekis +" (+ 8 tarpas)
        document.querySelectorAll('#module-list .pagalve-kortele').forEach(el => {
            const t = el.querySelector('.pagalve-vardas'), k = el.querySelector('.pagalve-kiekis');
            if (!t || !k) return;
            t.style.width = 'max-content'; t.style.flex = 'none';
            ilgiausiasTekstas = Math.max(ilgiausiasTekstas, t.offsetWidth + k.offsetWidth + 8 + (pikt ? pikt.stulpelis - stulpelisPx : 0));
            t.style.width = ''; t.style.flex = '';
        });
        // 74 = 8 tarpas + 16 kortelės paraštės + 2 rėmeliai + 30 juostos paraštės + ~12 slinkties juostai + 6 atsarga
        juosta.style.width = Math.min(280, stulpelisPx + ilgiausiasTekstas + 74) + 'px';
    }
}

// Įjungia brėžinukus: dekoruoja esamą meniu, apvynioja loadModel (kad po
// kiekvieno meniu perpiešimo brėžinukai atsirastų vėl) ir perpiešia
// kirtus 768px ribą (pvz., PrestaShop iframe iš pradžių būna siauras).
function ijungtiMeniuBrezinius(valdytiJuostosPloti) {
    _valdytiJuostosPloti = !!valdytiJuostosPloti;

    dekoruotiMeniuBreziniais();

    if (typeof loadModel === 'function') {
        const _origLoadModel = loadModel;
        loadModel = function (raktas) {
            _origLoadModel(raktas);
            dekoruotiMeniuBreziniais(raktas);
        };
    }

    const perpiesti = function () {
        if (typeof loadModel === 'function') loadModel(document.getElementById('model-select').value);
    };
    try {
        mobilausEkranoMedia.addEventListener('change', perpiesti);
    } catch (e) {
        if (mobilausEkranoMedia.addListener) mobilausEkranoMedia.addListener(perpiesti);
    }
}
