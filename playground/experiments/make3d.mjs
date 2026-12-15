// Playground-only experiment: "3D galaxy" on the Plain page.
// Makes scripts/stars-x-3d.js and scripts/wind-x-3d.js from the playground's stars-x.js / wind-x.js.
// The source repos are NOT changed. frame.js loads the -3d copies only on Plain with the 3D switch on.
// Usage: node make3d.mjs <playground out folder>     (re-run after every playground refresh)
import fs from 'node:fs';
import path from 'node:path';

const dir = path.join(process.argv[2] || '.', 'scripts');
function patch(file, out, edits) {
  let s = fs.readFileSync(path.join(dir, file), 'utf8');
  for (const [from, to] of edits) {
    const n = s.split(from).length - 1;
    if (n !== 1) throw new Error(file + ': expected 1 match, found ' + n + ' for: ' + from.slice(0, 80));
    s = s.replace(from, () => to);
  }
  fs.writeFileSync(path.join(dir, out), s);
  console.log('wrote', out);
}

// ---------------------------------------------------------------- shared camera
// Points are in the disc's own plane, in units of the radius: x, y in the disc, z up out of it.
// pitch 0 = seen from straight above. Returns screen offsets (units of radius) + perspective scale + depth.
const CAM = `
    function pg3dCam(pitch, yaw, roll, F) {
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const cr = Math.cos(roll), sr = Math.sin(roll);
      return function (x, y, z) {
        const x1 = x * cy - y * sy, y1 = x * sy + y * cy;
        const Y = y1 * cp - z * sp, d = y1 * sp + z * cp;          // d > 0 = nearer to you
        const s = F / (F - d);
        const X = x1 * s, Yp = Y * s;
        return [X * cr - Yp * sr, X * sr + Yp * cr, s, d];
      };
    }
    const pg3dGauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
`;

