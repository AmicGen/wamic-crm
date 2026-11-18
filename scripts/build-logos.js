const sharp = require('sharp');
const fs = require('fs');

async function processDarkLogo() {
  console.log('Processing dark logo...');
  const { data, info } = await sharp('public/wamic-dark-logo.png')
    .raw()
    .toBuffer({ resolveWithObject: true });

  const width = info.width;
  const height = info.height;
  const out = Buffer.alloc(width * height * 4);

  let minX = width, maxX = 0, minY = height, maxY = 0;

  for (let i = 0; i < width * height; i++) {
    const x = i % width;
    const y = Math.floor(i / width);
    const pIdx = i * info.channels;
    const r = data[pIdx];
    const g = data[pIdx + 1];
    const b = data[pIdx + 2];
    const maxVal = Math.max(r, g, b);

    let alpha = 0;
    if (maxVal < 6) {
      alpha = 0;
    } else if (maxVal < 40) {
      alpha = Math.round(((maxVal - 5) / 35) * 255);
    } else {
      alpha = 255;
    }

    if (alpha > 10) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }

    out[i * 4] = r;
    out[i * 4 + 1] = g;
    out[i * 4 + 2] = b;
    out[i * 4 + 3] = alpha;
  }

  console.log('Dark content bbox:', { minX, maxX, minY, maxY });
  // Add small padding (e.g. 12px)
  const pad = 12;
  const cropLeft = Math.max(0, minX - pad);
  const cropTop = Math.max(0, minY - pad);
  const cropWidth = Math.min(width - cropLeft, (maxX - minX) + pad * 2);
  const cropHeight = Math.min(height - cropTop, (maxY - minY) + pad * 2);

  await sharp(out, { raw: { width, height, channels: 4 } })
    .extract({ left: cropLeft, top: cropTop, width: cropWidth, height: cropHeight })
    .png({ compressionLevel: 9 })
    .toFile('public/wamic-logo-dark.png');

  console.log('Saved public/wamic-logo-dark.png (' + cropWidth + 'x' + cropHeight + ')');
}

async function processLightLogo() {
  console.log('Processing light logo...');
  const { data, info } = await sharp('public/wamic-logo.png')
    .raw()
    .toBuffer({ resolveWithObject: true });

  const width = info.width;
  const height = info.height;
  const out = Buffer.alloc(width * height * 4);

  // 1. Flood fill background starting from corners
  const visited = new Uint8Array(width * height);
  const queue = [0, width - 1, (height - 1) * width, height * width - 1];
  for (const idx of queue) visited[idx] = 1;

  let head = 0;
  while (head < queue.length) {
    const curr = queue[head++];
    const cx = curr % width;
    const cy = Math.floor(curr / width);

    const neighbors = [
      cx > 0 ? curr - 1 : -1,
      cx < width - 1 ? curr + 1 : -1,
      cy > 0 ? curr - width : -1,
      cy < height - 1 ? curr + width : -1
    ];

    for (const n of neighbors) {
      if (n === -1 || visited[n]) continue;
      const pIdx = n * info.channels;
      const r = data[pIdx], g = data[pIdx + 1], b = data[pIdx + 2];

      // If near white background (> 230)
      if (r > 230 && g > 230 && b > 230) {
        visited[n] = 1;
        queue.push(n);
      }
    }
  }

  const symbolSplitX = 1330;
  let minX = width, maxX = 0, minY = height, maxY = 0;

  for (let i = 0; i < width * height; i++) {
    const x = i % width;
    const y = Math.floor(i / width);
    const pIdx = i * info.channels;
    const r = data[pIdx];
    const g = data[pIdx + 1];
    const b = data[pIdx + 2];

    out[i * 4] = r;
    out[i * 4 + 1] = g;
    out[i * 4 + 2] = b;

    let alpha = 255;
    if (x <= symbolSplitX) {
      // Icon region
      if (visited[i]) {
        alpha = 0;
      } else {
        alpha = 255;
      }
    } else {
      // Text region
      const isGreen = g > 110 && g > r * 1.2 && g > b * 1.2;
      if (isGreen) {
        alpha = 255;
      } else {
        const avg = (r + g + b) / 3;
        if (avg >= 242) {
          alpha = 0;
        } else if (avg > 180) {
          alpha = Math.round(((242 - avg) / (242 - 180)) * 255);
        } else {
          alpha = 255;
        }
      }
    }

    out[i * 4 + 3] = alpha;

    if (alpha > 10) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  console.log('Light content bbox:', { minX, maxX, minY, maxY });
  const pad = 24;
  const cropLeft = Math.max(0, minX - pad);
  const cropTop = Math.max(0, minY - pad);
  const cropWidth = Math.min(width - cropLeft, (maxX - minX) + pad * 2);
  const cropHeight = Math.min(height - cropTop, (maxY - minY) + pad * 2);

  await sharp(out, { raw: { width, height, channels: 4 } })
    .extract({ left: cropLeft, top: cropTop, width: cropWidth, height: cropHeight })
    .png({ compressionLevel: 9 })
    .toFile('public/wamic-logo-light.png');

  console.log('Saved public/wamic-logo-light.png (' + cropWidth + 'x' + cropHeight + ')');
}

async function run() {
  await processDarkLogo();
  await processLightLogo();
}
run();
