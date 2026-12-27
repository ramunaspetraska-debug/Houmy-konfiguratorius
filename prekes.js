// ============================================================================
// prekes.js — houmy.lt PREKIŲ SOFOS kliento puslapyje (klientams.html).
//
// Parduotuvės mygtukas „Keisti sofos išdėstymą“ atidaro
//     klientams.html?kolekcija=dizy&preke=732&v=kaire
// ir klientas iškart mato TĄ PAČIĄ sofą, kurią žiūrėjo parduotuvėje — ne tuščią lapą.
//   preke    — PrestaShop prekės numeris (lentelė PREKIU_SOFOS);
//   v        — pasirinktas variantas (kampo pusė, miegama dalis, staliukas, plotis);
//   pavyzdys — kolekcijos pavyzdinė sofa (parduotuvės kategorija „Moduliniai baldai“).
//
// Iš parduotuvės VISADA atidaroma prekės puslapio sofa (Ramūnas, 2026-12-27: iki tol grįžęs klientas be paaiškinimo matydavo
// savo ankstesnį derinį ir kitą kainą). Kliento deriniai (iki 3) prie kiekvienos prekės įsimenami atskirai ir siūlomi mygtuku
// „Tęsti ankstesnį derinį“ (klientams.js); perkrovus puslapį ar grįžus naršyklės „Atgal“ lieka tai, kas buvo ekrane.
// Viskas lieka tik kliento naršyklėje.
//
// Failas paleidžiamas PRIEŠ funkcijos.js: sofa perduodama tuo pačiu keliu kaip ir „Kopijuoti
// nuorodą“ (?s=…), todėl redagavimo variklis nekeičiamas.
// NAUJA PREKĖ: įrašyti čia ir į houmy-parduotuvei.js (ar sutampa, tikrina testai/prekes.test.js).
// ============================================================================

