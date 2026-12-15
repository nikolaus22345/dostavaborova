import fs from 'node:fs';
import path from 'node:path';
import { SITE, ZONES } from './config.mjs';
import { DISTRICTS, LOCATIONS, loc } from './places.mjs';
import { TYPES, SIZES, img, CREDITS, eur, low, high, offerName, fromPrice, priceText } from './trees.mjs';
import { CATALOG } from './catalog.mjs';
import { GUIDES } from './guides.mjs';

const OUT = path.resolve(process.argv[2] || 'dist');
fs.rmSync(OUT, { recursive: true, force: true });
const pages = [];
const D = Object.fromEntries(DISTRICTS.map(d => [d.slug, d]));
const T = Object.fromEntries(TYPES.map(t => [t.slug, t]));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const pick = (arr, seed, n = 1) => { const out = []; const a = [...arr]; let h = seed; while (out.length < n && a.length) { h = (h * 1103515245 + 12345) >>> 0; out.push(a.splice(h % a.length, 1)[0]); } return n === 1 ? out[0] : out; };
const minPrice = Math.min(...TYPES.map(low)), maxPrice = Math.max(...TYPES.map(high));
const COMBO_TYPES = [...TYPES.filter(t => t.combo).map(t => t.slug), 'odvoz-bora'];
const COMBO_DISTRICTS = new Set(['gornja-dubrava', 'donja-dubrava', 'sesvete', 'pescenica-zitnjak', 'maksimir', 'trnje', 'novi-zagreb-istok', 'novi-zagreb-zapad', 'donji-grad', 'gornji-grad-medvescak', 'podsljeme']);
const clip = (s, n) => s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…';

const ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#14532d"/><polygon fill="#86efac" points="32,11 19,27 26,27 15,41 23,41 12,54 52,54 41,41 49,41 38,27 45,27"/><rect x="29" y="54" width="6" height="5" fill="#a16207"/><polygon fill="#fbbf24" points="32,4 34.4,9.2 40,9.6 35.7,13.2 37,18.6 32,15.6 27,18.6 28.3,13.2 24,9.6 29.6,9.2"/><circle cx="27" cy="36" r="2" fill="#dc2626"/><circle cx="37" cy="46" r="2" fill="#dc2626"/><circle cx="35" cy="24" r="1.8" fill="#dc2626"/></svg>`;
const CSS = `.two>*,.grid>*{min-width:0}:root{--g:#14532d;--g2:#166534;--r:#b91c1c;--bg:#fbfaf7;--t:#1f2937;--m:#6b7280;--c:#fff;--b:#e5e7eb}
*{box-sizing:border-box}body{margin:0;font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--t);background:var(--bg)}
a{color:var(--g2)}img{max-width:100%;height:auto;display:block}
.w{max-width:1120px;margin:0 auto;padding:0 18px}html,body{overflow-x:hidden}p,li,td,h1,h2,h3{overflow-wrap:break-word}
.top{background:var(--r);color:#fff;text-align:center;font-size:14px;padding:6px 10px}
header{background:#fff;border-bottom:1px solid var(--b);position:sticky;top:0;z-index:9}
.nav{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:64px}
.logo{display:flex;align-items:center;gap:10px;font-weight:800;font-size:20px;color:var(--g);text-decoration:none;line-height:1.05}.logo svg{width:42px;height:42px;flex:none}.logo b{color:var(--r)}.logo small{display:block;font-size:11px;font-weight:600;color:var(--m);letter-spacing:.04em;text-transform:uppercase}
.info{background:#fff7ed;border:2px solid #fdba74;border-radius:12px;padding:14px 18px;margin:14px 0 4px;font-size:16px}.info strong{color:#9a3412}
.hsel{width:100%;padding:9px;border:1px solid #cbd5e1;border-radius:8px;font-size:16px;margin:4px 0 10px;background:#fff}
.nav ul{display:flex;gap:18px;list-style:none;margin:0;padding:0}.nav ul a{text-decoration:none;color:var(--t);font-weight:500}
#mt{display:none}.mtb{display:none;cursor:pointer;font-size:26px;line-height:1;padding:6px 10px;border:1px solid var(--b);border-radius:8px;user-select:none}
.tw{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:0 0 12px}.tw table{min-width:520px}
@media(max-width:959px){.nav{flex-wrap:wrap;min-height:56px;padding-top:6px;padding-bottom:6px}.mtb{display:block;order:2}.nav .btn{order:1;margin-left:auto;padding:9px 14px;font-size:15px}
.nav ul{order:3;display:none;flex-direction:column;gap:0;width:100%;padding:6px 0 10px}.nav ul li{border-top:1px solid var(--b)}.nav ul a{display:block;padding:12px 4px;font-size:17px}#mt:checked~ul{display:flex}}
@media(max-width:600px){.logo{font-size:18px}.top{font-size:13px}.hero .w{padding:44px 18px 40px}.hero p{font-size:17px}.hero .btn{display:block;text-align:center;margin:0 0 10px}
section{padding:28px 0}h2{font-size:23px}.box{padding:16px}.grid{grid-template-columns:1fr 1fr;gap:12px}.card .p{padding:12px}.price{font-size:18px}
td,th{padding:6px 8px;font-size:15px}.cols{columns:1}footer{padding:28px 0}.sticky{left:12px;right:12px;text-align:center;bottom:10px}body{padding-bottom:64px}}
@media(max-width:380px){.grid{grid-template-columns:1fr}}
@media(min-width:860px){body{padding-bottom:0}}
.btn{display:inline-block;background:var(--r);color:#fff!important;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:700;border:0;cursor:pointer;font-size:16px}
.btn.g{background:var(--g)}.btn.o{background:#fff;color:var(--g)!important;border:2px solid var(--g)}
.hero{position:relative;color:#fff;background:#0b2a17}
.hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.55}
.hero .w{position:relative;padding:72px 18px 64px}.hero h1{font-size:clamp(28px,5vw,48px);line-height:1.15;margin:0 0 12px;max-width:760px}
.hero p{font-size:19px;max-width:640px;margin:0 0 22px}
.bc{font-size:14px;color:var(--m);padding:12px 18px}.bc a{color:var(--m)}
section{padding:40px 0}h2{font-size:28px;line-height:1.25;color:var(--g);margin:0 0 14px}h3{margin:0 0 6px}
.grid{display:grid;gap:18px;grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}
.card{background:var(--c);border:1px solid var(--b);border-radius:12px;overflow:hidden}.card .p{padding:16px}
.card img{aspect-ratio:4/3;object-fit:cover;width:100%}.price{font-weight:800;color:var(--r);font-size:20px}
.steps{counter-reset:s;display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}
.steps div{background:#fff;border-radius:12px;padding:18px;border:1px solid var(--b)}.steps div:before{counter-increment:s;content:counter(s);display:inline-block;background:var(--g);color:#fff;width:32px;height:32px;border-radius:50%;text-align:center;line-height:32px;font-weight:700;margin-bottom:8px}
.two{display:grid;gap:28px;grid-template-columns:1fr}@media(min-width:860px){.two{grid-template-columns:3fr 2fr}}
.box{background:#fff;border:1px solid var(--b);border-radius:12px;padding:20px}
.pill{display:inline-block;background:#ecfdf5;color:var(--g);border-radius:99px;padding:4px 12px;margin:0 6px 8px 0;font-size:14px;text-decoration:none}
table{border-collapse:collapse;width:100%;background:#fff}td,th{border:1px solid var(--b);padding:8px 10px;text-align:left}th{background:#f0fdf4}
details{background:#fff;border:1px solid var(--b);border-radius:10px;padding:12px 16px;margin-bottom:10px}summary{font-weight:600;cursor:pointer}
form label{display:block;font-weight:600;margin:10px 0 4px}form input,form select,form textarea{width:100%;font-size:16px;padding:10px;border:1px solid #cbd5e1;border-radius:8px;font:inherit}
.cols{columns:2 220px;margin:0;padding-left:18px}
footer{background:#0b2a17;color:#d1fae5;padding:36px 0;font-size:15px;margin-top:40px}footer a{color:#d1fae5}
.fgrid{display:grid;gap:22px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}
.sticky{position:fixed;bottom:12px;right:12px;z-index:20}@media(min-width:860px){.sticky{display:none}}
.note{font-size:14px;color:var(--m)}
.tc img{aspect-ratio:4/5;object-fit:cover;object-position:center 70%;width:100%}.tp{width:100%;max-width:380px;border-radius:12px;margin:0 0 14px}
.kg{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}.kc{position:relative}.kc img{aspect-ratio:2/3;object-fit:cover;width:100%;background:#0b2a17}.kc .p{padding:12px 14px}.kc h3{margin:0 0 2px;font-size:17px}.kc .meta{color:var(--m);font-size:14px;margin:0 0 6px}.kc .price{margin:0 0 10px}.kc .btn{display:block;text-align:center}.kb{position:absolute;top:10px;left:10px;background:#fff;color:var(--g);font-weight:800;font-size:13px;border-radius:99px;padding:4px 10px;box-shadow:0 2px 6px rgba(0,0,0,.2)}.ks{position:absolute;top:10px;right:10px;background:#16a34a;color:#fff;font-weight:700;font-size:13px;border-radius:99px;padding:4px 10px}.kc.sold img{filter:grayscale(.85) brightness(.85)}.kc.sold .ks{background:var(--r)}.kc.sold .price{text-decoration:line-through;color:var(--m)}.kf{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 16px}.kf button{border:1px solid var(--g);background:#fff;color:var(--g);border-radius:99px;padding:8px 14px;font:inherit;font-weight:600;cursor:pointer}.kf button.on{background:var(--g);color:#fff}@media(max-width:600px){.kb,.ks{font-size:11px;padding:3px 7px;top:6px}.kb{left:6px}.ks{right:6px}.kc .btn{padding:10px 4px;font-size:14px}.kg{grid-template-columns:1fr 1fr;gap:10px}.kc h3{font-size:15px}.kc .p{padding:10px}}
.map{width:100%;height:340px;border:0;border-radius:12px}
.hph{font-weight:700;color:var(--g);text-decoration:none;white-space:nowrap}@media(max-width:1100px){.hph{display:none}}
.sbar{position:fixed;left:12px;right:86px;bottom:12px;display:flex;gap:8px;z-index:20}.sbar .btn{flex:1;text-align:center;padding:13px 6px;box-shadow:0 4px 14px rgba(0,0,0,.2)}@media(min-width:860px){.sbar{display:none}}
dialog#nd{border:0;border-radius:14px;padding:0;width:min(520px,94vw);max-height:92vh;overflow:auto}dialog#nd::backdrop{background:rgba(0,0,0,.55)}dialog#nd .order{border:0;margin:0}dialog#nd>.note{padding:0 20px 16px;margin:0}.ndx{position:sticky;top:0;float:right;margin:8px;background:#fff;border:1px solid var(--b);border-radius:50%;width:40px;height:40px;font-size:24px;cursor:pointer;z-index:2}
.wa{position:fixed;right:16px;bottom:16px;z-index:30;width:58px;height:58px;border-radius:50%;background:#25d366;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(0,0,0,.25)}.wa:hover{transform:scale(1.06)}
`;

