// Lecture d'un fichier FIT : seuls les messages « record » (n° 20) sont utiles
function parseFit(buf) {
  const v = new DataView(buf), bad = () => new Error('Ce fichier n’est pas un FIT lisible.'), pts = [];
  let start = 0;
  try {
    while (start + 12 <= v.byteLength) {
      const hs = v.getUint8(start);
      if (hs < 12 || v.getUint32(start + 8) !== 0x2E464954) {
        if (start) break;
        throw bad()
      }
      const end = start + hs + v.getUint32(start + 4, true), defs = {};
      let o = start + hs, last = 0;
      while (o < end) {
        const h = v.getUint8(o++), compressed = h & 0x80, local = compressed ? (h >> 5) & 3 : h & 15;
        if (!compressed && h & 0x40) {
          const le = v.getUint8(o + 1) === 0, num = v.getUint16(o + 2, le), n = v.getUint8(o + 4), fields = [];
          let size = 0;
          o += 5;
          for (let i = 0; i < n; i++, o += 3) {
            const len = v.getUint8(o + 1);
            fields.push([v.getUint8(o), size, len]);
            size += len
          }
          if (h & 0x20) {
            const nd = v.getUint8(o++);
            for (let i = 0; i < nd; i++, o += 3) size += v.getUint8(o + 1)
          }
          defs[local] = {le, num, fields, size};
          continue;
        }
        const d = defs[local];
        if (!d) throw bad();
        const r = {};
        for (const [id, off, len] of d.fields) {
          const p = o + off, signed = id <= 1 && d.num === 20;
          let x = null;
          if (len === 1) {
            x = v.getUint8(p);
            if (x === 0xFF) x = null
          } else if (len === 2) {
            x = v.getUint16(p, d.le);
            if (x === 0xFFFF) x = null
          } else if (len === 4) {
            x = signed ? v.getInt32(p, d.le) : v.getUint32(p, d.le);
            if (x === (signed ? 0x7FFFFFFF : 0xFFFFFFFF)) x = null
          }
          r[id] = x;
        }
        o += d.size;
        if (r[253] != null) last = r[253];
        else if (compressed) {
          last += ((h & 31) - (last & 31) + 32) % 32;
          r[253] = last
        }
        if (d.num !== 20 || r[253] == null) continue;
        const alt = r[78] ?? r[2], deg = x => x == null ? null : x * 180 / 2 ** 31;
        pts.push({
          t: r[253] + 631065600, lat: deg(r[0]), lon: deg(r[1]), ele: alt == null ? null : alt / 5 - 500,
          d: r[5] == null ? null : r[5] / 100, hr: r[3] ?? null, cad: r[4] ?? null, p: r[7] ?? null
        });
      }
      start = end + 2;
    }
  } catch (e) {
    throw bad()
  }
  if (pts.length < 2) throw new Error('Ce FIT ne contient pas de données de séance.');
  if (!pts.some(p => p.p !== null)) throw new Error('Ce FIT ne contient pas de données de puissance.');
  return pts;
}