// Sofos kodas — tas pats kaip derinioKodas() (funkcijos.js): modulis,x,y,kampas,išskleista,jungtis (cm).
// Gale — pagalvėlės (tik ID, katalogo tvarka): LAZY parduodama su P1 + 2 × P2 + P3 + voleliu, jos įskaičiuotos į parduotuvės kainą.
// Sudėtys surinktos pagal prekių aprašymus, matmenys sutikrinti su prekių savybėmis (2026-12-16).
const PREKIU_SOFOS = {
    1301: { // BALMY — dvivietė sofa BALMY, 230 × 112 cm
        '': 'balmy:es15l,100,100,0,0,0!es15p,215,100,0,0,0',
    },
    1302: { // BALMY — trivietė sofa BALMY, 321 × 112 cm
        '': 'balmy:es15l,100,100,0,0,0!es15,215,100,0,0,0!es15p,306,100,0,0,0',
    },
    1303: { // BALMY — kampas BALMY, 344 × 237 cm
        'desine': 'balmy:es15l,100,100,0,0,0!es15,215,100,0,0,0!ensp,306,100,0,0,0!es15p,330.5,223.5,90,0,0',
        'kaire': 'balmy:ensl,100,100,0,0,0!es15,238,100,0,0,0!es15p,329,100,0,0,0!es15l,98.5,223.5,270,0,0',
    },
    1304: { // BALMY — didelis kampas BALMY, 344 × 328 cm
        'desine': 'balmy:es15l,100,100,0,0,0!es15,215,100,0,0,0!ensp,306,100,0,0,0!es15,342.5,211.5,90,0,0!es15p,330.5,314.5,90,0,0',
        'kaire': 'balmy:ensl,100,100,0,0,0!es15,238,100,0,0,0!es15p,329,100,0,0,0!es15,110.5,211.5,270,0,0!es15l,98.5,314.5,270,0,0',
    },
    1077: { // CLOUD — kampas CLOUD M, 340 × 150 cm
        'kaire': 'cloud:bl,100,100,0,0,0!ch4,135,100,0,0,0!e15,225,100,0,0,0!e15,315,100,0,0,0!bp,405,100,0,0,0',
        'desine': 'cloud:bl,100,100,0,0,0!e15,135,100,0,0,0!e15,225,100,0,0,0!ch4,315,100,0,0,0!bp,405,100,0,0,0',
    },
    1078: { // CLOUD — kampas CLOUD S, 250 × 150 cm
        'desine': 'cloud:bl,100,100,0,0,0!e15,135,100,0,0,0!ch4,225,100,0,0,0!bp,315,100,0,0,0',
        'kaire': 'cloud:bl,100,100,0,0,0!ch4,135,100,0,0,0!e15,225,100,0,0,0!bp,315,100,0,0,0',
    },
    1079: { // CLOUD — kampas CLOUD XS, 215 × 150 cm
        'desine': 'cloud:e2,100,100,0,0,0!ch4,200,100,0,0,0!ap,290,100,0,0,0',
        'kaire': 'cloud:al,100,100,0,0,0!ch4,125,100,0,0,0!e2,215,100,0,0,0',
    },
    1289: { // CLOUD — kampas CLOUD M su aukštu porankiu, 330 × 150 cm
        'kaire': 'cloud:cl,100,100,0,0,0!ch4,125,100,0,0,0!e15,215,100,0,0,0!e15,305,100,0,0,0!bp,395,100,0,0,0',
        'desine': 'cloud:bl,100,100,0,0,0!e15,135,100,0,0,0!e15,225,100,0,0,0!ch4,315,100,0,0,0!cp,405,100,0,0,0',
    },
    1181: { // CORE — kampas CORE, 248 × 156 cm
        'kaire-su': 'core:ch15_a_l,100,100,0,0,0!esf15_a_p,224,100,0,0,0',
        'desine-su': 'core:esf15_a_l,100,100,0,0,0!ch15_a_p,224,100,0,0,0',
        'kaire-be': 'core:ch15_a_l,100,100,0,0,0!es15_a_p,224,100,0,0,0',
        'desine-be': 'core:es15_a_l,100,100,0,0,0!ch15_a_p,224,100,0,0,0',
    },
    1182: { // CORE — sofa CORE, 210 × 110 cm
        'su': 'core:esf15_k_l,100,100,0,0,0!esf15_k_p,205,100,0,0,0',
        'be': 'core:es15_k_l,100,100,0,0,0!es15_k_p,205,100,0,0,0',
    },
    1183: { // CORE — sofa CORE, 248 × 110 cm
        'su': 'core:esf15_a_l,100,100,0,0,0!esf15_a_p,224,100,0,0,0',
        'be': 'core:es15_a_l,100,100,0,0,0!es15_a_p,224,100,0,0,0',
    },
    1184: { // CORE — sofa CORE, 348 × 110 cm
        'su': 'core:esf15_a_l,100,100,0,0,0!esf15,224,100,0,0,0!esf15_a_p,324,100,0,0,0',
        'be': 'core:es15_a_l,100,100,0,0,0!es15,224,100,0,0,0!es15_a_p,324,100,0,0,0',
    },
    1241: { // CORE — kampas CORE, 315 × 234 cm
        'desine-su': 'core:en2_l,295.5,109.5,90,0,0!es15_k_p,307.5,226.5,90,0,0!esf15,205,100,0,0,0!esf15_k_l,100,100,0,0,0',
        'kaire-su': 'core:es15_k_l,102.5,226.5,270,0,0!en2_p,90.5,109.5,270,0,0!esf15,210,100,0,0,0!esf15_k_p,310,100,0,0,0',
        'desine-be': 'core:en2_l,295.5,109.5,90,0,0!es15_k_p,307.5,226.5,90,0,0!es15,205,100,0,0,0!es15_k_l,100,100,0,0,0',
        'kaire-be': 'core:es15_k_l,102.5,226.5,270,0,0!en2_p,90.5,109.5,270,0,0!es15,210,100,0,0,0!es15_k_p,310,100,0,0,0',
    },
    1242: { // CORE — kampas CORE, 334 × 234 cm
        'desine-su': 'core:en_l,324,100,90,0,0!es15_a_p,317,217,90,0,0!esf15,224,100,0,0,0!esf15_a_l,100,100,0,0,0',
        'kaire-su': 'core:es15_a_l,93,217,270,0,0!en_p,100,100,270,0,0!esf15,210,100,0,0,0!esf15_a_p,310,100,0,0,0',
        'desine-be': 'core:en_l,324,100,90,0,0!es15_a_p,317,217,90,0,0!es15,224,100,0,0,0!es15_a_l,100,100,0,0,0',
        'kaire-be': 'core:es15_a_l,93,217,270,0,0!en_p,100,100,270,0,0!es15,210,100,0,0,0!es15_a_p,310,100,0,0,0',
    },
    1251: { // CORE — kampas CORE, 283 × 156 cm
        'kaire-su': 'core:ch15_a_l,100,100,0,0,0!esf25_a_p,224,100,0,0,0',
        'desine-su': 'core:esf25_a_l,100,100,0,0,0!ch15_a_p,259,100,0,0,0',
    },
    708: { // CUSHY — kampas CUSHY, 328 × 155 cm
        'kaire': 'cushy:ch15l,100,100,0,0,0!es15,216,100,0,0,0!es15p,312,100,0,0,0',
        'desine': 'cushy:es15l,100,100,0,0,0!es15,216,100,0,0,0!ch15p,312,100,0,0,0',
    },
    714: { // CUSHY — sofa CUSHY, 232 × 102 cm
        '': 'cushy:es15l,100,100,0,0,0!es15p,216,100,0,0,0',
    },
    // DESO (Wersal CANDELO 70): sudėtys — pagal gamintojo brėžinius prekių nuotraukose. Kampo pusė — kur šezlongas, t. y. giliausias modulis
    // (kaip CRM): mini ir XL — OTM, L — OTM1S. Kampinio C A atlošas — į išorę: kairėje gale 0°, dešinėje 90°.
    44: { // DESO — kampas DESO mini, 308 × 172 cm
        'kaire': 'deso:otm_l_a,100,100,0,0,0!1bb_a,220,100,0,0,0!1p_a,300,100,0,0,0',
        'desine': 'deso:1l_a,100,100,0,0,0!1bb_a,207,100,0,0,0!otm_p_a,287,100,0,0,0',
    },
    119: { // DESO — sofa DESO, 214 × 102 cm
        '': 'deso:1l_a,100,100,0,0,0!1p_a,207,100,0,0,0',
    },
    120: { // DESO — kampas DESO L, 280 × 218 cm
        'desine': 'deso:2l_a,100,100,0,0,0!c_a,288,100,90,0,0!otm1s_p_a,288,192,0,0,0',
        'kaire': 'deso:c_a,100,100,0,0,0!2p_a,192,100,0,0,0!otm1s_l_a,100,192,0,0,0',
    },
    180: { // DESO — kampas DESO XL, 372 × 218 cm
        'kaire': 'deso:otm_l_a,100,100,0,0,0!2bb_a,220,100,0,0,0!c_a,380,100,90,0,0!otm1s_p_a,380,192,0,0,0',
        'desine': 'deso:c_a,100,100,0,0,0!2bb_a,192,100,0,0,0!otm_p_a,352,100,0,0,0!otm1s_l_a,100,192,0,0,0',
    },
    1039: { // DESO — sofa DESO L, 296 × 102 cm
        '': 'deso:2l_a,100,100,0,0,0!1p_a,288,100,0,0,0',
    },
    713: { // DIZY — kampas DIZY M, 321 × 165 cm
        'kaire': 'dizy:ch15l,100,100,0,0,0!es15,215,100,0,0,0!es15p,306,100,0,0,0',
        'desine': 'dizy:es15l,100,100,0,0,0!es15,215,100,0,0,0!ch15p,306,100,0,0,0',
    },
    732: { // DIZY — kampas DIZY L, 342 × 302 cm
        'kaire': 'dizy:ensl,100,100,0,0,0!es15,236,100,0,0,0!es15p,327,100,0,0,0!es15,109.5,210.5,270,0,0!pf1,109.5,301.5,270,0,0',
        'desine': 'dizy:es15l,100,100,0,0,0!es15,215,100,0,0,0!ensp,306,100,0,0,0!es15,341.5,210.5,90,0,0!pf1,341.5,301.5,90,0,0',
    },
    1281: { // DOVE — sofa DOVE, 220 × 109 cm
        '': 'dove:es15l,100,100,0,0,0!es15p,210,100,0,0,0',
    },
    1292: { // DOVE — sofa DOVE be porankių, 204 × 109 cm
        '': 'dove:es15,100,100,0,0,0!es15,202,100,0,0,0',
    },
    1293: { // DOVE — trivietė sofa DOVE, 322 × 109 cm
        '': 'dove:es15l,100,100,0,0,0!es15,210,100,0,0,0!es15p,312,100,0,0,0',
    },
    1294: { // DOVE — trivietė sofa DOVE be porankių, 306 × 109 cm
        '': 'dove:es15,100,100,0,0,0!es15,202,100,0,0,0!es15,304,100,0,0,0',
    },
    1297: { // DOVE — kampas DOVE su porankiu, 395 × 222 cm
        'desine': 'dove:es15l,100,100,0,0,0!es15,210,100,0,0,0!ensp,312,100,0,0,0!pf15,377.6,204.6,60,0,0',
        'kaire': 'dove:pf15,115.4,204.6,300,0,0!ensl,141,100,0,0,0!es15,283,100,0,0,0!es15p,385,100,0,0,0',
    },
    1298: { // DOVE — kampas DOVE be porankių, 387 × 222 cm
        'desine': 'dove:es15,100,100,0,0,0!es15,202,100,0,0,0!ensp,304,100,0,0,0!pf15,369.6,204.6,60,0,0',
        'kaire': 'dove:pf15,115.4,204.6,300,0,0!ensl,141,100,0,0,0!es15,283,100,0,0,0!es15,385,100,0,0,0',
    },
    1299: { // DOVE — mažas kampas DOVE su porankiu, 354 × 136 cm
        'desine': 'dove:es15l,100,100,0,0,0!es15,210,100,0,0,0!ensp,312,100,0,0,0',
        'kaire': 'dove:ensl,100,100,0,0,0!es15,242,100,0,0,0!es15p,344,100,0,0,0',
    },
    1300: { // DOVE — mažas kampas DOVE be porankių, 346 × 136 cm
        'desine': 'dove:es15,100,100,0,0,0!es15,202,100,0,0,0!ensp,304,100,0,0,0',
        'kaire': 'dove:ensl,100,100,0,0,0!es15,242,100,0,0,0!es15,344,100,0,0,0',
    },
    709: { // DREAM — kampas DREAM, 275 × 158 cm
        'kaire-275': 'dream:al,0,0,0,0,0!ch3,23,0,0,0,0!es3,116,0,0,0,0!ap,252,0,0,0,0',
        'desine-275': 'dream:al,0,0,0,0,0!es3,23,0,0,0,0!ch3,159,0,0,0,0!ap,252,0,0,0,0',
        'kaire-293': 'dream:bl,0,0,0,0,0!ch3,32,0,0,0,0!es3,125,0,0,0,0!bp,261,0,0,0,0',
        'desine-293': 'dream:bl,0,0,0,0,0!es3,32,0,0,0,0!ch3,168,0,0,0,0!bp,261,0,0,0,0',
    },
    710: { // DREAM — sofa lova DREAM, 248 × 110 cm
        '': 'dream:al,0,0,0,0,0!es4,23,0,0,0,0!ap,225,0,0,0,0',
    },
    715: { // DREAM — sofa lova DREAM PLUS, 266 × 110 cm
        '': 'dream:bl,0,0,0,0,0!es4,32,0,0,0,0!bp,234,0,0,0,0',
    },
    1158: { // HOLA — sofa lova HOLA, 238 × 110 cm
        '': 'hola:al,0,0,0,0,0!es4,18,0,0,0,0!ap,220,0,0,0,0',
    },
    1159: { // HOLA — sofa lova HOLA PLUS, 254 × 110 cm
        '': 'hola:bl,0,0,0,0,0!es4,26,0,0,0,0!bp,228,0,0,0,0',
    },
    1172: { // HOLA — kampas HOLA, 265 × 158 cm
        'kaire': 'hola:al,0,0,0,0,0!ch3,18,0,0,0,0!es3,111,0,0,0,0!ap,247,0,0,0,0',
        'desine': 'hola:al,0,0,0,0,0!es3,18,0,0,0,0!ch3,154,0,0,0,0!ap,247,0,0,0,0',
    },
    1173: { // HOLA — kampas HOLA PLUS, 281 × 158 cm
        'kaire': 'hola:bl,0,0,0,0,0!ch3,26,0,0,0,0!es3,119,0,0,0,0!bp,255,0,0,0,0',
        'desine': 'hola:bl,0,0,0,0,0!es3,26,0,0,0,0!ch3,162,0,0,0,0!bp,255,0,0,0,0',
    },
    882: { // LAZY — kampas LAZY M, 372 × 186 cm
        'kaire': 'lazy:bok2l,0,0,0,0,0!op1,36,0,0,0,0!op1,136,0,0,0,0!op1,236,0,0,0,0!c,36,36,0,0,0!a,136,36,0,0,0!a,236,36,0,0,0!bok1p,336,0,0,0,0!p1!p2!p2!p3!walek',
        'desine': 'lazy:bok1l,0,0,0,0,0!op1,36,0,0,0,0!op1,136,0,0,0,0!op1,236,0,0,0,0!a,36,36,0,0,0!a,136,36,0,0,0!c,236,36,0,0,0!bok2p,336,0,0,0,0!p1!p2!p2!p3!walek',
    },
    886: { // LAZY — kampas LAZY S, 336 × 186 cm
        'kaire': 'lazy:bok2l,0,0,0,0,0!op1,36,0,0,0,0!op1,136,0,0,0,0!op1,236,0,0,0,0!c,36,36,0,0,0!a,136,36,0,0,0!a,236,36,0,0,0!p1!p2!p2!p3!walek',
        'desine': 'lazy:op1,0,0,0,0,0!op1,100,0,0,0,0!op1,200,0,0,0,0!a,0,36,0,0,0!a,100,36,0,0,0!c,200,36,0,0,0!bok2p,300,0,0,0,0!p1!p2!p2!p3!walek',
    },
    841: { // MUTO — kampas MUTO M, 327 × 151 cm
        'kaire': 'muto:ch15l,100,100,0,0,0!e15,217,100,0,0,0!e15p,310,100,0,0,0',
        'desine': 'muto:e15l,100,100,0,0,0!e15,217,100,0,0,0!ch15p,310,100,0,0,0',
    },
    842: { // MUTO — kampas MUTO S, 234 × 151 cm
        'kaire': 'muto:ch15l,100,100,0,0,0!e15p,217,100,0,0,0',
        'desine': 'muto:e15l,100,100,0,0,0!ch15p,217,100,0,0,0',
    },
    847: { // MUTO — sofa MUTO, 234 × 101 cm
        '': 'muto:e15l,100,100,0,0,0!e15p,217,100,0,0,0',
    },
    848: { // MUTO — kampas MUTO MT, 372 × 151 cm
        'kaire': 'muto:ch15l,100,100,0,0,0!stk45x21,217,100,0,0,0!e15,262,100,0,0,0!e15p,355,100,0,0,0',
        'desine': 'muto:e15l,100,100,0,0,0!e15,217,100,0,0,0!stk45x21,310,100,0,0,0!ch15p,355,100,0,0,0',
    },
    869: { // MUTO — kampas MUTO ST, 282 × 185 cm (staliukas STKS 21 baldą pasuka 20°)
        'kaire': 'muto:ch15l,100,126.6,340,0,0!stks21,198.7,116.5,350,0,0!e15p,250.9,100,0,0,0',
        'desine': 'muto:e15l,100,100,0,0,0!stks21,209.2,116.5,10,0,0!ch15p,250.9,126.6,20,0,0',
    },
    1275: { // PILLOVE — dvivietė sofa PILLOVE, 236 × 102 cm
        '': 'pillove:al,100,100,0,0,0!es15,126,100,0,0,0!es15,218,100,0,0,0!ap,310,100,0,0,0',
    },
    1276: { // PILLOVE — trivietė sofa PILLOVE, 328 × 102 cm
        '': 'pillove:al,100,100,0,0,0!es15,126,100,0,0,0!es15,218,100,0,0,0!es15,310,100,0,0,0!ap,402,100,0,0,0',
    },
    1278: { // PILLOVE — didelis kampas PILLOVE, 328 × 157 cm
        'desine': 'pillove:al,100,100,0,0,0!es15,126,100,0,0,0!es15,218,100,0,0,0!ch15,310,100,0,0,0!bp,402,100,0,0,0',
        'kaire': 'pillove:bl,100,100,0,0,0!ch15,126,100,0,0,0!es15,218,100,0,0,0!es15,310,100,0,0,0!ap,402,100,0,0,0',
    },
    1279: { // PILLOVE — kampas PILLOVE, 236 × 157 cm
        'kaire': 'pillove:bl,100,100,0,0,0!ch15,126,100,0,0,0!es15,218,100,0,0,0!ap,310,100,0,0,0',
        'desine': 'pillove:al,100,100,0,0,0!es15,126,100,0,0,0!ch15,218,100,0,0,0!bp,310,100,0,0,0',
    },
    1098: { // STONE — kampas STONE M, 310 × 150 cm
        'kaire': 'stone:arm_b2_l,100,100,0,0,0!ch3,135,100,0,0,0!es3,215,100,0,0,0!arm_b1_p,375,100,0,0,0',
        'desine': 'stone:arm_b1_l,100,100,0,0,0!es3,135,100,0,0,0!ch3,295,100,0,0,0!arm_b2_p,375,100,0,0,0',
    },
    1099: { // STONE — sofa STONE, 250 × 100 cm
        'be': 'stone:arm_b1_l,0,0,0,0,0!es4,35,0,0,0,0!arm_b1_p,215,0,0,0,0',
        'kaireje': 'stone:arm_b2_l,0,0,0,0,0!es4,35,0,0,0,0!arm_b1_p,215,0,0,0,0',
        'desineje': 'stone:arm_b1_l,0,0,0,0,0!es4,35,0,0,0,0!arm_b2_p,215,0,0,0,0',
    },
    1100: { // STONE — kampas STONE MT, 345 × 150 cm
        'kaire': 'stone:arm_b1_l,100,100,0,0,0!ch3,135,100,0,0,0!arm_d2,215,100,0,0,0!es3,250,100,0,0,0!arm_b1_p,410,100,0,0,0',
        'desine': 'stone:arm_b1_l,100,100,0,0,0!es3,135,100,0,0,0!arm_d2,295,100,0,0,0!ch3,330,100,0,0,0!arm_b1_p,410,100,0,0,0',
    },
};

