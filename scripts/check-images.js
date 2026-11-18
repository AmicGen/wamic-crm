const sharp = require('sharp');

async function checkBackground(name, p) {
  try {
    const { data, info } = await sharp(p).raw().toBuffer({ resolveWithObject: true });
    const corners = [
      [0, 0],
      [info.width - 1, 0],
      [0, info.height - 1],
      [info.width - 1, info.height - 1]
    ];
    console.log(name, 'size:', info.width, 'x', info.height, 'channels:', info.channels);
    for (const pt of corners) {
      const x = pt[0], y = pt[1];
      const idx = (y * info.width + x) * info.channels;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = info.channels === 4 ? data[idx + 3] : 255;
      console.log(name, 'corner:', x, y, 'rgba:', r, g, b, a);
    }
  } catch (err) {
    console.error('Error reading', p, err.message);
  }
}

async function run() {
  await checkBackground('pub_dark', 'public/wamic-dark-logo.png');
  await checkBackground('pub_light', 'public/wamic-logo.png');
  await checkBackground('pub_symbol', 'public/wamic-symbol.png');
  await checkBackground('upload_dark', 'C:/Users/Techverox/.gemini/antigravity/brain/a3179275-404e-4322-b808-8d556827d805/.user_uploaded/media_1795023304771_f63e19bd.png');
  await checkBackground('upload_light', 'C:/Users/Techverox/.gemini/antigravity/brain/a3179275-404e-4322-b808-8d556827d805/.user_uploaded/media_1795023304774_e17e2c83.png');
  await checkBackground('upload_symbol', 'C:/Users/Techverox/.gemini/antigravity/brain/a3179275-404e-4322-b808-8d556827d805/.user_uploaded/media_1795023304935_8e13a09e.png');
}
run();
