const U = (id, w = 1200) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`;
export const IMG = {
  hero: 'photo-1543258103-a62bdc069871',
  lights: 'photo-1612979168796-bcae1575b8c5',
  baubles: 'photo-1482517967863-00e15c9b44be',
  fireplace: 'photo-1640101128550-cfb12d3d1f43',
  carry: 'photo-1576182293996-48feaf268a3d',
  farm: 'photo-1638324781201-ef28ac131886',
  pick: 'photo-1638324786240-8fa4ceb1811f',
  warehouse: 'photo-1633863856058-d8d866c00df8',
  car: 'photo-1545321121-7b12a33ee3a1',
  carRed: 'photo-1638743264427-42b1399c0730',
  cone: 'photo-1511783111049-b4c32d7fa8fa',
  branch: 'photo-1668137445201-9f51384129cb',
  snowForest: 'photo-1601647362732-058f9781f05c',
  family: 'photo-1544070062-e5cc24370e72',
  silver: 'photo-1602521879046-b994fcd56190',
  redWhite: 'photo-1609024849543-ff59df361d08',
  closeLights: 'photo-1514377006585-6e7975371bd6',
  pines: 'photo-1607384439829-8b9972890c09',
};
export const img = (key, w) => U(IMG[key] || key, w);
export const CREDITS = [
  ['Zeleno božićno drvce', 'https://unsplash.com/photos/green-christmas-tree-5toRIWF2GUY'],
  ['Drvce s lampicama', 'https://unsplash.com/photos/green-christmas-tree-with-string-lights-Ym4my-Xj8EY'],
  ['Kuglice na drvcu', 'https://unsplash.com/photos/closeup-photo-of-baubles-on-christmas-tree-SUTfFCAHV_A'],
  ['Drvce uz kamin', 'https://unsplash.com/photos/a-decorated-christmas-tree-in-front-of-a-fireplace-3UQybRpwpso'],
  ['Nošenje bora', 'https://unsplash.com/s/photos/christmas-tree-farm'],
  ['Plantaža borova', 'https://unsplash.com/s/photos/christmas-tree-farm'],
  ['Vozilo s borom', 'https://unsplash.com/s/photos/christmas-tree-car'],
  ['Grana s češerom', 'https://unsplash.com/photos/closeup-photography-of-pine-tree-with-pinecone-Q1N9vX2Sp1g'],
];

// Vrste stabala u ponudi. offers: maloprodajne cijene (nabavna × 2,1).
export const TYPES = [
  { slug: 'nordmann-jelka', name: 'Nordmann jelka', gen: 'Nordmann jelke', latin: 'Abies nordmanniana', img: 'hero', offers: [{ size: '150-200-cm', label: '150–200 cm', price: 63 }, { size: '200-250-cm', label: '200–250 cm', price: 84 }, { size: '250-300-cm', label: '250–300 cm', price: 94.5 }], hold: '4–6 tjedana', needles: 'meke, tamnozelene, ne bodu', scent: 'blag', combo: true,
    short: 'Najprodavanije božićno drvce u Europi: guste, meke iglice koje se ne osipaju tjednima.',
    body: 'Nordmann jelka (kavkaska jela) potječe s Kavkaza, a danas se za božićno tržište uzgaja na plantažama diljem Europe. Iglice su plosnate, sjajne i tamnozelene, s dva svijetla pruga s donje strane. Ne bodu, pa je odličan izbor za obitelji s malom djecom i kućnim ljubimcima. Grane su čvrste i razmaknute u etažama, pa lijepo nose i teže staklene ukrase. Uz redovito zalijevanje Nordmann ostaje svjež i do šest tjedana, zbog čega ga mnogi kupuju već početkom prosinca.',
    pros: ['iglice gotovo ne opadaju', 'mekane iglice, sigurne za djecu', 'simetričan, pun oblik', 'čvrste grane za teške ukrase'], cons: ['blaži miris od smreke', 'skuplji od smreke'] },
  { slug: 'smreka', name: 'Obična smreka', gen: 'obične smreke', latin: 'Picea abies', img: 'snowForest', offers: [{ size: null, label: 'po komadu', price: 42 }], hold: '1–2 tjedna', needles: 'kratke, oštre', scent: 'jak, klasičan', combo: true,
    short: 'Klasično, povoljno božićno drvce s najjačim mirisom – idealno za kraće blagdansko razdoblje.',
    body: 'Obična smreka je drvce koje se u Hrvatskoj tradicionalno kitilo desetljećima. Ima kratke, oštre iglice i jak, prepoznatljiv miris. Najpovoljnija je od svih vrsta, ali u toplom stanu brže gubi iglice – zato je savjetujemo kupiti nekoliko dana prije Badnjaka i držati je dalje od radijatora. Za terase, dvorišta i hladnije prostore smreka je odličan izbor.',
    pros: ['najpovoljnija cijena', 'najjači božićni miris', 'tradicionalan izgled'], cons: ['iglice opadaju brže u toplom', 'iglice bodu'] },
  { slug: 'srebrna-smreka', name: 'Srebrna smreka', gen: 'srebrne smreke', latin: 'Picea pungens', img: 'silver', offers: [{ size: null, label: 'po komadu', price: 63 }], hold: '3–4 tjedna', needles: 'tvrde, plavičaste, bodljikave', scent: 'blag, smolast', combo: true,
    short: 'Plavkasto-srebrna boja i čvrste grane: efektno drvce koje privlači poglede.',
    body: 'Srebrna ili bodljikava smreka potječe iz Sjeverne Amerike, a prepoznaje se po plavkasto-srebrnoj boji iglica. Grane su vrlo čvrste i drže i najteže ukrase. Iglice su tvrde i bodu, pa je bolje kititi u rukavicama. Odlično podnosi vanjske uvjete, pa je česta u tegli za terase i dvorišta.',
    pros: ['upečatljiva plava boja', 'vrlo čvrste grane', 'dobra trajnost'], cons: ['bodljikave iglice'] },
  { slug: 'bor-u-tegli', name: 'Bor u tegli', gen: 'bora u tegli', latin: 'Picea / Abies u posudi', img: 'farm', offers: [{ size: null, label: 'Obična smreka u tegli', price: 42 }, { size: null, label: 'Srebrna smreka u tegli', price: 52.5 }, { size: null, label: 'Nordmann jela u tegli', price: 63 }], hold: 'cijelu sezonu – živo stablo', needles: 'ovisno o vrsti', scent: 'prirodan', combo: true,
    short: 'Živo drvce s korijenom u posudi koje nakon blagdana možete posaditi u vrt.',
    body: 'Bor u tegli (obična smreka, srebrna smreka ili Nordmann jela) uzgojen je u posudi i ima živ korijenov sustav. U stanu ga držite što kraće – idealno 7 do 10 dana – na najhladnijem mjestu i umjereno zalijevajte. Nakon blagdana postupno ga privikavajte na vanjsku temperaturu (nekoliko dana na balkonu ili u garaži), a zatim ga posadite u vrt kada tlo nije smrznuto. Tako božićno drvce ostaje s vama godinama.',
    pros: ['ekološki izbor', 'možete ga posaditi', 'bez otpada nakon blagdana'], cons: ['kraći boravak u toplom stanu', 'teži zbog zemlje'] },
];

export const SIZES = [
  { slug: '150-200-cm', label: '150–200 cm', ceil: 'stropove od 2,4 m', use: 'većinu stanova u zgradama', stand: 'stalak za deblo do 12 cm', water: '1–1,5 l' },
  { slug: '200-250-cm', label: '200–250 cm', ceil: 'stropove od 2,8 m', use: 'kuće i stanove s visokim stropovima', stand: 'čvrsti stalak za deblo do 15 cm', water: '1,5–2 l' },
  { slug: '250-300-cm', label: '250–300 cm', ceil: 'stropove od 3,2 m', use: 'galerije, predvorja, urede i kuće s otvorenim stropom', stand: 'profesionalni stalak s vijcima', water: '2–3 l' },
];

export const eur = p => (Number.isInteger(p) ? String(p) : p.toFixed(2).replace('.', ',')) + ' €';
export const low = t => Math.min(...t.offers.map(o => o.price));
export const high = t => Math.max(...t.offers.map(o => o.price));
export const offerName = (t, o) => t.slug === 'bor-u-tegli' ? o.label : o.size ? `${t.name} ${o.label}` : t.name;
export const fromPrice = t => (t.offers.length > 1 ? 'od ' : '') + eur(low(t));
export const priceText = t => t.offers.length === 1 ? eur(t.offers[0].price) : t.offers.map(o => `${o.label} ${eur(o.price)}`).join(', ');
