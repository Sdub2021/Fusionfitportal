// Image sprites for TIC game - loads the generated character images from base64 files
const spriteImages = {};
const spriteReady = { garfield: false, odie: false, jon: false, tic: false };

async function loadSprite(name) {
  try {
    const res = await fetch('/tic-sprites/' + name + '.b64');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const b64 = await res.text();
    const img = new Image();
    img.onload = () => { spriteReady[name] = true; };
    img.onerror = () => { console.warn('Failed to decode sprite', name); };
    img.src = 'data:image/png;base64,' + b64.trim();
    spriteImages[name] = img;
  } catch (e) {
    console.warn('Failed to load sprite', name, e);
  }
}

loadSprite('garfield');
loadSprite('odie');
loadSprite('jon');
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

// Capture originals FIRST (before any reassignment), then override with expressions
// so function declarations don't hoist over the capture and cause infinite recursion.
const _origDrawCat = typeof drawCat === 'function' ? drawCat : null;
const _origDrawDog = typeof drawDog === 'function' ? drawDog : null;
const _origDrawHuman = typeof drawHuman === 'function' ? drawHuman : null;
const _origDrawTick = typeof drawTick === 'function' ? drawTick : null;

drawCat = function() {
  if (spriteReady.garfield && cat) {
    const spd = Math.hypot(cat.vx || 0, cat.vy || 0);
    const bob = Math.sin(performance.now() / 150) * Math.min(1.5, spd / 100);
    const flip = (cat.vx || 0) < -10;
    const size = 52 + Math.min(10, (cat.attached || 0) * 1.5);
    if (drawImageSprite(spriteImages.garfield, cat.x, cat.y + bob, size, size, flip)) return;
  }
  if (_origDrawCat) _origDrawCat();
};

drawDog = function() {
  if (spriteReady.odie && dog) {
    const bob = Math.sin(dog.phase * 7) * 1.8;
    const flip = dog.facing < 0;
    if (drawImageSprite(spriteImages.odie, dog.x, dog.y + bob, 60, 60, flip)) return;
  }
  if (_origDrawDog) _origDrawDog();
};

drawHuman = function() {
  if (spriteReady.jon && human) {
    const walk = performance.now() / 220;
    const bob = Math.sin(walk) * 2;
    if (drawImageSprite(spriteImages.jon, human.x, human.y + bob, 50, 68, false)) return;
  }
  if (_origDrawHuman) _origDrawHuman();
};

drawTick = function(t) {
  if (spriteReady.tic && t && !t.stuck) {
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
