// Bulk IBAN mod-97 validator: single byte pass, head-last deferred reduction.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const files = readdirSync('/input');
if (files.length > 0) {
  const file = files[0];
  const input = readFileSync('/input/' + file);
  const len = input.length;

  let out = Buffer.allocUnsafe(Math.max(len * 12 + 128, 1048576));
  let outPos = 0;

  const T_TYPE = new Int8Array(256);
  const T_VAL = new Int8Array(256);
  const T_MULT = new Int8Array(256);

  for (let i = 0; i < 256; i++) {
    T_TYPE[i] = -1;
    T_VAL[i] = -1;
    T_MULT[i] = 10;
  }

  for (let c = 48; c <= 57; c++) {
    T_TYPE[c] = 0; // digit
    T_VAL[c] = c - 48;
    T_MULT[c] = 10;
  }

  for (let c = 65; c <= 90; c++) {
    T_TYPE[c] = 1; // upper letter
    T_VAL[c] = c - 55;
    T_MULT[c] = 100;
  }

  for (let c = 97; c <= 122; c++) {
    T_TYPE[c] = 1; // lower letter -> upper
    T_VAL[c] = c - 87;
    T_MULT[c] = 100;
  }

  T_TYPE[32] = 2; // space
  T_TYPE[10] = 3; // LF

  let i = 0;
  while (i < len) {
    if (outPos + 16 > out.length) {
      const newBuf = Buffer.allocUnsafe(out.length * 2);
      out.copy(newBuf, 0, 0, outPos);
      out = newBuf;
    }

    let normLen = 0;
    let valid = 1;
    let cc0 = 88; // 'X'
    let cc1 = 88; // 'X'
    let hasLetter0 = 0;
    let hasLetter1 = 0;
    let rawCc0 = 88;
    let rawCc1 = 88;

    let h0_val = 0, h0_mult = 10;
    let h1_val = 0, h1_mult = 10;
    let h2_val = 0, h2_mult = 10;
    let h3_val = 0, h3_mult = 10;

    let acc = 0;

    while (i < len) {
      const b = input[i++];
      const t = T_TYPE[b];

      if (t === 3) { // LF
        break;
      }
      if (t === 2) { // space
        continue;
      }

      const val = T_VAL[b];
      const mult = T_MULT[b];

      if (val < 0) {
        valid = 0;
        normLen++;
        if (normLen === 1) {
          rawCc0 = 88;
        } else if (normLen === 2) {
          rawCc1 = 88;
        }
        continue;
      }

      if (normLen === 0) {
        if (t === 1) {
          hasLetter0 = 1;
          rawCc0 = b >= 97 ? b - 32 : b;
        } else {
          rawCc0 = 88;
        }
        h0_val = val;
        h0_mult = mult;
      } else if (normLen === 1) {
        if (t === 1) {
          hasLetter1 = 1;
          rawCc1 = b >= 97 ? b - 32 : b;
        } else {
          rawCc1 = 88;
        }
        h1_val = val;
        h1_mult = mult;
      } else if (normLen === 2) {
        if (t !== 0) valid = 0;
        h2_val = val;
        h2_mult = mult;
      } else if (normLen === 3) {
        if (t !== 0) valid = 0;
        h3_val = val;
        h3_mult = mult;
      } else if (normLen >= 4) {
        if (normLen >= 34) {
          valid = 0;
        }
        acc = acc * mult + val;
        if (acc >= 1e7) {
          acc %= 97;
        }
      }
      normLen++;
    }

    if (normLen >= 2 && hasLetter0 && hasLetter1) {
      cc0 = rawCc0;
      cc1 = rawCc1;
    } else {
      valid = 0;
    }

    if (normLen < 15 || normLen > 34) {
      valid = 0;
    }

    if (valid) {
      acc = acc * h0_mult + h0_val;
      if (acc >= 1e7) acc %= 97;
      acc = acc * h1_mult + h1_val;
      if (acc >= 1e7) acc %= 97;
      acc = acc * h2_mult + h2_val;
      if (acc >= 1e7) acc %= 97;
      acc = acc * h3_mult + h3_val;
      if (acc % 97 !== 1) {
        valid = 0;
      }
    }

    out[outPos++] = cc0;
    out[outPos++] = cc1;
    out[outPos++] = 32; // ' '

    if (valid) {
      out[outPos++] = 86; // V
      out[outPos++] = 65; // A
      out[outPos++] = 76; // L
      out[outPos++] = 73; // I
      out[outPos++] = 68; // D
    } else {
      out[outPos++] = 73; // I
      out[outPos++] = 78; // N
      out[outPos++] = 86; // V
      out[outPos++] = 65; // A
      out[outPos++] = 76; // L
      out[outPos++] = 73; // I
      out[outPos++] = 68; // D
    }
    out[outPos++] = 10; // LF
  }

  writeFileSync('/output/' + file.replace(/\.in$/, '.out'), out.subarray(0, outPos));
}