// Pavyzdinės sofos, kai renkamasi kolekcija: prekė su variantu arba sofos kodas (MINT prekės programos dar neturi)
const KOLEKCIJU_PAVYZDZIAI = {
    balmy: '1303|desine', cloud: '1077|kaire', core: '1184|be', cushy: '708|kaire', deso: '120|desine', dizy: '732|kaire', dove: '1297|desine',
    dream: '709|kaire-275', hola: '1172|kaire', lazy: '886|kaire', muto: '841|kaire', pillove: '1278|desine', stone: '1098|kaire',
    mint: 'mint:chl,100,100,0,0,0!es15p,222,100,0,0,0', // kampas MINT, 244 × 175 cm
};

// Prekės sofos kodas. Jei tokio varianto nėra — artimiausias (daugiausia sutampančių požymių), kitaip pirmas.
function prekesSofa(preke, v) {
    if (!Object.prototype.hasOwnProperty.call(PREKIU_SOFOS, preke)) return '';
    const variantai = PREKIU_SOFOS[preke], nori = String(v || '').split('-').filter(Boolean);
    const sutampa = (raktas) => raktas.split('-').filter((p) => nori.includes(p)).length;
    return variantai[Object.keys(variantai).reduce((a, b) => (sutampa(b) > sutampa(a) ? b : a))];
}
function kolekcijosPavyzdys(kolekcija) {
    const p = Object.prototype.hasOwnProperty.call(KOLEKCIJU_PAVYZDZIAI, kolekcija) ? KOLEKCIJU_PAVYZDZIAI[kolekcija] : '';
    return p.includes(':') ? p : prekesSofa(...p.split('|'));
}

