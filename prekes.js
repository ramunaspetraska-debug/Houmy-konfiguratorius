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
// Kiekviena prekė prisimena SAVO kliento darbą: grįžęs prie tos pačios prekės jis randa savo
// pakeitimus, o kitos prekės ar kolekcijos jo neperrašo. Viskas lieka tik kliento naršyklėje.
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
const KLIENTO_DARBAI = 'houmyKlientoDarbai', KLIENTO_DARBU_RIBA = 20;
const SOFOS_KODO_FORMA = /^[a-z]+:[\w,.!-]+$/;
let klientoVieta = null; // { raktas, pradine, preke, pavyzdys, grupe, nuoroda, atkurta, irasyta } — kas atidaryta šiame puslapyje
const KLIENTO_GRUPES = ['2', '3', '4', '5']; // ne bazinė audinio grupė (I gr. neįrašoma)

// Iš nuorodos atidaryta sofa šiame naršyklės skirtuke (sessionStorage): perkrovus puslapį rodoma ji, o ne ankstesnis tos pačios vietos
// kliento darbas — jis lieka naršyklės atmintyje nepakeistas, kol klientas nuorodos sofos nepakeičia (Codex peržiūra, V2.13).
const KLIENTO_SKIRTUKAS = 'houmyKlientoSkirtukas';
function skirtukoSofa(raktas) {
    try {
        const d = JSON.parse(sessionStorage.getItem(KLIENTO_SKIRTUKAS) || 'null');
        return d && d.raktas === raktas && SOFOS_KODO_FORMA.test(d.s) ? d : null;
    } catch (e) { return null; }
}
function irasytiSkirtukoSofa(raktas, s, spalva, g) {
    try {
        if (s && SOFOS_KODO_FORMA.test(s)) sessionStorage.setItem(KLIENTO_SKIRTUKAS, JSON.stringify(g ? { raktas, s, spalva, g } : { raktas, s, spalva }));
        else sessionStorage.removeItem(KLIENTO_SKIRTUKAS);
    } catch (e) {} // skirtuko atmintis neleidžiama — kaip iki šiol
}

function klientoDarbai() {
    try {
        const d = JSON.parse(localStorage.getItem(KLIENTO_DARBAI) || '{}');
        return d && typeof d === 'object' && !Array.isArray(d) ? d : {};
    } catch (e) { return {}; }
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
// į pradinę, neįrašoma — kitą kartą ji vėl imama iš lentelės.
function issaugotiKlientoDarba() {
    if (!klientoVieta || klientoVieta.irasyta === undefined) return;
    try {
        const { s, spalva, g } = klientoSofa(), dabar = JSON.stringify({ s, spalva, g });
        if (dabar === klientoVieta.irasyta) return;
        if (skirtukoSofa(klientoVieta.raktas)) irasytiSkirtukoSofa(klientoVieta.raktas, s, spalva, g); // nuorodos sofa pakeista — skirtuke ir ji
        const darbai = klientoDarbai();
        if (!s || (s === klientoVieta.pradine && !spalva)) delete darbai[klientoVieta.raktas];
        else darbai[klientoVieta.raktas] = g ? { s, spalva, g, t: Date.now() } : { s, spalva, t: Date.now() };
        Object.keys(darbai).sort((a, b) => (darbai[b].t || 0) - (darbai[a].t || 0)).slice(KLIENTO_DARBU_RIBA).forEach((r) => delete darbai[r]);
        localStorage.setItem(KLIENTO_DARBAI, JSON.stringify(darbai));
        klientoVieta.irasyta = dabar;
    } catch (e) {} // atmintis neleidžiama — kaip ir iki šiol, darbas lieka tik atidarytame puslapyje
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
    klientoVieta = { raktas: preke ? `p${preke}|${v}` : `k|${kolekcija}`, pradine, preke, pavyzdys, grupe: preke && pradine ? prekesGrupe(preke) : 1,
        nuoroda: q.has('s'), atkurta: false };
    window.addEventListener('pagehide', issaugotiKlientoDarba);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') issaugotiKlientoDarba(); });
    if (q.has('s')) { // atsiųsta nuoroda visada svarbesnė; šiame skirtuke ji lieka ir perkrovus puslapį
        let s = '';
        try { s = atob(q.get('s')); } catch (e) {}
        const spalva = /^[0-9a-f]{6}$/i.test(q.get('spalva') || '') ? q.get('spalva').toLowerCase() : '';
        irasytiSkirtukoSofa(klientoVieta.raktas, s, spalva, KLIENTO_GRUPES.includes(q.get('g')) ? q.get('g') : '');
        return;
    }

    const darbas = skirtukoSofa(klientoVieta.raktas) || klientoDarbai()[klientoVieta.raktas];
    const savas = darbas && SOFOS_KODO_FORMA.test(darbas.s) && darbas.s.startsWith(kolekcija + ':');
    q.set('kolekcija', kolekcija);
    if (savas || pradine) {
        q.set('s', btoa(savas ? darbas.s : pradine));
        if (savas && /^[0-9a-f]{6}$/.test(darbas.spalva)) q.set('spalva', darbas.spalva);
        if (savas && KLIENTO_GRUPES.includes(String(darbas.g))) q.set('g', String(darbas.g)); // funkcijos.js pritaiko kaip nuorodos grupę
        klientoVieta.atkurta = !!savas;
    } else if (preke) {
        try { localStorage.setItem(atmintiesRaktas('sofaState'), '[]'); } catch (e) {} // prekė be sudėties — nerodom kitos prekės sofos
    }
    history.replaceState(null, '', location.pathname + '?' + q + location.hash);
})();