const JS = `document.addEventListener('click',function(e){var b=e.target.closest('.kf button');if(!b)return;var v=b.dataset.f;b.parentNode.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});document.querySelectorAll('.kc').forEach(function(c){c.style.display=(v==='sve'||c.dataset.cat===v)?'':'none'})});document.addEventListener('click',function(e){var t=e.target.closest('a[href^="tel:"]');if(t){try{gtag('event','phone_call_click',{link_url:t.href,page_path:location.pathname});dataLayer.push({event:'phone_call_click'})}catch(x){}}});document.addEventListener('change',function(e){if(e.target.matches('.hsel')){var c=e.target.closest('.card'),o=e.target.selectedOptions[0];c.querySelector('[data-p]').textContent=e.target.value;var b=c.querySelector('[data-o]');if(b)b.dataset.o=o.dataset.n;if(o.dataset.img){var im=c.querySelector('img');if(im)im.src=o.dataset.img}}});document.addEventListener('click',function(e){var a=e.target.closest('a[href="/narudzba"]'),d=document.getElementById('nd');if(e.target.closest('.ndx')){d.close();return}if(!a||!d||!d.showModal)return;e.preventDefault();if(a.dataset.o){var s=d.querySelector('select[name=Drvce]');var f=0;for(var i=0;i<s.options.length;i++){if(s.options[i].text===a.dataset.o){s.selectedIndex=i;f=1}}if(!f){var op=new Option(a.dataset.o);s.insertBefore(op,s.firstChild);s.selectedIndex=0}}d.showModal();setTimeout(function(){d.querySelector('input[name=Adresa]').focus()},50)});document.addEventListener('click',function(e){if(e.target.id==='nd')e.target.close()});document.addEventListener('submit',function(e){var f=e.target;if(!f.matches('.order'))return;e.preventDefault();var d={};new FormData(f).forEach(function(v,k){d[k]=v});d.Stranica=location.pathname;var b=f.querySelector('button'),st=f.querySelector('.st');b.disabled=true;b.textContent='Šaljem…';var p={access_key:'${SITE.web3formsKey}',subject:'Nova narudžba bora – '+(d.Drvce||''),from_name:'Dostava Borova web',botcheck:d.web||''};for(var k in d){if(k!=='web'&&d[k])p[k]=d[k]}fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(p)}).then(function(r){return r.json()}).then(function(j){if(j.success){try{gtag('event','generate_lead',{currency:'EUR',form_id:f.id||'nd',tree:d.Drvce||''});dataLayer.push({event:'generate_lead',tree:d.Drvce||''})}catch(x){}f.innerHTML='<h3>Hvala, narudžba je poslana! 🎄</h3><p>Javit ćemo vam se uskoro radi potvrde termina. Za hitne upite nazovite <a href=\"tel:${SITE.phoneHref}\">${SITE.phone}</a>.</p>'}else{throw 0}}).catch(function(){b.disabled=false;b.textContent='Pošalji narudžbu';st.innerHTML='Slanje nije uspjelo, pokušajte ponovno ili nas nazovite na <a href=\"tel:${SITE.phoneHref}\">${SITE.phone}</a> ili pišite na <a href=\"https://wa.me/${SITE.whatsapp}\">WhatsApp</a>.'})});`;

function pic(key, alt, w = 800, h = 600, eager = false) {
  return `<img src="${img(key, w)}" srcset="${img(key, 480)} 480w, ${img(key, w)} ${w}w" sizes="(max-width:600px) 100vw, ${w}px" width="${w}" height="${h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
}

function orgSchema() {
  return {
    '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': SITE.domain + '/#business', name: SITE.name, url: SITE.domain + '/',
    telephone: SITE.phone, ...(SITE.email ? { email: SITE.email } : {}), image: img('hero', 1200), priceRange: '€€',
    address: { '@type': 'PostalAddress', streetAddress: SITE.street, addressLocality: SITE.city, postalCode: SITE.postal, addressCountry: 'HR' },
    hasMap: MAPS,
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '08:00', closes: '22:00', validFrom: `${SITE.year}-12-15`, validThrough: `${SITE.year}-12-23` }, { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Thursday', opens: '08:00', closes: '14:00', validFrom: `${SITE.year}-12-24`, validThrough: `${SITE.year}-12-24` }],
    areaServed: DISTRICTS.map(d => ({ '@type': 'Place', name: d.name })),
  };
}

const MAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(SITE.street + ', Zagreb');
const INFO = `<div class="info">📍 <strong>Prodajno mjesto:</strong> <a href="${MAPS}" rel="nofollow noopener" target="_blank">${SITE.street}, Zagreb (Sesvete)</a> · <strong>Prodaja kreće ${SITE.saleStart}.</strong> · 🕗 Radno vrijeme: <strong>${SITE.hours}</strong> · 🚚 Dostava je moguća <strong>samo na području Grada Zagreba</strong>. Drvce možete preuzeti i sami na prodajnom mjestu.</div>`;

function layout({ url, title, desc, h1, lead, heroImg = 'hero', crumbs = [], body, schema = [], faq = [] }) {
  if (title.length > 60) title = clip(title, 60);
  desc = clip(desc, 158);
  const canon = SITE.domain + (url === '/' ? '/' : url);
  const ld = [orgSchema(), ...schema];
  if (crumbs.length) ld.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Početna', item: SITE.domain + '/' }, ...crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 2, name: c[0], item: SITE.domain + c[1] }))] });
  if (faq.length) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) });
  const bc = crumbs.length ? `<nav class="bc w" aria-label="breadcrumb"><a href="/">Početna</a> › ${crumbs.map((c, i) => i === crumbs.length - 1 ? esc(c[0]) : `<a href="${c[1]}">${esc(c[0])}</a>`).join(' › ')}</nav>` : '';
  const faqHtml = faq.length ? `<section><div class="w"><h2>Česta pitanja</h2>${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join('')}</div></section>` : '';
  const html = `<!doctype html><html lang="hr"><head><script async src="https://www.googletagmanager.com/gtm.js?id=GTM-5NZ4ZCHX"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});</script><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${canon}">