// Audinio grupė, kuria atidaroma prekės sofa (be įrašo — I gr.): tik prekės, kurias houmy.lt parduoda vien brangesnės grupės audiniu,
// kad kaina programoje sutaptų su parduotuve. Ar sutampa su houmy.lt audiniais — tikrina kainų sargas (irankiai/kainu-sargas.mjs).
const PREKIU_GRUPES = {
    120: 2, // DESO L — houmy.lt tik „Loop“ (Wersal II gr.)
};
function prekesGrupe(preke) {
    return Object.prototype.hasOwnProperty.call(PREKIU_GRUPES, preke) ? PREKIU_GRUPES[preke] : 1;
}

// --- Kliento darbas prie kiekvienos prekės atskirai ---
// localStorage  houmyKlientoDarbai:    { raktas: { s, spalva, g?, t, kiti?: [{ s, spalva, g?, t }, …] } } — kliento deriniai, naujausias pirmas;
//                                      t — įrašymo laikas ir kartu derinio atpažinimo ženklas (kiekvienas įrašymas gauna naują)
// sessionStorage houmyKlientoSkirtukas: { vieta: { s, spalva, g?, t? } } — kas šiame skirtuke rodoma ekrane (t — jei tai kliento derinys):
//                                      perkrovus puslapį rodoma ta pati sofa, net jei ji iš nuorodos ar prekės pradinė (V2.13, V2.21);
//                                      { tuscia: 1 } — klientas išvalė lapą ten, kur pradinės sofos nėra
const KLIENTO_DARBAI = 'houmyKlientoDarbai', KLIENTO_DARBU_RIBA = 20, DERINIU_RIBA = 3;
const KLIENTO_SKIRTUKAS = 'houmyKlientoSkirtukas';
const DARBAS_NESENAS = 30 * 60 * 1000; // telefonas išjungė naršyklę fone (skirtuko atmintis dingo) — ką tik dėliotas derinys grąžinamas iškart
const SOFOS_KODO_FORMA = /^[a-z]+:[\w,.!-]+$/;
let klientoVieta = null; // { raktas, vieta, atskirai, kolekcija, pradine, preke, pavyzdys, grupe, nuoroda, atkurta, derinys, ankstesnis, irasyta } — kas atidaryta šiame puslapyje
const KLIENTO_GRUPES = ['2', '3', '4', '5']; // ne bazinė audinio grupė (I gr. neįrašoma)
const sofosIrasas = ({ s, spalva, g }) => (g ? { s, spalva: spalva || '', g } : { s, spalva: spalva || '' });
const tokiaPatSofa = (a, b) => a.s === b.s && (a.spalva || '') === (b.spalva || '') && (a.g || '') === (b.g || '');
const yraPradineSofa = (x) => x.s === klientoVieta.pradine && (!x.spalva || x.spalva === 'ffffff'); // balta — tas pats vaizdas; tai ne kliento darbas
const tinkaSkirtukui = (x) => !!x && (!!x.tuscia || SOFOS_KODO_FORMA.test(x.s));

