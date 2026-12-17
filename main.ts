// Bulk IBAN checksum validator (ISO 13616 mod-97), single byte pass.
// Reads the sole .in file under MAKEFUN_INPUT_DIR (default /input) and
// writes the matching .out file under MAKEFUN_OUTPUT_DIR (default /output).
// Per line: spaces are skipped and a-z upper-cased on the fly. The first
// four characters are folded into a 6-digit prefix value (two letters as
// 10-35, then the two check digits); the remaining characters stream into
// a running remainder. The rearranged number is suffix-then-prefix, so
// the final check is (suffixRem * 10^6 + prefix) mod 97 === 1, and
// 10^6 mod 97 = 27. Any line that breaks the pattern (bad leading
// letters, non-digit check digits, a non-alphanumeric later, or a 35th
// character) is INVALID at once and the rest of the line is skipped.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

let name = '';
for (const entry of readdirSync(inDir)) {
  if (entry.endsWith('.in')) { name = entry; break; }
}
if (!name) name = readdirSync(inDir)[0];
const data = readFileSync(inDir + '/' + name);
const outName = name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out';

// Output is 9 or 11 bytes per line; start generously and grow if a file
// of mostly empty lines ever needs more room than the input occupied.
let cap = data.length + 65536;
let out = Buffer.allocUnsafe(cap);
let o = 0;
const n = data.length;
let i = 0;

while (i < n) {
  let pos = 0;      // non-space characters seen on this line
  let c0 = 88;      // 'X'
  let c1 = 88;      // 'X'
  let prefix = 0;   // first four chars expanded to six digits
  let rem = 0;      // running value of chars from position 4 on
  let bad = 0;

  while (i < n) {
    let b = data[i++];
    if (b === 10) break;                 // LF ends the line
    if (b === 32) continue;              // spaces are stripped
    if (b >= 97 && b <= 122) b -= 32;    // a-z -> A-Z

    if (pos < 2) {
      if (b < 65 || b > 90) { bad = 1; c0 = 88; c1 = 88; break; }
      if (pos === 0) { c0 = b; prefix = (b - 55) * 10000; }
      else { c1 = b; prefix += (b - 55) * 100; }
    } else if (pos < 4) {
      if (b < 48 || b > 57) { bad = 1; break; }
      prefix += (b - 48) * (pos === 2 ? 10 : 1);
    } else {
      if (pos > 33) { bad = 1; break; }  // a 35th character: too long
      // Reduce rarely: rem stays exact in a double far past 1e12, and
      // one more *100 step from <=1e12 is still below 2^53.
      if (rem > 1000000000000) rem %= 97;
      if (b >= 48 && b <= 57) rem = rem * 10 + (b - 48);
      else if (b >= 65 && b <= 90) rem = rem * 100 + (b - 55);
      else { bad = 1; break; }
    }
    pos++;
  }

  if (bad) {
    // Answer already decided; skip to just past the next LF.
    while (i < n && data[i] !== 10) i++;
    if (i < n) i++;
  }
  if (pos < 2) { c0 = 88; c1 = 88; }
  const valid = !bad && pos >= 15 && ((rem % 97) * 27 + prefix) % 97 === 1;

  if (o + 11 > cap) {
    while (o + 11 > cap) cap *= 2;
    const bigger = Buffer.allocUnsafe(cap);
    out.copy(bigger, 0, 0, o);
    out = bigger;
  }
  out[o++] = c0;
  out[o++] = c1;
  out[o++] = 32; // space
  if (valid) {
    out[o++] = 86; out[o++] = 65; out[o++] = 76;  // VAL
    out[o++] = 73; out[o++] = 68; out[o++] = 10;  // ID\n
  } else {
    out[o++] = 73; out[o++] = 78; out[o++] = 86;  // INV
    out[o++] = 65; out[o++] = 76; out[o++] = 73;  // ALI
    out[o++] = 68; out[o++] = 10;                 // D\n
  }
}

try {
  writeFileSync(outDir + '/' + outName, out.subarray(0, o));
} catch (err) {
  if (err && err.code === 'ENOENT') {
    mkdirSync(outDir, { recursive: true });
    writeFileSync(outDir + '/' + outName, out.subarray(0, o));
  } else {
    throw err;
  }
}
