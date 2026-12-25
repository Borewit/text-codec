export type SupportedEncoding =
  | 'utf-8'
  | 'utf8'
  | 'utf-16le'
  | 'us-ascii'
  | 'ascii'
  | 'latin1'
  | 'iso-8859-1'
  | 'windows-1252'
  | WindowsCodePage;

/**
 * Single-byte Windows code pages which are supported for decoding only.
 */
export type WindowsCodePage =
  | 'windows-874'
  | 'windows-1250'
  | 'windows-1251'
  | 'windows-1253'
  | 'windows-1254'
  | 'windows-1255'
  | 'windows-1256'
  | 'windows-1257'
  | 'windows-1258';

const WINDOWS_1252_EXTRA: Record<number, string> = {
  0x80: '€',
  0x82: '‚',
  0x83: 'ƒ',
  0x84: '„',
  0x85: '…',
  0x86: '†',
  0x87: '‡',
  0x88: 'ˆ',
  0x89: '‰',
  0x8a: 'Š',
  0x8b: '‹',
  0x8c: 'Œ',
  0x8e: 'Ž',
  0x91: '‘',
  0x92: '’',
  0x93: '“',
  0x94: '”',
  0x95: '•',
  0x96: '–',
  0x97: '—',
  0x98: '˜',
  0x99: '™',
  0x9a: 'š',
  0x9b: '›',
  0x9c: 'œ',
  0x9e: 'ž',
  0x9f: 'Ÿ'
};

const WINDOWS_1252_REVERSE: Record<string, number> = {};
for (const [code, char] of Object.entries(WINDOWS_1252_EXTRA)) {
  WINDOWS_1252_REVERSE[char] = Number.parseInt(code, 10);
}

/**
 * Upper half (bytes 0x80 to 0xFF) of the decode-only Windows code pages, one character per byte.
 * Generated from the WHATWG Encoding Standard indexes (https://encoding.spec.whatwg.org/).
 * Bytes without a mapping decode to U+FFFD, as with the native TextDecoder.
 */
const WINDOWS_CODE_PAGES: Record<string, string> = {
  874: '€\u0081\u0082\u0083\u0084…\u0086\u0087\u0088\u0089\u008a\u008b\u008c\u008d\u008e\u008f\u0090‘’“”•–—\u0098\u0099\u009a\u009b\u009c\u009d\u009e\u009f\u00a0กขฃคฅฆงจฉชซฌญฎฏฐฑฒณดตถทธนบปผฝพฟภมยรฤลฦวศษสหฬอฮฯะ\u0e31าำ\u0e34\u0e35\u0e36\u0e37\u0e38\u0e39\u0e3a\ufffd\ufffd\ufffd\ufffd฿เแโใไๅๆ\u0e47\u0e48\u0e49\u0e4a\u0e4b\u0e4c\u0e4d\u0e4e๏๐๑๒๓๔๕๖๗๘๙๚๛\ufffd\ufffd\ufffd\ufffd',
  1250: '€\u0081‚\u0083„…†‡\u0088‰Š‹ŚŤŽŹ\u0090‘’“”•–—\u0098™š›śťžź\u00a0ˇ˘Ł¤Ą¦§¨©Ş«¬\u00ad®Ż°±˛ł´µ¶·¸ąş»Ľ˝ľżŔÁÂĂÄĹĆÇČÉĘËĚÍÎĎĐŃŇÓÔŐÖ×ŘŮÚŰÜÝŢßŕáâăäĺćçčéęëěíîďđńňóôőö÷řůúűüýţ˙',
  1251: 'ЂЃ‚ѓ„…†‡€‰Љ‹ЊЌЋЏђ‘’“”•–—\u0098™љ›њќћџ\u00a0ЎўЈ¤Ґ¦§Ё©Є«¬\u00ad®Ї°±Ііґµ¶·ё№є»јЅѕїАБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдежзийклмнопрстуфхцчшщъыьэюя',
  1253: '€\u0081‚ƒ„…†‡\u0088‰\u008a‹\u008c\u008d\u008e\u008f\u0090‘’“”•–—\u0098™\u009a›\u009c\u009d\u009e\u009f\u00a0΅Ά£¤¥¦§¨©\ufffd«¬\u00ad®―°±²³΄µ¶·ΈΉΊ»Ό½ΎΏΐΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡ\ufffdΣΤΥΦΧΨΩΪΫάέήίΰαβγδεζηθικλμνξοπρςστυφχψωϊϋόύώ\ufffd',
  1254: '€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008d\u008e\u008f\u0090‘’“”•–—˜™š›œ\u009d\u009eŸ\u00a0¡¢£¤¥¦§¨©ª«¬\u00ad®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏĞÑÒÓÔÕÖ×ØÙÚÛÜİŞßàáâãäåæçèéêëìíîïğñòóôõö÷øùúûüışÿ',
  1255: '€\u0081‚ƒ„…†‡ˆ‰\u008a‹\u008c\u008d\u008e\u008f\u0090‘’“”•–—˜™\u009a›\u009c\u009d\u009e\u009f\u00a0¡¢£₪¥¦§¨©×«¬\u00ad®¯°±²³´µ¶·¸¹÷»¼½¾¿\u05b0\u05b1\u05b2\u05b3\u05b4\u05b5\u05b6\u05b7\u05b8\u05b9\u05ba\u05bb\u05bc\u05bd־\u05bf׀\u05c1\u05c2׃װױײ׳״\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffdאבגדהוזחטיךכלםמןנסעףפץצקרשת\ufffd\ufffd\u200e\u200f\ufffd',
  1256: '€پ‚ƒ„…†‡ˆ‰ٹ‹Œچژڈگ‘’“”•–—ک™ڑ›œ\u200c\u200dں\u00a0،¢£¤¥¦§¨©ھ«¬\u00ad®¯°±²³´µ¶·¸¹؛»¼½¾؟ہءآأؤإئابةتثجحخدذرزسشصض×طظعغـفقكàلâمنهوçèéêëىيîï\u064b\u064c\u064d\u064eô\u064f\u0650÷\u0651ù\u0652ûü\u200e\u200fے',
  1257: '€\u0081‚\u0083„…†‡\u0088‰\u008a‹\u008c¨ˇ¸\u0090‘’“”•–—\u0098™\u009a›\u009c¯˛\u009f\u00a0\ufffd¢£¤\ufffd¦§Ø©Ŗ«¬\u00ad®Æ°±²³´µ¶·ø¹ŗ»¼½¾æĄĮĀĆÄÅĘĒČÉŹĖĢĶĪĻŠŃŅÓŌÕÖ×ŲŁŚŪÜŻŽßąįāćäåęēčéźėģķīļšńņóōõö÷ųłśūüżž˙',
  1258: '€\u0081‚ƒ„…†‡ˆ‰\u008a‹Œ\u008d\u008e\u008f\u0090‘’“”•–—˜™\u009a›œ\u009d\u009eŸ\u00a0¡¢£¤¥¦§¨©ª«¬\u00ad®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂĂÄÅÆÇÈÉÊË\u0300ÍÎÏĐÑ\u0309ÓÔƠÖ×ØÙÚÛÜƯ\u0303ßàáâăäåæçèéêë\u0301íîïđñ\u0323óôơö÷øùúûüư₫ÿ'
};