function atmintiesObjektas(saugykla, raktas) {
    try {
        const d = JSON.parse(saugykla().getItem(raktas) || '{}');
        return d && typeof d === 'object' && !Array.isArray(d) ? d : {};
    } catch (e) { return {}; } // atmintis neleidžiama ar sugadinta
}
function skirtukoSofos() {
    const d = atmintiesObjektas(() => sessionStorage, KLIENTO_SKIRTUKAS);
    return typeof d.raktas === 'string' ? { [d.raktas]: d } : d; // iki V2.20 — vienas įrašas visam skirtukui
}
function skirtukoSofa(vieta) {
    const d = skirtukoSofos()[vieta];
    return tinkaSkirtukui(d) ? d : null;
}
function irasytiSkirtukoSofa(vieta, irasas) {
    try {
        const visos = skirtukoSofos();
        if (tinkaSkirtukui(irasas)) visos[vieta] = irasas;
        else delete visos[vieta];
        sessionStorage.setItem(KLIENTO_SKIRTUKAS, JSON.stringify(visos));
    } catch (e) {} // skirtuko atmintis neleidžiama — kaip iki šiol
}
function pradinesIrasas() {
    const { pradine, grupe } = klientoVieta;
    return pradine ? sofosIrasas({ s: pradine, g: grupe > 1 ? String(grupe) : '' }) : null;
}

