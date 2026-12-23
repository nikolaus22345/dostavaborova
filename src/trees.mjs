const U = (id, w = 1200) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
export const IMG = {
  hero: 35181616,
  lights: 6430102,
  baubles: 34960436,
  fireplace: 19403299,
  carry: 6285014,
  farm: 29659212,
  pick: 6285011,
  warehouse: 6041869,
  car: 5727791,
  carRed: 5727808,
  cone: 3722218,
  branch: 41412747,
  snowForest: 14687436,
  family: 19465372,
  silver: 39269268,
  redWhite: 6181838,
  closeLights: 19287469,
  pines: 6280443,
  nordmann: 34991391,
  market: 4551322,
  livingRoom: 19441268,
  blueBranch: 6318206,
};
export const img = (key, w) => U(IMG[key] || key, w);
export const CREDITS = Object.entries(IMG).map(([k, id]) => [`Pexels fotografija #${id}`, `https://www.pexels.com/photo/${id}/`]);

// Vrste stabala u ponudi. offers: maloprodajne cijene (prema listu Zalihe, preporučena prodajna cijena). photo: naše fotografije s prodajnog mjesta.
// Borovi u tegli su rasprodani (23.12.2026.). Za povratak u ponudu: POTS = true i maknuti preusmjeravanja /bor-u-tegli u vercel.json.
export const POTS = false;
const ALL_TYPES = [
  { slug: 'nordmann-jelka', name: 'Nordijska jelka', gen: 'Nordijske jelke', latin: 'Abies nordmanniana', img: 'nordmann', offers: [{ size: '150-200-cm', label: '1,5 m (150–200 cm)', price: 75 }, { size: '200-250-cm', label: '2 m (200–250 cm)', price: 105 }, { size: '250-300-cm', label: '2,5 m (250–300 cm)', price: 115 }], photo: '/img/nordmann-rezana.jpg', hold: '4–6 tjedana', needles: 'meke, tamnozelene, ne bodu', scent: 'blag', combo: true,
    short: 'Najprodavanije božićno drvce u Europi: guste, meke iglice koje se ne osipaju tjednima.',
    body: 'Nordijska jelka (Nordmann jela, lat. Abies nordmanniana) potječe s Kavkaza, a danas se za božićno tržište uzgaja na plantažama diljem Europe. Iglice su plosnate, sjajne i tamnozelene, s dva svijetla pruga s donje strane. Ne bodu, pa je odličan izbor za obitelji s malom djecom i kućnim ljubimcima. Grane su čvrste i razmaknute u etažama, pa lijepo nose i teže staklene ukrase. Uz redovito zalijevanje Nordmann ostaje svjež i do šest tjedana, zbog čega ga mnogi kupuju već početkom prosinca.',
    pros: ['iglice gotovo ne opadaju', 'mekane iglice, sigurne za djecu', 'simetričan, pun oblik', 'čvrste grane za teške ukrase'], cons: ['blaži miris od smreke', 'skuplji od smreke'] },
  { slug: 'smreka', name: 'Obična smreka', gen: 'obične smreke', latin: 'Picea abies', img: 'branch', offers: [{ size: null, label: '180–220 cm', price: 55 }], photo: '/img/katalog/bor-118.jpg', hold: '1–2 tjedna', needles: 'kratke, oštre', scent: 'jak, klasičan', combo: true,
    short: 'Klasično, povoljno božićno drvce s najjačim mirisom – idealno za kraće blagdansko razdoblje.',
    body: 'Obična smreka je drvce koje se u Hrvatskoj tradicionalno kitilo desetljećima. Ima kratke, oštre iglice i jak, prepoznatljiv miris. Najpovoljnija je od svih vrsta, ali u toplom stanu brže gubi iglice – zato je savjetujemo kupiti nekoliko dana prije Badnjaka i držati je dalje od radijatora. Za terase, dvorišta i hladnije prostore smreka je odličan izbor.',
    pros: ['najpovoljnija cijena', 'najjači božićni miris', 'tradicionalan izgled'], cons: ['iglice opadaju brže u toplom', 'iglice bodu'] },
  { slug: 'srebrna-smreka', name: 'Srebrna smreka', gen: 'srebrne smreke', latin: 'Picea pungens', img: 'silver', offers: [{ size: null, label: '180–220 cm', price: 75 }], photo: '/img/katalog/bor-029.jpg', hold: '3–4 tjedna', needles: 'tvrde, plavičaste, bodljikave', scent: 'blag, smolast', combo: true,
    short: 'Plavkasto-srebrna boja i čvrste grane: efektno drvce koje privlači poglede.',
    body: 'Srebrna ili bodljikava smreka potječe iz Sjeverne Amerike, a prepoznaje se po plavkasto-srebrnoj boji iglica. Grane su vrlo čvrste i drže i najteže ukrase. Iglice su tvrde i bodu, pa je bolje kititi u rukavicama. Odlično podnosi vanjske uvjete, pa je dobar izbor i za terase i dvorišta.',
    pros: ['upečatljiva plava boja', 'vrlo čvrste grane', 'dobra trajnost'], cons: ['bodljikave iglice'] },
  { slug: 'bor-u-tegli', name: 'Bor u tegli', gen: 'bora u tegli', latin: 'Picea / Abies u posudi', img: 'farm', offers: [{ size: null, label: 'Obična smreka u tegli', price: 55, photo: '/img/obicna-smreka.jpg' }, { size: null, label: 'Srebrna smreka u tegli', price: 65, photo: '/img/srebrna-smreka-u-tegli.jpg' }, { size: null, label: 'Nordijska jelka u tegli', price: 75, photo: '/img/nordmann-u-tegli.jpg' }], photo: '/img/nordmann-i-srebrna-u-tegli.jpg', hold: 'cijelu sezonu – živo stablo', needles: 'ovisno o vrsti', scent: 'prirodan', combo: true,
    short: 'Živo drvce s korijenom u posudi koje nakon blagdana možete posaditi u vrt.',
    body: 'Bor u tegli (obična smreka, srebrna smreka ili Nordijska jelka) uzgojen je u posudi i ima živ korijenov sustav. U stanu ga držite što kraće – idealno 7 do 10 dana – na najhladnijem mjestu i umjereno zalijevajte. Nakon blagdana postupno ga privikavajte na vanjsku temperaturu (nekoliko dana na balkonu ili u garaži), a zatim ga posadite u vrt kada tlo nije smrznuto. Tako božićno drvce ostaje s vama godinama.',
    pros: ['ekološki izbor', 'možete ga posaditi', 'bez otpada nakon blagdana'], cons: ['kraći boravak u toplom stanu', 'teži zbog zemlje'] },
];
export const TYPES = ALL_TYPES.filter(t => POTS || t.slug !== 'bor-u-tegli');

