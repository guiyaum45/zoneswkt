function parseGpx(text) {
  const x = new DOMParser().parseFromString(text, 'application/xml');
  if (x.querySelector('parsererror')) throw new Error('Ce fichier n’est pas un GPX lisible.');
  const q = (e, n) => {
    const t = e.getElementsByTagNameNS('*', n)[0];
    return t ? parseFloat(t.textContent) : null
  };
  const pts = [...x.getElementsByTagNameNS('*', 'trkpt')].map(e => ({
    lat: +e.getAttribute('lat'),
    lon: +e.getAttribute('lon'),
    ele: q(e, 'ele'),
    p: q(e, 'power'),
    cad: q(e, 'cad'),
    hr: q(e, 'hr'),
    t: Date.parse(e.getElementsByTagNameNS('*', 'time')[0]?.textContent) / 1000
  }));
  if (pts.length < 2 || pts.some(p => !isFinite(p.t))) throw new Error('Le GPX doit contenir des points horodatés.');
  if (!pts.some(p => p.p !== null)) throw new Error('Ce GPX ne contient pas de données de puissance.');
  return pts;
}