// Kliento deriniai šioje vietoje, naujausias pirmas (tik tos kolekcijos)
function klientoDeriniai() {
    const d = atmintiesObjektas(() => localStorage, KLIENTO_DARBAI)[klientoVieta.raktas];
    return [d, ...(d && Array.isArray(d.kiti) ? d.kiti : [])]
        .filter((x) => x && SOFOS_KODO_FORMA.test(x.s) && x.s.startsWith(klientoVieta.kolekcija + ':') && !yraPradineSofa(x))
        .map((x) => ({ ...sofosIrasas(x), t: Number(x.t) || 0 }));
}
// Įrašant paliekamas vienas virš ribos: netyčia pajudinus prekės sofą ir atšaukus seniausias derinys nedingsta
function irasytiDerinius(deriniai) {
    const darbai = atmintiesObjektas(() => localStorage, KLIENTO_DARBAI), [pirmas, ...kiti] = deriniai.slice(0, DERINIU_RIBA + 1);
    if (!pirmas) delete darbai[klientoVieta.raktas];
    else darbai[klientoVieta.raktas] = kiti.length ? { ...pirmas, kiti } : pirmas;
    Object.keys(darbai).sort((a, b) => (darbai[b].t || 0) - (darbai[a].t || 0)).slice(KLIENTO_DARBU_RIBA).forEach((r) => delete darbai[r]);
    localStorage.setItem(KLIENTO_DARBAI, JSON.stringify(darbai));
}
// Ką siūlo „Tęsti ankstesnį derinį“: prie prekės sofos — naujausią kliento derinį, prie jo — dar ankstesnį (ratu, todėl pasiekiami visi)
function kitasDerinys(rodoma) {
    const deriniai = klientoDeriniai(), i = deriniai.findIndex((d) => d.t === klientoVieta.derinys);
    return [...deriniai.slice(i + 1), ...deriniai.slice(0, i + 1)].find((d) => d.t !== klientoVieta.derinys && !tokiaPatSofa(d, rodoma)) || null;
}
const naujasZenklas = (deriniai) => Math.max(Date.now(), ...deriniai.map((d) => d.t + 1));
// Atidarant: vienodi deriniai — vieną kartą (tą pačią spalvą parinkus kelias dienas, tikras darbas neišstumiamas), ne daugiau kaip riba
function sutvarkytiDerinius() {
    const visi = klientoDeriniai(), deriniai = visi.filter((d, i) => visi.findIndex((x) => tokiaPatSofa(x, d)) === i).slice(0, DERINIU_RIBA);
    try { if (deriniai.length < visi.length) irasytiDerinius(deriniai); } catch (e) {}
    return deriniai;
}

