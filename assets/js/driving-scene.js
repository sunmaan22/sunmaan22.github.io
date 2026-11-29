(() => {
  const canvas = document.querySelector('.drive-visual canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  const { width, height } = canvas;
  let seed = 2025;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // Illustration of a candidate path, independent of recorded driving data.
  function point(t, lane = 0) {
    const perspective = t * t;
    const center = 1100 + 210 * Math.sin(t * Math.PI * 1.78) - 253 * perspective;
    return [center + lane * (10 + 292 * perspective), 106 + 750 * perspective];
  }

  const sky = ctx.createRadialGradient(1100, 190, 0, 1100, 220, 900);
  sky.addColorStop(0, '#183c51');
  sky.addColorStop(.43, '#0d2630');
  sky.addColorStop(1, '#071013');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 1700; i++) {
    const x = random() * width;
    const y = 90 + random() * height;
    const weight = random();
    ctx.fillStyle = `rgba(131,204,213,${weight * .15})`;
    ctx.fillRect(x, y, weight < .94 ? 1 : 2, 1);
  }

  ctx.strokeStyle = 'rgba(134,207,216,.17)';
  ctx.lineWidth = 1;
  for (let lane = -3; lane <= 3; lane += .33) {
    ctx.beginPath();
    ctx.moveTo(...point(0, lane));
    for (let t = .01; t <= 1.01; t += .01) ctx.lineTo(...point(t, lane));
    ctx.stroke();
  }

  for (let row = 1; row <= 25; row++) {
    const t = .16 + row / 28;
    ctx.beginPath();
    ctx.moveTo(...point(t, -3));
    ctx.lineTo(...point(t, 3));
    ctx.stroke();
  }

  for (const lane of [-1.31, -.73, 0, .78, 1.4]) {
    const path = ctx.createLinearGradient(0, 96, 0, height);
    path.addColorStop(0, 'rgba(150,241,217,.05)');
    path.addColorStop(.36, lane ? 'rgba(126,228,218,.33)' : '#c5ffe9');
    path.addColorStop(1, lane ? 'rgba(106,196,229,.61)' : '#6fe6ce');
    ctx.strokeStyle = path;
    ctx.lineWidth = lane ? 1 : 2.7;
    if (lane) ctx.setLineDash([5, 9]);
    ctx.beginPath();
    ctx.moveTo(...point(0, lane));
    for (let t = .01; t <= 1.01; t += .01) ctx.lineTo(...point(t, lane));
    ctx.shadowColor = '#7cfbe3';
    ctx.shadowBlur = lane ? 0 : 18;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.setLineDash([]);
  }

  for (let i = 0; i < 800; i++) {
    const t = .12 + random() * .9;
    const lane = (random() < .5 ? -1 : 1) * (.43 + random() ** 2 * 2.22);
    const [x, y] = point(t, lane);
    const light = random();
    ctx.fillStyle = light > .83 ? '#d9ad75' : `rgba(157,247,225,${light * .72})`;
    const size = light > .92 ? 2.4 : 1.15;
    ctx.fillRect(x, y + random() * 8, size, size);
  }

  const [x, y] = point(.76);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.PI / 3.6);
  ctx.strokeStyle = '#ecfff4';
  ctx.fillStyle = '#102329';
  ctx.lineWidth = 2;
  ctx.shadowColor = '#9dffe8';
  ctx.shadowBlur = 20;
  ctx.beginPath();
  ctx.roundRect(-12, -23, 24, 46, 7);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
})();