<meta name="robots" content="index,follow,max-image-preview:large"><meta name="theme-color" content="#14532d">
<meta property="og:type" content="website"><meta property="og:locale" content="hr_HR"><meta property="og:site_name" content="${SITE.name}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canon}"><meta property="og:image" content="${img(heroImg, 1200)}">
<meta name="twitter:card" content="summary_large_image"><link rel="preconnect" href="https://images.pexels.com"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon-48.png" sizes="48x48" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest"><meta name="theme-color" content="#14532d">
<style>${CSS}</style><script type="application/ld+json">${JSON.stringify(ld.length === 1 ? ld[0] : ld)}</script></head><body>
<div class="top">🎄 Prodaja kreće ${SITE.saleStart} · prodajno mjesto ${SITE.street}, Zagreb · dostava samo na području Grada Zagreba</div>
<header><div class="w nav"><a class="logo" href="/" aria-label="Dostava Borova Zagreb – početna">${ICON}<span>Dostava<b>Borova</b><small>Zagreb · Sesvetska c. 34</small></span></a><input type="checkbox" id="mt" aria-hidden="true"><label class="mtb" for="mt" aria-label="Izbornik">☰</label><ul><li><a href="/katalog"><strong>Katalog borova</strong></a></li><li><a href="/vrste">Vrste</a></li><li><a href="/cijene">Cijene</a></li><li><a href="/dostava-borova">Dostava</a></li><li><a href="/kontakt">Kontakt</a></li></ul><a class="hph" href="tel:${SITE.phoneHref}">📞 ${SITE.phone}</a><a class="btn" href="/narudzba">Naruči bor</a></div></header>
<main><div class="hero">${pic(heroImg, h1, 1600, 900, true)}<div class="w"><h1>${esc(h1)}</h1>${lead ? `<p>${lead}</p>` : ''}<a class="btn" href="/narudzba">Naruči dostavu</a> <a class="btn o" href="tel:${SITE.phoneHref}">Nazovi ${SITE.phone}</a></div></div>
${bc}<div class="w">${INFO}</div>${body}${faqHtml}</main>
<footer><div class="w fgrid"><div><strong>${SITE.name}</strong><p>Dostava svježih božićnih drvaca na kućnu adresu u Zagrebu, s naglaskom na istočni dio grada.</p><p>📞 <a href="tel:${SITE.phoneHref}">${SITE.phone}</a>${SITE.email ? `<br>✉️ <a href="mailto:${SITE.email}">${SITE.email}</a>` : `<br>💬 <a href="https://wa.me/${SITE.whatsapp}">WhatsApp</a>`}<br>${SITE.hours}</p></div>
<div><strong>Vrste</strong><ul>${TYPES.map(t => `<li><a href="/vrste/${t.slug}">${t.name}</a></li>`).join('')}</ul></div>
<div><strong>Gradske četvrti</strong><ul>${DISTRICTS.map(d => `<li><a href="/gradske-cetvrti/${d.slug}">${d.name}</a></li>`).join('')}</ul></div>
<div><strong>Informacije</strong><ul><li><a href="/cijene">Cijene i dostava</a></li><li><a href="/bor-u-tegli">Bor u tegli</a></li><li><a href="/odvoz-borova">Odvoz bora</a></li><li><a href="/za-tvrtke">Za tvrtke</a></li><li><a href="/cesta-pitanja">Česta pitanja</a></li><li><a href="/o-nama">O nama</a></li><li><a href="/pravila-privatnosti">Privatnost</a></li><li><a href="/zasluge-za-fotografije">Fotografije</a></li></ul></div></div>
<div class="w note" style="margin-top:20px;color:#a7f3d0">© ${SITE.year} ${SITE.name}</div></footer>
<div class="sbar"><a class="btn g" href="tel:${SITE.phoneHref}">📞 Nazovi</a><a class="btn" href="/narudzba">🎄 Naruči</a></div><dialog id="nd" aria-label="Narudžba"><button type="button" class="ndx" aria-label="Zatvori">×</button>${orderForm('', '', 'm')}<p class="note">Radije razgovarate? <a href="tel:${SITE.phoneHref}">📞 ${SITE.phone}</a> · <a href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></p></dialog><a class="wa" href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener" aria-label="Pišite nam na WhatsApp"><svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path fill="#fff" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.7c-2 0-3.9-.5-5.6-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.7 10.7 0 1 1 16 26.7zm5.9-8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.8 8.8 0 0 1-4.4-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.3 1.4 3.5c.2.2 2.4 3.7 5.9 5.2 2.2.9 3 1 4.1.8.7-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5l-.6-.3z"/></svg></a><script>${JS}</script></body></html>`;
  write(url, html);
  pages.push(url);
}

