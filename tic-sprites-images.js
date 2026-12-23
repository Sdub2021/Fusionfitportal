// Image sprites for TIC game - loads the generated character images
const spriteImages = {};
const spriteReady = { garfield: false, odie: false, jon: false, tic: false };

function loadSprite(name, src) {
  const img = new Image();
  img.onload = () => { spriteReady[name] = true; };
  img.onerror = () => { console.warn('Failed to load sprite', name, src); };
  img.src = src;
  spriteImages[name] = img;
}

loadSprite('garfield', '/tic-sprites/garfield.png');
loadSprite('odie', '/tic-sprites/odie.png');
loadSprite('jon', '/tic-sprites/jon.png');
loadSprite('tic', '/tic-sprites/tic.png');

function drawImageSprite(img, x, y, w, h, flip) {
  if (!img || !img.complete || !img.naturalWidth) return false;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
  return true;
}

// Override the procedural draws once images are available
const _origDrawCat = typeof drawCat === 'function' ? drawCat : null;
function drawCat() {
  if (spriteReady.garfield && cat) {
    const spd = Math.hypot(cat.vx || 0, cat.vy || 0);
    const bob = Math.sin(performance.now() / 150) * Math.min(1.5, spd / 100);
    const flip = (cat.vx || 0) < -10;
    const size = 52 + Math.min(10, (cat.attached || 0) * 1.5);
    if (drawImageSprite(spriteImages.garfield, cat.x, cat.y + bob, size, size, flip)) return;
  }
  if (_origDrawCat) _origDrawCat();
}

const _origDrawDog = typeof drawDog === 'function' ? drawDog : null;
function drawDog() {
  if (spriteReady.odie && dog) {
    const bob = Math.sin(dog.phase * 7) * 1.8;
    const flip = dog.facing < 0;
    if (drawImageSprite(spriteImages.odie, dog.x, dog.y + bob, 60, 60, flip)) return;
  }
  if (_origDrawDog) _origDrawDog();
}

const _origDrawHuman = typeof drawHuman === 'function' ? drawHuman : null;
function drawHuman() {
  if (spriteReady.jon && human) {
    const walk = performance.now() / 220;
    const bob = Math.sin(walk) * 2;
    if (drawImageSprite(spriteImages.jon, human.x, human.y + bob, 50, 68, false)) return;
  }
  if (_origDrawHuman) _origDrawHuman();
}

const _origDrawTick = typeof drawTick === 'function' ? drawTick : null;
function drawTick(t) {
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
}
