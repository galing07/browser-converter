export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ success: false });
  const secret = (process.env.TURNSTILE_SECRET_KEY || '').trim();
  if (!secret) return res.status(500).json({ success: false, error: 'not configured' });
  const token = req.body && typeof req.body.token === 'string' ? req.body.token.trim() : '';
  if (!token) return res.status(400).json({ success: false, codes: ['missing-input-response'] });
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: token })
    });
    const data = await r.json();
    // error-codes are public Cloudflare diagnostics (e.g. invalid-input-secret,
    // timeout-or-duplicate) — never the secret or token itself.
    return res.status(200).json({ success: !!data.success, codes: data['error-codes'] || [] });
  } catch (e) {
    return res.status(502).json({ success: false, codes: ['network-error'] });
  }
}