function write(url, html) {
  const file = url === '/' ? path.join(OUT, 'index.html') : path.join(OUT, url.slice(1), 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

const priceTable = (types = TYPES) => `<div class="tw"><table><thead><tr><th>Drvce</th><th>Visina / izvedba</th><th>Cijena</th></tr></thead><tbody>${types.flatMap(t => t.offers.map(o => `<tr><td><a href="/vrste/${t.slug}">${t.slug === 'bor-u-tegli' ? o.label : t.name}</a></td><td>${o.size ? `<a href="/vrste/${t.slug}/${o.size}">${o.label}</a>` : t.slug === 'bor-u-tegli' ? '100–180 cm, živo drvce s korijenom' : o.label}</td><td><strong>${eur(o.price)}</strong></td></tr>`)).join('')}</tbody></table></div><p class="note">Cijene s PDV-om za sezonu ${SITE.year}. Dostava se naplaćuje prema zoni.</p>`;

function orderForm(prefLoc = '', prefType = '', idp = 'f') {
  return `<form class="order box"${idp === 'f' ? ' id="narudzba"' : ''}><h3>Brza narudžba</h3>
<label for="${idp}1">Drvce</label><select id="${idp}1" name="Drvce"><optgroup label="Borovi iz kataloga">${kAvail.map(k => `<option>${kLabel(k)}</option>`).join('')}</optgroup><optgroup label="Ili odaberite vrstu">${TYPES.map(t => t.offers.map((o, i) => `<option${t.slug === prefType && i === 0 ? ' selected' : ''}>${offerName(t, o)} – ${eur(o.price)}</option>`).join('')).join('')}</optgroup></select>
<label for="${idp}3">Kvart / adresa</label><input id="${idp}3" name="Adresa" required value="${esc(prefLoc)}" placeholder="Ulica i kućni broj, kvart">
<label for="${idp}4">Željeni datum dostave</label><input id="${idp}4" name="Datum" type="date">
<label for="${idp}5">Ime i telefon</label><input id="${idp}5" name="Ime i telefon" required placeholder="Ime, broj mobitela" autocomplete="tel">
<label for="${idp}6">Dodaci</label><select id="${idp}6" name="Dodaci"><option value="">bez dodataka</option><option>stalak</option><option>stalak + postavljanje</option><option>odvoz nakon blagdana</option><option>stalak + odvoz</option></select>
<label for="${idp}7">Napomena</label><textarea id="${idp}7" name="Napomena" rows="2" placeholder="Kat, lift, željeno vrijeme…"></textarea>
<input type="text" name="web" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
<p><button class="btn" type="submit">Pošalji narudžbu</button></p><p class="st note" role="status"></p><p class="note">Plaćanje gotovinom pri dostavi. Potvrdu termina šaljemo u roku od sat vremena.</p></form>`;
}

const kLabel = k => `Bor ${k.code} – ${k.name}${k.height ? ` ${k.height} cm` : ''} – ${eur(k.price)}`;
const KCATS = [['sve', 'Svi borovi'], ['nordijska', 'Nordijska jelka'], ['smreka', 'Obična smreka'], ['srebrna', 'Srebrna smreka'], ['tegla', 'U tegli']];
const kCard = k => `<div class="card kc${k.sold ? ' sold' : ''}" data-cat="${k.cat}"><span class="kb">Bor ${k.code}</span><span class="ks">${k.sold ? 'Prodano' : 'Dostupno'}</span><img src="/img/katalog/bor-${k.code}.jpg" alt="${esc(k.name)}${k.height ? ` ${k.height} cm` : ''} – bor ${k.code}, fotografija s prodajnog mjesta Sesvetska cesta 34" width="500" height="750" loading="lazy" decoding="async"><div class="p"><h3>${k.name}</h3><p class="meta">${k.height ? `Visina ${k.height} cm` : 'Visina na upit'}</p><p class="price">${eur(k.price)}</p>${k.sold ? '<p class="note">Ovaj bor je prodan.</p>' : `<a class="btn" href="/narudzba" data-o="${esc(kLabel(k))}">Naruči ovaj bor</a>`}</div></div>`;
const kAvail = CATALOG.filter(k => !k.sold), kSold = CATALOG.filter(k => k.sold);
const catalogGrid = (filters = true, list = [...kAvail, ...kSold]) => `${filters ? `<div class="kf" role="group" aria-label="Filtriraj katalog">${KCATS.map(([v, l], i) => `<button type="button" data-f="${v}"${i ? '' : ' class="on"'}>${l}</button>`).join('')}</div>` : ''}<div class="kg">${list.map(kCard).join('')}</div>`;
const howItWorks = `<section><div class="w"><h2>Kako funkcionira dostava</h2><div class="steps"><div><h3>Odaberite drvce</h3><p>Vrsta i visina – ili nam samo recite visinu stropa.</p></div><div><h3>Odaberite termin</h3><p>Dostava u terminu koji vama odgovara, i vikendom.</p></div><div><h3>Unosimo do stana</h3><p>Svježi rez, mreža i unos do vrata, bez doplate do 4. kata.</p></div><div><h3>Odvoz nakon blagdana</h3><p>Po želji odnesemo drvce kad blagdani prođu.</p></div></div></div></section>`;

const potCard = (t, o, locSlug) => `<div class="card tc"><img src="${o.photo || t.photo}" alt="${esc(o.label)} – naše drvce s prodajnog mjesta u Sesvetama" width="476" height="636" loading="lazy" decoding="async"><div class="p"><h3><a href="${locSlug && t.combo ? `/dostava-borova/${locSlug}/${t.slug}` : `/vrste/${t.slug}`}">${o.label}</a></h3><p class="price">${eur(o.price)}</p><p>${t.short}</p><a class="btn" href="/narudzba" data-o="${esc(offerName(t, o))} – ${eur(o.price)}">Naruči</a></div></div>`;
const typeCards = (list = TYPES, locSlug = null) => `<div class="grid">${list.map(t => { const first = t.offers.find(o => o.price != null); const ph = first.photo || t.photo; return `<div class="card tc">${ph ? `<img src="${ph}" alt="${esc(t.name)} – naše drvce s prodajnog mjesta u Sesvetama" width="476" height="636" loading="lazy" decoding="async">` : pic(t.img, t.name + ' – ' + t.latin, 480, 360)}<div class="p"><h3><a href="${locSlug && t.combo ? `/dostava-borova/${locSlug}/${t.slug}` : `/vrste/${t.slug}`}">${t.name}</a></h3><p class="price" data-p>${eur(first.price)}</p>${t.offers.length > 1 ? `<select class="hsel" aria-label="${t.slug === 'bor-u-tegli' ? 'Odaberite drvce' : 'Odaberite visinu'}">${t.offers.map(o => `<option value="${eur(o.price)}" data-n="${esc(offerName(t, o))} – ${eur(o.price)}"${o.photo ? ` data-img="${o.photo}"` : ''}>${o.label} – ${eur(o.price)}</option>`).join('')}</select>` : `<p class="note">${t.offers[0].label}</p>`}<p>${t.short}</p><a class="btn" href="/narudzba" data-o="${esc(offerName(t, first))} – ${eur(first.price)}">Naruči</a></div></div>`; }).join('')}</div>`;
const tphoto = t => t.photo ? `<img class="tp" src="${t.photo}" alt="${esc(t.name)} – fotografija s našeg prodajnog mjesta" width="476" height="636" loading="lazy" decoding="async">` : '';
const MAPSECT = `<section><div class="w"><h2>Prodajno mjesto: ${SITE.street}, Zagreb</h2><div class="two"><div><iframe class="map" src="https://www.google.com/maps?q=${encodeURIComponent(SITE.street + ', 10360 Sesvete, Zagreb')}&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Karta: ${SITE.street}, Zagreb" allowfullscreen></iframe></div><div class="box"><p>📍 <strong>${SITE.street}, ${SITE.postal} Zagreb (Sesvete)</strong></p><p>🗓 Prodaja kreće ${SITE.saleStart}.<br>🕗 ${SITE.hours}</p><p>🚚 Dostava na području Grada Zagreba ili sami preuzmite drvce na prodajnom mjestu.</p><p><a class="btn" href="tel:${SITE.phoneHref}">📞 Nazovi ${SITE.phone}</a></p><p><a class="btn g" href="/narudzba">🎄 Naruči online</a> <a class="btn o" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(SITE.street + ', Zagreb')}" target="_blank" rel="noopener">Upute za dolazak</a></p></div></div></div></section>`;

// ---------- Početna ----------
const eastDistricts = DISTRICTS.filter(d => d.zone === 1);
layout({
  url: '/', title: 'Dostava borova Zagreb – božićna drvca na kućnu adresu',
  desc: `Svježa božićna drvca s dostavom na adresu u Zagrebu: Nordijska jelka, obična i srebrna smreka te bor u tegli. Istočni Zagreb (Dubrava, Sesvete, Peščenica, Maksimir) isti dan. Od ${minPrice} €.`,
  h1: 'Dostava borova u Zagrebu – svježe božićno drvce do vaših vrata',
  lead: 'Nordijske jelke, obične i srebrne smreke te borovi u tegli – dostavljeni i uneseni u stan bilo gdje u Gradu Zagrebu.',
  body: `<section><div class="w"><h2>Katalog borova – odaberite svoje drvce</h2><p>Svaki bor je slikan na našem prodajnom mjestu na Sesvetskoj cesti 34 i ima svoj broj, visinu i cijenu. Odaberite bor, kliknite „Naruči ovaj bor” i dostavljamo ga na vašu adresu u Zagrebu. Trenutno dostupno: <strong>${kAvail.length} borova</strong>.</p>${catalogGrid(true, kAvail)}<p style="margin-top:18px"><a class="btn g" href="/katalog">Cijeli katalog (i prodani borovi) →</a></p></div></section>
${howItWorks}
<section><div class="w"><h2>Vrste i cijene ${SITE.year}.</h2>${priceTable(TYPES.slice(0, 6))}<p class="note">Dostavljamo po cijelom Gradu Zagrebu, a najbrže u istočni Zagreb: Dubravu, Sesvete, Peščenicu i Maksimir. <a href="/dostava-borova">Sva područja dostave →</a></p></div></section>
${MAPSECT}`,
  faq: [
    ['Koliko košta dostava bora u Zagrebu?', `U istočnom Zagrebu (Dubrava, Sesvete, Peščenica – Žitnjak, Maksimir) dostava je ${ZONES[1].feeNote}. Za ostatak Zagreba dostava je ${ZONES[2].feeNote}. Dostavljamo samo na području Grada Zagreba.`],
    ['Gdje je prodajno mjesto i kada počinje prodaja?', `Prodajno mjesto je na adresi ${SITE.street} u Zagrebu (Sesvete). Prodaja kreće ${SITE.saleStart}.`],
    ['Mogu li dobiti bor isti dan?', 'Da – u istočnom Zagrebu za narudžbe zaprimljene do 12 sati, a u ostatku grada najčešće također, ovisno o rasporedu ruta.'],
    ['Unosite li bor u stan?', 'Da, drvce unosimo do vrata stana. Do 4. kata bez lifta unos je bez doplate.'],
    ['Koje drvce najdulje traje?', 'Nordijska jelka uz redovito zalijevanje drži iglice 4 do 6 tjedana.'],
    ['Kako mogu platiti?', 'Gotovinom pri dostavi, a tvrtke i virmanski uz račun R1.'],
  ],
});

// ---------- Katalog ----------
layout({
  url: '/katalog', title: `Katalog borova ${SITE.year} – slike, visine i cijene`,
  desc: `Katalog božićnih drvaca s pravim fotografijama: ${kAvail.length} dostupnih borova (nordijska jelka, obična i srebrna smreka, borovi u tegli) s visinom i cijenom. Dostava u Zagrebu.`,
  h1: 'Katalog borova', lead: `Svaki bor slikan je na našem prodajnom mjestu i ima svoj broj. Dostupno: ${kAvail.length}, prodano: ${kSold.length}.`,
  crumbs: [['Katalog borova', '/katalog']],
  body: `<section><div class="w">${catalogGrid(true)}<p class="note" style="margin-top:16px">Katalog ažuriramo svakodnevno. Ne vidite odgovarajuću visinu? Nazovite <a href="tel:${SITE.phoneHref}">${SITE.phone}</a> – na prodajnom mjestu imamo i borove koji još nisu slikani.</p></div></section>${MAPSECT}`,
  schema: [{ '@context': 'https://schema.org', '@type': 'ItemList', name: 'Katalog borova', itemListElement: kAvail.map((k, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Product', name: `${k.name}${k.height ? ` ${k.height} cm` : ''} (bor ${k.code})`, image: `${SITE.domain}/img/katalog/bor-${k.code}.jpg`, offers: { '@type': 'Offer', price: k.price, priceCurrency: 'EUR', availability: 'https://schema.org/InStock' } } })) }],
});

// ---------- Hub: dostava borova ----------
layout({
  url: '/dostava-borova', title: 'Područja dostave borova – svi kvartovi Zagreba',
  desc: `Popis svih ${LOCATIONS.length} kvartova i naselja u Gradu Zagrebu u koje dostavljamo božićna drvca. Istočni Zagreb isti dan, ostatak grada sljedeći dan.`,
  h1: 'Područja dostave božićnih drvaca', lead: 'Odaberite svoj kvart i provjerite termin i cijenu dostave.',
  crumbs: [['Područja dostave', '/dostava-borova']],
  body: `<section><div class="w">${DISTRICTS.map(d => `<h2><a href="/gradske-cetvrti/${d.slug}">${d.name}</a> <small class="note">${ZONES[d.zone].name}</small></h2><p>${LOCATIONS.filter(l => l.district === d.slug).map(l => `<a class="pill" href="/dostava-borova/${l.slug}">${l.name}</a>`).join('')}</p>`).join('')}</div></section>`,
});

// ---------- Gradske četvrti ----------
for (const d of DISTRICTS) {
  const locs = LOCATIONS.filter(l => l.district === d.slug);
  const z = ZONES[d.zone];
  layout({
    url: `/gradske-cetvrti/${d.slug}`, title: `Dostava borova ${d.name} – božićna drvca`,
    desc: `Dostava božićnih drvaca ${loc(d.name)}: ${locs.slice(0, 4).map(l => l.name).join(', ')} i okolica. ${z.when[0].toUpperCase() + z.when.slice(1)}. Nordijska jelka, smreka, srebrna smreka i bor u tegli.`,
    h1: `Dostava borova – ${d.name}`, lead: `${z.name}: ${z.when}.`, heroImg: pick(['hero', 'lights', 'fireplace', 'redWhite', 'silver'], hash(d.slug)),
    crumbs: [['Područja dostave', '/dostava-borova'], [d.name, `/gradske-cetvrti/${d.slug}`]],
    body: `<section><div class="w two"><div><h2>Božićna drvca ${loc(d.name)}</h2><p>${d.text}</p><p><strong>Savjet:</strong> ${d.tip}</p>
<h2>Kvartovi i naselja</h2><ul class="cols">${locs.map(l => `<li><a href="/dostava-borova/${l.slug}">Dostava borova ${l.name}</a></li>`).join('')}</ul>
<h2>Uvjeti dostave</h2><div class="tw"><table><tr><th>Zona</th><td>${z.name}</td></tr><tr><th>Cijena dostave</th><td>${z.feeNote}</td></tr><tr><th>Rok</th><td>${z.when}</td></tr><tr><th>Termin</th><td>${z.window}</td></tr></table></div>
<h2>Susjedne četvrti</h2><p>${d.adj.map(a => `<a class="pill" href="/gradske-cetvrti/${a}">${D[a].name}</a>`).join('')}</p></div><div>${orderForm(d.name)}</div></div></section>
<section><div class="w"><h2>Vrste i cijene</h2>${typeCards(TYPES.slice(0, 4))}</div></section>${howItWorks}`,
    faq: [[`Dostavljate li u sve dijelove četvrti ${d.name}?`, `Da, dostavljamo na sve adrese – ukupno ${locs.length} kvartova i naselja navedenih na ovoj stranici.`], [`Koliko košta dostava ${loc(d.name)}?`, `Dostava je ${z.feeNote}.`]],
  });
}

// ---------- Kvartovi ----------
const intros = [
  (l, d) => `Tražite svježe božićno drvce ${loc(l.name)}? Dostavljamo Nordijske jelke, obične i srebrne smreke te borove u tegli izravno na vašu adresu – bez vožnje do prodajnog mjesta i bez nošenja.`,
  (l, d) => `Za stanovnike ${l.name === d.name ? 'ove četvrti' : 'kvarta ' + l.name} pripremili smo jednostavnu dostavu borova: odaberete drvce, mi ga dovezemo svježe odrezano i unesemo do stana.`,
  (l, d) => `Kupnja bora ne mora značiti gužve na placu i iglice u autu. ${l.name} je u našem području dostave (${d.name}), pa vam drvce donosimo u dogovorenom terminu.`,
  (l, d) => `Svake godine u prosincu dostavljamo stotine stabala u četvrt ${d.name}, a ${l.name} je jedno od mjesta gdje nas susjedi već znaju. Naručite drvce za nekoliko minuta.`,
  (l, d) => `Dostava borova ${loc(l.name)} radi jednostavno: vi odaberete vrstu i visinu, a mi dovozimo drvce sa svježim rezom, umotano u mrežu i spremno za stalak.`,
  (l, d) => `Želite li klasičnu smreku, Nordijsku jelku koja ne osipa iglice ili živo drvce u tegli – ${loc(l.name)} dostavljamo sve vrste, uz stalak i odvoz po želji.`,
];
const recFor = (d, seed) => {
  const houses = ['sesvete', 'podsljeme', 'brezovica', 'podsused-vrapce', 'zagrebacka-zupanija'].includes(d.slug);
  return houses ? ['Nordijsku jelku 200–250 cm', 'a za dvorište i bor u tegli'] : pick([['Nordijsku jelku 150–200 cm', 'jer ne osipa iglice'], ['srebrnu smreku', 'zbog upečatljive plavkaste boje'], ['običnu smreku', 'za kraće blagdansko razdoblje']], seed);
};

for (const l of LOCATIONS) {
  const d = D[l.district], z = ZONES[d.zone], seed = hash(l.slug);
  const same = LOCATIONS.filter(x => x.district === l.district && x.slug !== l.slug);
  const near = pick(same, seed, Math.min(8, same.length));
  const adjLocs = d.adj.flatMap(a => pick(LOCATIONS.filter(x => x.district === a), seed + a.length, 2));
  const rec = recFor(d, seed);
  const hasCombo = COMBO_DISTRICTS.has(d.slug);
  const title = `Dostava borova ${l.name} – božićno drvce na adresu`;
  layout({
    url: `/dostava-borova/${l.slug}`, title: title.length > 60 ? `Dostava borova ${l.name} – božićno drvce` : title,
    desc: `Dostava božićnih drvaca ${loc(l.name)} (${d.name}): Nordijska jelka, obična i srebrna smreka te bor u tegli od ${minPrice} €. ${z.when[0].toUpperCase() + z.when.slice(1)}, unos do stana.`,
    h1: `Dostava borova ${loc(l.name)}`, lead: `${z.name} · ${z.when} · ${z.feeNote}`,
    heroImg: pick(['hero', 'lights', 'fireplace', 'redWhite', 'silver', 'closeLights', 'baubles'], seed),
    crumbs: [['Područja dostave', '/dostava-borova'], [d.name, `/gradske-cetvrti/${d.slug}`], [l.name, `/dostava-borova/${l.slug}`]],
    schema: [{ '@context': 'https://schema.org', '@type': 'Service', serviceType: 'Dostava božićnih drvaca', name: `Dostava borova ${l.name}`, provider: { '@id': SITE.domain + '/#business' }, areaServed: { '@type': 'Place', name: `${l.name}, ${l.postal} ${d.zone === 3 ? l.name : 'Zagreb'}` }, offers: { '@type': 'AggregateOffer', priceCurrency: 'EUR', lowPrice: minPrice, highPrice: maxPrice } }],
    body: `<section><div class="w two"><div><h2>Božićno drvce ${loc(l.name)}</h2><p>${intros[seed % intros.length](l, d)}</p>${l.note ? `<p>${l.note}</p>` : ''}<p>${d.text}</p>
<h2>Dostava za ${l.name} (${l.postal})</h2><div class="tw"><table><tr><th>Zona</th><td>${z.name}</td></tr><tr><th>Cijena dostave</th><td>${z.feeNote}</td></tr><tr><th>Kada stižemo</th><td>${z.when}</td></tr><tr><th>Termin</th><td>${z.window}</td></tr><tr><th>Unos u stan</th><td>uključen do 4. kata bez lifta</td></tr></table></div>
<p><strong>Preporuka za ${l.name}:</strong> najčešće naručujemo ${rec[0]}, ${rec[1]}. ${d.tip}</p>
${hasCombo ? `<h2>Ponuda ${loc(l.name)}</h2><p>${COMBO_TYPES.map(c => `<a class="pill" href="/dostava-borova/${l.slug}/${c}">${c === 'odvoz-bora' ? 'Odvoz bora' : T[c].name} ${l.name}</a>`).join('')}</p>` : ''}
<h2>Dostavljamo i u susjedne kvartove</h2><p>${near.map(n => `<a class="pill" href="/dostava-borova/${n.slug}">${n.name}</a>`).join('')}${adjLocs.map(n => `<a class="pill" href="/dostava-borova/${n.slug}">${n.name}</a>`).join('')}</p></div>
<div>${orderForm(l.name)}</div></div></section>
<section><div class="w"><h2>Božićna drvca s dostavom ${loc(l.name)}</h2>${typeCards(TYPES, hasCombo ? l.slug : null)}</div></section>
${howItWorks}
<section><div class="w"><h2>Cijene</h2>${priceTable()}</div></section>`,
    faq: [
      [`Koliko košta dostava bora ${loc(l.name)}?`, `Za ${l.name} vrijedi ${z.name.toLowerCase()}: ${z.feeNote}.`],
      [`Kada mogu dobiti drvce ${loc(l.name)}?`, `${z.when[0].toUpperCase() + z.when.slice(1)}. Termin biramo zajedno – ${z.window}.`],
      [`Možete li odnijeti bor nakon blagdana?`, `Da, uz narudžbu možete rezervirati <a href="/odvoz-borova">odvoz bora</a> ${loc(l.name)} u siječnju.`],
      [`Koje drvce je najbolje za stan ${loc(l.name)}?`, `Za stanove preporučujemo Nordijsku jelku 150–200 cm jer ne osipa iglice, a za kraće blagdane povoljnu običnu smreku.`],
    ],
  });

  // ---------- Kvart × vrsta ----------
  if (!hasCombo) continue;
  for (const c of COMBO_TYPES) {
    const sib = pick(same, seed + c.length, Math.min(6, same.length));
    if (c === 'odvoz-bora') {
      layout({
        url: `/dostava-borova/${l.slug}/odvoz-bora`, title: `Odvoz bora ${l.name} – nakon blagdana`,
        desc: `Odvoz božićnog drvca ${loc(l.name)} nakon blagdana: iznosimo bor iz stana u vreći, bez iglica po stubištu, i zbrinjavamo ga ekološki. Termin po dogovoru u siječnju.`,
        h1: `Odvoz bora ${loc(l.name)}`, lead: 'Nakon blagdana dođemo po drvce – bez iglica po hodniku i stubištu.', heroImg: 'carry',
        crumbs: [['Područja dostave', '/dostava-borova'], [l.name, `/dostava-borova/${l.slug}`], ['Odvoz bora', `/dostava-borova/${l.slug}/odvoz-bora`]],
        schema: [{ '@context': 'https://schema.org', '@type': 'Service', serviceType: 'Odvoz božićnih drvaca', name: `Odvoz bora ${l.name}`, provider: { '@id': SITE.domain + '/#business' }, areaServed: { '@type': 'Place', name: l.name } }],
        body: `<section><div class="w two"><div><h2>Kako izgleda odvoz bora ${loc(l.name)}</h2><p>Kad skinete ukrase i lampice, javite nam se ili termin rezervirajte već uz narudžbu drvca. Dolazimo ${z.when.includes('isti dan') ? 'u roku od 1–2 dana' : 'u dogovoreni dan'}, drvce stavljamo u veliku vreću još u stanu, iznosimo ga i odvozimo na kompostiranje.</p>
<p>${l.note || d.text}</p><div class="tw"><table><tr><th>Cijena odvoza</th><td>${d.zone === 1 ? '10 €' : d.zone === 2 ? '15 €' : 'od 20 €'} (drvce do 250 cm)</td></tr><tr><th>Termini</th><td>od 27. prosinca do kraja siječnja</td></tr><tr><th>Stalak</th><td>možemo odnijeti i stari stalak</td></tr></table></div>
<h2>Odvoz u susjednim kvartovima</h2><p>${sib.map(n => `<a class="pill" href="/dostava-borova/${n.slug}/odvoz-bora">Odvoz bora ${n.name}</a>`).join('')}</p>
<p><a href="/odvoz-i-recikliranje-bora">Više o recikliranju</a> · <a href="/dostava-borova/${l.slug}">Dostava borova ${l.name}</a></p></div><div>${orderForm(l.name)}</div></div></section>`.replace('/odvoz-i-recikliranje-bora', '/savjeti/odvoz-i-recikliranje-bora'),
        faq: [[`Koliko košta odvoz bora ${loc(l.name)}?`, `${d.zone === 1 ? '10 €' : '15 €'} za drvce do 250 cm, a za veća stabla po dogovoru.`], ['Moram li skinuti ukrase?', 'Da, molimo skinite ukrase, lampice i kuke; stalak možemo odnijeti zajedno s drvcem.']],
      });
      continue;
    }
    const t = T[c];
        layout({
      url: `/dostava-borova/${l.slug}/${t.slug}`, title: `${t.name} ${l.name} – dostava na adresu`,
      desc: `${t.name} s dostavom ${loc(l.name)}: ${t.short.replace(/\.$/, '')}. ${fromPrice(t)[0].toUpperCase() + fromPrice(t).slice(1)}, ${z.when}.`,
      h1: `${t.name} – dostava ${loc(l.name)}`, lead: t.short, heroImg: t.img,
      crumbs: [['Područja dostave', '/dostava-borova'], [l.name, `/dostava-borova/${l.slug}`], [t.name, `/dostava-borova/${l.slug}/${t.slug}`]],
      schema: [{ '@context': 'https://schema.org', '@type': 'Product', name: `${t.name} (${t.latin})`, description: t.short, image: img(t.img, 1200), brand: { '@type': 'Brand', name: SITE.name }, offers: { '@type': 'AggregateOffer', priceCurrency: 'EUR', lowPrice: low(t), highPrice: high(t), offerCount: t.offers.filter(o => o.price != null).length, availability: 'https://schema.org/InStock', areaServed: l.name } }],
      body: `<section><div class="w two"><div><h2>${t.name} ${loc(l.name)}</h2>${tphoto(t)}<p>${t.body}</p>
<div class="tw"><table><tr><th>Latinski naziv</th><td>${t.latin}</td></tr><tr><th>Trajnost u stanu</th><td>${t.hold}</td></tr><tr><th>Iglice</th><td>${t.needles}</td></tr><tr><th>Miris</th><td>${t.scent}</td></tr></table></div>
<h2>Cijene ${t.gen} s dostavom za ${l.name}</h2><div class="tw"><table><thead><tr><th>Izvedba</th><th>Cijena</th></tr></thead><tbody>${t.offers.map(o => `<tr><td>${o.size ? `<a href="/vrste/${t.slug}/${o.size}">${offerName(t, o)}</a>` : offerName(t, o)}</td><td><strong>${eur(o.price)}</strong></td></tr>`).join('')}</tbody></table></div>
<p>Dostava: ${z.feeNote}; ${z.when}.</p>
<h2>Prednosti</h2><ul>${t.pros.map(p => `<li>${p}</li>`).join('')}</ul>
<h2>${t.name} u susjednim kvartovima</h2><p>${sib.map(n => `<a class="pill" href="/dostava-borova/${n.slug}/${t.slug}">${t.name} ${n.name}</a>`).join('')}</p>
<p>Ostale vrste za ${l.name}: ${COMBO_TYPES.filter(x => x !== c && x !== 'odvoz-bora').map(x => `<a href="/dostava-borova/${l.slug}/${x}">${T[x].name}</a>`).join(' · ')}</p></div><div>${orderForm(l.name, t.slug)}</div></div></section>`,
      faq: [[`Koliko košta ${t.name.toLowerCase()} s dostavom ${loc(l.name)}?`, `${t.name}: ${priceText(t)}. Dostava: ${z.feeNote}.`], [`Koliko dugo ${t.name.toLowerCase()} traje u stanu?`, `Uz redovito zalijevanje ${t.hold}.`]],
    });
  }
}

// ---------- Vrste ----------
layout({
  url: '/vrste', title: 'Vrste božićnih drvaca – Nordijska jelka, smreka, bor',
  desc: 'Usporedite vrste božićnih drvaca: Nordijska jelka, obična smreka, srebrna smreka i bor u tegli. Cijene, trajnost i savjeti.',
  h1: 'Vrste božićnih drvaca', lead: 'Svaka vrsta ima svoje prednosti – od trajnosti Nordijske jelke do mirisa smreke.', crumbs: [['Vrste borova', '/vrste']],
  body: `<section><div class="w">${typeCards()}</div></section><section><div class="w"><h2>Usporedba</h2><div class="tw"><table><thead><tr><th>Vrsta</th><th>Trajnost</th><th>Iglice</th><th>Miris</th><th>Od</th></tr></thead><tbody>${TYPES.map(t => `<tr><td><a href="/vrste/${t.slug}">${t.name}</a></td><td>${t.hold}</td><td>${t.needles}</td><td>${t.scent}</td><td>${fromPrice(t)}</td></tr>`).join('')}</tbody></table></div></div></section>`,
});
for (const t of TYPES) {
    layout({
    url: `/vrste/${t.slug}`, title: `${t.name} – cijena i dostava u Zagrebu`,
    desc: `${t.name} (${t.latin}): ${t.short.replace(/\.$/, '')}. Cijena ${fromPrice(t)}, dostava na adresu u Zagrebu.`,
    h1: `${t.name} s dostavom u Zagrebu`, lead: t.short, heroImg: t.img, crumbs: [['Vrste borova', '/vrste'], [t.name, `/vrste/${t.slug}`]],
    schema: [{ '@context': 'https://schema.org', '@type': 'Product', name: `${t.name} (${t.latin})`, description: t.short, image: img(t.img, 1200), brand: { '@type': 'Brand', name: SITE.name }, offers: { '@type': 'AggregateOffer', priceCurrency: 'EUR', lowPrice: low(t), highPrice: high(t), offerCount: t.offers.filter(o => o.price != null).length, availability: 'https://schema.org/InStock' } }],
    body: `<section><div class="w two"><div><h2>O vrsti</h2>${tphoto(t)}<p>${t.body}</p><div class="tw"><table><tr><th>Latinski naziv</th><td>${t.latin}</td></tr><tr><th>Trajnost</th><td>${t.hold}</td></tr><tr><th>Iglice</th><td>${t.needles}</td></tr><tr><th>Miris</th><td>${t.scent}</td></tr></table></div>
<h2>Prednosti i nedostaci</h2><ul>${t.pros.map(p => `<li>✔ ${p}</li>`).join('')}${t.cons.map(p => `<li>✖ ${p}</li>`).join('')}</ul>
<h2>Cijene</h2><div class="tw"><table><thead><tr><th>Izvedba</th><th>Cijena</th></tr></thead><tbody>${t.offers.map(o => `<tr><td>${o.size ? `<a href="/vrste/${t.slug}/${o.size}">${offerName(t, o)}</a>` : offerName(t, o)}</td><td><strong>${eur(o.price)}</strong></td></tr>`).join('')}</tbody></table></div>
${t.combo ? `<h2>${t.name} – dostava po kvartovima</h2><p>${LOCATIONS.filter(l => D[l.district].zone === 1).slice(0, 30).map(l => `<a class="pill" href="/dostava-borova/${l.slug}/${t.slug}">${l.name}</a>`).join('')}</p>` : ''}</div><div>${orderForm('', t.slug)}</div></div></section>`,
    faq: [[`Koliko košta ${t.name.toLowerCase()}?`, `${priceText(t)[0].toUpperCase() + priceText(t).slice(1)}.`], [`Koliko traje ${t.name.toLowerCase()}?`, `${t.hold} uz redovito zalijevanje i dalje od radijatora.`]],
  });
  for (const o of t.offers.filter(o => o.size)) {
    const s = SIZES.find(x => x.slug === o.size), p = o.price;
    layout({
      url: `/vrste/${t.slug}/${s.slug}`, title: `${t.name} ${s.label} – ${eur(p)}`,
      desc: `${t.name} visine ${s.label} za ${s.use}. Cijena ${eur(p)}, dostava na adresu u Zagrebu, unos u stan i stalak po želji.`,
      h1: `${t.name} ${s.label}`, lead: `Cijena ${eur(p)} · za ${s.use}`, heroImg: t.img,
      crumbs: [['Vrste borova', '/vrste'], [t.name, `/vrste/${t.slug}`], [s.label, `/vrste/${t.slug}/${s.slug}`]],
      schema: [{ '@context': 'https://schema.org', '@type': 'Product', name: `${t.name} ${s.label}`, description: `${t.name} (${t.latin}), visina ${s.label}`, image: img(t.img, 1200), brand: { '@type': 'Brand', name: SITE.name }, offers: { '@type': 'Offer', price: p, priceCurrency: 'EUR', availability: 'https://schema.org/InStock', url: `${SITE.domain}/vrste/${t.slug}/${s.slug}` } }],
      body: `<section><div class="w two"><div><h2>${t.name} visine ${s.label}</h2><p>${t.name} od ${s.label} odličan je izbor za ${s.use}. ${t.short}</p>
<div class="tw"><table><tr><th>Cijena</th><td><strong>${eur(p)}</strong></td></tr><tr><th>Strop</th><td>pogodno za ${s.ceil}</td></tr><tr><th>Stalak</th><td>${s.stand}</td></tr><tr><th>Dnevno zalijevanje</th><td>${s.water}</td></tr><tr><th>Trajnost</th><td>${t.hold}</td></tr></table></div>
${tphoto(t)}<p>${t.body}</p><h2>Druge visine</h2><p>${t.offers.filter(x => x.size && x !== o).map(x => `<a class="pill" href="/vrste/${t.slug}/${x.size}">${x.label} – ${eur(x.price)}</a>`).join('')}</p>
<h2>Ostala drvca</h2><p>${TYPES.filter(x => x !== t).map(x => `<a class="pill" href="/vrste/${x.slug}">${x.name} – ${fromPrice(x)}</a>`).join('')}</p></div><div>${orderForm('', t.slug)}</div></div></section>`,
    });
  }
}

// ---------- Savjeti ----------
layout({
  url: '/savjeti', title: 'Savjeti za božićno drvce – odabir, njega, odvoz',
  desc: 'Praktični savjeti za božićno drvce: kako odabrati bor, koliki bor za stan, kako ga održati svježim, bor u tegli i odvoz nakon blagdana.',
  h1: 'Savjeti za božićno drvce', crumbs: [['Savjeti', '/savjeti']], heroImg: 'baubles',
  body: `<section><div class="w grid">${GUIDES.map(g => `<div class="card">${pic(g.img, g.h1, 480, 360)}<div class="p"><h3><a href="/savjeti/${g.slug}">${g.h1}</a></h3><p>${clip(g.desc, 130)}</p></div></div>`).join('')}</div></section>`,
});
for (const g of GUIDES) {
  layout({
    url: `/savjeti/${g.slug}`, title: g.title, desc: g.desc, h1: g.h1, heroImg: g.img, crumbs: [['Savjeti', '/savjeti'], [g.h1, `/savjeti/${g.slug}`]],
    schema: [{ '@context': 'https://schema.org', '@type': 'Article', headline: g.h1, description: g.desc, image: img(g.img, 1200), datePublished: '2026-12-04', author: { '@type': 'Organization', name: SITE.name }, publisher: { '@id': SITE.domain + '/#business' } }],
    body: `<section><div class="w two"><article>${g.html}<h2>Pročitajte i</h2><ul>${GUIDES.filter(x => x !== g).slice(0, 5).map(x => `<li><a href="/savjeti/${x.slug}">${x.h1}</a></li>`).join('')}</ul></article><div>${orderForm()}</div></div></section>`,
  });
}

// ---------- Statične stranice ----------
const simple = (url, title, desc, h1, html, extra = {}) => layout({ url, title, desc, h1, crumbs: [[h1, url]], body: `<section><div class="w two"><div>${html}</div><div>${orderForm()}</div></div></section>${extra.after || ''}`, ...extra });
simple('/cijene', `Cijene borova ${SITE.year} i cijena dostave – Zagreb`, `Cijene božićnih drvaca ${SITE.year}: Nordijska jelka po visinama, obična i srebrna smreka te bor u tegli, uz cijene dostave po zonama Zagreba.`, `Cijene borova i dostave ${SITE.year}.`,
  `<h2>Cijene drvaca</h2>${priceTable()}<h2>Cijene dostave</h2><div class="tw"><table><thead><tr><th>Zona</th><th>Cijena</th><th>Rok</th></tr></thead><tbody>${Object.values(ZONES).map(z => `<tr><td>${z.name}</td><td>${z.feeNote}</td><td>${z.when}</td></tr>`).join('')}</tbody></table></div><h2>Dodaci</h2><div class="tw"><table><tr><td>Stalak (do 200 cm)</td><td>15 €</td></tr><tr><td>Stalak (do 250 cm)</td><td>25 €</td></tr><tr><td>Postavljanje u stalak</td><td>5 €</td></tr><tr><td>Odvoz nakon blagdana</td><td>10–15 €</td></tr></table></div>`,
  { after: MAPSECT, faq: [['Jesu li cijene s PDV-om?', 'Da, sve cijene uključuju PDV.'], ['Ima li popusta za više stabala?', 'Za 3 i više stabala ili narudžbe tvrtki pošaljite upit za ponudu.']] });
simple('/bor-u-tegli', 'Bor u tegli Zagreb – živo božićno drvce s dostavom', 'Bor u tegli s dostavom u Zagrebu: živo božićno drvce s korijenom koje nakon blagdana posadite u vrt. Obična smreka, srebrna smreka i Nordijska jelka u posudi.', 'Bor u tegli s dostavom', `<p>${T['bor-u-tegli'].body}</p><p><a href="/savjeti/bor-u-tegli-sadnja">Kako posaditi bor nakon blagdana →</a></p><h2>Cijene</h2>${priceTable([T['bor-u-tegli']])}`, { heroImg: 'farm' });
simple('/odvoz-borova', 'Odvoz bora nakon blagdana – Zagreb', 'Odvoz božićnog drvca nakon blagdana u Zagrebu: iznosimo bor iz stana u vreći i zbrinjavamo ga kao biootpad. Rezervirajte termin već uz narudžbu.', 'Odvoz bora nakon blagdana',
  `<p>Rezervirajte odvoz uz narudžbu ili nas nazovite nakon blagdana. Drvce stavljamo u vreću još u stanu, pa iglice ne ostaju po stubištu i liftu.</p><h2>Odvoz po kvartovima</h2><p>${LOCATIONS.filter(l => COMBO_DISTRICTS.has(l.district)).map(l => `<a class="pill" href="/dostava-borova/${l.slug}/odvoz-bora">${l.name}</a>`).join('')}</p>`, { heroImg: 'carry' });
simple('/za-tvrtke', 'Božićna drvca za tvrtke i urede u Zagrebu', 'Velika božićna drvca za urede, trgovine, hotele i vrtiće u Zagrebu: dostava, postavljanje, kićenje i odvoz. R1 račun i ponuda isti dan.', 'Božićna drvca za tvrtke', GUIDES.find(g => g.slug === 'bozicno-drvce-za-urede').html, { heroImg: 'warehouse' });
const allFaq = [
  ['Do kada mogu naručiti bor?', 'Narudžbe primamo do 24. prosinca u podne, ali zadnji tjedan pred Božić termini se brzo pune.'],
  ['Dostavljate li vikendom?', 'Da, tijekom sezone dostavljamo svaki dan, uključujući subote i nedjelje.'],
  ['Što ako drvce ne odgovara?', 'Ako drvce pri dostavi nije onakvo kakvo ste očekivali, zamijenit ćemo ga bez dodatnih troškova.'],
  ['Jesu li borovi svježi?', 'Drvca dobivamo s plantaža tijekom cijele sezone i čuvamo ih na hladnom, a rez obnavljamo neposredno prije dostave.'],
  ['Dostavljate li izvan Zagreba?', `Ne, dostava je moguća samo na području Grada Zagreba. Drvce možete preuzeti i sami na prodajnom mjestu, ${SITE.street}.`],
  ['Kada počinje prodaja?', `Prodaja na prodajnom mjestu ${SITE.street} i dostava kreću ${SITE.saleStart}.`],
  ['Kako platiti?', 'Gotovinom pri dostavi; tvrtke i virmanski.'],
];
simple('/cesta-pitanja', 'Česta pitanja o dostavi borova – Zagreb', 'Odgovori na najčešća pitanja o dostavi božićnih drvaca u Zagrebu: rokovi, cijene, plaćanje, svježina drvca, odvoz i zamjena.', 'Česta pitanja', '<p>Ne nalazite odgovor? <a href="/kontakt">Kontaktirajte nas</a>.</p>', { faq: allFaq });
simple('/o-nama', 'O nama – Dostava Borova Zagreb', 'Lokalna dostava svježih božićnih drvaca iz istočnog Zagreba. Saznajte kako biramo drvca, kako dostavljamo i zašto nam kupci vjeruju.', 'O nama',
  `<p>Mi smo mala lokalna ekipa iz istočnog Zagreba koja svakog prosinca pomaže obiteljima da bez stresa dođu do lijepog, svježeg drvca. Drvca biramo izravno s plantaža, čuvamo ih na hladnom i dostavljamo vlastitim vozilima.</p><p>Fokus nam je na Dubravi, Sesvetama, Peščenici i Maksimiru, ali rado dolazimo u cijeli Zagreb.</p>`, { heroImg: 'family' });
simple('/kontakt', 'Kontakt – Dostava Borova Zagreb', `Kontaktirajte nas za narudžbu božićnog drvca: telefon ${SITE.phone}, WhatsApp ili e-mail. ${SITE.hours}.`, 'Kontakt',
  `<p>📞 <a href="tel:${SITE.phoneHref}">${SITE.phone}</a><br>💬 <a href="https://wa.me/${SITE.whatsapp}">WhatsApp</a>${SITE.email ? `<br>✉️ <a href="mailto:${SITE.email}">${SITE.email}</a>` : ''}<br>🕗 ${SITE.hours}<br>📍 Prodajno mjesto: <a href="${MAPS}" rel="nofollow noopener" target="_blank">${SITE.street}, ${SITE.postal} ${SITE.city}</a><br>🗓 Prodaja kreće ${SITE.saleStart}.<br>🕗 Radno vrijeme: ${SITE.hours}<br>🚚 Dostava samo na području Grada Zagreba.</p>`, { after: MAPSECT });
simple('/narudzba', 'Naruči bor online – dostava u Zagrebu', 'Naručite božićno drvce online u nekoliko klikova: odaberite vrstu, visinu i termin dostave na adresu u Zagrebu. Plaćanje pri dostavi.', 'Naruči božićno drvce', '<p>Ispunite obrazac i poslat ćemo vam potvrdu termina. Možete nas i nazvati ili nam pisati na WhatsApp.</p>' + priceTable(TYPES.filter(t => t.combo)), { after: MAPSECT });
simple('/zasluge-za-fotografije', 'Fotografije – izvori i licence', 'Izvori fotografija korištenih na stranici Dostava Borova Zagreb. Sve fotografije koriste se pod Pexels licencom.', 'Zasluge za fotografije',
  `<p>Fotografije na ovoj stranici preuzete su s Pexelsa i koriste se u skladu s <a href="https://www.pexels.com/license/" rel="nofollow">Pexels licencom</a>.</p><ul>${CREDITS.map(([n, u]) => `<li><a href="${u}" rel="nofollow">${n}</a></li>`).join('')}</ul>`);
simple('/pravila-privatnosti', 'Pravila privatnosti – Dostava Borova', 'Kako postupamo s osobnim podacima koje nam pošaljete pri narudžbi božićnog drvca: svrha, rok čuvanja i vaša prava prema GDPR-u.', 'Pravila privatnosti',
  `<p>Podatke iz narudžbe (ime, adresa, telefon) koristimo isključivo za dostavu i kontakt u vezi s narudžbom. Ne dijelimo ih s trećima osim kada je to potrebno za izvršenje dostave ili zakonom propisano. Podatke čuvamo do kraja sezone, a račune koliko propisuje zakon. Možete zatražiti uvid, ispravak ili brisanje podataka pozivom ili porukom na ${SITE.phone}.</p><p>Stranica ne koristi kolačiće za praćenje.</p>`);

// ---------- 404, sitemap, robots, ostalo ----------
fs.writeFileSync(path.join(OUT, '404.html'), `<!doctype html><html lang="hr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Stranica nije pronađena</title><meta name="robots" content="noindex"><style>${CSS}</style></head><body><div class="w" style="padding:80px 18px"><h1>Ups, ova stranica ne postoji</h1><p><a class="btn" href="/">Na početnu</a> <a class="btn g" href="/dostava-borova">Područja dostave</a></p></div></body></html>`);
const today = new Date().toISOString().slice(0, 10);
const chunks = [];
for (let i = 0; i < pages.length; i += 500) chunks.push(pages.slice(i, i + 500));
chunks.forEach((ch, i) => fs.writeFileSync(path.join(OUT, `sitemap-${i + 1}.xml`), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ch.map(u => `<url><loc>${SITE.domain}${u === '/' ? '/' : u}</loc><lastmod>${today}</lastmod><priority>${u === '/' ? '1.0' : u.split('/').length <= 3 ? '0.8' : '0.6'}</priority></url>`).join('\n')}\n</urlset>\n`));
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${chunks.map((_, i) => `<sitemap><loc>${SITE.domain}/sitemap-${i + 1}.xml</loc><lastmod>${today}</lastmod></sitemap>`).join('\n')}\n</sitemapindex>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.domain}/sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, 'favicon.svg'), ICON);
fs.writeFileSync(path.join(OUT, 'site.webmanifest'), JSON.stringify({ name: SITE.name, short_name: SITE.shortName, icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }], theme_color: '#14532d', background_color: '#ffffff', display: 'standalone', start_url: '/' }));
fs.cpSync(path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'public'), OUT, { recursive: true });
const KEY = 'b7d4c1e9a2f84d6c9e3b5a7f1c2d8e40';
fs.writeFileSync(path.join(OUT, `${KEY}.txt`), KEY);
fs.writeFileSync(path.join(OUT, 'urls.txt'), pages.map(u => SITE.domain + (u === '/' ? '/' : u)).join('\n'));
console.log('Stranica generirano:', pages.length);
