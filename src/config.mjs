// Poslovni podaci: PROVJERITI I ZAMIJENITI prije punog lansiranja.
export const SITE = {
  domain: 'https://dostavaborova.com.hr',
  name: 'Dostava Borova Zagreb',
  shortName: 'Dostava Borova',
  phone: '+385 97 601 9558',
  phoneHref: '+385976019558',
  whatsapp: '385976019558',
  email: '',
  web3formsKey: '3cde3be0-2972-4b35-abd0-6f6df1edd3b1', // Web3Forms: narudžbe stižu na Nikolin Gmail (ključ nije tajan) // javni e-mail (prazno = ne prikazuje se); narudžbe idu na ORDER_EMAIL u Vercelu
  street: 'Sesvetska cesta 34', // prodajno mjesto
  city: 'Zagreb',
  postal: '10360',
  saleStart: '15. prosinca',
  season: 'od 15. prosinca do 24. prosinca',
  hours: 'svaki dan 8:00–22:00, 24.12. do 14:00',
  year: 2026,
  lastDelivery: 'Narudžbe za dostavu 23.12. primamo do 18 h. Na Badnjak (24.12.) ne dostavljamo.',
};

// Zone dostave
export const ZONES = {
  1: { name: 'Istočni Zagreb', fee: null, feeNote: '10 €, 15 € ili 20 €, ovisno o području – točnu cijenu javljamo pri potvrdi narudžbe', when: 'isti dan za narudžbe zaprimljene do 18 sati', window: '2-satni termin po izboru' },
  2: { name: 'Ostatak Zagreba', fee: null, feeNote: '10 €, 15 € ili 20 €, ovisno o području – točnu cijenu javljamo pri potvrdi narudžbe', when: 'sljedeći radni dan, a često i isti dan', window: '3-satni termin po izboru' },
};