let _utf8Decoder: TextDecoder | null | undefined;
let _utf8Encoder: TextEncoder | null | undefined;

function utf8Decoder(): TextDecoder | undefined {
  if (_utf8Decoder === undefined) {
    try {
      _utf8Decoder = typeof globalThis.TextDecoder === 'undefined' ? null : new globalThis.TextDecoder('utf-8');
    } catch {
      _utf8Decoder = null;
    }
  }
  return _utf8Decoder ?? undefined;
}

function utf8Encoder(): TextEncoder | undefined {
  if (_utf8Encoder === undefined) {
    try {
      _utf8Encoder = typeof globalThis.TextEncoder === 'undefined' ? null : new globalThis.TextEncoder();
    } catch {
      _utf8Encoder = null;
    }
  }
  return _utf8Encoder ?? undefined;
}

const CHUNK = 32 * 1024;
const REPLACEMENT = 0xfffd;

/**
 * Decode text from binary data
 */
export function textDecode(bytes: Uint8Array, encoding: SupportedEncoding = 'utf-8'): string {
  switch (encoding.toLowerCase() as SupportedEncoding) {
    case 'utf-8':
    case 'utf8': {
      const dec = utf8Decoder();
      return dec ? dec.decode(bytes) : decodeUTF8(bytes);
    }
    case 'utf-16le':
      return decodeUTF16LE(bytes);
    case 'us-ascii':
    case 'ascii':
      return decodeASCII(bytes);
    case 'latin1':
    case 'iso-8859-1':
      return decodeLatin1(bytes);
    case 'windows-1252':
      return decodeWindows1252(bytes);
    case 'windows-874':
    case 'windows-1250':
    case 'windows-1251':
    case 'windows-1253':
    case 'windows-1254':
    case 'windows-1255':
    case 'windows-1256':
    case 'windows-1257':
    case 'windows-1258':
      return decodeSingleByte(bytes, WINDOWS_CODE_PAGES[encoding.toLowerCase().slice(8)]);
    default:
      throw new RangeError(`Encoding '${encoding}' not supported`);
  }
}

