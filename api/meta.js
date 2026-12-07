/**
 * Vercel Serverless Open Graph Metadata Endpoint for WhatsApp / Social Crawlers
 * Rewritten for social crawler User-Agents via vercel.json when sharing /?from=Name
 */
const SITE_URL = 'https://happynewyear2027.fun/';
const CARD_IMAGE = 'https://happynewyear2027.fun/assets/happy-new-year-2027-card.jpg';

function sanitizeName(raw) {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\s+/g, ' ').trim().slice(0, 60);
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

module.exports = function handler(req, res) {
  const rawFrom = (req.query && req.query.from) || '';
  const sender = sanitizeName(Array.isArray(rawFrom) ? rawFrom[0] : rawFrom);

  const pageUrl = sender ? `${SITE_URL}?from=${encodeURIComponent(sender)}` : SITE_URL;
  const title = sender
    ? `🎉 Happy New Year 2027 from ${sender} ❤️`
    : '🎉 Happy New Year 2027 Wishes & Spin to Win';
  const description = sender
    ? `A special New Year surprise is waiting for you and your family! - ${sender}`
    : 'Create personalized Happy New Year 2027 wishes with your name, launch fireworks, play Santa’s Spin & Win game, and share on WhatsApp & Instagram!';

  const safeUrl = escapeHtml(pageUrl);
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${safeTitle}</title>
  <meta name="description" content="${safeDesc}" />
  <link rel="canonical" href="${SITE_URL}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Happy New Year 2027" />
  <meta property="og:url" content="${safeUrl}" />
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:description" content="${safeDesc}" />
  <meta property="og:image" content="${CARD_IMAGE}" />
  <meta property="og:image:alt" content="Happy New Year 2027 Wishes Card" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${safeTitle}" />
  <meta name="twitter:description" content="${safeDesc}" />
  <meta name="twitter:image" content="${CARD_IMAGE}" />
</head>
<body>
  <h1>${safeTitle}</h1>
  <p>${safeDesc}</p>
  <p><a href="${safeUrl}">Open Happy New Year 2027 Celebration</a></p>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(html);
};