// ---------------------------------------------------------------- Stars (spiral galaxy)
const STARS_3D = CAM + `
    // a cloud of faint stars around the disc (the halo): they drift past each other as the camera sways
    const pg3dHalo = [];
    for (let i = 0; i < 260; i++) {
      const u = Math.random() * 2 - 1, a = Math.random() * TAU, r = 0.35 + Math.pow(Math.random(), 0.7) * 0.7;
      const q = Math.sqrt(1 - u * u);
      pg3dHalo.push({ x: q * Math.cos(a) * r, y: q * Math.sin(a) * r, z: u * r * 0.55, s: 0.6 + Math.random() * 0.9,
        col: Math.floor(Math.random() * 4), tw: Math.random() * TAU, a: 0.18 + Math.random() * 0.35 });
    }
    function pg3dZ(p) {
      if (p.z3 === undefined) {
        const r = Math.hypot(p.x, p.y);
        const h = p.gi === 0 ? 0.03 + 0.2 * Math.max(0, 1 - r / 0.38) : 0.025 + 0.05 * Math.exp(-r * 3);
        p.z3 = pg3dGauss() * h;
      }
      return p.z3;
    }
    function drawGalaxy3D(now, n, tilt, sizeScale, ci) {
      g.restore();                                             // drop the flat tilt + squash
      const pitch = 0.98 + (my - 0.5) * 0.5 + 0.16 * Math.sin(now / 7000);
      const yaw = (mx - 0.5) * 0.5 + 0.18 * Math.sin(now / 13000);
      const P = pg3dCam(pitch, yaw, tilt, 2.6);
      const cp = Math.cos(pitch);
      const R = radius;
      g.save();
      g.translate(GSIZE / 2, GSIZE / 2);
      g.globalCompositeOperation = 'lighter';

      // haze over the disc, seen at the camera's angle
      g.save(); g.rotate(tilt); g.scale(1, Math.max(0.15, cp));
      const haze = g.createRadialGradient(0, 0, 0, 0, 0, R * 1.15);
      haze.addColorStop(0, 'rgba(' + PINK + ',' + (0.10 * ci) + ')');
      haze.addColorStop(0.5, 'rgba(' + PURPLE + ',' + (0.08 * ci) + ')');
      haze.addColorStop(1, 'rgba(90,30,160,0)');
      g.fillStyle = haze; g.beginPath(); g.arc(0, 0, R * 1.15, 0, TAU); g.fill();
      g.restore();

      // dust and stars, split into the far half (behind the core) and the near half (in front of it)
      const pass = (front) => {
        for (let gi = 0; gi < RINGS.length; gi++) {
          const ring = RINGS[gi];
          const ang = (now / 1000) * SPIN * ring.sp;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          for (let col = 0; col < COLS.length; col++) {
            for (let ph = 0; ph < 2; ph++) {
              const arr = buckets[gi][col][ph];
              if (!arr.length) continue;
              const shimmer = 0.8 + 0.2 * Math.sin(now / 700 + ph * 3.1 + gi);
              g.globalAlpha = Math.min(1, ring.a * shimmer * (1 + pulse * 0.8) * (front ? 1 : 0.72));
              g.fillStyle = 'rgb(' + COLS[col] + ')';
              g.beginPath();
              for (let i = 0; i < arr.length; i++) {
                const p = arr[i];
                const pe = p.pc.e;
                if (pe < 0.001 || p.c.f <= 0) continue;
                const q = P(p.x * ca - p.y * sa, p.x * sa + p.y * ca, pg3dZ(p));
                if ((q[3] >= 0) !== front) continue;
                const d = Math.min(2.8, p.s * Math.min(1.15, sizeScale) * p.c.f * (0.35 + 0.65 * pe) * q[2]);
                g.rect(q[0] * R - d / 2, q[1] * R - d / 2, d, d);
              }
              g.fill();
            }
          }
        }
        // halo stars
        const ha = (now / 1000) * SPIN * 0.35, hc = Math.cos(ha), hs = Math.sin(ha);
        for (const h of pg3dHalo) {
          const q = P(h.x * hc - h.y * hs, h.x * hs + h.y * hc, h.z);
          if ((q[3] >= 0) !== front) continue;
          const rr = Math.hypot(q[0], q[1]);
          const edge = Math.max(0, Math.min(1, (1.06 - rr) / 0.2));
          if (edge <= 0) continue;
          g.globalAlpha = h.a * edge * (0.6 + 0.4 * Math.sin(now / 800 + h.tw)) * Math.min(1, ci * 1.6);
          g.fillStyle = 'rgb(' + COLS[h.col] + ')';
          const d = Math.min(2.2, h.s * Math.min(1.15, sizeScale) * q[2]);
          g.fillRect(q[0] * R - d / 2, q[1] * R - d / 2, d, d);
        }
        // big glowing stars
        for (const p of brights) {
          const pe = p.pc.e;
          if (pe < 0.001 || p.c.f <= 0) continue;
          const a = (now / 1000) * SPIN * RINGS[p.gi].sp;
          const ca = Math.cos(a), sa = Math.sin(a);
          const q = P(p.x * ca - p.y * sa, p.x * sa + p.y * ca, pg3dZ(p));
          if ((q[3] >= 0) !== front) continue;
          const tw = 0.5 + 0.5 * Math.sin(now / 500 + p.tw);
          const sz = (5 + 5 * tw) * sizeScale * q[2];
          g.globalAlpha = (0.35 + 0.65 * tw) * p.c.f * pe;
          g.drawImage(SPRITES[p.col], q[0] * R - sz, q[1] * R - sz, sz * 2, sz * 2);
        }
        // landing sparkle
        for (const c of clusters) {
          if (c.f <= 0) continue;
          for (const pc of c.pieces) {
            if (pc.flash < 0.02) continue;
            g.globalAlpha = pc.flash * 0.8 * c.f;
            for (const p of pc.parts) {
              if (p.bright) continue;
              const a = (now / 1000) * SPIN * RINGS[p.gi].sp;
              const ca = Math.cos(a), sa = Math.sin(a);
              const q = P(p.x * ca - p.y * sa, p.x * sa + p.y * ca, pg3dZ(p));
              if ((q[3] >= 0) !== front) continue;
              const sz = (2.5 + 2 * pc.flash) * sizeScale * q[2];
              g.drawImage(SPRITES[p.col], q[0] * R - sz, q[1] * R - sz, sz * 2, sz * 2);
            }
          }
        }
      };
      pass(false);

      // the core is a round bulge (not a flat ellipse), sitting in the middle of the disc
      const core = R * 0.42 * shape().core;
      const bloom = Math.min(1, (0.55 + 0.15 * Math.sin(now / 900)) * ci + pulse * 0.5);
      g.save(); g.rotate(tilt); g.scale(1, 0.55 + 0.3 * cp);
      const cg = g.createRadialGradient(0, 0, 0, 0, 0, core);
      cg.addColorStop(0, 'rgba(255,248,225,' + bloom + ')');
      cg.addColorStop(0.25, 'rgba(' + YELLOW + ',' + (0.5 * ci) + ')');
      cg.addColorStop(0.6, 'rgba(' + PINK + ',' + (0.22 * ci) + ')');
      cg.addColorStop(1, 'rgba(' + PURPLE + ',0)');
      g.globalAlpha = 1; g.fillStyle = cg;
      g.beginPath(); g.arc(0, 0, core, 0, TAU); g.fill();
      // a dark dust lane where the near side of the disc passes in front of the bulge
      g.globalCompositeOperation = 'destination-out';
      const laneY = core * 0.16 * Math.sin(pitch) / (0.55 + 0.3 * cp);
      g.translate(0, laneY); g.scale(1, 0.12 + 0.35 * cp);
      const lg = g.createRadialGradient(0, 0, 0, 0, 0, core * 0.95);
      lg.addColorStop(0, 'rgba(0,0,0,0.55)');
      lg.addColorStop(0.6, 'rgba(0,0,0,0.25)');
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = lg; g.beginPath(); g.arc(0, 0, core * 0.95, 0, TAU); g.fill();
      g.restore();
      g.globalCompositeOperation = 'lighter';

      pass(true);
      g.restore();

      // the flying pieces, circling the galaxy in 3D (they bob above and below the disc)
      g.save();
      g.globalCompositeOperation = 'lighter';
      for (const c of clusters) {
        if (c.dead) continue;
        for (const pc of c.pieces) {
          if (pc.landed || !pc.landAt) continue;
          const u = piecePlane(pc, now);
          const left = Math.max(0, Math.min(1, (pc.landAt - now) / 900));
          const q = P(u[0], u[1], 0.22 * Math.sin((now - pc.t0) / 700 + pc.phi0) * left);
          const x = GSIZE / 2 + q[0] * R, y = GSIZE / 2 + q[1] * R;
          pc.trail.push(x, y);
          if (pc.trail.length > 30) pc.trail.splice(0, 2);
          const vis = Math.min(1, Math.max(0, (now - pc.t0) / 90));
          const rgb = 'rgb(' + COLS[pc.col] + ')';
          g.fillStyle = rgb;
          for (let i = 0; i < pc.trail.length; i += 2) {
            const a = i / pc.trail.length;
            g.globalAlpha = a * 0.5 * vis;
            g.beginPath(); g.arc(pc.trail[i], pc.trail[i + 1], pc.size * 0.5 * (0.3 + 0.7 * a) * q[2], 0, TAU); g.fill();
          }
          const hs = pc.size * 3.4 * q[2];
          g.globalAlpha = 0.95 * vis;
          g.drawImage(SPRITES[pc.col], x - hs, y - hs, hs * 2, hs * 2);
          g.globalAlpha = vis;
          g.beginPath(); g.arc(x, y, pc.size / 2 * q[2], 0, TAU); g.fill();
          g.fillStyle = 'rgba(255,255,255,0.9)';
          g.beginPath(); g.arc(x, y, pc.size / 4 * q[2], 0, TAU); g.fill();
        }
      }
      g.restore();
      g.restore();
    }

    function drawGalaxy(now) {`;

