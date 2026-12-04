// Poslovni podaci: PROVJERITI I ZAMIJENITI prije punog lansiranja.
export const SITE = {
  domain: 'https://dostavaborova.com.hr',
  name: 'Dostava Borova Zagreb',
  shortName: 'Dostava Borova',
  phone: '+385 99 000 0000', // TODO: pravi broj
  phoneHref: '+385990000000',
  whatsapp: '385990000000', // TODO
  email: 'narudzbe@dostavaborova.com.hr', // TODO
  street: 'Dubrava', // TODO: adresa skladišta / prodajnog mjesta
  city: 'Zagreb',
  postal: '10040',
  lat: 45.8300,
  lng: 16.0570,
  season: 'od 1. prosinca do 24. prosinca',
  hours: 'Pon–ned 8:00–20:00',
  year: 2026,
};

// Zone dostave
export const ZONES = {
  1: { name: 'Zona 1 – istočni Zagreb', fee: 0, feeNote: 'besplatna dostava uz narudžbu iznad 50 €, inače 5 €', when: 'isti dan za narudžbe zaprimljene do 12 sati', window: '2-satni termin po izboru' },
  2: { name: 'Zona 2 – ostatak Zagreba', fee: 8, feeNote: '8 € (besplatno iznad 120 €)', when: 'sljedeći radni dan, a često i isti dan', window: '3-satni termin po izboru' },
  3: { name: 'Zona 3 – okolica Zagreba', fee: 15, feeNote: 'od 15 € ovisno o udaljenosti', when: 'u dogovoreni dan unutar 48 sati', window: 'dogovor telefonom' },
};