// Kliento audinio grupė ('' — bazinė I): ji keliauja kartu su sofa, kad perkrovus puslapį kaina nepasikeistų (DESO L — II gr.)
function klientoGrupe() {
    const el = typeof document.getElementById === 'function' ? document.getElementById('fabric-group-select') : null;
    return el && KLIENTO_GRUPES.includes(String(el.value)) ? String(el.value) : '';
}
function klientoSofa() {
    return { s: document.querySelector('.canvas-module') ? atob(derinioKodas()) : '', spalva: derinioSpalva().slice(1), g: klientoGrupe() };
}
// Puslapiui užsikrovus (klientams.js): nuo čia žinoma, ar klientas ką nors pakeitė
function pazymetiKlientoPradzia() {
    if (klientoVieta) klientoVieta.irasyta = JSON.stringify(klientoSofa());
}

// Iškviečiama po kiekvieno pakeitimo (funkcijos.js) ir paliekant puslapį. Įrašoma tik tai, ką klientas
// pakeitė po paskutinio įrašymo (užveriamas senas skirtukas naujesnio darbo neperrašo); prekės sofa, grąžinta
// į pradinę, neįrašoma — kitą kartą ji vėl imama iš lentelės. Keičiamas tik tas derinys, kuris rodomas:
// pradėjus nuo prekės sofos ar kitame skirtuke jį tuo tarpu pakeitus — įrašomas naujas, ankstesni lieka.
function issaugotiKlientoDarba() {
    const v = klientoVieta;
    if (!v || v.irasyta === undefined) return;
    try {
        const sofa = klientoSofa(), dabar = JSON.stringify(sofa);
        if (dabar === v.irasyta) return;
        const visi = klientoDeriniai(), buves = visi.find((d) => d.t === v.derinys);
        // „Išvalyti viską“ — derinys dar siūlomas mygtuku (nebent iš jo buvo likęs vienas modulis: ištrinta po vieną)
        const lieka = !sofa.s && v.atskirai && buves && buves.s.includes('!'), deriniai = lieka ? visi : visi.filter((d) => d !== buves);
        if (!sofa.s || yraPradineSofa(sofa)) v.derinys = null;
        else {
            v.derinys = naujasZenklas(visi);
            deriniai.unshift({ ...sofosIrasas(sofa), t: v.derinys });
        }
        // Skirtuke — tai, kas ekrane; viskas ištrinta — pradinė sofa („Grąžinti pradinę sofą“) be ištrinto darbo spalvos ir audinio grupės
        if (!sofa.s) irasytiSkirtukoSofa(v.vieta, pradinesIrasas() || { tuscia: 1 });
        else if (skirtukoSofa(v.vieta)) irasytiSkirtukoSofa(v.vieta, v.derinys ? { ...sofosIrasas(sofa), t: v.derinys } : sofosIrasas(sofa));
        irasytiDerinius(deriniai);
        v.irasyta = dabar;
    } catch (e) {} // atmintis neleidžiama — kaip ir iki šiol, darbas lieka tik atidarytame puslapyje
}

// Mygtukas „Tęsti ankstesnį derinį“ (klientams.js)
function testiAnkstesniDarba() {
    issaugotiKlientoDarba();
    const sofa = klientoSofa(), d = kitasDerinys(sofa), deriniai = klientoDeriniai();
    if (!d) { // kitame skirtuke jau ištrintas
        const mygtukas = document.getElementById('testi-btn');
        if (mygtukas) mygtukas.remove();
        return;
    }
    // Ekrane esantis derinys kitame skirtuke jau pakeistas — įrašomas iš naujo, kad nedingtų
    try { if (sofa.s && !yraPradineSofa(sofa) && !deriniai.some((x) => tokiaPatSofa(x, sofa))) irasytiDerinius([{ ...sofosIrasas(sofa), t: naujasZenklas(deriniai) }, ...deriniai]); } catch (e) {}
    klientoVieta.irasyta = undefined; // puslapis perkraunamas — jame daugiau nieko neįrašom
    irasytiSkirtukoSofa(klientoVieta.vieta, d);
    location.reload();
}