patch('stars-x.js', 'stars-x-3d.js', [
  ['\n    function drawGalaxy(now) {', STARS_3D],
  // on the Plain page the 3D galaxy sits in the middle and is big
  ['      const pos = cfg.pos[galaxyKey];', '      const pos = window.__PG3D ? { x: 0.5, y: 0.47 } : cfg.pos[galaxyKey];'],
  ['      GSIZE = Math.round(Math.max(260, Math.min(520, base)) * cfg.galaxySize);',
    '      GSIZE = Math.round(window.__PG3D ? Math.min(window.innerWidth * 0.6, window.innerHeight * 0.92) * cfg.galaxySize / 1.25 : Math.max(260, Math.min(520, base)) * cfg.galaxySize);'],
  ['      const ci = Math.min(1, 0.3 + n * 0.035);\n',
    '      const ci = Math.min(1, 0.3 + n * 0.035);\n      if (window.__PG3D) { drawGalaxy3D(now, n, tilt, sizeScale, ci); return; }\n'],
]);

// ---------------------------------------------------------------- Night Wind (wind swirl = a funnel)
const WIND_3D = CAM + `
    // the swirl becomes a funnel: the streams sink as they spiral in, the eye sits at the bottom
    const pg3dFunnel = (rr) => -0.42 * Math.pow(Math.max(0, 1 - rr), 1.7);
    // motes floating over the funnel: they drift past each other as the camera sways
    const pg3dMotes = [];
    for (let i = 0; i < 140; i++) {
      const r = 0.15 + Math.random() * 0.95;
      pg3dMotes.push({ r, th: Math.random() * TAU, h: 0.04 + Math.random() * 0.4, sp: 0.4 + Math.random() * 0.6,
        s: 0.6 + Math.random() * 1.1, a: 0.2 + Math.random() * 0.4, tw: Math.random() * TAU });
    }
    function pg3dView(t, rot, flat) {
      const pitch = Math.acos(Math.max(0.15, Math.min(0.95, flat))) + 0.14 * Math.sin(t / 7000);
      const yaw = 0.15 * Math.sin(t / 12000);
      return { P: pg3dCam(pitch, yaw, rot, 3), pitch };
    }
`;
patch('wind-x.js', 'wind-x-3d.js', [
  ['      const pos = cfg.pos[swirlKey];', '      const pos = window.__PG3D ? { x: 0.5, y: 0.45 } : cfg.pos[swirlKey];'],
  ['      SSIZE = Math.round(Math.max(240, Math.min(500, base)) * cfg.swirlSize);',
    '      SSIZE = Math.round(window.__PG3D ? Math.min(window.innerWidth * 0.6, window.innerHeight * 0.92) * cfg.swirlSize / 0.9 : Math.max(240, Math.min(500, base)) * cfg.swirlSize);'],
  ['      countLabel.style.top = (r.top + SSIZE / 2 + (SSIZE / 2) * 0.92 * Math.max(0.3, cfg.flatness) + 18) + \'px\';',
    '      countLabel.style.top = (window.__PG3D ? r.top + SSIZE * 0.97 : r.top + SSIZE / 2 + (SSIZE / 2) * 0.92 * Math.max(0.3, cfg.flatness) + 18) + \'px\';'],
  ['\n    function drawGalaxy(o) {', WIND_3D + '\n    function drawGalaxy(o) {'],
  // galaxy collection style: the dust gets a thickness and perspective
  ['          const x = Math.cos(a) * d.r * R, y = Math.sin(a) * d.r * R * flat;\n          const sz = d.s * sc * (0.5 + 0.5 * f) * (1 + fresh * 0.8);\n          sets[d.s > 1.5 || fresh > 0.3 ? 1 : 0][d.col].push(x * cr - y * sr - sz / 2, x * sr + y * cr - sz / 2, sz);',
    '          if (o.P3) {\n            if (d.z3 === undefined) d.z3 = pg3dGauss() * (0.025 + 0.16 * Math.max(0, 1 - d.r / 0.35));\n            const q = o.P3(Math.cos(a) * d.r, Math.sin(a) * d.r, d.z3);\n            const sz = d.s * sc * (0.5 + 0.5 * f) * (1 + fresh * 0.8) * q[2] * q[2];\n            sets[d.s > 1.5 || fresh > 0.3 ? 1 : 0][d.col].push(q[0] * R - sz / 2, q[1] * R - sz / 2, sz);\n            continue;\n          }\n          const x = Math.cos(a) * d.r * R, y = Math.sin(a) * d.r * R * flat;\n          const sz = d.s * sc * (0.5 + 0.5 * f) * (1 + fresh * 0.8);\n          sets[d.s > 1.5 || fresh > 0.3 ? 1 : 0][d.col].push(x * cr - y * sr - sz / 2, x * sr + y * cr - sz / 2, sz);'],
  ['      g.rotate(rot); g.scale(1, Math.max(0.35, flat));\n      g.drawImage(o.eye, -core, -core, core * 2, core * 2);',
    '      g.rotate(rot); g.scale(1, o.P3 ? 0.6 + 0.3 * flat : Math.max(0.35, flat));\n      g.drawImage(o.eye, -core, -core, core * 2, core * 2);'],
  // the camera for this frame
  ['      const proj = (a, rr) => {\n        const x = Math.cos(a) * rr * R, y = Math.sin(a) * rr * R * flat;\n        return [c + x * cr - y * sr, c + x * sr + y * cr];\n      };',
    '      const V3 = window.__PG3D ? pg3dView(t, rot, flat) : null;\n      const P3 = V3 && V3.P;\n      const proj = P3 ? (a, rr) => {\n        const q = P3(Math.cos(a) * rr, Math.sin(a) * rr, pg3dFunnel(rr));\n        return [c + q[0] * R, c + q[1] * R];\n      } : (a, rr) => {\n        const x = Math.cos(a) * rr * R, y = Math.sin(a) * rr * R * flat;\n        return [c + x * cr - y * sr, c + x * sr + y * cr];\n      };'],
  ['        drawCollection(style, { R, rot, flat, t: styleT,', '        drawCollection(style, { P3, R, rot, flat, t: styleT,'],
  // the dark well follows the funnel: rings of the funnel wall, faint, so the depth reads
  ['      g.fillStyle = well;\n      g.beginPath(); g.arc(c, c, R, 0, TAU); g.fill();\n      g.restore();\n',
    '      g.fillStyle = well;\n      g.beginPath(); g.arc(c, c, R, 0, TAU); g.fill();\n      g.restore();\n' +
    '      if (P3) {\n        g.save();\n        g.lineWidth = 0.8;\n        for (let k = 1; k <= 7; k++) {\n          const rr = k / 7.4;\n          g.strokeStyle = `rgba(${MID}, ${0.05 + 0.05 * (1 - rr) + glowUp * 0.04})`;\n          g.beginPath();\n          for (let j = 0; j <= 64; j++) { const p = proj(j / 64 * TAU + t / 4000 * (1 - rr), rr); if (j) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }\n          g.stroke();\n        }\n        g.globalCompositeOperation = \'lighter\';\n        const lc = COLS();\n        for (const m of pg3dMotes) {\n          m.th += dt * spin * 0.35 * m.sp * (0.4 + 0.4 / (m.r + 0.2));\n          const q = P3(Math.cos(m.th) * m.r, Math.sin(m.th) * m.r, pg3dFunnel(m.r) + m.h);\n          const sz = m.s * q[2] * q[2] * Math.max(0.7, S / 420);\n          g.globalAlpha = m.a * (0.55 + 0.45 * Math.sin(t / 900 + m.tw)) * Math.min(1, (1.12 - m.r) / 0.2);\n          g.fillStyle = `rgb(${lc[2]})`;\n          g.fillRect(c + q[0] * R - sz / 2, c + q[1] * R - sz / 2, sz, sz);\n        }\n        g.restore();\n      }\n'],
  // the eye moves down to the bottom of the funnel and looks rounder
  ['      g.translate(c, c); g.rotate(rot); g.scale(1, Math.max(0.35, flat));\n      if (glowUp > 0.01) {',
    '      if (P3) { const e0 = proj(0, 0); g.translate(e0[0], e0[1]); g.rotate(rot); g.scale(1, 0.55 + 0.35 * flat); }\n      else { g.translate(c, c); g.rotate(rot); g.scale(1, Math.max(0.35, flat)); }\n      if (glowUp > 0.01) {'],
]);
