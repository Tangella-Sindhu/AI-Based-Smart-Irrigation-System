const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', 'public', 'icons');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const sizes = [72,96,128,144,152,192,384,512];

// simple SVG: green background #15803D and white leaf-like path
function svgFor(size, maskable=false){
  const bg = '#15803D';
  const leaf = '<path d="M256 32C220 32 192 60 192 96c0 56 64 128 64 128s64-72 64-128c0-36-28-64-64-64z" fill="#fff" transform="translate(0,0) scale(0.7)"/>'
  const drop = '<path d="M192 160C192 112 240 80 240 80s48 32 48 80c0 88-88 160-88 160S192 248 192 160z" fill="#fff" opacity="0.9" transform="translate(0,0) scale(0.6)"/>'
  const svg = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}' viewBox='0 0 512 512'>\n  <rect width='100%' height='100%' fill='${bg}' rx='64'/>\n  <g transform='translate(120,80)'>\n    ${leaf}\n    ${drop}\n  </g>\n</svg>`;
  return svg;
}

(async ()=>{
  try{
    for(const s of sizes){
      const svg = svgFor(s, s===512);
      const outPath = path.join(outDir, `icon-${s}x${s}.png`);
      await sharp(Buffer.from(svg)).png().toFile(outPath);
      console.log('wrote', outPath);
    }
    // maskable: write a 512 maskable
    const svgMask = svgFor(512,true);
    await sharp(Buffer.from(svgMask)).png().toFile(path.join(outDir,'icon-512x512-maskable.png'));
    console.log('wrote maskable');
  }catch(e){
    console.error(e);
    process.exit(1);
  }
})();
