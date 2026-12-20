export const config = { matcher: ['/((?!api/|_vercel|.*\\..*).*)'] };
const TITLES = {
  '/tools': 'All Converter Tools — Browser Converter',
  '/about': 'About — Browser Converter',
  '/privacy': 'Privacy Policy — Browser Converter',
  '/disclaimer': 'Disclaimer — Browser Converter'
};
export default async function middleware(req) {
  const url = new URL(req.url);
  const key = process.env.OWNER_BYPASS_KEY;
  if (key && url.searchParams.get('owner') === key) {
    url.searchParams.delete('owner');
    return new Response(null, { status: 302, headers: { Location: url.toString(), 'Set-Cookie': 'bc_owner=1; Path=/; Max-Age=31536000; SameSite=Lax' } });
  }
  const country = req.headers.get('x-vercel-ip-country') || '';
  const owner = (req.headers.get('cookie') || '').includes('bc_owner=1');
  if (key && country === 'ID' && !owner) {
    return new Response('<!doctype html><title>Not available</title><body style="font-family:system-ui;text-align:center;padding:80px 20px"><h1>Sorry, this site is not available in your region yet.</h1></body>', { status: 451, headers: { 'content-type': 'text/html' } });
  }
  const res = await fetch(new URL('/index.html', req.url));
  let html = await res.text();
  const path = url.pathname;
  let title = TITLES[path];
  if (!title && path.startsWith('/tool/')) {
    const name = path.slice(6).replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    title = name + ' — Free Online, No Sign-Up | Browser Converter';
  }
  if (title) {
    html = html.replace(/<title>[^<]*<\/title>/, '<title>' + title + '</title>');
    html = html.replace(/<link rel="canonical"[^>]*>/, '<link rel="canonical" href="https://browser-converter.vercel.app' + path + '" />');
  }
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } });
}
