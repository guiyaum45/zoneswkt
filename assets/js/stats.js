function compute(pts, ftp, hrz) {
  let cad = 0, cn = 0, dist = 0, up = 0, dur = 1, kj = 0, sum = 0;
  const pz = [0, 0, 0, 0, 0, 0], hz = [0, 0, 0, 0, 0], pw = [];
  let hasHr = false;
  const rad = Math.PI / 180, pt = [.55, .75, .9, 1.05, 1.2].map(k => Math.floor(ftp * k + 1e-9));
  pts.forEach((a, i) => {
    const b = pts[i + 1], dt = b ? b.t - a.t : 1, pause = dt > 5 || dt <= 0, w = pause ? 1 : dt, p = a.p || 0;
    for (let s = 0; s < w; s++) pw.push(p);
    if (a.cad > 0) {
      cad += a.cad * w;
      cn += w
    }
    sum += w;
    kj += p * w / 1000;
    pz[pt.filter(v => p > v).length] += w;
    if (a.hr !== null) {
      hasHr = true;
      hz[hrz.filter(v => a.hr >= v).length] += w
    }
    if (!b) return;
    if (pause) {
      dur += 1;
      return
    }
    dur += dt;
    if (a.d != null && b.d != null) dist += b.d - a.d;
    else if (a.lat != null && b.lat != null) dist += 6371000 * Math.hypot((b.lat - a.lat) * rad, (b.lon - a.lon) * rad * Math.cos(a.lat * rad));
    if (a.ele !== null && b.ele !== null && b.ele > a.ele) up += b.ele - a.ele;
  });
  let roll = 0, n = 0, q = 0;
  pw.forEach((p, i) => {
    roll += p;
    if (i >= 30) roll -= pw[i - 30];
    if (i >= 29) {
      q += (roll / 30) ** 4;
      n++
    }
  });
  const avg = kj * 1000 / sum, np = n ? (q / n) ** .25 : avg;
  return {
    cad: cn ? cad / cn : null,
    dist,
    up,
    dur,
    avg,
    speed: dist / dur * 3.6,
    tss: dur * np * np / (ftp * ftp * 3600) * 100,
    kcal: kj * 1.007,
    pz,
    hz,
    hasHr
  };
}
