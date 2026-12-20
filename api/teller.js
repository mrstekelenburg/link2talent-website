/* /api/teller
   Telt anoniem hoever bezoekers komen op weg naar een matchgesprek: agenda gezien,
   fitcheckknop, datum, tijd, gegevens, geboekt. Ook contactvraag en WhatsApp.

   Geen cookie, geen IP-adres en geen bezoekerscode: de teller weet dat er geklikt
   is, niet door wie. Daarom telt hij ook mee bij wie de cookiemelding weigert.
   Opslag: Supabase (project Link2Leads Master), tabel site_teller. Per week
   optellen: view site_teller_week. Een fout hier mag de site nooit raken. */

const SB_URL = process.env.SUPABASE_URL || 'https://sjveusdzkmthwglmfvqa.supabase.co';
const SB_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_QBNwdypj2cg1pbnuEid2CA_vXlbS9Rv';

async function rpc(fn, body) {
  const res = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(5000)
  });
  if (!res.ok) throw new Error(fn + ' ' + res.status);
}

const STAPPEN = ['agenda_gezien', 'fitcheckknop', 'datum', 'tijd', 'gegevens', 'geboekt',
  'contact', 'whatsapp'];
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|scan|monitor|curl|python|wget/i;

function schoon(v, max) {
  return String(v || '').replace(/[^\w\-./]/g, '').slice(0, max) || null;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();

  let b = req.body || {};
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  if (!STAPPEN.includes(b.stap)) return res.status(400).end();

  // Alleen vanaf onze eigen site, en geen bots.
  const herkomst = String(req.headers.origin || '');
  if (!/^https:\/\/(www\.)?link2talent\.nl$/.test(herkomst)) return res.status(204).end();
  if (BOT.test(String(req.headers['user-agent'] || ''))) return res.status(204).end();

  // Persoonlijke pagina's van klanten nooit meetellen.
  const pad = schoon(String(b.pad || '/').split('?')[0], 120) || '/';
  if (pad.startsWith('/klant')) return res.status(204).end();

  try {
    await rpc('site_teller_log', {
      p_site: 'l2t', p_stap: b.stap, p_pad: pad,
      p_bron: schoon(b.bron, 80) || 'direct',
      p_apparaat: b.apparaat === 'mobiel' ? 'mobiel' : 'desktop'
    });
  } catch (e) { console.error('Teller:', e.message); }
  return res.status(204).end();
};
