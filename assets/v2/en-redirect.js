// The old home page was Arabic and English on one address, and aryolab.com/#en opened the English part.
// The English page now lives at /en/. This keeps the old link working. It is the only script on the site.
if (location.hash === '#en') { location.replace('/en/'); }
