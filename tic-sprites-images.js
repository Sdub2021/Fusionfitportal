// Image sprites for TIC game - loads from .b64 files and removes white backgrounds.
// Garfield and Jon use chunked files for higher quality.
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
      const res = await fetch('/tic-sprites/' + name + '_chunk_' + i + '.txt');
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

loadChunked('garfield', 5);
loadSprite('odie');
loadChunked('jon', 4);
loadSprite('tic');

function drawImageSprite(img, x, y, w, h, flip) {
  if (!img || !img.complete || !img.naturalWidth) return false;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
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
    const spd = Math.hypot(cat.vx || 0, cat.vy || 0);
    const bob = Math.sin(performance.now() / 150) * Math.min(1.5, spd / 100);
    const flip = (cat.vx || 0) < -10;
    const size = 52 + Math.min(10, (cat.attached || 0) * 1.5);
    if (drawImageSprite(spriteImages.garfield, cat.x, cat.y + bob, size, size, flip)) return;
  }
  if (_origDrawCat) _origDrawCat();
};

drawDog = function() {
  if (spriteReady.odie && dog && spriteImages.odie && spriteImages.odie.naturalWidth) {
    const bob = Math.sin(dog.phase * 7) * 1.8;
    const flip = dog.facing < 0;
    if (drawImageSprite(spriteImages.odie, dog.x, dog.y + bob, 60, 60, flip)) return;
  }
  if (_origDrawDog) _origDrawDog();
};

drawHuman = function() {
  if (spriteReady.jon && human && spriteImages.jon && spriteImages.jon.naturalWidth) {
    const walk = performance.now() / 220;
    const bob = Math.sin(walk) * 2;
    if (drawImageSprite(spriteImages.jon, human.x, human.y + bob, 50, 68, false)) return;
  }
  if (_origDrawHuman) _origDrawHuman();
};

drawTick = function(t) {
  if (spriteReady.tic && t && !t.stuck && spriteImages.tic && spriteImages.tic.naturalWidth) {
    const size = t.kind === 'flea' ? 20 : 24;
    const ang = Math.atan2(t.vy || 0.01, t.vx || 0.01);
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.rotate(ang);
    if (drawImageSprite(spriteImages.tic, 0, 0, size, size, false)) {
      ctx.restore();
      return;
    }
    ctx.restore();
  }
  if (_origDrawTick) _origDrawTick(t);
};
