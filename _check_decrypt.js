'use strict';

const fs = require('fs');
const KEY = 'L0B0-C1NZ4-2024';

function decrypt(b64) {
  const bin = Buffer.from(b64, 'base64').toString('binary');
  let out = '';
  for (let i = 0; i < bin.length; i++) {
    out += String.fromCharCode(bin.charCodeAt(i) ^ KEY.charCodeAt(i % KEY.length));
  }
  return JSON.parse(out);
}

function extract(file) {
  const src = fs.readFileSync(file, 'utf8');
  const re = /decryptSecret\('([^']+)'\)/g;
  let m;
  while ((m = re.exec(src))) {
    const b64 = m[1];
    try {
      const data = decrypt(b64);
      console.log(`[OK] ${file} ->`, Array.isArray(data) ? `array(${data.length})` : `object(${Object.keys(data).length})`);
      if (Array.isArray(data) && data.length && data[0].code) {
        console.log('   códigos:', data.map((e) => e.code).join(', '));
      }
    } catch (e) {
      console.log(`[ERRO] ${file}:`, e.message);
      console.log('   base64:', b64.slice(0, 60) + '...');
    }
  }
}

['js/game.js', 'js/world.js', 'js/stats.js'].forEach(extract);
