// Prima narudžbu s web obrasca i šalje je e-mailom (FormSubmit). Adresa primatelja je u Vercel varijabli ORDER_EMAIL.
const FIELDS = ['Drvce', 'Adresa', 'Datum', 'Ime i telefon', 'Dodaci', 'Napomena', 'Stranica'];

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Metoda nije dopuštena' });
  const to = process.env.ORDER_EMAIL;
  if (!to) return res.status(500).json({ ok: false, error: 'ORDER_EMAIL nije postavljen' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};
  if (body.web) return res.status(200).json({ ok: true }); // honeypot za botove
  const data = {};
  for (const k of FIELDS) if (body[k]) data[k] = String(body[k]).slice(0, 500);
  if (!data['Adresa'] || !data['Ime i telefon']) return res.status(400).json({ ok: false, error: 'Nedostaje adresa ili kontakt' });
  const r = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(to)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', Origin: 'https://dostavaborova.com.hr', Referer: 'https://dostavaborova.com.hr/narudzba' },
    body: JSON.stringify({ _subject: `Nova narudžba bora – ${data['Drvce'] || ''}`, _template: 'table', _captcha: 'false', ...data }),
  });
  const text = await r.text();
  let out = {}; try { out = JSON.parse(text); } catch {}
  const ok = r.ok && String(out.success) === 'true';
  if (!ok) console.error('FormSubmit', r.status, text.slice(0, 300));
  return res.status(ok ? 200 : 502).json({ ok, status: r.status, message: out.message || (ok ? null : text.slice(0, 160)) });
}
