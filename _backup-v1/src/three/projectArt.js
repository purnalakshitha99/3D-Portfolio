// Built-in sample drawings, used when a project has no image of its own.
export function drawArt(kind) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 640;
  const g = c.getContext('2d');
  let seed = 7;
  const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const bg = (a, b) => {
    const l = g.createLinearGradient(0, 0, 0, 640);
    l.addColorStop(0, a);
    l.addColorStop(1, b);
    g.fillStyle = l;
    g.fillRect(0, 0, 1024, 640);
  };
  const disc = (x, y, r, f) => {
    g.fillStyle = f;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  };
  const halo = (x, y, r, col) => {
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
    ]) {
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
  return c;
}
