const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Ensure output directory exists
const outDir = path.join(__dirname, '..', 'public', 'icons');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

// Generate SVG icon
const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <radialGradient id="bgGrad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#241142"/>
      <stop offset="60%" stop-color="#110822"/>
      <stop offset="100%" stop-color="#04030f"/>
    </radialGradient>
    <radialGradient id="glowGrad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FF5CA8" stop-opacity="0.8"/>
      <stop offset="40%" stop-color="#FF2A85" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#FF2A85" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="heartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF85C0"/>
      <stop offset="50%" stop-color="#FF2E93"/>
      <stop offset="100%" stop-color="#8B1DFF"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="8" stdDeviation="16" flood-color="#FF2E93" flood-opacity="0.6"/>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="512" height="512" rx="112" fill="url(#bgGrad)"/>
  
  <!-- Outer subtle border -->
  <rect width="510" height="510" x="1" y="1" rx="111" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="2"/>

  <!-- Glowing halo -->
  <circle cx="256" cy="246" r="170" fill="url(#glowGrad)"/>

  <!-- Romantic Heart -->
  <path d="M256 390 C256 390 110 300 110 196 C110 144 152 102 204 102 C234 102 248 116 256 128 C264 116 278 102 308 102 C360 102 402 144 402 196 C402 300 256 390 256 390 Z" 
        fill="url(#heartGrad)" 
        filter="url(#shadow)"/>

  <!-- Inner Sparkle -->
  <path d="M256 160 L260 178 L278 182 L260 186 L256 204 L252 186 L234 182 L252 178 Z" fill="#FFF" opacity="0.85"/>
  <circle cx="340" cy="160" r="4" fill="#FFE4F0" opacity="0.9"/>
  <circle cx="170" cy="220" r="3" fill="#FFE4F0" opacity="0.7"/>
</svg>`;

fs.writeFileSync(path.join(outDir, 'icon.svg'), svgContent.trim());
console.log('Created icon.svg');

// CRC32 implementation for pure PNG generation
const crcTable = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  crcTable[n] = c;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function createPng(size) {
  const width = size;
  const height = size;

  // Scanlines with filter byte 0x00 at start of each line
  const rawData = Buffer.alloc((width * 4 + 1) * height);
  
  const cx = width / 2;
  const cy = height * 0.48;
  const scale = size / 512;

  // Render pixels procedurally
  for (let y = 0; y < height; y++) {
    const rowOffset = y * (width * 4 + 1);
    rawData[rowOffset] = 0; // Filter: None

    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 4;

      // Base background color #0c0618
      let r = 12;
      let g = 6;
      let b = 24;
      let a = 255;

      // Radial background gradient
      const dx = x - cx;
      const dy = y - height / 2;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const bgFactor = Math.max(0, 1 - dist / (size * 0.7));
      r = Math.min(255, Math.floor(r + 25 * bgFactor));
      g = Math.min(255, Math.floor(g + 12 * bgFactor));
      b = Math.min(255, Math.floor(b + 45 * bgFactor));

      // Heart formula: (x^2 + y^2 - 1)^3 - x^2 * y^3 <= 0
      // Normalizing to heart coordinate space
      const hx = (x - cx) / (135 * scale);
      const hy = -(y - cy) / (135 * scale); // Invert y for math coord
      
      const aTerm = hx * hx + hy * hy - 1;
      const heartVal = aTerm * aTerm * aTerm - hx * hx * hy * hy * hy;

      if (heartVal <= 0.05) {
        // Inside or on the edge of the heart
        const t = (hy + 1.2) / 2.4; // Gradient along heart height
        const hr = Math.floor(255 * (1 - t * 0.35));
        const hg = Math.floor(46 * (1 - t) + 29 * t);
        const hb = Math.floor(147 * (1 - t) + 255 * t);

        if (heartVal <= 0) {
          r = hr;
          g = hg;
          b = hb;
        } else {
          // Antialias smooth edge
          const blend = (0.05 - heartVal) / 0.05;
          r = Math.floor(r * (1 - blend) + hr * blend);
          g = Math.floor(g * (1 - blend) + hg * blend);
          b = Math.floor(b * (1 - blend) + hb * blend);
        }
      } else {
        // Soft glowing halo outside the heart
        const glowDist = Math.max(0, 1 - dist / (190 * scale));
        if (glowDist > 0) {
          r = Math.min(255, Math.floor(r + 140 * glowDist * glowDist));
          g = Math.min(255, Math.floor(g + 30 * glowDist * glowDist));
          b = Math.min(255, Math.floor(b + 90 * glowDist * glowDist));
        }
      }

      rawData[pxOffset] = r;
      rawData[pxOffset + 1] = g;
      rawData[pxOffset + 2] = b;
      rawData[pxOffset + 3] = a;
    }
  }

  // PNG Signature
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  // IHDR Chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData.writeUInt8(8, 8); // 8-bit depth
  ihdrData.writeUInt8(6, 9); // RGBA color type
  ihdrData.writeUInt8(0, 10); // Compression
  ihdrData.writeUInt8(0, 11); // Filter
  ihdrData.writeUInt8(0, 12); // Interlace: None

  const ihdrChunk = createChunk('IHDR', ihdrData);

  // IDAT Chunk (Compressed scanlines)
  const compressedData = zlib.deflateSync(rawData);
  const idatChunk = createChunk('IDAT', compressedData);

  // IEND Chunk
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function createChunk(type, data) {
  const len = data.length;
  const chunk = Buffer.alloc(12 + len);
  chunk.writeUInt32BE(len, 0);
  chunk.write(type, 4, 4, 'ascii');
  data.copy(chunk, 8);
  const typeAndData = chunk.subarray(4, 8 + len);
  const crc = crc32(typeAndData);
  chunk.writeUInt32BE(crc, 8 + len);
  return chunk;
}

// Generate all standard icon sizes
const sizes = [
  { file: 'icon-192.png', size: 192 },
  { file: 'icon-512.png', size: 512 },
  { file: 'icon-maskable.png', size: 512 },
  { file: 'apple-touch-icon.png', size: 180 },
];

for (const { file, size } of sizes) {
  const buf = createPng(size);
  fs.writeFileSync(path.join(outDir, file), buf);
  console.log(`Generated ${file} (${size}x${size})`);
}

// Also create a copy as favicon.png in public/
fs.copyFileSync(path.join(outDir, 'icon-192.png'), path.join(__dirname, '..', 'public', 'favicon.png'));
console.log('Created favicon.png in public/');