/**
 * Encode text to binary data.
 * The Windows code pages other than windows-1252 are decode-only and throw a RangeError.
 */
export function textEncode(input = '', encoding: SupportedEncoding = 'utf-8'): Uint8Array {
  switch (encoding.toLowerCase() as SupportedEncoding) {
    case 'utf-8':
    case 'utf8': {
      const enc = utf8Encoder();
      return enc ? enc.encode(input) : encodeUTF8(input);
    }
    case 'utf-16le':
      return encodeUTF16LE(input);
    case 'us-ascii':
    case 'ascii':
      return encodeASCII(input);
    case 'latin1':
    case 'iso-8859-1':
      return encodeLatin1(input);
    case 'windows-1252':
      return encodeWindows1252(input);
    default:
      throw new RangeError(`Encoding '${encoding}' not supported`);
  }
}

function flushChunk(parts: string[], chunk: number[]): void {
  if (chunk.length === 0) {
    return;
  }
  parts.push(String.fromCharCode.apply(null, chunk as unknown as number[]));
  chunk.length = 0;
}

function pushCodeUnit(parts: string[], chunk: number[], codeUnit: number): void {
  chunk.push(codeUnit);
  if (chunk.length >= CHUNK) {
    flushChunk(parts, chunk);
  }
}

function pushCodePoint(parts: string[], chunk: number[], cp: number): void {
  if (cp <= 0xffff) {
    pushCodeUnit(parts, chunk, cp);
    return;
  }

  cp -= 0x10000;
  pushCodeUnit(parts, chunk, 0xd800 + (cp >> 10));
  pushCodeUnit(parts, chunk, 0xdc00 + (cp & 0x3ff));
}

function decodeUTF8(bytes: Uint8Array): string {
  const parts: string[] = [];
  const chunk: number[] = [];
  let i = 0;

  // Match TextDecoder("utf-8") default BOM handling
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    i = 3;
  }

  while (i < bytes.length) {
    const b1 = bytes[i];

    if (b1 <= 0x7f) {
      pushCodeUnit(parts, chunk, b1);
      i++;
      continue;
    }

    // Invalid leading bytes: continuation byte or impossible prefixes
    if (b1 < 0xc2 || b1 > 0xf4) {
      pushCodeUnit(parts, chunk, REPLACEMENT);
      i++;
      continue;
    }

    const length = b1 <= 0xdf ? 2 : b1 <= 0xef ? 3 : 4;
    let cp = b1 & (0x7f >> length);
    let lower = b1 === 0xe0 ? 0xa0 : b1 === 0xf0 ? 0x90 : 0x80;
    let upper = b1 === 0xed ? 0x9f : b1 === 0xf4 ? 0x8f : 0xbf;
    let consumed = 1;
    i++;

    // Consume only the valid prefix. An interrupting byte starts a new sequence.
    while (consumed < length && i < bytes.length) {
      const next = bytes[i];
      if (next < lower || next > upper) {
        break;
      }
      cp = (cp << 6) | (next & 0x3f);
      consumed++;
      i++;
      lower = 0x80;
      upper = 0xbf;
    }

    pushCodePoint(parts, chunk, consumed === length ? cp : REPLACEMENT);
  }

  flushChunk(parts, chunk);
  return parts.join('');
}

function decodeUTF16LE(bytes: Uint8Array): string {
  const parts: string[] = [];
  const chunk: number[] = [];
  const len = bytes.length;

  let i = 0;

  // Match TextDecoder("utf-16le") default BOM handling
  if (len >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    i = 2;
  }

  while (i + 1 < len) {
    const u1 = bytes[i] | (bytes[i + 1] << 8);
    i += 2;

    // High surrogate
    if (u1 >= 0xd800 && u1 <= 0xdbff) {
      if (i + 1 < len) {
        const u2 = bytes[i] | (bytes[i + 1] << 8);
        if (u2 >= 0xdc00 && u2 <= 0xdfff) {
          pushCodeUnit(parts, chunk, u1);
          pushCodeUnit(parts, chunk, u2);
          i += 2;
        } else {
          pushCodeUnit(parts, chunk, REPLACEMENT);
        }
      } else {
        pushCodeUnit(parts, chunk, REPLACEMENT);
      }
      continue;
    }

    // Lone low surrogate
    if (u1 >= 0xdc00 && u1 <= 0xdfff) {
      pushCodeUnit(parts, chunk, REPLACEMENT);
      continue;
    }

    pushCodeUnit(parts, chunk, u1);
  }

  // Odd trailing byte
  if (i < len) {
    pushCodeUnit(parts, chunk, REPLACEMENT);
  }

  flushChunk(parts, chunk);
  return parts.join('');
}

