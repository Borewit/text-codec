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

/**
 * Windows-1252 C1 extension range (bytes 0x80 to 0x9F), one character per byte.
 * Undefined slots (0x81, 0x8D, 0x8F, 0x90, 0x9D) decode to their C1 control code units.
 */
const WINDOWS_1252_C1 = '€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008dŽ\u008f\u0090‘’“”•–—˜™š›œ\u009džŸ';

/**
 * Upper half (bytes 0x80 to 0xFF) of the decode-only Windows code pages, one character per byte.
 * Generated from the WHATWG Encoding Standard indexes (https://encoding.spec.whatwg.org/).
 * Bytes without a mapping decode to U+FFFD, as with the native TextDecoder.
 */
const WINDOWS_CODE_PAGES: Record<WindowsCodePage, string> = {
  'windows-874':
    '€\u0081\u0082\u0083\u0084…\u0086\u0087\u0088\u0089\u008a\u008b\u008c\u008d\u008e\u008f\u0090‘’“”•–—\u0098\u0099\u009a\u009b\u009c\u009d\u009e\u009f\u00a0กขฃคฅฆงจฉชซฌญฎฏฐฑฒณดตถทธนบปผฝพฟภมยรฤลฦวศษสหฬอฮฯะ\u0e31าำ\u0e34\u0e35\u0e36\u0e37\u0e38\u0e39\u0e3a\ufffd\ufffd\ufffd\ufffd฿เแโใไๅๆ\u0e47\u0e48\u0e49\u0e4a\u0e4b\u0e4c\u0e4d\u0e4e๏๐๑๒๓๔๕๖๗๘๙๚๛\ufffd\ufffd\ufffd\ufffd',
  'windows-1250':
    '€\u0081‚\u0083„…†‡\u0088‰Š‹ŚŤŽŹ\u0090‘’“”•–—\u0098™š›śťžź\u00a0ˇ˘Ł¤Ą¦§¨©Ş«¬\u00ad®Ż°±˛ł´µ¶·¸ąş»Ľ˝ľżŔÁÂĂÄĹĆÇČÉĘËĚÍÎĎĐŃŇÓÔŐÖ×ŘŮÚŰÜÝŢßŕáâăäĺćçčéęëěíîďđńňóôőö÷řůúűüýţ˙',
  'windows-1251':
    'ЂЃ‚ѓ„…†‡€‰Љ‹ЊЌЋЏђ‘’“”•–—\u0098™љ›њќћџ\u00a0ЎўЈ¤Ґ¦§Ё©Є«¬\u00ad®Ї°±Ііґµ¶·ё№є»јЅѕїАБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдежзийклмнопрстуфхцчшщъыьэюя',
  'windows-1253':
    '€\u0081‚ƒ„…†‡\u0088‰\u008a‹\u008c\u008d\u008e\u008f\u0090‘’“”•–—\u0098™\u009a›\u009c\u009d\u009e\u009f\u00a0΅Ά£¤¥¦§¨©\ufffd«¬\u00ad®―°±²³΄µ¶·ΈΉΊ»Ό½ΎΏΐΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡ\ufffdΣΤΥΦΧΨΩΪΫάέήίΰαβγδεζηθικλμνξοπρςστυφχψωϊϋόύώ\ufffd',
  'windows-1254':
    '€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008d\u008e\u008f\u0090‘’“”•–—˜™š›œ\u009d\u009eŸ\u00a0¡¢£¤¥¦§¨©ª«¬\u00ad®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏĞÑÒÓÔÕÖ×ØÙÚÛÜİŞßàáâãäåæçèéêëìíîïğñòóôõö÷øùúûüışÿ',
  'windows-1255':
    '€\u0081‚ƒ„…†‡ˆ‰\u008a‹\u008c\u008d\u008e\u008f\u0090‘’“”•–—˜™\u009a›\u009c\u009d\u009e\u009f\u00a0¡¢£₪¥¦§¨©×«¬\u00ad®¯°±²³´µ¶·¸¹÷»¼½¾¿\u05b0\u05b1\u05b2\u05b3\u05b4\u05b5\u05b6\u05b7\u05b8\u05b9\u05ba\u05bb\u05bc\u05bd־\u05bf׀\u05c1\u05c2׃װױײ׳״\ufffd\ufffd\ufffd\ufffd\ufffd\ufffd\ufffdאבגדהוזחטיךכלםמןנסעףפץצקרשת\ufffd\ufffd\u200e\u200f\ufffd',
  'windows-1256':
    '€پ‚ƒ„…†‡ˆ‰ٹ‹Œچژڈگ‘’“”•–—ک™ڑ›œ\u200c\u200dں\u00a0،¢£¤¥¦§¨©ھ«¬\u00ad®¯°±²³´µ¶·¸¹؛»¼½¾؟ہءآأؤإئابةتثجحخدذرزسشصض×طظعغـفقكàلâمنهوçèéêëىيîï\u064b\u064c\u064d\u064eô\u064f\u0650÷\u0651ù\u0652ûü\u200e\u200fے',
  'windows-1257':
    '€\u0081‚\u0083„…†‡\u0088‰\u008a‹\u008c¨ˇ¸\u0090‘’“”•–—\u0098™\u009a›\u009c¯˛\u009f\u00a0\ufffd¢£¤\ufffd¦§Ø©Ŗ«¬\u00ad®Æ°±²³´µ¶·ø¹ŗ»¼½¾æĄĮĀĆÄÅĘĒČÉŹĖĢĶĪĻŠŃŅÓŌÕÖ×ŲŁŚŪÜŻŽßąįāćäåęēčéźėģķīļšńņóōõö÷ųłśūüżž˙',
  'windows-1258':
    '€\u0081‚ƒ„…†‡ˆ‰\u008a‹Œ\u008d\u008e\u008f\u0090‘’“”•–—˜™\u009a›œ\u009d\u009eŸ\u00a0¡¢£¤¥¦§¨©ª«¬\u00ad®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂĂÄÅÆÇÈÉÊË\u0300ÍÎÏĐÑ\u0309ÓÔƠÖ×ØÙÚÛÜƯ\u0303ßàáâăäåæçèéêë\u0301íîïđñ\u0323óôơö÷øùúûüư₫ÿ'
};