// Ateita paspaudus nuorodą (parduotuvės mygtuką), o ne perkrovus puslapį ar grįžus naršyklės „Atgal“
function atidarytaIsNaujo() {
    try {
        const n = performance.getEntriesByType('navigation')[0];
        return n ? n.type === 'navigate' : performance.navigation.type === 0; // senesnės naršyklės (iOS 14)
    } catch (e) { return false; }
}

(function atidarytiKlientoVieta() {
    const q = new URLSearchParams(location.search);
    if (q.has('proposal') || q.has('share')) return;
    const preke = (q.get('preke') || '').replace(/\D/g, '').slice(0, 9), v = (q.get('v') || '').replace(/[^a-z0-9-]/g, '').slice(0, 40);
    let pradine = prekesSofa(preke, v);
    const kolekcija = pradine ? pradine.split(':')[0] : (q.get('kolekcija') || '').toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(rawModels, kolekcija)) return; // be kolekcijos — laisvas pasirinkimas, kaip iki šiol
    const pavyzdys = !preke && q.has('pavyzdys');
    if (pavyzdys) pradine = kolekcijosPavyzdys(kolekcija);
    const raktas = preke ? `p${preke}|${v}` : `k|${kolekcija}`, savasLangas = window.self === window.top;
    // Iš parduotuvės (atskirai) — visada prekės ar pavyzdinė sofa, o kliento derinys siūlomas mygtuku; įterptame lange — iškart kliento derinys, kaip iki šiol.
    // vieta — skirtuko atmintyje: pavyzdinė sofa ir įterptas langas atskirai nuo tos pačios kolekcijos ar prekės puslapio
    const vieta = raktas + (pavyzdys ? '|pavyzdys' : '') + (savasLangas ? '' : '|langas');
    klientoVieta = { raktas, vieta, atskirai: !!pradine && savasLangas, kolekcija, pradine, preke, pavyzdys, grupe: preke && pradine ? prekesGrupe(preke) : 1,
        nuoroda: q.has('s'), atkurta: false, derinys: null, ankstesnis: null };
    window.addEventListener('pagehide', issaugotiKlientoDarba);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') issaugotiKlientoDarba(); });
    const deriniai = sutvarkytiDerinius(), naujausias = deriniai[0] || null, atskirai = klientoVieta.atskirai;
    const buvo = skirtukoSofa(vieta), skirtuko = buvo && (buvo.tuscia || buvo.s.startsWith(kolekcija + ':')) ? buvo : null;
    if (q.has('s')) {
        let s = '';
        try { s = atob(q.get('s')); } catch (e) {}
        if (atskirai && skirtuko && skirtuko.s === s && !atidarytaIsNaujo()) { // perkrauta dar neužsikrovus: ?s= įrašėm patys (žemiau)
            ['s', 'spalva', 'g'].forEach((k) => q.delete(k));
            klientoVieta.nuoroda = false;
        } else { // atsiųsta nuoroda visada svarbesnė; šiame skirtuke ji lieka ir perkrovus puslapį
            const spalva = /^[0-9a-f]{6}$/i.test(q.get('spalva') || '') ? q.get('spalva').toLowerCase() : '';
            irasytiSkirtukoSofa(vieta, sofosIrasas({ s, spalva, g: KLIENTO_GRUPES.includes(q.get('g')) ? q.get('g') : '' }));
            return;
        }
    }

    // Perkrovus ar grįžus — tai, kas buvo ekrane
    const isNaujo = atskirai && (atidarytaIsNaujo() || (!skirtuko && !(naujausias && Date.now() - naujausias.t < DARBAS_NESENAS)));
    const rodoma = isNaujo ? null : skirtuko || naujausias, tuscia = !!rodoma && !!rodoma.tuscia, darbas = tuscia ? null : rodoma;
    if (darbas && darbas.t) klientoVieta.derinys = (deriniai.find((d) => tokiaPatSofa(d, darbas)) || { t: null }).t;
    if (atskirai) {
        klientoVieta.ankstesnis = kitasDerinys(darbas || pradinesIrasas());
        irasytiSkirtukoSofa(vieta, darbas || pradinesIrasas());
    }
    q.set('kolekcija', kolekcija);
    if (darbas || pradine) {
        q.set('s', btoa(darbas ? darbas.s : pradine));
        if (darbas && /^[0-9a-f]{6}$/.test(darbas.spalva)) q.set('spalva', darbas.spalva);
        if (darbas && KLIENTO_GRUPES.includes(String(darbas.g))) q.set('g', String(darbas.g)); // funkcijos.js pritaiko kaip nuorodos grupę
        klientoVieta.atkurta = !!darbas;
    } else if (preke || tuscia) {
        try { localStorage.setItem(atmintiesRaktas('sofaState'), '[]'); } catch (e) {} // prekė be sudėties ar išvalytas lapas — nerodom kitos sofos
    }
    history.replaceState(null, '', location.pathname + '?' + q + location.hash);
})();