function decodeASCII(bytes: Uint8Array): string {
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += CHUNK) {
    const end = Math.min(bytes.length, i + CHUNK);
    const codes = new Array<number>(end - i);
    for (let j = i, k = 0; j < end; j++, k++) {
      codes[k] = bytes[j] & 0x7f;
    }
    parts.push(String.fromCharCode.apply(null, codes as unknown as number[]));
  }
  return parts.join('');
}

function decodeLatin1(bytes: Uint8Array): string {
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += CHUNK) {
    const end = Math.min(bytes.length, i + CHUNK);
    const codes = new Array<number>(end - i);
    for (let j = i, k = 0; j < end; j++, k++) {
      codes[k] = bytes[j];
    }
    parts.push(String.fromCharCode.apply(null, codes as unknown as number[]));
  }
  return parts.join('');
}

function decodeSingleByte(bytes: Uint8Array, upperHalf: string): string {
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += CHUNK) {
    const end = Math.min(bytes.length, i + CHUNK);
    const codes = new Array<number>(end - i);
    for (let j = i, k = 0; j < end; j++, k++) {
      const b = bytes[j];
      codes[k] = b < 0x80 ? b : upperHalf.charCodeAt(b - 0x80);
    }
    parts.push(String.fromCharCode.apply(null, codes as unknown as number[]));
  }
  return parts.join('');
}

function decodeWindows1252(bytes: Uint8Array): string {
  const parts: string[] = [];
  let out = '';

  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    const extra = b >= 0x80 && b <= 0x9f ? WINDOWS_1252_EXTRA[b] : undefined;
    out += extra ?? String.fromCharCode(b);

    if (out.length >= CHUNK) {
      parts.push(out);
      out = '';
    }
  }

  if (out) {
    parts.push(out);
  }
  return parts.join('');
}

function encodeUTF8(str: string): Uint8Array {
  const out: number[] = [];

  for (let i = 0; i < str.length; i++) {
    let cp = str.charCodeAt(i);

    // Valid surrogate pair
    if (cp >= 0xd800 && cp <= 0xdbff) {
      if (i + 1 < str.length) {
        const lo = str.charCodeAt(i + 1);
        if (lo >= 0xdc00 && lo <= 0xdfff) {
          cp = 0x10000 + ((cp - 0xd800) << 10) + (lo - 0xdc00);
          i++;
        } else {
          cp = REPLACEMENT;
        }
      } else {
        cp = REPLACEMENT;
      }
    } else if (cp >= 0xdc00 && cp <= 0xdfff) {
      // Lone low surrogate
      cp = REPLACEMENT;
    }

    if (cp < 0x80) {
      out.push(cp);
    } else if (cp < 0x800) {
      out.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f));
    } else if (cp < 0x10000) {
      out.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
    } else {
      out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
    }
  }

  return new Uint8Array(out);
}

function encodeUTF16LE(str: string): Uint8Array {
  // Preserve JS string code units, but do not emit non-well-formed UTF-16.
  // Replace lone surrogates with U+FFFD.
  const units: number[] = [];

  for (let i = 0; i < str.length; i++) {
    const u = str.charCodeAt(i);

    if (u >= 0xd800 && u <= 0xdbff) {
      if (i + 1 < str.length) {
        const lo = str.charCodeAt(i + 1);
        if (lo >= 0xdc00 && lo <= 0xdfff) {
          units.push(u, lo);
          i++;
        } else {
          units.push(REPLACEMENT);
        }
      } else {
        units.push(REPLACEMENT);
      }
      continue;
    }

    if (u >= 0xdc00 && u <= 0xdfff) {
      units.push(REPLACEMENT);
      continue;
    }

    units.push(u);
  }

  const out = new Uint8Array(units.length * 2);
  for (let i = 0; i < units.length; i++) {
    const code = units[i];
    const o = i * 2;
    out[o] = code & 0xff;
    out[o + 1] = code >>> 8;
  }
  return out;
}

function encodeASCII(str: string): Uint8Array {
  const out = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    out[i] = str.charCodeAt(i) & 0x7f;
  }
  return out;
}

function encodeLatin1(str: string): Uint8Array {
  const out = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    out[i] = str.charCodeAt(i) & 0xff;
  }
  return out;
}

function encodeWindows1252(str: string): Uint8Array {
  const out = new Uint8Array(str.length);

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    const code = ch.charCodeAt(0);

    if (WINDOWS_1252_REVERSE[ch] !== undefined) {
      out[i] = WINDOWS_1252_REVERSE[ch];
      continue;
    }

    if ((code >= 0x00 && code <= 0x7f) || (code >= 0xa0 && code <= 0xff)) {
      out[i] = code;
      continue;
    }

    out[i] = 0x3f; // '?'
  }

  return out;
}
