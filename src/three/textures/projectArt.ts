// Built-in sample drawings, used when a project has no image of its own.
export type ArtKind = 'waves' | 'lanterns' | 'flowers' | 'planets' | 'city'
  | 'people' | 'pulse' | 'gem' | 'rings' | 'route' | 'plate';

export function drawArt(kind: ArtKind): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 640;
  const g = c.getContext('2d')!;
  let seed = 7;
  const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const bg = (a: string, b: string) => {
    const l = g.createLinearGradient(0, 0, 0, 640);
    l.addColorStop(0, a);
    l.addColorStop(1, b);
    g.fillStyle = l;
    g.fillRect(0, 0, 1024, 640);
  };
  const disc = (x: number, y: number, r: number, f: string) => {
    g.fillStyle = f;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  };
  const halo = (x: number, y: number, r: number, col: string) => {
    const l = g.createRadialGradient(x, y, 0, x, y, r);
    l.addColorStop(0, col);
    l.addColorStop(1, 'transparent');
    g.fillStyle = l;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  };
  if (kind === 'waves') {
    bg('#ff9d7a', '#26348f');
    disc(700, 215, 95, '#ffe2b8');
    for (let i = 0; i < 26; i++) {
      g.beginPath();
      g.moveTo(0, 640);
      for (let x = 0; x <= 1024; x += 8)
        g.lineTo(
          x,
          230 + i * 17 + Math.sin(x * 0.008 + i * 0.5) * (8 + i * 1.5) + Math.sin(x * 0.021 - i * 0.3) * 7,
        );
      g.lineTo(1024, 640);
      g.fillStyle = `hsl(${196 + i * 1.6} 80% ${62 - i * 2}%)`;
      g.fill();
      g.strokeStyle = '#ffffff55';
      g.lineWidth = 1.5;
      g.stroke();
    }
  }
  if (kind === 'lanterns') {
    bg('#1c1147', '#7a2360');
    for (let r = 0; r < 4; r++) {
      g.strokeStyle = '#ffc98a66';
      g.lineWidth = 2;
      const y0 = 50 + r * 135;
      g.beginPath();
      g.moveTo(0, y0);
      g.quadraticCurveTo(512, y0 + 110, 1024, y0);
      g.stroke();
      for (let i = 0; i < 8; i++) {
        const u = (i + 0.5 + (r % 2) * 0.4) / 8.4,
          x = u * 1024,
          y = y0 + 220 * u * (1 - u) + 44,
          s = 26 + r * 5;
        halo(x, y, s * 3.2, '#ff9b4a99');
        g.fillStyle = ['#ffb347', '#ff6f61', '#ffd97a'][(i + r) % 3];
        g.beginPath();
        g.ellipse(x, y, s, s * 1.15, 0, 0, 7);
        g.fill();
        g.strokeStyle = '#7a236066';
        for (const k of [-0.5, 0, 0.5]) {
          g.beginPath();
          g.ellipse(x, y, Math.abs(s * k) + 1, s * 1.15, 0, 0, 7);
          g.stroke();
        }
        g.fillStyle = '#3a1440';
        g.fillRect(x - 10, y - s * 1.25, 20, 7);
        g.fillRect(x - 10, y + s * 1.08, 20, 7);
      }
    }
  }
  if (kind === 'flowers') {
    bg('#063b4f', '#0a7a6c');
    for (let i = 0; i < 13; i++) {
      const x = 50 + i * 78 + R() * 20,
        y = 130 + R() * 300,
        s = 36 + R() * 46,
        n = 7 + (i % 4) * 2;
      g.strokeStyle = '#8ff0c4';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 40 * (R() - 0.5), 500, x + 10, 640);
      g.stroke();
      halo(x, y, s * 2, '#ffffff33');
      for (let p = 0; p < n; p++) {
        g.save();
        g.translate(x, y);
        g.rotate((p / n) * 6.283);
        g.fillStyle = ['#ff8d78', '#ffd36e', '#f7a8e8', '#9fd8ff'][i % 4];
        g.beginPath();
        g.ellipse(s * 0.62, 0, s * 0.5, s * 0.17, 0, 0, 7);
        g.fill();
        g.restore();
      }
      disc(x, y, s * 0.24, '#fff6d8');
    }
  }
  if (kind === 'planets') {
    bg('#2b1a6e', '#0d1a54');
    for (let i = 0; i < 160; i++) disc(R() * 1024, R() * 640, R() * 2.2, '#ffffffaa');
    g.lineWidth = 2;
    for (const r of [150, 255, 380, 520]) {
      g.strokeStyle = '#b9a8ff66';
      g.beginPath();
      g.ellipse(512, 330, r, r * 0.42, -0.2, 0, 7);
      g.stroke();
    }
    halo(512, 330, 210, '#ffcf6b99');
    for (const [x, y, r, a, b] of [
      [512, 330, 70, '#ffcf6b', '#ff8d5c'],
      [365, 372, 26, '#8be0ff', '#3b83e0'],
      [745, 215, 44, '#ff9fc0', '#c2477f'],
      [190, 470, 58, '#a5f0cf', '#2c9c8c'],
      [905, 395, 34, '#ffe7b0', '#d79a4a'],
    ] as [number, number, number, string, string][]) {
      disc(x, y, r, b);
      g.save();
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.clip();
      g.fillStyle = a;
      g.beginPath();
      g.moveTo(x - r, y - r);
      g.lineTo(x + r * 0.5, y - r);
      g.lineTo(x - r * 0.1, y + r * 0.2);
      g.lineTo(x - r, y + r * 0.6);
      g.fill();
      g.fillStyle = '#ffffff33';
      g.beginPath();
      g.moveTo(x + r * 0.5, y - r);
      g.lineTo(x + r, y);
      g.lineTo(x - r * 0.1, y + r * 0.2);
      g.fill();
      g.restore();
    }
  }
  if (kind === 'city') {
    bg('#3a4fc9', '#ff9a86');
    disc(260, 190, 60, '#fff1d6');
    for (let l = 0; l < 3; l++) {
      let x = -20;
      while (x < 1024) {
        const w = 60 + R() * 70,
          h = 130 + R() * 230 - l * 45 + 40,
          y = 640 - h - (2 - l) * 70;
        g.fillStyle = ['#4a49a8', '#2a2f82', '#121a55'][l];
        g.fillRect(x, y, w, 700);
        if (R() > 0.6) g.fillRect(x + w / 2 - 2, y - 34, 4, 34);
        if (l)
          for (let a = x + 10; a < x + w - 12; a += 17)
            for (let b = y + 14; b < 640; b += 24)
              if (R() > 0.5) {
                g.fillStyle = R() > 0.25 ? '#ffd98a' : '#9fe0ff';
                g.fillRect(a, b, 8, 12);
              }
        x += w + 4;
      }
    }
  }
  if (kind === 'people') {
    bg('#1b3fae', '#0a1748');
    const person = (x: number, y: number, r: number, col: string) => {
      halo(x, y, r * 2.4, '#7cc4ff55');
      disc(x, y, r, '#0d2466');
      g.save();
      g.beginPath();
      g.arc(x, y, r * 0.92, 0, 7);
      g.clip();
      disc(x, y - r * 0.22, r * 0.34, col);
      disc(x, y + r * 0.88, r * 0.66, col);
      g.restore();
      g.strokeStyle = col;
      g.lineWidth = 4;
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.stroke();
    };
    const mid = [232, 512, 792];
    g.strokeStyle = '#8fc6ff88';
    g.lineWidth = 3;
    mid.forEach((x, i) => {
      g.beginPath();
      g.moveTo(512, 150);
      g.bezierCurveTo(512, 250, x, 220, x, 330);
      g.stroke();
      for (const dx of [-70, 70]) {
        g.beginPath();
        g.moveTo(x, 330);
        g.bezierCurveTo(x, 430, x + dx, 420, x + dx, 520);
        g.stroke();
        person(x + dx, 520, 40, ['#8be0ff', '#a5f0cf', '#c7b8ff'][i]);
      }
    });
    mid.forEach((x, i) => person(x, 330, 56, ['#8be0ff', '#a5f0cf', '#c7b8ff'][i]));
    person(512, 150, 74, '#ffd98a');
  }
  if (kind === 'pulse') {
    bg('#0b6f86', '#08204f');
    for (let r = 0; r < 5; r++)
      for (let i = 0; i < 9; i++) {
        g.fillStyle = R() > 0.72 ? '#7df0dc66' : '#ffffff14';
        g.beginPath();
        g.roundRect(66 + i * 101, 56 + r * 108, 84, 90, 12);
        g.fill();
      }
    g.lineJoin = 'round';
    for (const [w, col] of [[26, '#5ff5e033'], [8, '#d6fff8']] as [number, string][]) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(0, 330);
      for (const [x, y] of [[250, 330], [290, 285], [330, 330], [370, 330], [405, 140], [455, 500], [495, 330], [560, 330], [600, 270], [645, 330], [1024, 330]]) g.lineTo(x, y);
      g.stroke();
    }
    halo(812, 330, 190, '#ffffff44');
    disc(812, 330, 92, '#f2fffd');
    g.fillStyle = '#0fa3a3';
    g.fillRect(794, 276, 36, 108);
    g.fillRect(758, 312, 108, 36);
  }
  if (kind === 'gem') {
    bg('#3b1f8f', '#0a1550');
    halo(512, 330, 430, '#7a8cff66');
    const top = [[330, 170], [430, 170], [594, 170], [694, 170]];
    const belt = [[232, 292], [400, 292], [624, 292], [792, 292]];
    const tip = [512, 560];
    const face = (pts: number[][], col: string) => {
      g.fillStyle = col;
      g.strokeStyle = '#eaf6ffaa';
      g.lineWidth = 2.5;
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.fill();
      g.stroke();
    };
    face([top[0], belt[0], belt[1]], '#4f8dff');
    face([top[0], top[1], belt[1]], '#9fd4ff');
    face([top[1], top[2], belt[2], belt[1]], '#d9f1ff');
    face([top[2], top[3], belt[2]], '#8fc0ff');
    face([top[3], belt[3], belt[2]], '#3f6df0');
    face([belt[0], belt[1], tip], '#3a6cf2');
    face([belt[1], belt[2], tip], '#86c2ff');
    face([belt[2], belt[3], tip], '#2a49c4');
    for (let i = 0; i < 46; i++) disc(R() * 1024, R() * 640, 1 + R() * 3, '#ffffff99');
    for (const [x, y, r] of [[430, 170, 60], [760, 292, 44], [250, 440, 34]]) {
      g.fillStyle = '#ffffff';
      g.beginPath();
      for (let k = 0; k < 8; k++) {
        const q = k % 2 ? r * 0.12 : r;
        g.lineTo(x + Math.cos((k * Math.PI) / 4) * q, y + Math.sin((k * Math.PI) / 4) * q);
      }
      g.fill();
    }
  }
  if (kind === 'rings') {
    bg('#2a1140', '#08112f');
    g.lineCap = 'round';
    for (const [r, part, col] of [[215, 0.82, '#ff5f8a'], [160, 0.66, '#b8f562'], [105, 0.9, '#58dcff']] as [number, number, string][]) {
      halo(512, 320, r * 1.6, `${col}22`);
      g.lineWidth = 42;
      g.strokeStyle = `${col}33`;
      g.beginPath();
      g.arc(512, 320, r, 0, 7);
      g.stroke();
      g.strokeStyle = col;
      g.beginPath();
      g.arc(512, 320, r, -Math.PI / 2, -Math.PI / 2 + part * 6.2832);
      g.stroke();
    }
    g.lineCap = 'butt';
    for (const side of [0, 1])
      for (let i = 0; i < 7; i++) {
        const h = 50 + R() * 210;
        g.fillStyle = ['#ff5f8a', '#b8f562', '#58dcff'][i % 3];
        g.beginPath();
        g.roundRect((side ? 786 : 44) + i * 29, 500 - h, 17, h, 8);
        g.fill();
      }
    g.fillStyle = '#ffffff';
    g.fillRect(470, 313, 84, 14);
    for (const x of [456, 556]) g.fillRect(x, 288, 14, 64);
  }
  if (kind === 'route') {
    bg('#0d5a52', '#07263f');
    for (let x = 0; x < 9; x++)
      for (let y = 0; y < 6; y++) {
        g.fillStyle = R() > 0.7 ? '#3fae6f' : '#12706a';
        g.beginPath();
        g.roundRect(14 + x * 114, 12 + y * 106, 92, 84, 14);
        g.fill();
      }
    const stops = [[117, 536], [117, 324], [345, 324], [345, 112], [687, 112], [687, 430], [915, 430], [915, 218]];
    g.lineJoin = 'round';
    for (const [w, col] of [[34, '#d4ff7a33'], [12, '#e4ff9c']] as [number, string][]) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      stops.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    }
    stops.forEach(([x, y], i) => {
      halo(x, y, 80, '#e4ff9c55');
      disc(x, y, 26, i === stops.length - 1 ? '#ff8d78' : '#f6ffe0');
      disc(x, y, 11, '#0d5a52');
    });
    g.save();
    g.translate(512, 330);
    g.rotate(-0.6);
    g.fillStyle = '#8df0a0';
    g.beginPath();
    g.moveTo(-120, 0);
    g.quadraticCurveTo(0, -120, 130, 0);
    g.quadraticCurveTo(0, 120, -120, 0);
    g.fill();
    g.strokeStyle = '#0d5a52';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(-160, 0);
    g.lineTo(95, 0);
    g.stroke();
    g.restore();
  }
  if (kind === 'plate') {
    bg('#ff9d5c', '#a8325c');
    halo(512, 330, 420, '#ffe9b066');
    disc(512, 330, 238, '#fff6e6');
    disc(512, 330, 204, '#f6e3cc');
    let from = -Math.PI / 2;
    for (const [part, col] of [[0.42, '#5cc87a'], [0.26, '#ffc247'], [0.2, '#ff6f61'], [0.12, '#6a8cff']] as [number, string][]) {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(512, 330);
      g.arc(512, 330, 180, from + 0.02, from + part * 6.2832 - 0.02);
      g.fill();
      from += part * 6.2832;
    }
    disc(512, 330, 84, '#fff6e6');
    g.fillStyle = '#fff6e6';
    for (const dx of [-26, 0, 26]) g.fillRect(170 + dx, 130, 9, 110);
    g.fillRect(144, 232, 61, 12);
    g.fillRect(167, 240, 15, 270);
    g.beginPath();
    g.ellipse(850, 215, 34, 95, 0, 0, 7);
    g.fill();
    g.fillRect(842, 290, 16, 220);
  }
  return c;
}