export const SIZES = [
  { slug: '150-200-cm', label: '150–200 cm', ceil: 'stropove od 2,4 m', use: 'većinu stanova u zgradama', stand: 'stalak za deblo do 12 cm', water: '1–1,5 l' },
  { slug: '200-250-cm', label: '200–250 cm', ceil: 'stropove od 2,8 m', use: 'kuće i stanove s visokim stropovima', stand: 'čvrsti stalak za deblo do 15 cm', water: '1,5–2 l' },
  { slug: '250-300-cm', label: '250–300 cm', ceil: 'stropove od 3,2 m', use: 'galerije, predvorja, urede i kuće s otvorenim stropom', stand: 'profesionalni stalak s vijcima', water: '2–3 l' },
];

// Akcija: −15 €, Nordijske jelke više od 2 m −25 € (smreke uvijek −15 €). Cijene u offers i u catalog.mjs ostaju redovne, a popust se računa ovdje. Za kraj akcije stavite SALE = false.
export const SALE = true;
export const saleOff = overTwoM => overTwoM ? 25 : 15;
export const onSale = (item, overTwoM) => SALE && !item.sold && item.price != null ? { ...item, was: item.price, price: item.price - saleOff(overTwoM) } : item;
for (const t of TYPES) t.offers = t.offers.map(o => onSale(o, o.size === '200-250-cm' || o.size === '250-300-cm'));

export const eur = p => p == null ? 'cijena na upit' : (Number.isInteger(p) ? String(p) : p.toFixed(2).replace('.', ',')) + ' €';
const priced = t => t.offers.filter(o => o.price != null);
export const low = t => Math.min(...priced(t).map(o => o.price));
export const high = t => Math.max(...priced(t).map(o => o.price));
export const offerName = (t, o) => t.slug === 'bor-u-tegli' ? o.label : o.size ? `${t.name} ${o.label}` : t.name;
export const fromPrice = t => (priced(t).length > 1 || priced(t).length < t.offers.length ? 'od ' : '') + eur(low(t));
export const priceText = t => t.offers.length === 1 ? eur(t.offers[0].price) : t.offers.map(o => `${o.label} ${eur(o.price)}`).join(', ');
export const hasPrice = o => o.price != null;
// Cijena za prikaz u HTML-u: prekrižena redovna, nova i iznos popusta
export const priceHtml = o => o.was ? `<s class="was">${eur(o.was)}</s> <span class="now">${eur(o.price)}</span> <span class="off">−${eur(o.was - o.price)}</span>` : eur(o.price);
