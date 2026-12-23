// Enhanced TIC game sprites - more impressive visuals
// Replace the original tic-game-sprites.js with this for better look

function drawGrass(){
  const lampPct = timeMax ? Math.max(0.12, timeLeft / timeMax) : 1;
  // Dark soil base
  ctx.fillStyle = '#0f0d0a';
  ctx.fillRect(0,0,W,H);

  // Distant tree silhouettes
  ctx.fillStyle = '#1a1610';
  for (let i = 0; i < 6; i++){
    const tx = (i * 180 + 40) % (W + 100) - 50;
    const th = 80 + (i % 3) * 20;
    ctx.beginPath();
    ctx.moveTo(tx, H);
    ctx.lineTo(tx + 15, H - th * 0.6);
    ctx.lineTo(tx + 30, H);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(tx + 15, H - th * 0.55, 28 + (i%2)*6, 0, Math.PI*2);
    ctx.fill();
  }

  // Grass patches with better variation
  ctx.fillStyle = '#1e1a14';
  for (let i=0;i<22;i++){
    const x = (i*113 + 30) % W;
    const y = (i*67 + 25) % H;
    ctx.globalAlpha = 0.35 + (i%3)*0.08;
    ctx.beginPath();
    ctx.ellipse(x, y, 50 + (i%4)*10, 18, (i*0.3)%0.5, 0, Math.PI*2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Grass blades
  ctx.strokeStyle = '#2a2418';
  ctx.lineWidth = 1.2;
  for (let i=0;i<60;i++){
    const gx = (i * 47 + 10) % W;
    const gy = H * 0.55 + (i * 23) % (H * 0.45);
    const h = 8 + (i%5)*3;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + (i%2?3:-3), gy - h*0.6, gx + (i%3-1)*2, gy - h);
    ctx.stroke();
  }

  // Animated lamp glow with flicker
  const lampX = human ? human.x : W - 70;
  const lampY = human ? human.y - 10 : H * 0.45;
  const flicker = 0.92 + Math.sin(performance.now() / 180) * 0.08 + Math.sin(performance.now() / 70) * 0.04;
  const glowR = 160 + lampPct * 90;
  const g = ctx.createRadialGradient(lampX, lampY, 8, lampX, lampY, glowR);
  g.addColorStop(0, `rgba(255, 210, 100, ${0.28 * lampPct * flicker})`);
  g.addColorStop(0.35, `rgba(255, 170, 60, ${0.12 * lampPct * flicker})`);
  g.addColorStop(0.7, `rgba(200, 120, 40, ${0.04 * lampPct})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0,0,W,H);

  // Ambient dust / fireflies
  if (!window._amb) window._amb = [];
  if (window._amb.length < 24 && Math.random() < 0.06){
    window._amb.push({
      x: rand(0, W), y: rand(H*0.3, H),
      vx: rand(-8, 8), vy: rand(-4, 2),
      life: rand(5, 12), size: rand(1.2, 2.4),
      c: Math.random() > 0.5 ? '#e8c070' : '#a08050'
    });
  }
  window._amb = window._amb.filter(p => {
    p.life -= 0.016;
    p.x += p.vx * 0.016;
    p.y += p.vy * 0.016;
    if (p.life > 0 && p.x > -10 && p.x < W+10 && p.y > 0 && p.y < H){
      ctx.globalAlpha = Math.min(0.55, p.life * 0.07);
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
      ctx.fill();
      return true;
    }
    return false;
  });
  ctx.globalAlpha = 1;

  // Rescue circle
  if (state === 'rescue' && cat){
    ctx.strokeStyle = `rgba(255, 200, 80, ${0.35 + Math.sin(performance.now()/200)*0.1})`;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.ellipse(cat.x, cat.y, 42, 32, 0, 0, Math.PI*2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawBush(b){
  // Layered bush
  ctx.fillStyle = '#243018';
  ctx.beginPath();
  ctx.roundRect(b.x - 2, b.y + 4, b.w + 4, b.h, 18);
  ctx.fill();

  ctx.fillStyle = '#2f3e22';
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 16);
  ctx.fill();
  ctx.strokeStyle = '#1a2010';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Leaf highlights
  ctx.fillStyle = '#3d502c';
  ctx.beginPath();
  ctx.ellipse(b.x + b.w * 0.3, b.y + 10, b.w * 0.35, 14, -0.2, 0, Math.PI*2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(b.x + b.w * 0.65, b.y + 14, b.w * 0.28, 11, 0.3, 0, Math.PI*2);
  ctx.fill();
  ctx.strokeStyle = '#2a3818';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawHuman(){
  const x = human.x, y = human.y;
  const run = state === 'rescue' ? (rescue ? rescue.t : 0) : 0;
  const walk = state === 'play' ? (performance.now() / 220) : run * 12;
  const L = Math.sin(walk) * 4;
  const R = Math.sin(walk + Math.PI) * 4;
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const skin = '#ffd8b0';
  const hair = '#c87830';
  const shirt = '#4a9ee0';
  const pants = '#2a4080';
  const ink = '#111';

  function inked(fn, fill){
    ctx.beginPath();
    fn();
    ctx.fillStyle = fill;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3.2;
    ctx.fill();
    ctx.stroke();
  }

  // Legs
  inked(() => ctx.roundRect(-10, 16 + L * 0.05, 9, 20, 3), pants);
  inked(() => ctx.roundRect(1, 16 + R * 0.05, 9, 20, 3), pants);
  inked(() => ctx.ellipse(-5.5, 36 + L * 0.05, 5.5, 2.8, -0.1, 0, Math.PI*2), '#4a2810');
  inked(() => ctx.ellipse(5.5, 36 + R * 0.05, 5.5, 2.8, 0.1, 0, Math.PI*2), '#4a2810');

  // Body
  inked(() => ctx.roundRect(-14, -6, 28, 26, 4), shirt);

  // Arms
  const armSwing = Math.sin(walk) * 8;
  inked(() => {
    ctx.save();
    ctx.translate(-14, 2);
    ctx.rotate(armSwing * 0.04);
    ctx.roundRect(-4, 0, 8, 18, 3);
    ctx.restore();
  }, shirt);
  inked(() => {
    ctx.save();
    ctx.translate(14, 2);
    ctx.rotate(-armSwing * 0.04);
    ctx.roundRect(-4, 0, 8, 18, 3);
    ctx.restore();
  }, shirt);

  // Head
  inked(() => ctx.ellipse(0, -22, 13, 14, 0, 0, Math.PI*2), skin);
  // Hair
  inked(() => {
    ctx.ellipse(0, -30, 14, 10, 0, Math.PI, Math.PI*2);
    ctx.ellipse(-8, -26, 6, 5, -0.3, 0, Math.PI*2);
    ctx.ellipse(8, -26, 6, 5, 0.3, 0, Math.PI*2);
  }, hair);

  // Face
  ctx.fillStyle = ink;
  ctx.beginPath(); ctx.arc(-4, -24, 1.4, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -24, 1.4, 0, Math.PI*2); ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -18, 3, 0.2, Math.PI - 0.2);
  ctx.stroke();

  // Lamp post hint near Jon
  ctx.strokeStyle = '#3a3020';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(22, 10);
  ctx.lineTo(22, -40);
  ctx.stroke();
  ctx.fillStyle = `rgba(255, 200, 80, ${0.7 * (timeMax ? timeLeft/timeMax : 1)})`;
  ctx.beginPath();
  ctx.arc(22, -44, 8, 0, Math.PI*2);
  ctx.fill();
  ctx.strokeStyle = '#aa7030';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore();
}

function drawCat(){
  const x = cat.x, y = cat.y;
  const spd = Math.hypot(cat.vx || 0, cat.vy || 0);
  const bob = Math.sin(performance.now() / 150) * Math.min(1.2, spd / 120);
  const step = Math.sin(performance.now() / 140) * Math.min(2.2, spd / 80);
  const tailSway = Math.sin(performance.now() / 280 + spd * 0.02) * 8;
  ctx.save();
  ctx.translate(x, y + bob);
  const flip = (cat.vx || 0) < -8 ? -1 : 1;
  ctx.scale(flip, 1);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const orange = '#ff7f00';
  const darkOrange = '#e06000';
  const muzzle = '#ffe8c8';
  const ink = '#111';
  const black = '#0a0a0a';

  function blob(fn, fill, strokeW = 3.8){
    ctx.beginPath();
    fn();
    ctx.fillStyle = fill;
    ctx.strokeStyle = ink;
    ctx.lineWidth = strokeW;
    ctx.fill();
    ctx.stroke();
  }

  // Tail - more dynamic
  ctx.strokeStyle = orange;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-22, 6);
  ctx.quadraticCurveTo(-48 + tailSway * 0.4, 14, -44 + tailSway, -4);
  ctx.quadraticCurveTo(-38 + tailSway * 0.6, -24, -18, -18);
  ctx.stroke();
  ctx.strokeStyle = black;
  ctx.lineWidth = 5;
  ctx.stroke();
  // Tail tip
  ctx.fillStyle = black;
  ctx.beginPath();
  ctx.ellipse(-42 + tailSway * 0.5, -8, 7, 5, 0.4, 0, Math.PI*2);
  ctx.fill();

  // Back legs
  blob(() => ctx.ellipse(-14, 18 + step * 0.06, 9, 5, -0.12, 0, Math.PI*2), orange);
  blob(() => ctx.ellipse(12, 18.5 - step * 0.06, 9, 5, 0.1, 0, Math.PI*2), orange);

  // Body
  blob(() => ctx.ellipse(0, 5, 28, 18, 0, 0, Math.PI*2), orange);

  // Body stripes - cleaner
  ctx.fillStyle = black;
  const stripes = [
    [-16, 2, -10, 14, -14, 4],
    [-4, -2, 6, 12, 0, 0],
    [10, 0, 18, 14, 12, 2]
  ];
  stripes.forEach(s => {
    ctx.beginPath();
    ctx.moveTo(s[0], s[1]);
    ctx.quadraticCurveTo(s[2], s[3], s[4], s[5]);
    ctx.quadraticCurveTo(s[2] + 4, s[3] - 6, s[0], s[1]);
    ctx.fill();
  });

  // Head
  blob(() => ctx.ellipse(14, -8, 20, 18, 0, 0, Math.PI*2), orange);

  // Head stripes
  ctx.fillStyle = black;
  ctx.beginPath();
  ctx.moveTo(6, -16); ctx.quadraticCurveTo(12, -6, 8, 2); ctx.quadraticCurveTo(14, -8, 6, -16); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(14, -18); ctx.quadraticCurveTo(18, -6, 14, 2); ctx.quadraticCurveTo(20, -10, 14, -18); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(20, -16); ctx.quadraticCurveTo(24, -6, 20, 0); ctx.quadraticCurveTo(26, -10, 20, -16); ctx.fill();

  // Ears
  blob(() => {
    ctx.moveTo(6, -14); ctx.lineTo(8, -34); ctx.lineTo(16, -12); ctx.closePath();
  }, orange);
  blob(() => {
    ctx.moveTo(18, -14); ctx.lineTo(22, -36); ctx.lineTo(28, -12); ctx.closePath();
  }, orange);
  // Inner ears
  ctx.fillStyle = '#f5a0b0';
  ctx.beginPath(); ctx.moveTo(8, -14); ctx.lineTo(9.5, -28); ctx.lineTo(13, -12); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(20, -14); ctx.lineTo(22, -30); ctx.lineTo(25, -12); ctx.closePath(); ctx.fill();

  // Eyes
  const blink = Math.sin(performance.now() / 900) > 0.92 ? 0.2 : 1;
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = ink; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.ellipse(10, -6, 6.5, 3.6 * blink, -0.05, 0, Math.PI*2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(20, -6.2, 6.5, 3.6 * blink, 0.05, 0, Math.PI*2); ctx.fill(); ctx.stroke();
  // Pupils
  ctx.fillStyle = black;
  const look = Math.sin(performance.now() / 600) * 0.6;
  ctx.beginPath(); ctx.ellipse(10.5 + look, -5.5, 1.4, 2.2 * blink, 0, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(20.5 + look, -5.7, 1.4, 2.2 * blink, 0, 0, Math.PI*2); ctx.fill();

  // Grumpy brows when ticks attached
  if (cat.attached > 0){
    ctx.strokeStyle = black; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(4, -9); ctx.lineTo(12, -11);
    ctx.moveTo(16, -9.2); ctx.lineTo(24, -11.2);
    ctx.stroke();
  }

  // Muzzle
  blob(() => ctx.ellipse(22, 2, 10, 7, 0, 0, Math.PI*2), muzzle, 2.4);
  // Nose
  ctx.fillStyle = '#e07090';
  ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(26.5, 2.5); ctx.lineTo(21.5, 2.5); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = ink; ctx.lineWidth = 1.4;
  ctx.stroke();
  // Mouth
  ctx.beginPath();
  ctx.moveTo(24, 2.5); ctx.lineTo(24, 4.5);
  ctx.moveTo(24, 4.5); ctx.quadraticCurveTo(27, 6.5, 28.5, 4);
  ctx.stroke();

  // Whiskers
  ctx.strokeStyle = '#ddd'; ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(26, 1); ctx.lineTo(38, -2);
  ctx.moveTo(26, 3); ctx.lineTo(38, 5);
  ctx.moveTo(26, 2); ctx.lineTo(36, 1);
  ctx.stroke();

  // Attached ticks indicator glow
  if (cat.attached > 0){
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#c45a3a';
    ctx.beginPath();
    ctx.arc(0, 0, 22 + cat.attached * 2, 0, Math.PI*2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}
