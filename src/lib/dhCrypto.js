// Validated BigInt Diffie-Hellman, Square-and-Multiply, Elliptic Curve E(F_23),
// MITM Simulator, and Web Crypto API (ECDH P-256 + HKDF-SHA256 + AES-256-GCM) engine.

export function clampInt(val, min, max, fallback) {
  const n = Number.parseInt(String(val ?? ''), 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export function isPrime(n) {
  if (n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i * i <= n; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

export function modPow(base, exp, mod) {
  let b = ((BigInt(base) % BigInt(mod)) + BigInt(mod)) % BigInt(mod);
  let e = BigInt(exp);
  const m = BigInt(mod);
  if (m === 1n) return 0n;
  let result = 1n;
  while (e > 0n) {
    if (e & 1n) {
      result = (result * b) % m;
    }
    e >>= 1n;
    if (e > 0n) {
      b = (b * b) % m;
    }
  }
  return result;
}

export function isPrimitiveRoot(g, p) {
  if (!isPrime(p) || g <= 1 || g >= p) return false;
  const phi = p - 1;
  const factors = new Set();
  let temp = phi;
  for (let d = 2; d * d <= temp; d++) {
    while (temp % d === 0) {
      factors.add(d);
      temp = Math.floor(temp / d);
    }
  }
  if (temp > 1) factors.add(temp);
  for (const q of factors) {
    if (modPow(g, phi / q, p) === 1n) return false;
  }
  return true;
}

export function getPrimitiveRoots(p) {
  if (!isPrime(p) || p > 500) return [];
  const roots = [];
  for (let g = 2; g < p; g++) {
    if (isPrimitiveRoot(g, p)) roots.push(g);
  }
  return roots;
}

/**
 * Produce Left-to-Right Binary Square-and-Multiply execution trace matching Bab 4 of the report.
 */
export function squareAndMultiplyTrace(base, exp, mod) {
  const eInt = Math.max(0, Number(exp));
  const bits = eInt.toString(2);
  let r = 1n;
  const m = BigInt(mod);
  const b = ((BigInt(base) % m) + m) % m;
  const steps = [];

  for (let idx = 0; idx < bits.length; idx++) {
    const bit = bits[idx];
    const rBefore = r;
    const squared = (r * r) % m;
    let after = squared;
    let opDesc = `${rBefore}² mod ${m} = ${squared}`;
    if (bit === '1') {
      after = (squared * b) % m;
      opDesc += ` × ${b} mod ${m} = ${after}`;
    }
    steps.push({
      step: idx + 1,
      bit,
      rBefore: Number(rBefore),
      squared: Number(squared),
      after: Number(after),
      opDesc,
    });
    r = after;
  }
  return { bits, result: Number(r), steps };
}

/**
 * Validated small subgroup check matching NIST SP 800-56A Rev 3 (1 < Y < p - 1).
 */
export function validatePublicKey(Y, p) {
  const yNum = BigInt(Y);
  const pNum = BigInt(p);
  if (yNum <= 1n || yNum >= pNum - 1n) {
    return {
      ok: false,
      reason: `Ditolak: Angka Y = ${yNum} termasuk nilai lemah (di luar batas aman 1 < Y < p-1).`,
    };
  }
  return { ok: true, reason: `Aman: 1 < ${yNum} < ${pNum - 1n}` };
}

/**
 * Compute all finite points on Elliptic Curve E(F_23): y^2 === x^3 + x + 1 (mod 23)
 * Matching Gambar 2.2 of the report!
 */
export const EC_P = 23;
export const EC_A = 1;
export const EC_B = 1;
export const EC_GENERATOR = { x: 0, y: 1 };

export function modInverse(k, p = EC_P) {
  let a = ((k % p) + p) % p;
  if (a === 0) return null;
  let t = 0, newT = 1;
  let r = p, newR = a;
  while (newR !== 0) {
    const q = Math.floor(r / newR);
    [t, newT] = [newT, t - q * newT];
    [r, newR] = [newR, r - q * newR];
  }
  if (r > 1) return null;
  return t < 0 ? t + p : t;
}

export function ecAdd(P, Q, p = EC_P, a = EC_A) {
  if (!P) return Q;
  if (!Q) return P;
  if (P.x === Q.x && (P.y + Q.y) % p === 0) return null; // Point at infinity O

  let slope;
  if (P.x === Q.x && P.y === Q.y) {
    const num = (3 * P.x * P.x + a) % p;
    const den = modInverse(2 * P.y, p);
    if (den === null) return null;
    slope = (num * den) % p;
  } else {
    const num = ((Q.y - P.y) % p + p) % p;
    const den = modInverse(Q.x - P.x, p);
    if (den === null) return null;
    slope = (num * den) % p;
  }
  const x3 = ((slope * slope - P.x - Q.x) % p + p) % p;
  const y3 = ((slope * (P.x - x3) - P.y) % p + p) % p;
  return { x: x3, y: y3 };
}

export function ecScalarMul(k, P = EC_GENERATOR) {
  let acc = null;
  let n = k;
  const trail = [];
  let curStep = 0;
  for (let i = 1; i <= n; i++) {
    acc = ecAdd(acc, P);
    curStep = i;
    trail.push({ step: curStep, point: acc ? { ...acc } : { x: '∞', y: '∞' } });
  }
  return { point: acc, trail };
}

export function getAllCurvePoints() {
  const pts = [];
  for (let x = 0; x < EC_P; x++) {
    const rhs = (x * x * x + EC_A * x + EC_B) % EC_P;
    for (let y = 0; y < EC_P; y++) {
      if ((y * y) % EC_P === rhs) {
        pts.push({ x, y });
      }
    }
  }
  return pts; // 27 affine points + 1 infinity = order 28
}

/**
 * Subtractive (pigment-like) commutative color mixing so Yellow + Red = Orange,
 * Yellow + Blue = rich Green, and Yellow + Red + Blue = earthy Brown!
 */
export function mixHexColors(hexA, hexB, weightB = 0.5) {
  const parse = (h) => [
    parseInt(h.slice(1, 3), 16) / 255,
    parseInt(h.slice(3, 5), 16) / 255,
    parseInt(h.slice(5, 7), 16) / 255,
  ];
  const [r1, g1, b1] = parse(hexA);
  const [r2, g2, b2] = parse(hexB);
  const wA = 1 - weightB;
  const blend = (c1, c2) => Math.round(Math.pow(Math.max(0.01, c1), wA) * Math.pow(Math.max(0.01, c2), weightB) * 255);
  const r = blend(r1, r2);
  const g = blend(g1, g2);
  const b = blend(b1, b2);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function mixThreeColors(pubHex, aliceHex, bobHex) {
  const parse = (h) => [
    parseInt(h.slice(1, 3), 16) / 255,
    parseInt(h.slice(3, 5), 16) / 255,
    parseInt(h.slice(5, 7), 16) / 255,
  ];
  const [rp, gp, bp] = parse(pubHex);
  const [ra, ga, ba] = parse(aliceHex);
  const [rb, gb, bb] = parse(bobHex);
  // Commutative geometric mean (100% order-independent pigment blend!)
  const blend3 = (c1, c2, c3) =>
    Math.round(Math.cbrt(Math.max(0.001, c1) * Math.max(0.001, c2) * Math.max(0.001, c3)) * 255);
  const r = blend3(rp, ra, rb);
  const g = blend3(gp, ga, gb);
  const b = blend3(bp, ba, bb);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/**
 * Real Hardware/Browser Web Crypto API ECDH P-256 + HKDF-SHA256 + AES-256-GCM test.
 */
function bufToHex(buf) {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function runRealWebCryptoHandshake(plainText) {
  if (!window.crypto?.subtle) {
    throw new Error('Web Crypto API tidak tersedia di konteks browser ini.');
  }
  const cleanMsg = String(plainText || '').slice(0, 240);
  const t0 = performance.now();

  const aliceKP = await window.crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    true,
    ['deriveBits']
  );
  const bobKP = await window.crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    true,
    ['deriveBits']
  );

  const alicePubRaw = await window.crypto.subtle.exportKey('raw', aliceKP.publicKey);
  const bobPubRaw = await window.crypto.subtle.exportKey('raw', bobKP.publicKey);

  const aliceBits = await window.crypto.subtle.deriveBits(
    { name: 'ECDH', public: bobKP.publicKey },
    aliceKP.privateKey,
    256
  );
  const bobBits = await window.crypto.subtle.deriveBits(
    { name: 'ECDH', public: aliceKP.publicKey },
    bobKP.privateKey,
    256
  );

  const enc = new TextEncoder();
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const info = enc.encode('DHKE-WEBCRYPTO-DEMO-v1');

  const aliceHkdfBase = await window.crypto.subtle.importKey('raw', aliceBits, 'HKDF', false, ['deriveKey']);
  const bobHkdfBase = await window.crypto.subtle.importKey('raw', bobBits, 'HKDF', false, ['deriveKey']);

  const aliceAes = await window.crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt, info },
    aliceHkdfBase,
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
  const bobAes = await window.crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt, info },
    bobHkdfBase,
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );

  const aliceAesHex = bufToHex(await window.crypto.subtle.exportKey('raw', aliceAes));
  const bobAesHex = bufToHex(await window.crypto.subtle.exportKey('raw', bobAes));

  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const cipherBuf = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    aliceAes,
    enc.encode(cleanMsg)
  );
  const decryptedBuf = await window.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    bobAes,
    cipherBuf
  );
  const t1 = performance.now();

  return {
    elapsedMs: (t1 - t0).toFixed(2),
    alicePubHex: bufToHex(alicePubRaw),
    bobPubHex: bufToHex(bobPubRaw),
    sharedSecretAlice: bufToHex(aliceBits),
    sharedSecretBob: bufToHex(bobBits),
    hkdfKeyAlice: aliceAesHex,
    hkdfKeyBob: bobAesHex,
    keysIdentical: aliceAesHex === bobAesHex,
    ivHex: bufToHex(iv),
    ciphertextHex: bufToHex(cipherBuf),
    decryptedText: new TextDecoder().decode(decryptedBuf),
  };
}
