/**
 * Vercel Serverless API Endpoint for API/Agent-based SEO & Programmatic Wish Links
 * GET /api/wish?from=Shubham
 */
const SITE_URL = 'https://happynewyear2027.fun/';

function sanitizeName(raw) {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\s+/g, ' ').trim().slice(0, 60);
}

module.exports = function handler(req, res) {
  const rawFrom = (req.query && req.query.from) || '';
  const sender = sanitizeName(Array.isArray(rawFrom) ? rawFrom[0] : rawFrom) || 'Friend';

  const shareUrl = `${SITE_URL}?from=${encodeURIComponent(sender)}`;
  const greeting =
    `Happy New Year 2027 to You and Your Family! ❤️\n\n` +
    `May this year bring lots of happiness, prosperity, good health, and success.\n\n` +
    `Best Wishes, ${sender}`;

  const whatsappText =
    `🎉 Happy New Year 2027! 🎉\n\n` +
    `A special New Year surprise is waiting for you and your family! - ${sender}\n\n` +
    `🎁 Open this link and celebrate with a fun Spin & Win game:\n\n` +
    `${shareUrl}\n\n` +
    `Wishing you a wonderful 2027! ❤️`;

  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');

  res.status(200).json({
    ok: true,
    year: 2027,
    sender,
    title: `Happy New Year 2027 from ${sender}`,
    greeting,
    shareUrl,
    whatsappShareUrl: `https://api.whatsapp.com/send?text=${encodeURIComponent(whatsappText)}`,
    siteUrl: SITE_URL,
    keywords: [
      'happy new year 2027 wishes generator',
      'new year 2027 spin and win',
      'custom new year 2027 whatsapp link',
      'happy new year 2027 wish with name',
    ],
  });
};
