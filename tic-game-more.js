function attachTick(t){
  if (t.stuck || t.flung || cat.inv>0) return;
  t.stuck = true;
  cat.attached++;
  cat.inv = 0.55;
  shake = Math.max(shake || 0, 16);
  flash = 0.35;
  burst(cat.x, cat.y, '#6b2b1e', 28, 120);
  // Red flash on Garfield
  cat.hurtFlash = 0.4;
  // Floating stuck text
  addFloatText(cat.x, cat.y - 30, '+STUCK', '#ff4444');
  if (typeof playBeep === 'function') playBeep(180, 0.15, 'sawtooth');
  for (let i=0;i<10;i++){
    particles.push({
      x:cat.x, y:cat.y,
      vx:rand(-70,70), vy:rand(-90,20),
      life:rand(0.5,1.0), size:rand(2.2,3.8),
      c:'#ff7f00'
    });
  }
  if (typeof say === 'function'){
    const lines = ['Ugh!', 'Get off!', 'Not the tics!', 'I hate this.'];
    say('cat', lines[Math.floor(Math.random()*lines.length)], 1.8);
  }
}

function burst(x,y,c, count, speed){
  count = count || 16;
  speed = speed || 80;
  for (let i=0;i<count;i++){
    const ang = rand(0, Math.PI*2);
    const spd = rand(speed*0.45, speed);
    particles.push({
      x, y,
      vx: Math.cos(ang)*spd,
      vy: Math.sin(ang)*spd - 18,
      life: rand(0.4, 1.0),
      size: rand(1.8, 3.2),
      c: c || '#c45a3a'
    });
  }
}

let score = 0;
let combo = 0;
let comboTimer = 0;
let floatTexts = [];

function addFloatText(x, y, text, color){
  floatTexts.push({x, y, text, color: color || '#fff', life: 1.2, vy: -40});
}

function updateFloatTexts(dt){
  floatTexts = floatTexts.filter(ft => {
    ft.life -= dt;
    ft.y += ft.vy * dt;
    return ft.life > 0;
  });
}