const CODE_PAGE_LUTS: Partial<Record<WindowsCodePage | 'windows-1252', Uint16Array>> = {};

function getWindows1252Table(): Uint16Array {
  let table = CODE_PAGE_LUTS['windows-1252'];
  if (!table) {
    table = new Uint16Array(256);
    for (let i = 0; i < 0x80; i++) {
      table[i] = i;
    }
    for (let i = 0; i < 0x20; i++) {
      table[0x80 + i] = WINDOWS_1252_C1.charCodeAt(i);
    }
    for (let i = 0xa0; i < 0x100; i++) {
      table[i] = i;
    }
    CODE_PAGE_LUTS['windows-1252'] = table;
  }
  return table;
}

function getCodePageTable(page: WindowsCodePage): Uint16Array {
  let table = CODE_PAGE_LUTS[page];
  if (!table) {
    const upperHalf = WINDOWS_CODE_PAGES[page];
    table = new Uint16Array(256);
    for (let i = 0; i < 0x80; i++) {
      table[i] = i;
    }
    for (let i = 0; i < 0x80; i++) {
      table[0x80 + i] = upperHalf.charCodeAt(i);
    }
    CODE_PAGE_LUTS[page] = table;
  }
  return table;
}

const IS_LITTLE_ENDIAN = new Uint8Array(new Uint16Array([1]).buffer)[0] === 1;
const REPLACEMENT = 0xfffd;

// Reusable scratch buffers for synchronous pure-JS paths (no user code runs while populated).
const UNIT_SCRATCH_FLUSH = 1024;
const UNIT_SCRATCH = new Uint16Array(UNIT_SCRATCH_FLUSH + 2);
const UTF8_ENC_SCRATCH_LIMIT = 2048;
const UTF8_ENC_SCRATCH = new Uint8Array(UTF8_ENC_SCRATCH_LIMIT * 3);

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

/**
 * Decode text from binary data
 */
