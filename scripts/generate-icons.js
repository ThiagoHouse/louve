const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const svgPath = path.join(__dirname, '..', 'public', 'icon.svg');
const publicPath = path.join(__dirname, '..', 'public');
const appPath = path.join(__dirname, '..', 'app');

async function generateIcons() {
  const svgBuffer = fs.readFileSync(svgPath);

  console.log('Gerando ícones...');

  // Gerar icon-192.png
  await sharp(svgBuffer)
    .resize(192, 192)
    .png()
    .toFile(path.join(publicPath, 'icon-192.png'));
  console.log('? icon-192.png criado');

  // Gerar icon-512.png
  await sharp(svgBuffer)
    .resize(512, 512)
    .png()
    .toFile(path.join(publicPath, 'icon-512.png'));
  console.log('? icon-512.png criado');

  // Gerar apple-touch-icon.png
  await sharp(svgBuffer)
    .resize(180, 180)
    .png()
    .toFile(path.join(publicPath, 'apple-touch-icon.png'));
  console.log('? apple-touch-icon.png criado');

  // Gerar favicon.ico (32x32)
  await sharp(svgBuffer)
    .resize(32, 32)
    .png()
    .toFile(path.join(appPath, 'favicon.ico'));
  console.log('? favicon.ico criado');

  console.log('\n? Todos os ícones foram gerados com sucesso!');
}

generateIcons().catch(console.error);
