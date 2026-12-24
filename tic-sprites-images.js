// Image sprites for TIC game - loads from .b64 files and removes white backgrounds.
// Garfield and Jon use chunked real art. Light animation added.
const spriteImages = {};
const spriteReady = { garfield: false, odie: false, jon: false, tic: false };

function makeTransparent(img, name) {
  try {
    if (!img.naturalWidth) return;
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const cx = c.getContext('2d');
    cx.drawImage(img, 0, 0);
    const id = cx.getImageData(0, 0, c.width, c.height);
    const d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i+1], b = d[i+2];
      if (r > 230 && g > 230 && b > 230) d[i+3] = 0;
    }
    cx.putImageData(id, 0, 0);
    const clean = new Image();
    clean.onload = () => { spriteReady[name] = true; };
    clean.onerror = () => { console.warn('clean image failed', name); };
    clean.src = c.toDataURL('image/png');
    spriteImages[name] = clean;
  } catch (e) {
    console.warn('transparent process failed', name, e);
  }
}

async function loadSprite(name) {
  try {
    const res = await fetch('/tic-sprites/' + name + '.b64');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const b64 = (await res.text()).trim();
    if (b64.length < 100) throw new Error('sprite data too short');
    const img = new Image();
    img.onload = () => { makeTransparent(img, name); };
    img.onerror = () => { console.warn('Failed to decode sprite', name); };
    img.src = 'data:image/png;base64,' + b64;
  } catch (e) {
    console.warn('Failed to load sprite', name, e);
  }
}

async function loadChunked(name, count) {
  try {
    let b64 = '';
    for (let i = 0; i < count; i++) {
      const res = await fetch('/tic-sprites/' + name + '_c' + i + '.txt');
      if (!res.ok) throw new Error('chunk ' + i);
      b64 += (await res.text()).trim();
    }
    const img = new Image();
    img.onload = () => { makeTransparent(img, name); };
    img.onerror = () => { console.warn('Failed to decode chunked', name); };
    img.src = 'data:image/png;base64,' + b64;
  } catch (e) {
    console.warn('Failed to load chunked', name, e);
  }
}

loadChunked('garfield', 18);
loadSprite('odie');
loadChunked('jon', 10);
loadSprite('tic');

// Optimized draw with light animation (bob, squash, lean)
function drawImageSprite(img, x, y, w, h, flip, opts) {
  if (!img || !img.complete || !img.naturalWidth) return false;
  opts = opts || {};
  const bob = opts.bob || 0;
  const squash = opts.squash || 1;
  const lean = opts.lean || 0;
  ctx.save();
  ctx.translate(x, y + bob);
  if (flip) ctx.scale(-1, 1);
  ctx.rotate(lean);
  ctx.scale(squash, 1 / Math.max(0.85, squash));
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
  return true;
}

const _origDrawCat = typeof drawCat === 'function' ? drawCat : null;
const _origDrawDog = typeof drawDog === 'function' ? drawDog : null;
const _origDrawHuman = typeof drawHuman === 'function' ? drawHuman : null;
const _origDrawTick = typeof drawTick === 'function' ? drawTick : null;

drawCat = function() {
  if (spriteReady.garfield && cat && spriteImages.garfield && spriteImages.garfield.naturalWidth) {
    const t = performance.now();
    const spd = Math.hypot(cat.vx || 0, cat.vy || 0);
    const moving = spd > 20;
    const bob = Math.sin(t / (moving ? 120 : 400)) * (moving ? 2.2 : 0.8);
    const squash = moving ? (1 + Math.sin(t / 90) * 0.04) : 1;
    const lean = moving ? Math.max(-0.12, Math.min(0.12, (cat.vx || 0) / 800)) : 0;
    const flip = (cat.vx || 0) < -15;
    const size = 54 + Math.min(8, (cat.attached || 0) * 1.2);
    if (drawImageSprite(spriteImages.garfield, cat.x, cat.y, size, size, flip, { bob, squash, lean })) return;
  }
  if (_origDrawCat) _origDrawCat();
};

drawDog = function() {
  if (spriteReady.odie && dog && spriteImages.odie && spriteImages.odie.naturalWidth) {
    const bob = Math.sin(dog.phase * 8) * 2.4;
    const squash = 1 + Math.sin(dog.phase * 6) * 0.05;
    const lean = dog.facing * 0.08;
    const flip = dog.facing < 0;
    if (drawImageSprite(spriteImages.odie, dog.x, dog.y, 62, 62, flip, { bob, squash, lean })) return;
  }
  if (_origDrawDog) _origDrawDog();
};

drawHuman = function() {
  if (spriteReady.jon && human && spriteImages.jon && spriteImages.jon.naturalWidth) {
    const t = performance.now();
    let bob = 0, lean = 0, squash = 1;

    if (state === 'rescue' && rescue) {
      // Arm rubbing motion: side-to-side lean + small vertical bounce matching the circular hands
      const rub = rescue.hand || (t / 160);
      lean = Math.sin(rub * 1.6) * 0.18;
      bob = Math.cos(rub * 1.6) * 2.2 + Math.sin(rub * 3.2) * 0.8;
      squash = 1 + Math.abs(Math.sin(rub * 1.6)) * 0.04;
    } else {
      // Normal walking
      const stride = t / 280;
      const step = Math.sin(stride);
      bob = step * 1.1 + Math.sin(stride * 2) * 0.35;
      lean = step * 0.035;
      squash = 1 + Math.abs(step) * 0.015;
    }

    // 1.5x original size (52x70)
    if (drawImageSprite(spriteImages.jon, human.x, human.y, 78, 105, false, { bob, lean, squash })) return;
  }
  if (_origDrawHuman) _origDrawHuman();
};

drawTick = function(t) {
  if (spriteReady.tic && t && !t.stuck && spriteImages.tic && spriteImages.tic.naturalWidth) {
    const size = t.kind === 'flea' ? 20 : 24;
    const ang = Math.atan2(t.vy || 0.01, t.vx || 0.01);
    const bob = Math.sin(performance.now() / 80 + t.x) * 0.6;
    ctx.save();
    ctx.translate(t.x, t.y + bob);
    ctx.rotate(ang);
    if (drawImageSprite(spriteImages.tic, 0, 0, size, size, false)) {
      ctx.restore();
      return;
    }
    ctx.restore();
  }
  if (_origDrawTick) _origDrawTick(t);
};
