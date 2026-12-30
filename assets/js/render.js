const mmss = s => {
  s = Math.round(s);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
};
const dec = v => v.toFixed(1).replace('.', ',');

function draw(name, r) {
  const g = $('c').getContext('2d'), F = 'Inter,system-ui,sans-serif', ink = '#2b3447';
  const text = (t, x, y, size, color = ink, weight = 400, align = 'left', max) => {
    g.font = `${weight} ${size}px ${F}`;
    g.fillStyle = color;
    g.textAlign = align;
    g.fillText(t, x, y, max)
  };
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 1800, 1050);
  {
    const s = Math.min(1800 / LOGO.width, 1050 / LOGO.height), w = LOGO.width * s, h = LOGO.height * s;
    g.globalAlpha = .055;
    g.drawImage(LOGO, (1800 - w) / 2, 1050 - h, w, h);
    g.globalAlpha = 1
  }
  g.textBaseline = 'alphabetic';
  text(name, 90, 75, 41, ink, 700, 'left', 1620);
  const items = [[dec(r.dist / 1000) + ' km', 'Distance'], [Math.round(r.up) + ' m', 'Dénivelé'], [dec(r.speed) + ' km/h', 'Vitesse'], [mmss(r.dur), 'Durée'], [r.cad === null ? '–' : Math.round(r.cad) + ' tr/min', 'Cadence moy.'], [Math.round(r.avg) + ' W', 'Puiss. moy.'], [String(Math.round(r.tss)), 'TSS'], [String(Math.round(r.kcal)), 'kcal']];
  const shown = items.map((it, i) => [...it, ICONS[i]]);
  const wd = shown.map(([v, l]) => {
    g.font = `400 28px ${F}`;
    const a = g.measureText(v).width;
    g.font = `400 19px ${F}`;
    return 60 + Math.max(a, g.measureText(l).width)
  });
  const gap = (1647 - wd.reduce((a, b) => a + b, 0)) / (shown.length - 1);
  let x = 90;
  shown.forEach(([v, l, icon], i) => {
    g.fillStyle = '#dde1e6';
    g.beginPath();
    g.roundRect(x, 142, 49, 49, 10);
    g.fill();
    const [w, h, d] = icon, s = 26 / Math.max(w, h);
    g.save();
    g.translate(x + 24.5 - w * s / 2, 166.5 - h * s / 2);
    g.scale(s, s);
    g.fillStyle = ink;
    g.fill(new Path2D(d));
    g.restore();
    text(v, x + 60, 163, 28, ink);
    text(l, x + 60, 200, 19, '#667085');
    x += wd[i] + gap;
  });
  const C = ['#cfd5da', '#338cff', '#59c05a', '#fdb813', '#fc8a17', '#ff6a3d'];
  const chart = (x, title, vals, cols) => {
    text(title, x, 292, 27, ink, 700);
    const tot = vals.reduce((a, b) => a + b, 0), base = 955, pct = vals.map(v => tot ? v / tot * 100 : 0);
    const scale = 560 / Math.max(60, ...pct), bw = 774 / (vals.length + .5);
    g.strokeStyle = '#e4e7ec';
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(x, 314, 774, 682, 12);
    g.stroke();
    for (let k = 1; k < 7; k++) {
      const y = base - k * (base - 314) / 7;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 774, y);
      g.stroke()
    }
    vals.forEach((v, i) => {
      const bx = x + bw / 4 + i * bw, h = pct[i] * scale;
      g.fillStyle = cols[i];
      g.beginPath();
      g.roundRect(bx + 3, base - Math.max(h, 2), bw - 6, Math.max(h, 2) + 4, h > 12 ? [12, 12, 3, 3] : 3);
      g.fill();
      text(Math.round(pct[i]) + ' %', bx + bw / 2, base - h - 14, 22, '#111', 400, 'center');
      text('Z' + (i + 1), bx + bw / 2, base + 32, 21, '#111', 400, 'center')
    });
  };
  if (r.hasHr) chart(90, 'Zones de fréquence cardiaque', r.hz, [...C.slice(0, 4), C[5]]);
  else {
    text('Zones de fréquence cardiaque', 90, 292, 27, ink, 700);
    text('Pas de données cardiaques dans ce fichier', 90, 340, 22, '#667085')
  }
  chart(963, 'Zones de puissance', r.pz, C);
}
