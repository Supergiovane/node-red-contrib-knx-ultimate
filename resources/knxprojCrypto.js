/* Opens the ZIP entries of ETS projects protected by a password (see knxprojImport.js).
 * ETS 6: AES-256 as in WinZip AE-2, with a password derived from the one of the user. ETS 4 and 5: ZipCrypto.
 * The browser offers its own cryptography only to https pages and to localhost, while the editor often runs on
 * http://address:1880: that is why the algorithms are here.
 */
(function (root, factory) {
  const api = factory()
  if (typeof module === 'object' && module.exports) module.exports = api
  if (root) root.KNXUltimateKnxprojCrypto = api
}(typeof window !== 'undefined' ? window : globalThis, function () {
  /* ---------- SHA-1 and SHA-256: one 64 byte block at a time ---------- */
  const rotl = (x, n) => (x << n) | (x >>> (32 - n))
  const rotr = (x, n) => (x >>> n) | (x << (32 - n))

  const primes = []
  for (let n = 2; primes.length < 64; n++) if (primes.every((p) => n % p !== 0)) primes.push(n)
  const fraction = (x) => ((x - Math.floor(x)) * 0x100000000) | 0
  const K256 = Int32Array.from(primes, (p) => fraction(Math.cbrt(p)))
  const schedule = new Int32Array(80)

  const SHA1 = {
    initial: Int32Array.of(0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0),
    compress (state, block) {
      const w = schedule
      for (let i = 0; i < 16; i++) w[i] = block[i]
      for (let i = 16; i < 80; i++) w[i] = rotl(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1)
      let [a, b, c, d, e] = state
      for (let i = 0; i < 80; i++) {
        const f = i < 20
          ? ((b & c) | (~b & d)) + 0x5a827999
          : i < 40
            ? (b ^ c ^ d) + 0x6ed9eba1
            : i < 60 ? ((b & c) | (b & d) | (c & d)) + 0x8f1bbcdc : (b ^ c ^ d) + 0xca62c1d6
        const t = (rotl(a, 5) + f + e + w[i]) | 0
        e = d; d = c; c = rotl(b, 30); b = a; a = t
      }
      state[0] += a; state[1] += b; state[2] += c; state[3] += d; state[4] += e
    }
  }
  const SHA256 = {
    initial: Int32Array.from(primes.slice(0, 8), (p) => fraction(Math.sqrt(p))),
    compress (state, block) {
      const w = schedule
      for (let i = 0; i < 16; i++) w[i] = block[i]
      for (let i = 16; i < 64; i++) {
        const x = w[i - 15]
        const y = w[i - 2]
        w[i] = (w[i - 16] + w[i - 7] + (rotr(x, 7) ^ rotr(x, 18) ^ (x >>> 3)) + (rotr(y, 17) ^ rotr(y, 19) ^ (y >>> 10))) | 0
      }
      let [a, b, c, d, e, f, g, h] = state
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K256[i] + w[i]) | 0
        const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0
      }
      state[0] += a; state[1] += b; state[2] += c; state[3] += d; state[4] += e; state[5] += f; state[6] += g; state[7] += h
    }
  }

  // Continues a hash from a state that has already read "before" bytes (a multiple of 64)
  function finish (hash, state, data, before) {
    const block = new Int32Array(16)
    const total = Math.ceil((data.length + 9) / 64) * 64
    const bits = (before + data.length) * 8
    for (let offset = 0; offset < total; offset += 64) {
      for (let i = 0; i < 16; i++) {
        let word = 0
        for (let j = 0; j < 4; j++) {
          const at = offset + i * 4 + j
          word = (word << 8) | (at < data.length ? data[at] : at === data.length ? 0x80 : 0)
        }
        block[i] = word
      }
      if (offset + 64 === total) {
        block[14] = Math.floor(bits / 0x100000000)
        block[15] = bits | 0
      }
      hash.compress(state, block)
    }
    return state
  }

  function toBytes (words) {
    const bytes = new Uint8Array(words.length * 4)
    words.forEach((word, i) => { for (let j = 0; j < 4; j++) bytes[i * 4 + j] = word >>> (24 - j * 8) })
    return bytes
  }

  function createHmac (hash, key) {
    if (key.length > 64) key = toBytes(finish(hash, hash.initial.slice(), key, 0))
    const start = (pad) => {
      const block = new Int32Array(16)
      for (let i = 0; i < 64; i++) block[i >> 2] = (block[i >> 2] << 8) | ((key[i] || 0) ^ pad)
      const state = hash.initial.slice()
      hash.compress(state, block)
      return state
    }
    const inner = start(0x36)
    const outer = start(0x5c)
    const size = hash.initial.length
    const digest = new Int32Array(16)
    return {
      sign: (data) => finish(hash, outer.slice(), toBytes(finish(hash, inner.slice(), data, 64)), 64),
      // HMAC of a digest, the step repeated by PBKDF2: always one block
      signDigest (words) {
        const run = (state, input) => {
          for (let i = 0; i < size; i++) digest[i] = input[i]
          digest[size] = 0x80000000 | 0
          for (let i = size + 1; i < 15; i++) digest[i] = 0
          digest[15] = (64 + size * 4) * 8
          hash.compress(state, digest)
          return state
        }
        return run(outer.slice(), run(inner.slice(), words))
      }
    }
  }

  function pbkdf2 (hash, password, salt, iterations, length) {
    const hmac = createHmac(hash, password)
    const result = new Uint8Array(length)
    for (let index = 1, offset = 0; offset < length; index++) {
      let u = hmac.sign(Uint8Array.of(...salt, index >>> 24, index >>> 16, index >>> 8, index))
      const sum = u.slice()
      for (let i = 1; i < iterations; i++) {
        u = hmac.signDigest(u)
        for (let j = 0; j < sum.length; j++) sum[j] ^= u[j]
      }
      const bytes = toBytes(sum).subarray(0, length - offset)
      result.set(bytes, offset)
      offset += bytes.length
    }
    return result
  }

  /* ---------- AES, only the encryption: the counter mode of the ZIP uses it in both directions ---------- */
  const double = (x) => ((x << 1) ^ (x & 0x80 ? 0x11b : 0)) & 0xff
  const SBOX = new Uint8Array(256)
  for (let p = 1, q = 1, first = true; first || p !== 1; first = false) {
    p = p ^ double(p) // p * 3
    q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 0xff // q / 3
    if (q & 0x80) q ^= 0x09
    const rotate = (n) => ((q << n) | (q >> (8 - n))) & 0xff
    SBOX[p] = q ^ rotate(1) ^ rotate(2) ^ rotate(3) ^ rotate(4) ^ 0x63
  }
  SBOX[0] = 0x63

  function expandKey (key) {
    const size = key.length
    const expanded = new Uint8Array((size / 4 + 7) * 16)
    expanded.set(key)
    let constant = 1
    for (let i = size; i < expanded.length; i += 4) {
      let word = expanded.slice(i - 4, i)
      if (i % size === 0) {
        word = Uint8Array.of(SBOX[word[1]] ^ constant, SBOX[word[2]], SBOX[word[3]], SBOX[word[0]])
        constant = double(constant)
      } else if (size > 24 && i % size === 16) word = word.map((x) => SBOX[x])
      for (let j = 0; j < 4; j++) expanded[i + j] = expanded[i + j - size] ^ word[j]
    }
    return expanded
  }

  function encryptBlock (key, input, output) {
    const shifted = new Uint8Array(16)
    for (let i = 0; i < 16; i++) output[i] = input[i] ^ key[i]
    for (let round = 16; round < key.length; round += 16) {
      for (let i = 0; i < 16; i++) shifted[i] = SBOX[output[(i * 5) % 16]] // Sub bytes and shift rows
      for (let c = 0; c < 16; c += 4) {
        const all = shifted[c] ^ shifted[c + 1] ^ shifted[c + 2] ^ shifted[c + 3]
        for (let r = 0; r < 4; r++) {
          const mixed = round + 16 === key.length ? 0 : all ^ double(shifted[c + r] ^ shifted[c + (r + 1) % 4])
          output[c + r] = shifted[c + r] ^ mixed ^ key[round + c + r]
        }
      }
    }
  }

  /* ---------- ZIP entries. Both return null when the password is wrong ---------- */
  const base64 = (bytes) => btoa(String.fromCharCode(...bytes))
  const utf8 = (text) => new TextEncoder().encode(text)

  // ETS 6 does not use the password as it is
  function deriveEts6Password (password) {
    const utf16 = new Uint8Array(password.length * 2)
    for (let i = 0; i < password.length; i++) {
      utf16[i * 2] = password.charCodeAt(i) & 0xff
      utf16[i * 2 + 1] = password.charCodeAt(i) >> 8
    }
    return base64(pbkdf2(SHA256, utf16, utf8('21.project.ets.knx.org'), 65536, 32))
  }

  // strength: 1, 2 or 3 (AES 128, 192 or 256). Data: salt, 2 bytes to check the password, content, 10 bytes of HMAC.
  function decryptAes (data, password, strength) {
    const keySize = 8 + strength * 8
    const saltSize = keySize / 2
    const keys = pbkdf2(SHA1, utf8(password), data.subarray(0, saltSize), 1000, keySize * 2 + 2)
    if (keys[keySize * 2] !== data[saltSize] || keys[keySize * 2 + 1] !== data[saltSize + 1]) return null
    const content = data.subarray(saltSize + 2, data.length - 10)
    const hmac = toBytes(createHmac(SHA1, keys.subarray(keySize, keySize * 2)).sign(content))
    if (!data.subarray(data.length - 10).every((byte, i) => byte === hmac[i])) return null

    const key = expandKey(keys.subarray(0, keySize))
    const counter = new Uint8Array(16)
    const stream = new Uint8Array(16)
    const result = new Uint8Array(content.length)
    for (let i = 0; i < content.length; i++) {
      if (i % 16 === 0) {
        // Little endian, from 1
        let j = 0
        do counter[j]++; while (counter[j] === 0 && ++j < 16)
        encryptBlock(key, counter, stream)
      }
      result[i] = content[i] ^ stream[i % 16]
    }
    return result
  }

  const CRC = Int32Array.from({ length: 256 }, (_, n) => {
    for (let i = 0; i < 8; i++) n = n & 1 ? (n >>> 1) ^ 0xedb88320 : n >>> 1
    return n
  })
  const crcStep = (crc, byte) => CRC[(crc ^ byte) & 0xff] ^ (crc >>> 8)

  // check: the byte that ends the 12 byte header when the password is right (one wrong password in 256 passes)
  function decryptZipCrypto (data, password, check) {
    let k0 = 0x12345678
    let k1 = 0x23456789
    let k2 = 0x34567890
    const update = (byte) => {
      k0 = crcStep(k0, byte)
      k1 = (Math.imul(k1 + (k0 & 0xff), 134775813) + 1) | 0
      k2 = crcStep(k2, k1 >>> 24)
    }
    utf8(password).forEach(update)
    const result = data.map((byte) => {
      const t = (k2 & 0xffff) | 2
      const plain = byte ^ ((Math.imul(t, t ^ 1) >>> 8) & 0xff)
      update(plain)
      return plain
    })
    return result[11] === check ? result.subarray(12) : null
  }

  return { deriveEts6Password, decryptAes, decryptZipCrypto }
}))