export function textDecode(bytes: Uint8Array, encoding: SupportedEncoding = 'utf-8'): string {
  let enc: string = encoding;
  for (let pass = 0; pass < 2; pass++) {
    switch (enc) {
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
        return decodeSingleByte(bytes, getWindows1252Table());
      case 'windows-874':
      case 'windows-1250':
      case 'windows-1251':
      case 'windows-1253':
      case 'windows-1254':
      case 'windows-1255':
      case 'windows-1256':
      case 'windows-1257':
      case 'windows-1258':
        return decodeSingleByte(bytes, getCodePageTable(enc));
    }
    const lower = encoding.toLowerCase();
    if (lower === enc) {
      break;
    }
    enc = lower;
  }
  throw new RangeError(`Encoding '${encoding}' not supported`);
}

/**
 * Encode text to binary data.
 * The Windows code pages other than windows-1252 are decode-only and throw a RangeError.
 */
export function textEncode(input = '', encoding: SupportedEncoding = 'utf-8'): Uint8Array {
  let enc: string = encoding;
  for (let pass = 0; pass < 2; pass++) {
    switch (enc) {
      case 'utf-8':
      case 'utf8': {
        const encNative = utf8Encoder();
        return encNative ? encNative.encode(input) : encodeUTF8(input);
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
    }
    const lower = encoding.toLowerCase();
    if (lower === enc) {
      break;
    }
    enc = lower;
  }
  throw new RangeError(`Encoding '${encoding}' not supported`);
}

/**
 * Convert a slice of Latin-1/ASCII bytes into a string using fixed-arity String.fromCharCode calls
 * (monomorphic Uint8Array, zero intermediate array allocations, immune to apply stack limits).
 */
function fromUint8(src: Uint8Array, start: number, end: number): string {
  let out = '';
  let i = start;
  const limit32 = end - 31;
  for (; i < limit32; i += 32) {
    out += String.fromCharCode(
      src[i],
      src[i + 1],
      src[i + 2],
      src[i + 3],
      src[i + 4],
      src[i + 5],
      src[i + 6],
      src[i + 7],
      src[i + 8],
      src[i + 9],
      src[i + 10],
      src[i + 11],
      src[i + 12],
      src[i + 13],
      src[i + 14],
      src[i + 15],
      src[i + 16],
      src[i + 17],
      src[i + 18],
      src[i + 19],
      src[i + 20],
      src[i + 21],
      src[i + 22],
      src[i + 23],
      src[i + 24],
      src[i + 25],
      src[i + 26],
      src[i + 27],
      src[i + 28],
      src[i + 29],
      src[i + 30],
      src[i + 31]
    );
  }
  const limit8 = end - 7;
  for (; i < limit8; i += 8) {
    out += String.fromCharCode(
      src[i],
      src[i + 1],
      src[i + 2],
      src[i + 3],
      src[i + 4],
      src[i + 5],
      src[i + 6],
      src[i + 7]
    );
  }
  for (; i < end; i++) {
    out += String.fromCharCode(src[i]);
  }
  return out;
}

/**
 * Convert a slice of UTF-16 code units into a string using fixed-arity String.fromCharCode calls
 * (monomorphic Uint16Array, zero intermediate array allocations, immune to apply stack limits).
 */
function fromUint16(src: Uint16Array, start: number, end: number): string {
  let out = '';
  let i = start;
  const limit32 = end - 31;
  for (; i < limit32; i += 32) {
    out += String.fromCharCode(
      src[i],
      src[i + 1],
      src[i + 2],
      src[i + 3],
      src[i + 4],
      src[i + 5],
      src[i + 6],
      src[i + 7],
      src[i + 8],
      src[i + 9],
      src[i + 10],
      src[i + 11],
      src[i + 12],
      src[i + 13],
      src[i + 14],
      src[i + 15],
      src[i + 16],
      src[i + 17],
      src[i + 18],
      src[i + 19],
      src[i + 20],
      src[i + 21],
      src[i + 22],
      src[i + 23],
      src[i + 24],
      src[i + 25],
      src[i + 26],
      src[i + 27],
      src[i + 28],
      src[i + 29],
      src[i + 30],
      src[i + 31]
    );
  }
  const limit8 = end - 7;
  for (; i < limit8; i += 8) {
    out += String.fromCharCode(
      src[i],
      src[i + 1],
      src[i + 2],
      src[i + 3],
      src[i + 4],
      src[i + 5],
      src[i + 6],
      src[i + 7]
    );
  }
  for (; i < end; i++) {
    out += String.fromCharCode(src[i]);
  }
  return out;
}

function decodeUTF8(bytes: Uint8Array): string {
  const len = bytes.length;
  if (len === 0) {
    return '';
  }

  let i = 0;

  // Match TextDecoder("utf-8") default BOM handling
  if (len >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    i = 3;
  }

  // Fast 4x-unrolled ASCII prefix scan (pure ASCII avoids scratch entirely)
  const asciiStart = i;
  const scanLimit = len - 3;
  while (i < scanLimit && ((bytes[i] | bytes[i + 1] | bytes[i + 2] | bytes[i + 3]) & 0x80) === 0) {
    i += 4;
  }
  while (i < len && bytes[i] < 0x80) {
    i++;
  }
  if (i === len) {
    return fromUint8(bytes, asciiStart, len);
  }

  const buf = UNIT_SCRATCH;
  let out = i > asciiStart ? fromUint8(bytes, asciiStart, i) : '';
  let k = 0;

  while (i < len) {
    const b1 = bytes[i];

    if (b1 < 0x80) {
      const runEnd = Math.min(i + (UNIT_SCRATCH_FLUSH - k), len);
      while (i < runEnd) {
        const b = bytes[i];
        if (b >= 0x80) {
          break;
        }
        buf[k++] = b;
        i++;
      }
      if (k >= UNIT_SCRATCH_FLUSH) {
        out += fromUint16(buf, 0, k);
        k = 0;
      }
      continue;
    }

    if (b1 < 0xc2) {
      buf[k++] = REPLACEMENT;
      i++;
    } else if (b1 <= 0xdf) {
      if (i + 1 < len && (bytes[i + 1] & 0xc0) === 0x80) {
        buf[k++] = ((b1 & 0x1f) << 6) | (bytes[i + 1] & 0x3f);
        i += 2;
      } else {
        buf[k++] = REPLACEMENT;
        i++;
      }
    } else if (b1 <= 0xef) {
      if (i + 2 < len) {
        const b2 = bytes[i + 1];
        const b3 = bytes[i + 2];
        if (((b2 ^ 0x80) | (b3 ^ 0x80)) < 0x40) {
          const cp = ((b1 & 0x0f) << 12) | ((b2 & 0x3f) << 6) | (b3 & 0x3f);
          if (cp >= 0x0800 && (cp & 0xf800) !== 0xd800) {
            buf[k++] = cp;
            i += 3;
          } else {
            buf[k++] = REPLACEMENT;
            i++;
          }
        } else {
          const lower = b1 === 0xe0 ? 0xa0 : 0x80;
          const upper = b1 === 0xed ? 0x9f : 0xbf;
          buf[k++] = REPLACEMENT;
          i += b2 >= lower && b2 <= upper ? 2 : 1;
        }
      } else {
        const lower = b1 === 0xe0 ? 0xa0 : 0x80;
        const upper = b1 === 0xed ? 0x9f : 0xbf;
        buf[k++] = REPLACEMENT;
        i += i + 1 < len && bytes[i + 1] >= lower && bytes[i + 1] <= upper ? 2 : 1;
      }
    } else if (b1 <= 0xf4) {
      if (i + 3 < len) {
        const b2 = bytes[i + 1];
        const b3 = bytes[i + 2];
        const b4 = bytes[i + 3];
        if (((b2 ^ 0x80) | (b3 ^ 0x80) | (b4 ^ 0x80)) < 0x40) {
          const cp = ((b1 & 0x07) << 18) | ((b2 & 0x3f) << 12) | ((b3 & 0x3f) << 6) | (b4 & 0x3f);
          if (cp >= 0x10000 && cp <= 0x10ffff) {
            const adj = cp - 0x10000;
            buf[k++] = 0xd800 + (adj >> 10);
            buf[k++] = 0xdc00 + (adj & 0x3ff);
            i += 4;
          } else {
            buf[k++] = REPLACEMENT;
            i++;
          }
        } else {
          const lower = b1 === 0xf0 ? 0x90 : 0x80;
          const upper = b1 === 0xf4 ? 0x8f : 0xbf;
          buf[k++] = REPLACEMENT;
          if (b2 >= lower && b2 <= upper) {
            i += (b3 & 0xc0) === 0x80 ? 3 : 2;
          } else {
            i++;
          }
        }
      } else {
        const lower = b1 === 0xf0 ? 0x90 : 0x80;
        const upper = b1 === 0xf4 ? 0x8f : 0xbf;
        buf[k++] = REPLACEMENT;
        if (i + 1 < len && bytes[i + 1] >= lower && bytes[i + 1] <= upper) {
          i += i + 2 < len && (bytes[i + 2] & 0xc0) === 0x80 ? 3 : 2;
        } else {
          i++;
        }
      }
    } else {
      buf[k++] = REPLACEMENT;
      i++;
    }

    if (k >= UNIT_SCRATCH_FLUSH) {
      out += fromUint16(buf, 0, k);
      k = 0;
    }
  }

  if (k > 0) {
    out += fromUint16(buf, 0, k);
  }
  return out;
}

function decodeUTF16LE(bytes: Uint8Array): string {
  const len = bytes.length;
  if (len === 0) {
    return '';
  }

  let offset = 0;

  // Match TextDecoder("utf-16le") default BOM handling
  if (len >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    offset = 2;
  }

  const unitLen = (len - offset) >> 1;
  const hasOdd = ((len - offset) & 1) !== 0;

  if (unitLen === 0) {
    return hasOdd ? '\ufffd' : '';
  }

  if (IS_LITTLE_ENDIAN && ((bytes.byteOffset + offset) & 1) === 0) {
    const u16 = new Uint16Array(bytes.buffer, bytes.byteOffset + offset, unitLen);
    let out = '';
    let spanStart = 0;
    let i = 0;
    const scanLimit = unitLen - 3;

    // Validate surrogate pairing; valid BMP & paired surrogates emit directly via zero-copy u16 view
    while (i < unitLen) {
      // Bitwise OR >= max(u0..u3); if < 0xD800, none of the 4 units can be a surrogate.
      while (i < scanLimit && (u16[i] | u16[i + 1] | u16[i + 2] | u16[i + 3]) < 0xd800) {
        i += 4;
      }
      if (i >= unitLen) {
        break;
      }
      const u = u16[i];
      if ((u & 0xf800) !== 0xd800) {
        i++;
        continue;
      }
      if (u <= 0xdbff && i + 1 < unitLen && (u16[i + 1] & 0xfc00) === 0xdc00) {
        i += 2;
        continue;
      }
      if (i > spanStart) {
        out += fromUint16(u16, spanStart, i);
      }
      out += '\ufffd';
      i++;
      spanStart = i;
    }

    if (spanStart < unitLen) {
      out += fromUint16(u16, spanStart, unitLen);
    }
    return hasOdd ? `${out}\ufffd` : out;
  }

  // Unaligned byteOffset or big-endian host fallback
  const buf = UNIT_SCRATCH;
  let out = '';
  let k = 0;
  let i = offset;
  const end = len - (hasOdd ? 1 : 0);

  while (i < end) {
    const u1 = bytes[i] | (bytes[i + 1] << 8);
    i += 2;

    if ((u1 & 0xf800) !== 0xd800) {
      buf[k++] = u1;
    } else if (u1 <= 0xdbff && i < end) {
      const u2 = bytes[i] | (bytes[i + 1] << 8);
      if ((u2 & 0xfc00) === 0xdc00) {
        buf[k++] = u1;
        buf[k++] = u2;
        i += 2;
      } else {
        buf[k++] = REPLACEMENT;
      }
    } else {
      buf[k++] = REPLACEMENT;
    }

    if (k >= UNIT_SCRATCH_FLUSH) {
      out += fromUint16(buf, 0, k);
      k = 0;
    }
  }

  if (k > 0) {
    out += fromUint16(buf, 0, k);
  }
  return hasOdd ? `${out}\ufffd` : out;
}

function decodeASCII(bytes: Uint8Array): string {
  const len = bytes.length;
  if (len === 0) {
    return '';
  }

  let out = '';
  let i = 0;
  const limit32 = len - 31;
  for (; i < limit32; i += 32) {
    out += String.fromCharCode(
      bytes[i] & 0x7f,
      bytes[i + 1] & 0x7f,
      bytes[i + 2] & 0x7f,
      bytes[i + 3] & 0x7f,
      bytes[i + 4] & 0x7f,
      bytes[i + 5] & 0x7f,
      bytes[i + 6] & 0x7f,
      bytes[i + 7] & 0x7f,
      bytes[i + 8] & 0x7f,
      bytes[i + 9] & 0x7f,
      bytes[i + 10] & 0x7f,
      bytes[i + 11] & 0x7f,
      bytes[i + 12] & 0x7f,
      bytes[i + 13] & 0x7f,
      bytes[i + 14] & 0x7f,
      bytes[i + 15] & 0x7f,
      bytes[i + 16] & 0x7f,
      bytes[i + 17] & 0x7f,
      bytes[i + 18] & 0x7f,
      bytes[i + 19] & 0x7f,
      bytes[i + 20] & 0x7f,
      bytes[i + 21] & 0x7f,
      bytes[i + 22] & 0x7f,
      bytes[i + 23] & 0x7f,
      bytes[i + 24] & 0x7f,
      bytes[i + 25] & 0x7f,
      bytes[i + 26] & 0x7f,
      bytes[i + 27] & 0x7f,
      bytes[i + 28] & 0x7f,
      bytes[i + 29] & 0x7f,
      bytes[i + 30] & 0x7f,
      bytes[i + 31] & 0x7f
    );
  }
  const limit8 = len - 7;
  for (; i < limit8; i += 8) {
    out += String.fromCharCode(
      bytes[i] & 0x7f,
      bytes[i + 1] & 0x7f,
      bytes[i + 2] & 0x7f,
      bytes[i + 3] & 0x7f,
      bytes[i + 4] & 0x7f,
      bytes[i + 5] & 0x7f,
      bytes[i + 6] & 0x7f,
      bytes[i + 7] & 0x7f
    );
  }
  for (; i < len; i++) {
    out += String.fromCharCode(bytes[i] & 0x7f);
  }
  return out;
}

function decodeLatin1(bytes: Uint8Array): string {
  return bytes.length === 0 ? '' : fromUint8(bytes, 0, bytes.length);
}

function decodeSingleByte(bytes: Uint8Array, table: Uint16Array): string {
  const len = bytes.length;
  if (len === 0) {
    return '';
  }

  let out = '';
  let i = 0;
  const limit32 = len - 31;
  for (; i < limit32; i += 32) {
    out += String.fromCharCode(
      table[bytes[i]],
      table[bytes[i + 1]],
      table[bytes[i + 2]],
      table[bytes[i + 3]],
      table[bytes[i + 4]],
      table[bytes[i + 5]],
      table[bytes[i + 6]],
      table[bytes[i + 7]],
      table[bytes[i + 8]],
      table[bytes[i + 9]],
      table[bytes[i + 10]],
      table[bytes[i + 11]],
      table[bytes[i + 12]],
      table[bytes[i + 13]],
      table[bytes[i + 14]],
      table[bytes[i + 15]],
      table[bytes[i + 16]],
      table[bytes[i + 17]],
      table[bytes[i + 18]],
      table[bytes[i + 19]],
      table[bytes[i + 20]],
      table[bytes[i + 21]],
      table[bytes[i + 22]],
      table[bytes[i + 23]],
      table[bytes[i + 24]],
      table[bytes[i + 25]],
      table[bytes[i + 26]],
      table[bytes[i + 27]],
      table[bytes[i + 28]],
      table[bytes[i + 29]],
      table[bytes[i + 30]],
      table[bytes[i + 31]]
    );
  }
  const limit8 = len - 7;
  for (; i < limit8; i += 8) {
    out += String.fromCharCode(
      table[bytes[i]],
      table[bytes[i + 1]],
      table[bytes[i + 2]],
      table[bytes[i + 3]],
      table[bytes[i + 4]],
      table[bytes[i + 5]],
      table[bytes[i + 6]],
      table[bytes[i + 7]]
    );
  }
  for (; i < len; i++) {
    out += String.fromCharCode(table[bytes[i]]);
  }
  return out;
}

function encodeUTF8Range(str: string, start: number, len: number, dst: Uint8Array, pos: number): number {
  for (let i = start; i < len; i++) {
    let cp = str.charCodeAt(i);

    if (cp < 0x80) {
      dst[pos++] = cp;
    } else if (cp < 0x800) {
      dst[pos++] = 0xc0 | (cp >> 6);
      dst[pos++] = 0x80 | (cp & 0x3f);
    } else if ((cp & 0xf800) !== 0xd800) {
      dst[pos++] = 0xe0 | (cp >> 12);
      dst[pos++] = 0x80 | ((cp >> 6) & 0x3f);
      dst[pos++] = 0x80 | (cp & 0x3f);
    } else if (cp <= 0xdbff && i + 1 < len) {
      const lo = str.charCodeAt(i + 1);
      if ((lo & 0xfc00) === 0xdc00) {
        cp = 0x10000 + ((cp - 0xd800) << 10) + (lo - 0xdc00);
        i++;
        dst[pos++] = 0xf0 | (cp >> 18);
        dst[pos++] = 0x80 | ((cp >> 12) & 0x3f);
        dst[pos++] = 0x80 | ((cp >> 6) & 0x3f);
        dst[pos++] = 0x80 | (cp & 0x3f);
      } else {
        dst[pos++] = 0xef;
        dst[pos++] = 0xbf;
        dst[pos++] = 0xbd;
      }
    } else {
      dst[pos++] = 0xef;
      dst[pos++] = 0xbf;
      dst[pos++] = 0xbd;
    }
  }
  return pos;
}

function encodeUTF8(str: string): Uint8Array {
  const len = str.length;
  if (len === 0) {
    return new Uint8Array(0);
  }

  if (len <= UTF8_ENC_SCRATCH_LIMIT) {
    const pos = encodeUTF8Range(str, 0, len, UTF8_ENC_SCRATCH, 0);
    return UTF8_ENC_SCRATCH.slice(0, pos);
  }

  // Optimistic single-pass ASCII path when the input begins with ASCII
  let i = 0;
  let asciiOut: Uint8Array | undefined;
  if (str.charCodeAt(0) < 0x80) {
    asciiOut = new Uint8Array(len);
    const limit = len - 3;
    while (i < limit) {
      const c0 = str.charCodeAt(i);
      const c1 = str.charCodeAt(i + 1);
      const c2 = str.charCodeAt(i + 2);
      const c3 = str.charCodeAt(i + 3);
      if ((c0 | c1 | c2 | c3) >= 0x80) {
        break;
      }
      asciiOut[i] = c0;
      asciiOut[i + 1] = c1;
      asciiOut[i + 2] = c2;
      asciiOut[i + 3] = c3;
      i += 4;
    }
    while (i < len) {
      const c = str.charCodeAt(i);
      if (c >= 0x80) {
        break;
      }
      asciiOut[i++] = c;
    }
    if (i === len) {
      return asciiOut;
    }
  }

  const tmp = new Uint8Array(i + (len - i) * 3);
  if (asciiOut && i > 0) {
    tmp.set(asciiOut.subarray(0, i));
  }
  const pos = encodeUTF8Range(str, i, len, tmp, i);
  return pos === tmp.length ? tmp : tmp.slice(0, pos);
}

function encodeUTF16LE(str: string): Uint8Array {
  // Preserve JS string code units, but do not emit non-well-formed UTF-16.
  // Replace lone surrogates with U+FFFD. Every input code unit produces one output code unit.
  const len = str.length;
  const out = new Uint8Array(len << 1);
  if (len === 0) {
    return out;
  }

  if (IS_LITTLE_ENDIAN && len >= 128) {
    const view = new Uint16Array(out.buffer);
    for (let i = 0; i < len; i++) {
      const u = str.charCodeAt(i);
      if ((u & 0xf800) !== 0xd800) {
        view[i] = u;
        continue;
      }
      if (u <= 0xdbff && i + 1 < len) {
        const lo = str.charCodeAt(i + 1);
        if ((lo & 0xfc00) === 0xdc00) {
          view[i] = u;
          view[i + 1] = lo;
          i++;
          continue;
        }
      }
      view[i] = REPLACEMENT;
    }
    return out;
  }

  for (let i = 0; i < len; i++) {
    const u = str.charCodeAt(i);
    const o = i << 1;
    if ((u & 0xf800) !== 0xd800) {
      out[o] = u;
      out[o + 1] = u >>> 8;
      continue;
    }
    if (u <= 0xdbff && i + 1 < len) {
      const lo = str.charCodeAt(i + 1);
      if ((lo & 0xfc00) === 0xdc00) {
        out[o] = u;
        out[o + 1] = u >>> 8;
        out[o + 2] = lo;
        out[o + 3] = lo >>> 8;
        i++;
        continue;
      }
    }
    out[o] = 0xfd;
    out[o + 1] = 0xff;
  }
  return out;
}

function encodeASCII(str: string): Uint8Array {
  const len = str.length;
  const out = new Uint8Array(len);
  let i = 0;
  const limit = len - 3;
  for (; i < limit; i += 4) {
    out[i] = str.charCodeAt(i) & 0x7f;
    out[i + 1] = str.charCodeAt(i + 1) & 0x7f;
    out[i + 2] = str.charCodeAt(i + 2) & 0x7f;
    out[i + 3] = str.charCodeAt(i + 3) & 0x7f;
  }
  for (; i < len; i++) {
    out[i] = str.charCodeAt(i) & 0x7f;
  }
  return out;
}

function encodeLatin1(str: string): Uint8Array {
  const len = str.length;
  const out = new Uint8Array(len);
  let i = 0;
  const limit = len - 3;
  for (; i < limit; i += 4) {
    out[i] = str.charCodeAt(i);
    out[i + 1] = str.charCodeAt(i + 1);
    out[i + 2] = str.charCodeAt(i + 2);
    out[i + 3] = str.charCodeAt(i + 3);
  }
  for (; i < len; i++) {
    out[i] = str.charCodeAt(i);
  }
  return out;
}

function encodeWindows1252Extra(code: number): number {
  switch (code) {
    case 0x20ac:
      return 0x80; // €
    case 0x201a:
      return 0x82; // ‚
    case 0x0192:
      return 0x83; // ƒ
    case 0x201e:
      return 0x84; // „
    case 0x2026:
      return 0x85; // …
    case 0x2020:
      return 0x86; // †
    case 0x2021:
      return 0x87; // ‡
    case 0x02c6:
      return 0x88; // ˆ
    case 0x2030:
      return 0x89; // ‰
    case 0x0160:
      return 0x8a; // Š
    case 0x2039:
      return 0x8b; // ‹
    case 0x0152:
      return 0x8c; // Œ
    case 0x017d:
      return 0x8e; // Ž
    case 0x2018:
      return 0x91; // ‘
    case 0x2019:
      return 0x92; // ’
    case 0x201c:
      return 0x93; // “
    case 0x201d:
      return 0x94; // ”
    case 0x2022:
      return 0x95; // •
    case 0x2013:
      return 0x96; // –
    case 0x2014:
      return 0x97; // —
    case 0x02dc:
      return 0x98; // ˜
    case 0x2122:
      return 0x99; // ™
    case 0x0161:
      return 0x9a; // š
    case 0x203a:
      return 0x9b; // ›
    case 0x0153:
      return 0x9c; // œ
    case 0x017e:
      return 0x9e; // ž
    case 0x0178:
      return 0x9f; // Ÿ
    default:
      return 0x3f; // '?'
  }
}

function encodeWindows1252(str: string): Uint8Array {
  const len = str.length;
  const out = new Uint8Array(len);

  for (let i = 0; i < len; i++) {
    const code = str.charCodeAt(i);
    if (code < 0x80) {
      out[i] = code;
    } else if (code <= 0xff) {
      out[i] = code >= 0xa0 ? code : 0x3f;
    } else {
      out[i] = encodeWindows1252Extra(code);
    }
  }

  return out;
}
