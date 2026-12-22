const { Jimp } = require('jimp');

async function removeBackground() {
  try {
    const img = await Jimp.read('src/assets/franchising.jpg');
    const w = img.bitmap.width;
    const h = img.bitmap.height;

    // 1. Clean the 1px artifact column at x = w - 1
    for (let y = 0; y < h; y++) {
      const idx = (y * w + (w - 1)) * 4;
      const prevIdx = (y * w + (w - 2)) * 4;
      img.bitmap.data[idx] = img.bitmap.data[prevIdx];
      img.bitmap.data[idx + 1] = img.bitmap.data[prevIdx + 1];
      img.bitmap.data[idx + 2] = img.bitmap.data[prevIdx + 2];
    }

    // 2. Identify background candidate pixels (neutral light tones)
    const isBgCandidate = (x, y) => {
      if (x < 0 || x >= w || y < 0 || y >= h) return false;
      const idx = (y * w + x) * 4;
      const r = img.bitmap.data[idx];
      const g = img.bitmap.data[idx + 1];
      const b = img.bitmap.data[idx + 2];
      const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
      // Neutral light studio background pixels (includes bottom corners and soft shadows)
      return r > 200 && g > 200 && b > 200 && maxDiff <= 22;
    };

    const bgMask = new Uint8Array(w * h);
    const queue = new Int32Array(w * h * 2);
    let qHead = 0, qTail = 0;

    const pushQ = (x, y) => {
      const pos = y * w + x;
      if (!bgMask[pos]) {
        bgMask[pos] = 1;
        queue[qTail++] = x;
        queue[qTail++] = y;
      }
    };

    // Seed outer boundary pixels
    for (let x = 0; x < w; x++) if (isBgCandidate(x, 0)) pushQ(x, 0);
    for (let y = 0; y < h; y++) {
      if (isBgCandidate(0, y)) pushQ(0, y);
      if (isBgCandidate(w - 1, y)) pushQ(w - 1, y);
    }
    for (let x = 0; x < 150; x++) if (isBgCandidate(x, h - 1)) pushQ(x, h - 1);
    for (let x = 700; x < w; x++) if (isBgCandidate(x, h - 1)) pushQ(x, h - 1);

    // BFS Flood Fill outward-connected background only
    while (qHead < qTail) {
      const cx = queue[qHead++];
      const cy = queue[qHead++];

      if (cx > 0 && isBgCandidate(cx - 1, cy)) pushQ(cx - 1, cy);
      if (cx < w - 1 && isBgCandidate(cx + 1, cy)) pushQ(cx + 1, cy);
      if (cy > 0 && isBgCandidate(cx, cy - 1)) pushQ(cx, cy - 1);
      if (cy < h - 1 && isBgCandidate(cx, cy + 1)) pushQ(cx, cy + 1);
    }

    // 3. Set background to transparent (plain clean cutout)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const pos = y * w + x;
        if (bgMask[pos] === 1) {
          const idx = pos * 4;
          img.bitmap.data[idx + 3] = 0; // Transparent plain background
        }
      }
    }

    await img.write('src/assets/franchising.png');
    console.log('Successfully saved clean plain background image to src/assets/franchising.png');
  } catch (error) {
    console.error('Error:', error);
  }
}

removeBackground();
