// CommonJS require, not ESM import: Node runs this .ts directly and
// require avoids the module-syntax detection/reparse overhead.
const { readdirSync, readFileSync, writeFileSync } = require('node:fs');

// Bulk IBAN checksum validator: one pass over the input bytes.
// Spaces are skipped, ASCII letters are upper-cased in place, and the
// mod-97 remainder is carried separately for the first four characters
// (which move to the end) and for the tail, so no line is ever stored.
const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const names = readdirSync(inDir);
let name = names[0];
for (let k = 0; k < names.length; k++) {
  if (names[k].endsWith('.in')) { name = names[k]; break; }
}
const buf = readFileSync(inDir + '/' + name);
const len = buf.length;

let out = Buffer.allocUnsafe(len + 64);
let o = 0;
let i = 0;

while (i < len) {
  let n = 0;          // stripped characters seen on this line
  let c1 = 88;        // 'X'
  let c2 = 88;        // 'X'
  let head = 0;       // numeric value of first four chars, mod 97
  let tail = 0;       // numeric value of the rest, mod 97
  let ok = 1;

  while (i < len) {
    let b = buf[i++];
    if (b === 10) break;            // LF ends the line
    if (b === 32) continue;         // spaces are stripped
    if (b >= 97 && b <= 122) b -= 32;

    if (n < 2) {
      if (b < 65 || b > 90) {       // first two must be A-Z, else XX
        ok = 0; c1 = 88; c2 = 88;
        const e = buf.indexOf(10, i);
        i = e === -1 ? len : e + 1;
        break;
      }
      if (n === 0) c1 = b; else c2 = b;
      head = (head * 100 + b - 55) % 97;
    } else if (n < 4) {
      if (b < 48 || b > 57) {       // check digits must be digits
        ok = 0;
        const e = buf.indexOf(10, i);
        i = e === -1 ? len : e + 1;
        break;
      }
      head = (head * 10 + b - 48) % 97;
    } else if (b >= 48 && b <= 57) {
      tail = (tail * 10 + b - 48) % 97;
    } else if (b >= 65 && b <= 90) {
      tail = (tail * 100 + b - 55) % 97;
    } else {                        // punctuation / non-ASCII / etc.
      ok = 0;
      const e = buf.indexOf(10, i);
      i = e === -1 ? len : e + 1;
      break;
    }
    n++;
    if (n > 34) {                   // too long: answer already known
      ok = 0;
      const e = buf.indexOf(10, i);
      i = e === -1 ? len : e + 1;
      break;
    }
  }

  if (n < 2) { c1 = 88; c2 = 88; }
  // Rearranged number = tail * 10^6 + head (first four expand to six
  // digits: letter, letter, digit, digit); 10^6 mod 97 = 27.
  const valid = ok === 1 && n >= 15 && (tail * 27 + head) % 97 === 1;

  if (o + 11 > out.length) {
    const next = Buffer.allocUnsafe(out.length * 2 + 64);
    out.copy(next, 0, 0, o);
    out = next;
  }
  out[o++] = c1;
  out[o++] = c2;
  out[o++] = 32;
  if (valid) {
    out[o++] = 86; out[o++] = 65; out[o++] = 76; out[o++] = 73; out[o++] = 68;
  } else {
    out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
    out[o++] = 76; out[o++] = 73; out[o++] = 68;
  }
  out[o++] = 10;
}

const outName = name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out';
writeFileSync(outDir + '/' + outName, out.subarray(0, o));