function drawFloatTexts(){
  for (const ft of floatTexts){
    const a = Math.min(1, ft.life * 1.5);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = ft.color;
    ctx.font = '700 18px Outfit,sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }
}

function addScore(points){
  const mult = Math.max(1, combo);
  score += points * mult;
  combo++;
  comboTimer = 2.4;
  if (points > 0) addFloatText(cat ? cat.x : W/2, (cat ? cat.y : H/2) - 20, '+' + (points * mult), '#e8a54b');
}

function updateScore(dt){
  if (comboTimer > 0){
    comboTimer -= dt;
    if (comboTimer <= 0) combo = 0;
  }
  updateFloatTexts(dt);
}

let dashTrail = [];

function addDashTrail(){
  if (!cat || !cat.dashTime || cat.dashTime <= 0) return;
  for (let i=0; i<3; i++){
    dashTrail.push({
      x: cat.x + rand(-5,5),
      y: cat.y + rand(-3,3),
      life: 0.32,
      size: rand(3.5, 7)
    });
  }
}

function updateDashTrail(dt){
  dashTrail = dashTrail.filter(t => {
    t.life -= dt;
    return t.life > 0;
  });
}

function drawDashTrail(){
  for (const t of dashTrail){
    ctx.globalAlpha = Math.min(0.7, t.life * 2.2);
    ctx.fillStyle = '#ff9a30';
    ctx.beginPath();
    ctx.arc(t.x, t.y, t.size * (t.life / 0.32), 0, Math.PI*2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawScore(){
  if (state !== 'play' && state !== 'rescue') return;
  ctx.save();
  ctx.fillStyle = 'rgba(232,165,75,0.92)';
  ctx.font = '600 16px Outfit,sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('SCORE ' + score, W - 16, 26);
  if (combo > 1){
    ctx.fillStyle = '#ff7f00';
    ctx.font = '700 20px Outfit,sans-serif';
    ctx.fillText(combo + 'x', W - 16, 48);
  }
  ctx.restore();
  drawFloatTexts();
}

// Simple Web Audio beeps
let audioCtx;
function playBeep(freq, dur, type){
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.12, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + dur);
  } catch(e) {}
}

function startGame(from){
  if (from==='fresh'){
    level = 0;
    score = 0;
    combo = 0;
  }
  spawnLevel(level);
  aim = null;
  state = 'play';
  ui.classList.add('hidden');
}

function goToClaim(kind){
  try {
    localStorage.setItem('fit_tic_done', '1');
    localStorage.setItem('fit_tic_level', String(level+1));
    localStorage.setItem('fit_tic_score', String(score));
  } catch (e) {}
  const q = new URLSearchParams({
    from: 'tic',
    level: String(level+1)
  });
  if (kind === 'clear') q.set('clear', '1');
  location.href = '/claim.html?' + q.toString();
}

function beginRescue(){
  state = 'rescue';
  const stuck = ticks.filter(t => t.stuck);
  stuck.forEach((t, i) => {
    t.peelAt = stuck.length ? (i + 0.35) / (stuck.length + 0.4) : 0.4;
  });
  rescue = { t: 0, dur: Math.max(1.7, 1.25 + stuck.length * 0.16), count: cat.attached };
  burst(human.x, human.y-10, '#f3c27a', 22, 90);
  if (typeof playBeep === 'function') playBeep(440, 0.25, 'triangle');
  if (typeof say === 'function'){
    say('jon', 'Gotcha!', 2.0);
    setTimeout(() => { if (typeof say === 'function') say('cat', 'About time.', 1.8); }, 400);
  }
}

function finishRescue(){
  best = Math.max(best, level+1);
  localStorage.setItem('tic-best-level', String(best));
  if (level >= LEVELS.length-1) goToClaim('clear');
  else show('win');
}

function show(kind){
  state = kind;
  ui.classList.remove('hidden');
  if (kind==='title'){
    eyeEl.textContent = best ? ('Best reach · ' + parkName(best-1) + ' / 10') : '10 dog parks';
    titleEl.textContent = 'TIC';
    copyEl.textContent = 'You are Garfield. I hate Mondays, and I hate tics even more. Beat ten dog parks. Start with eight tics, then one more each level. Odie sheds two fleas and chases harder every playground. Reach Jon before the lamp burns out. Clear all ten to claim.';
    goBtn.textContent = 'Find them';
  } else if (kind==='win'){
    eyeEl.textContent = parkName(level) + ' · ' + (level+1) + ' / 10';
    titleEl.textContent = 'Safe';
    const clean = (rescue && rescue.count === 0);
    copyEl.textContent = clean
      ? 'Clean run. Jon grounds the stuck energy off you. Odie dropped '+fleasDropped+' flea'+(fleasDropped===1?'':'s')+'. Score: '+score+'. Next: '+parkName(level+1)+' — harder chase, more tics.'
      : 'Jon runs a circle and flings '+(rescue?rescue.count:0)+' pest'+((rescue?rescue.count:0)===1?'':'s')+' into the dark. Odie dropped '+fleasDropped+' flea'+(fleasDropped===1?'':'s')+'. Score: '+score+'. Next: '+parkName(level+1)+'.';
    goBtn.textContent = parkName(level+1);
  } else if (kind==='clear'){
    eyeEl.textContent = 'Dog Park 10';
    titleEl.textContent = 'Home';
    copyEl.textContent = 'Ten parks clear. Jon grounded every last tic and flea. The lamp held. Final score: '+score+'. Head to Studio for more practice, then claim your wallet.';
    goBtn.textContent = 'Claim wallet';
  } else if (kind==='lose'){
    eyeEl.textContent = 'Lamp out · ' + parkName(level);
    titleEl.textContent = 'Too late';
    copyEl.textContent = 'The park goes dark. Tics keep their hold. Jon is just a shape in the night. I hate when that happens. Score: '+score+'.';
    goBtn.textContent = 'Try ' + parkName(level) + ' again';
  }
}

function updateRescue(dt){
  rescue.t += dt;
  const p = Math.min(1, rescue.t / rescue.dur);
  const ang = rescue.t * 6.4;
  const radius = 36 + Math.sin(rescue.t * 5.2) * 5;
  human.x = cat.x + Math.cos(ang) * radius;
  human.y = cat.y + Math.sin(ang) * radius * 0.74;
  human.facing = ang + Math.PI/2;
  human.run = 1;
  cat.vx = 0; cat.vy = 0;
  for (const t of ticks){
    t.phase += dt * 12;
    if (t.stuck && !t.flung){
      if (p >= t.peelAt){
        t.flung = true;
        t.stuck = false;
        cat.attached = Math.max(0, cat.attached-1);
        const throwA = ang + rand(-0.35, 0.35);
        t.vx = Math.cos(throwA) * rand(210, 280);
        t.vy = Math.sin(throwA) * rand(210, 280);
        burst(t.x, t.y, '#b44532', 14, 70);
        shake = 5;
        addScore(15);
        if (typeof playBeep === 'function') playBeep(520 + Math.random()*100, 0.08, 'square');
      } else {
        t.orbit += dt * 9;
        t.x = cat.x + Math.cos(t.orbit) * (cat.r + 6);
        t.y = cat.y + Math.sin(t.orbit) * (cat.r * 0.7 + 4);
      }
    } else if (t.flung){
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      t.vx *= 0.985; t.vy *= 0.985;
    } else {
      const dx = t.x - cat.x, dy = t.y - cat.y;
      const d = Math.hypot(dx,dy) || 1;
      t.vx = (dx/d) * 90;
      t.vy = (dy/d) * 90;
      t.x += t.vx * dt;
      t.y += t.vy * dt;
    }
  }
  particles = particles.filter(pt=>{
    pt.life -= dt; pt.x += pt.vx*dt; pt.y += pt.vy*dt; pt.vy += 80*dt;
    return pt.life>0;
  });
  shake *= 0.86;
  flash = Math.max(0, flash-dt);
  if (cat.hurtFlash) cat.hurtFlash = Math.max(0, cat.hurtFlash - dt);
  updateScore(dt);
  if (rescue.t >= rescue.dur) finishRescue();
}

function update(dt){
  if (state==='rescue'){ updateRescue(dt); return; }
  if (state!=='play') return;
  timeLeft -= dt;
  if (timeLeft <= 0){
    timeLeft = 0;
    show('lose');
    return;
  }
  let ax=0, ay=0;
  if (keys['arrowleft']||keys['a']) ax -= 1;
  if (keys['arrowright']||keys['d']) ax += 1;
  if (keys['arrowup']||keys['w']) ay -= 1;
  if (keys['arrowdown']||keys['s']) ay += 1;
  ax += joy.x; ay += joy.y;
  if (aim){
    const dx = aim.x - cat.x, dy = aim.y - cat.y;
    if (Math.hypot(dx,dy) < 8) aim = null;
    else { ax += dx; ay += dy; }
  }
  const mag = Math.hypot(ax,ay);
  if (mag>1){ ax/=mag; ay/=mag; }
  if (!cat.dashCd) cat.dashCd = 0;
  if (!cat.dashTime) cat.dashTime = 0;
  cat.dashCd = Math.max(0, cat.dashCd - dt);
  if (keys[' '] && cat.dashCd <= 0 && state==='play'){
    cat.dashTime = 0.22;
    cat.dashCd = 2.8;
    keys[' '] = false;
    shake = Math.max(shake, 6);
    burst(cat.x, cat.y, '#e8a54b', 18, 100);
    if (typeof playBeep === 'function') playBeep(320, 0.12, 'square');
  }
  if (cat.dashTime > 0){
    cat.dashTime -= dt;
    const dashSpd = 420;
    cat.vx = ax * dashSpd;
    cat.vy = ay * dashSpd;
    addDashTrail();
  } else {
    const slow = 1 / (1 + cat.attached*0.22);
    const spd = 168 * slow;
    cat.vx = ax*spd; cat.vy = ay*spd;
  }
  cat.x += cat.vx*dt; cat.y += cat.vy*dt;
  cat.inv = Math.max(0, cat.inv-dt);
  if (cat.hurtFlash) cat.hurtFlash = Math.max(0, cat.hurtFlash - dt);
  resolveBush(cat);
  cat.hidden = false;
  for (const b of bushes){
    if (circleHitsRect(cat, b) && Math.hypot(cat.vx, cat.vy) < 40){
      cat.hidden = true;
      break;
    }
  }
  if (dog){
    dog.phase += dt;
    dog.nextDrop -= dt;
    if (dog.nextDrop <= 0 && dog.dropLeft > 0){
      dropFleaFromDog();
      dog.nextDrop = dog.dropLeft ? rand(1.1, 2.2) : 99;
    }
    // Charge telegraph
    if (!dog.charge) dog.charge = 0;
    if (Math.random() < 0.004 && dog.charge <= 0 && cat && dist(dog, cat) > 60 && dist(dog, cat) < 200){
      dog.charge = 0.6;
      if (typeof say === 'function') say('odie', 'AARF!', 1.0);
      if (typeof playBeep === 'function') playBeep(140, 0.2, 'sawtooth');
    }
    if (dog.charge > 0){
      dog.charge -= dt;
      // Visual pulse while charging
    }
    const wander = Math.max(16, 34 - level * 2);
    const chase = 22 + level * 10 + (dog.charge > 0 ? 80 : 0);
    dog.vx = Math.cos(dog.phase * 0.55) * wander;
    dog.vy = Math.sin(dog.phase * 0.37) * wander * 0.7;
    if (cat){
      const gap = Math.hypot(cat.x - dog.x, cat.y - dog.y) || 1;
      let pull = gap < 26 ? chase * 0.15 : chase;
      if (level >= 4 && Math.random() < 0.008 && gap > 40 && gap < 180){
        pull *= 2.4;
        dog.phase += 1.2;
      }
      dog.vx += ((cat.x - dog.x) / gap) * pull;
      dog.vy += ((cat.y - dog.y) / gap) * pull;
    }
    dog.x += dog.vx * dt;
    dog.y += dog.vy * dt;
    if (dog.vx > 6) dog.facing = 1;
    if (dog.vx < -6) dog.facing = -1;
    dog.x = clamp(dog.x, 70, W - 90);
    dog.y = clamp(dog.y, 50, H - 50);
    resolveBush(dog);
  }
  for (const t of ticks){
    t.phase += dt*8;
    if (t.onDog && dog){
      const a = dog.phase * 2 + t.orbit;
      t.x = dog.x + Math.cos(a) * 14;
      t.y = dog.y + Math.sin(a) * 8 - 8;
      t.jumpCd -= dt;
      if (t.jumpCd <= 0 && cat && dist(t, cat) < 120){
        t.onDog = false;
        const ang = Math.atan2(cat.y - t.y, cat.x - t.x);
        t.vx = Math.cos(ang) * (t.speed + 60);
        t.vy = Math.sin(ang) * (t.speed + 60) - 40;
        if (typeof say === 'function') say('odie', 'AARF!', 1.2);
        if (typeof playBeep === 'function') playBeep(200, 0.1, 'square');
      }
      continue;
    }
    if (t.stuck){
      t.orbit += dt*(2.2 + cat.attached*0.15);
      t.x = cat.x + Math.cos(t.orbit)* (cat.r + 6);
      t.y = cat.y + Math.sin(t.orbit)* (cat.r*0.7 + 4);
      continue;
    }
    if (t.fall && t.fall > 0){
      t.fall -= dt;
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      t.vy += 220 * dt;
      t.vx *= 0.96;
      continue;
    }
    const dx = cat.x - t.x, dy = cat.y - t.y;
    const d = Math.hypot(dx,dy)||1;
    const jitter = Math.sin(t.phase*0.7)*0.35;
    const hop = t.kind === 'flea' ? 1.18 : 1;
    let spdMult = hop;
    if (cat.hidden) spdMult *= 0.35;
    t.vx = (dx/d)*t.speed*spdMult + Math.cos(t.phase)*28 + jitter*40;
    t.vy = (dy/d)*t.speed*spdMult + Math.sin(t.phase*1.3)*28;
    t.x += t.vx*dt; t.y += t.vy*dt;
    resolveBush(t);
    if (dist(t, cat) < cat.r + t.r - 2) attachTick(t);
  }
  if (dist(cat, human) < cat.r + human.r + 8){
    beginRescue();
    return;
  }
  particles = particles.filter(p=>{
    p.life -= dt; p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 80*dt;
    return p.life>0;
  });
  updateDashTrail(dt);
  updateScore(dt);
  shake *= 0.86;
  flash = Math.max(0, flash-dt);
}
