import { expect } from 'chai';
import { type SupportedEncoding, textDecode, textEncode, type WindowsCodePage } from '../lib/index.js';
import { WHATWG_INDEX } from './fixtures/whatwg-index.js';

describe('Text polyfill encode/decode', () => {
  const encodings: [SupportedEncoding, string][] = [
    ['utf-8', 'Hello 🌍'],
    ['utf-16le', 'Hello 🌍'],
    ['ascii', 'Hello!'],
    ['latin1', 'Héllo ¢'],
    ['windows-1252', 'Hello €—World']
  ];

  encodings.forEach(([encoding, sample]) => {
    it(`should round-trip correctly for ${encoding}`, () => {
      const bytes = textEncode(sample, encoding);
      const decoded = textDecode(bytes, encoding);
      expect(decoded).to.equal(sample);
    });
  });

  describe('UTF-8', () => {
    it('should handle empty string', () => {
      expect(textDecode(textEncode('', 'utf-8'), 'utf-8')).to.equal('');
    });

    it('should handle multi-byte chars (emoji)', () => {
      const str = '🙂🙃';
      expect(textDecode(textEncode(str, 'utf-8'), 'utf-8')).to.equal(str);
    });

    it('should handle surrogate pairs', () => {
      const str = '𝄞'; // U+1D11E
      expect(textDecode(textEncode(str, 'utf-8'), 'utf-8')).to.equal(str);
    });

    describe('fallback decoder/encoder', () => {
      const utf8Globals: Partial<Pick<typeof globalThis, 'TextDecoder' | 'TextEncoder'>> = globalThis;
      let originalTextDecoder: typeof globalThis.TextDecoder | undefined;
      let originalTextEncoder: typeof globalThis.TextEncoder | undefined;

      before(() => {
        originalTextDecoder = globalThis.TextDecoder;
        originalTextEncoder = globalThis.TextEncoder;
        // Force fallback path
        utf8Globals.TextDecoder = undefined;
        utf8Globals.TextEncoder = undefined;
      });

      after(() => {
        utf8Globals.TextDecoder = originalTextDecoder;
        utf8Globals.TextEncoder = originalTextEncoder;
      });

      it('should strip UTF-8 BOM like native TextDecoder', () => {
        const bytes = Uint8Array.of(0xef, 0xbb, 0xbf, 0x42);
        expect(textDecode(bytes, 'utf-8')).to.equal('B');
      });

      it('should replace an invalid continuation byte used as a leading byte', () => {
        const bytes = Uint8Array.of(0x80);
        expect(textDecode(bytes, 'utf-8')).to.equal('\uFFFD');
      });

      it('should replace truncated 4-byte sequences', () => {
        const bytes = Uint8Array.of(0xf0, 0x90, 0x80);
        expect(textDecode(bytes, 'utf-8')).to.equal('\uFFFD');
      });

      it('should replace each truncated valid UTF-8 prefix only once', () => {
        const sequences = [
          [0xc2, 0x80],
          [0xdf, 0xbf],
          [0xe0, 0xa0, 0x80],
          [0xe1, 0x80, 0x80],
          [0xed, 0x9f, 0xbf],
          [0xef, 0xbf, 0xbf],
          [0xf0, 0x90, 0x80, 0x80],
          [0xf1, 0x80, 0x80, 0x80],
          [0xf4, 0x8f, 0xbf, 0xbf]
        ];
        for (const sequence of sequences) {
          for (let length = 1; length < sequence.length; length++) {
            const prefix = sequence.slice(0, length);
            expect(textDecode(Uint8Array.from(prefix), 'utf-8')).to.equal('\uFFFD');
            // The interrupting byte must be decoded again after replacing the prefix.
            expect(textDecode(Uint8Array.from([...prefix, 0x41]), 'utf-8')).to.equal('\uFFFDA');
            expect(textDecode(Uint8Array.from([...prefix, 0xc2, 0xa2]), 'utf-8')).to.equal('\uFFFD¢');
          }
        }
      });

      it('should match native UTF-8 decoding across continuation boundaries', () => {
        if (!originalTextDecoder) {
          return;
        }
        const decoder = new originalTextDecoder('utf-8');
        const boundaries = [0x00, 0x7f, 0x80, 0x8f, 0x90, 0x9f, 0xa0, 0xbf, 0xc0, 0xff];
        for (let lead = 0xc2; lead <= 0xf4; lead++) {
          for (const second of boundaries) {
            for (const third of boundaries) {
              const sequence = [lead, second, third, 0x80];
              for (let length = 1; length <= sequence.length; length++) {
                const bytes = Uint8Array.from(sequence.slice(0, length));
                expect(textDecode(bytes, 'utf-8'), bytes.toString()).to.equal(decoder.decode(bytes));
              }
            }
          }
        }
      });

      it('should replace malformed 4-byte overlong sequences', () => {
        const bytes = Uint8Array.of(0xf0, 0x80, 0x80);
        expect(textDecode(bytes, 'utf-8')).to.equal('\uFFFD\uFFFD\uFFFD');
      });

      it('should replace malformed UTF-8 instead of producing garbage output', () => {
        const bytes = Uint8Array.of(0x00, 0xfe, 0xff);
        expect(textDecode(bytes, 'utf-8')).to.equal('\u0000\uFFFD\uFFFD');
      });

      it('should replace lone high surrogate on UTF-8 encode', () => {
        const bytes = textEncode('\ud800', 'utf-8');
        expect([...bytes]).to.deep.equal([0xef, 0xbf, 0xbd]);
      });

      it('should replace lone low surrogate on UTF-8 encode', () => {
        const bytes = textEncode('\udc00', 'utf-8');
        expect([...bytes]).to.deep.equal([0xef, 0xbf, 0xbd]);
      });

      it('should encode valid surrogate pairs correctly', () => {
        const bytes = textEncode('𝄞', 'utf-8');
        expect([...bytes]).to.deep.equal([0xf0, 0x9d, 0x84, 0x9e]);
      });
    });

    describe('constructor fallback', () => {
      const loadCodec = (label: string): Promise<typeof import('../lib/index.js')> =>
        import(`../lib/index.js?${label}`);

      it('should use the fallback and cache unavailable constructors', async () => {
        const utf8Globals: Partial<Pick<typeof globalThis, 'TextDecoder' | 'TextEncoder'>> = globalThis;
        const originalTextDecoder = utf8Globals.TextDecoder;
        const originalTextEncoder = utf8Globals.TextEncoder;
        let decoderConstructions = 0;
        let encoderConstructions = 0;

        class ThrowingTextDecoder {
          constructor() {
            decoderConstructions++;
            throw new Error('TextDecoder constructor failed');
          }
        }

        class ThrowingTextEncoder {
          constructor() {
            encoderConstructions++;
            throw new Error('TextEncoder constructor failed');
          }
        }

        utf8Globals.TextDecoder = ThrowingTextDecoder as unknown as typeof globalThis.TextDecoder;
        utf8Globals.TextEncoder = ThrowingTextEncoder as unknown as typeof globalThis.TextEncoder;

        try {
          const { textDecode: decode, textEncode: encode } = await loadCodec('throwing-constructors');
          expect(decode(Uint8Array.of(0x41), 'utf-8')).to.equal('A');
          expect(decode(Uint8Array.of(0x41), 'utf-8')).to.equal('A');
          expect([...encode('A', 'utf-8')]).to.deep.equal([0x41]);
          expect([...encode('A', 'utf-8')]).to.deep.equal([0x41]);
          expect(decoderConstructions).to.equal(1);
          expect(encoderConstructions).to.equal(1);
        } finally {
          utf8Globals.TextDecoder = originalTextDecoder;
          utf8Globals.TextEncoder = originalTextEncoder;
        }
      });

      it('should not swallow decoder operation errors', async () => {
        const utf8Globals: Partial<Pick<typeof globalThis, 'TextDecoder'>> = globalThis;
        const originalTextDecoder = utf8Globals.TextDecoder;
        const decodeError = new Error('TextDecoder decode failed');

        class ThrowingDecode {
          decode(): string {
            throw decodeError;
          }
        }

        utf8Globals.TextDecoder = ThrowingDecode as unknown as typeof globalThis.TextDecoder;

        try {
          const { textDecode: decode } = await loadCodec('throwing-decode');
          expect(() => decode(Uint8Array.of(0x41), 'utf-8')).to.throw(decodeError);
        } finally {
          utf8Globals.TextDecoder = originalTextDecoder;
        }
      });

      it('should not swallow encoder operation errors', async () => {
        const utf8Globals: Partial<Pick<typeof globalThis, 'TextEncoder'>> = globalThis;
        const originalTextEncoder = utf8Globals.TextEncoder;
        const encodeError = new Error('TextEncoder encode failed');

        class ThrowingEncode {
          encode(): Uint8Array {
            throw encodeError;
          }
        }

        utf8Globals.TextEncoder = ThrowingEncode as unknown as typeof globalThis.TextEncoder;

        try {
          const { textEncode: encode } = await loadCodec('throwing-encode');
          expect(() => encode('A', 'utf-8')).to.throw(encodeError);
        } finally {
          utf8Globals.TextEncoder = originalTextEncoder;
        }
      });
    });
  });

  describe('UTF-16LE', () => {
    it('should handle BMP chars', () => {
      const str = 'ABC';
      expect(textDecode(textEncode(str, 'utf-16le'), 'utf-16le')).to.equal(str);
    });

    it('should handle emoji', () => {
      const str = '😀';
      expect(textDecode(textEncode(str, 'utf-16le'), 'utf-16le')).to.equal(str);
    });

    it('should strip an initial UTF-16LE BOM', () => {
      const bytes = Uint8Array.of(0xff, 0xfe, 0x41, 0x00);
      expect(textDecode(bytes, 'utf-16le')).to.equal('A');
    });

    it('should decode a standalone UTF-16LE BOM as an empty string', () => {
      const bytes = Uint8Array.of(0xff, 0xfe);
      expect(textDecode(bytes, 'utf-16le')).to.equal('');
    });

    it('should remove only the first of consecutive UTF-16LE BOMs', () => {
      const bytes = Uint8Array.of(0xff, 0xfe, 0xff, 0xfe, 0x41, 0x00);
      expect(textDecode(bytes, 'utf-16le')).to.equal('\uFEFFA');
    });

    it('should replace odd trailing byte with U+FFFD', () => {
      const bytes = Uint8Array.of(0x41, 0x00, 0x42);
      expect(textDecode(bytes, 'utf-16le')).to.equal('A\uFFFD');
    });

    it('should replace lone high surrogate with U+FFFD', () => {
      // 0xD800 little-endian
      const bytes = Uint8Array.of(0x00, 0xd8);
      expect(textDecode(bytes, 'utf-16le')).to.equal('\uFFFD');
    });

    it('should replace lone low surrogate with U+FFFD', () => {
      // 0xDC00 little-endian
      const bytes = Uint8Array.of(0x00, 0xdc);
      expect(textDecode(bytes, 'utf-16le')).to.equal('\uFFFD');
    });

    it('should replace an unpaired high surrogate followed by BMP code unit', () => {
      // D800 followed by 'A'
      const bytes = Uint8Array.of(0x00, 0xd8, 0x41, 0x00);
      expect(textDecode(bytes, 'utf-16le')).to.equal('\uFFFDA');
    });

    it('should replace lone high surrogate on encode', () => {
      const bytes = textEncode('\ud800', 'utf-16le');
      expect([...bytes]).to.deep.equal([0xfd, 0xff]);
    });

    it('should replace lone low surrogate on encode', () => {
      const bytes = textEncode('\udc00', 'utf-16le');
      expect([...bytes]).to.deep.equal([0xfd, 0xff]);
    });

    it('should preserve valid surrogate pairs on encode', () => {
      const bytes = textEncode('😀', 'utf-16le');
      expect([...bytes]).to.deep.equal([0x3d, 0xd8, 0x00, 0xde]);
    });
  });

  describe('ASCII', () => {
    it('should strip high bits when encoding', () => {
      const str = String.fromCharCode(0x7f, 0x80, 0xff);
      const bytes = textEncode(str, 'ascii');
      expect([...bytes]).to.deep.equal([0x7f, 0x00, 0x7f]);
    });

    it('should strip high bits when decoding', () => {
      const bytes = Uint8Array.of(0x7f, 0x80, 0xff);
      expect(textDecode(bytes, 'ascii')).to.equal(String.fromCharCode(0x7f, 0x00, 0x7f));
    });
  });

  describe('Latin-1', () => {
    it('should encode/decode high Latin-1 chars', () => {
      const str = 'ÿþý';
      expect(textDecode(textEncode(str, 'latin1'), 'latin1')).to.equal(str);
    });

    it('should directly decode bytes 0x00..0xFF', () => {
      const bytes = Uint8Array.of(0x41, 0xe9, 0xff);
      expect(textDecode(bytes, 'latin1')).to.equal('Aéÿ');
    });
  });

  describe('Windows-1252', () => {
    it('should correctly map extended chars', () => {
      const str = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ';
      const bytes = textEncode(str, 'windows-1252');
      const decoded = textDecode(bytes, 'windows-1252');
      expect(decoded).to.equal(str);
    });

    it('should replace unsupported chars with ?', () => {
      const str = 'あ';
      const bytes = textEncode(str, 'windows-1252');
      expect(bytes[0]).to.equal(0x3f);
    });

    it('should map special bytes in 0x80..0x9F range correctly on decode', () => {
      const bytes = Uint8Array.of(
        0x80,
        0x82,
        0x83,
        0x84,
        0x85,
        0x86,
        0x87,
        0x88,
        0x89,
        0x8a,
        0x8b,
        0x8c,
        0x8e,
        0x91,
        0x92,
        0x93,
        0x94,
        0x95,
        0x96,
        0x97,
        0x98,
        0x99,
        0x9a,
        0x9b,
        0x9c,
        0x9e,
        0x9f
      );
      expect(textDecode(bytes, 'windows-1252')).to.equal('€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ');
    });

    it('should encode Windows-1252 extensions to their correct byte values', () => {
      const str = '€—Ÿ';
      const bytes = textEncode(str, 'windows-1252');
      expect([...bytes]).to.deep.equal([0x80, 0x97, 0x9f]);
    });

    it('should not mis-encode undefined C1 controls as printable extensions', () => {
      const str = '\u0081\u008d\u008f\u0090\u009d';
      const bytes = textEncode(str, 'windows-1252');
      expect([...bytes]).to.deep.equal([0x3f, 0x3f, 0x3f, 0x3f, 0x3f]);
    });
  });

  describe('Windows code pages (decode only)', () => {
    const codePages: WindowsCodePage[] = [
      'windows-874',
      'windows-1250',
      'windows-1251',
      'windows-1253',
      'windows-1254',
      'windows-1255',
      'windows-1256',
      'windows-1257',
      'windows-1258'
    ];
    const allBytes = Uint8Array.from({ length: 256 }, (_, i) => i);

    codePages.forEach(encoding => {
      // Compare with the WHATWG index, not the native TextDecoder: runtimes bundling an older ICU
      // (Node.js 22 and earlier) deviate from the current index for windows-874, -1253 and -1255.
      it(`should decode every byte as the WHATWG index specifies for ${encoding}`, () => {
        const { codePoints } = WHATWG_INDEX[Number(encoding.slice(8))];
        const decoded = textDecode(allBytes.subarray(0x80), encoding);
        const expected = String.fromCharCode(...codePoints.map(cp => cp ?? 0xfffd));
        expect(decoded).to.equal(expected);
      });

      it(`should decode ASCII bytes unchanged for ${encoding}`, () => {
        expect(textDecode(allBytes.subarray(0, 0x80), encoding)).to.equal(
          textDecode(allBytes.subarray(0, 0x80), 'latin1')
        );
      });

      it(`should map every byte to exactly one UTF-16 code unit for ${encoding}`, () => {
        expect(textDecode(allBytes, encoding)).to.have.length(256);
      });

      it(`should refuse to encode ${encoding}`, () => {
        expect(() => textEncode('A', encoding)).to.throw(RangeError, `Encoding '${encoding}' not supported`);
      });
    });

    it('should decode Cyrillic text in windows-1251', () => {
      const bytes = Uint8Array.of(0xcc, 0xf3, 0xe7, 0xfb, 0xea, 0xe0);
      expect(textDecode(bytes, 'windows-1251')).to.equal('Музыка');
    });

    it('should decode Greek, Hebrew, Thai and Vietnamese samples', () => {
      expect(textDecode(Uint8Array.of(0xe1, 0xe2, 0xe3), 'windows-1253')).to.equal('αβγ');
      expect(textDecode(Uint8Array.of(0xf9, 0xec, 0xe5, 0xed), 'windows-1255')).to.equal('שלום');
      expect(textDecode(Uint8Array.of(0xa1, 0xa2), 'windows-874')).to.equal('กข');
      expect(textDecode(Uint8Array.of(0xd5, 0xfd), 'windows-1258')).to.equal('Ơư');
    });

    it('should decode unmapped bytes to U+FFFD', () => {
      expect(textDecode(Uint8Array.of(0xaa, 0xd2, 0xff), 'windows-1253')).to.equal('\ufffd\ufffd\ufffd');
      expect(textDecode(Uint8Array.of(0xdb, 0xfc), 'windows-874')).to.equal('\ufffd\ufffd');
    });

    it('should decode bytes the WHATWG index maps to C1 controls as C1 controls', () => {
      expect(textDecode(Uint8Array.of(0x98), 'windows-1251')).to.equal('\u0098');
    });

    it('should accept the encoding name case-insensitively', () => {
      expect(textDecode(Uint8Array.of(0xcc), 'Windows-1251' as SupportedEncoding)).to.equal('М');
    });

    it('should decode input larger than one chunk', () => {
      const bytes = new Uint8Array(100_000).fill(0xe0);
      expect(textDecode(bytes, 'windows-1251')).to.equal('а'.repeat(100_000));
    });
  });

  describe('Errors', () => {
    it('should throw on unsupported decode encoding', () => {
      expect(() => textDecode(Uint8Array.of(0x41), 'utf-32' as SupportedEncoding)).to.throw(
        RangeError,
        "Encoding 'utf-32' not supported"
      );
      expect(() => textDecode(Uint8Array.of(0x41), 'UTF-32' as SupportedEncoding)).to.throw(
        RangeError,
        "Encoding 'UTF-32' not supported"
      );
    });

    it('should throw on unsupported encode encoding', () => {
      expect(() => textEncode('A', 'utf-32' as SupportedEncoding)).to.throw(
        RangeError,
        "Encoding 'utf-32' not supported"
      );
      expect(() => textEncode('A', 'UTF-32' as SupportedEncoding)).to.throw(
        RangeError,
        "Encoding 'UTF-32' not supported"
      );
    });
  });

  describe('Comprehensive parity and edge cases', () => {
    const allBytes = Uint8Array.from({ length: 256 }, (_, i) => i);
    const decodeOnlyCodePages: WindowsCodePage[] = [
      'windows-874',
      'windows-1250',
      'windows-1251',
      'windows-1253',
      'windows-1254',
      'windows-1255',
      'windows-1256',
      'windows-1257',
      'windows-1258'
    ];
    const allDecodeEncodings: SupportedEncoding[] = [
      'utf-8',
      'utf8',
      'utf-16le',
      'ascii',
      'us-ascii',
      'latin1',
      'iso-8859-1',
      'windows-1252',
      ...decodeOnlyCodePages
    ];
    const allEncodeEncodings: SupportedEncoding[] = [
      'utf-8',
      'utf8',
      'utf-16le',
      'ascii',
      'us-ascii',
      'latin1',
      'iso-8859-1',
      'windows-1252'
    ];

    it('should decode all 256 byte values (0x00..0xFF) accurately for ascii, latin1, and windows-1252', () => {
      const expectedAscii = Array.from({ length: 256 }, (_, b) => String.fromCharCode(b & 0x7f)).join('');
      const expectedLatin1 = Array.from({ length: 256 }, (_, b) => String.fromCharCode(b)).join('');
      const win1252C1: Record<number, number> = {
        0x80: 0x20ac,
        0x82: 0x201a,
        0x83: 0x0192,
        0x84: 0x201e,
        0x85: 0x2026,
        0x86: 0x2020,
        0x87: 0x2021,
        0x88: 0x02c6,
        0x89: 0x2030,
        0x8a: 0x0160,
        0x8b: 0x2039,
        0x8c: 0x0152,
        0x8e: 0x017d,
        0x91: 0x2018,
        0x92: 0x2019,
        0x93: 0x201c,
        0x94: 0x201d,
        0x95: 0x2022,
        0x96: 0x2013,
        0x97: 0x2014,
        0x98: 0x02dc,
        0x99: 0x2122,
        0x9a: 0x0161,
        0x9b: 0x203a,
        0x9c: 0x0153,
        0x9e: 0x017e,
        0x9f: 0x0178
      };
      const expectedWin1252 = Array.from({ length: 256 }, (_, b) => String.fromCharCode(win1252C1[b] ?? b)).join('');

      expect(textDecode(allBytes, 'ascii')).to.equal(expectedAscii);
      expect(textDecode(allBytes, 'us-ascii')).to.equal(expectedAscii);
      expect(textDecode(allBytes, 'latin1')).to.equal(expectedLatin1);
      expect(textDecode(allBytes, 'iso-8859-1')).to.equal(expectedLatin1);
      expect(textDecode(allBytes, 'windows-1252')).to.equal(expectedWin1252);
    });

    it('should decode all 256 byte values (0x00..0xFF) in one pass for all decode-only Windows code pages', () => {
      const asciiPrefix = Array.from({ length: 128 }, (_, b) => String.fromCharCode(b)).join('');
      for (const encoding of decodeOnlyCodePages) {
        const { codePoints } = WHATWG_INDEX[Number(encoding.slice(8))];
        const expected = asciiPrefix + String.fromCharCode(...codePoints.map(cp => cp ?? 0xfffd));
        expect(textDecode(allBytes, encoding), encoding).to.equal(expected);
      }
    });

    it('should encode all 65,536 UTF-16 code units accurately for windows-1252, latin1, and ascii', () => {
      const win1252Reverse = new Map<number, number>([
        [0x20ac, 0x80],
        [0x201a, 0x82],
        [0x0192, 0x83],
        [0x201e, 0x84],
        [0x2026, 0x85],
        [0x2020, 0x86],
        [0x2021, 0x87],
        [0x02c6, 0x88],
        [0x2030, 0x89],
        [0x0160, 0x8a],
        [0x2039, 0x8b],
        [0x0152, 0x8c],
        [0x017d, 0x8e],
        [0x2018, 0x91],
        [0x2019, 0x92],
        [0x201c, 0x93],
        [0x201d, 0x94],
        [0x2022, 0x95],
        [0x2013, 0x96],
        [0x2014, 0x97],
        [0x02dc, 0x98],
        [0x2122, 0x99],
        [0x0161, 0x9a],
        [0x203a, 0x9b],
        [0x0153, 0x9c],
        [0x017e, 0x9e],
        [0x0178, 0x9f]
      ]);

      const allUnits = Array.from({ length: 65536 }, (_, u) => String.fromCharCode(u)).join('');
      const win1252Bytes = textEncode(allUnits, 'windows-1252');
      const latin1Bytes = textEncode(allUnits, 'latin1');
      const asciiBytes = textEncode(allUnits, 'ascii');

      const expectedWin1252 = new Uint8Array(65536);
      const expectedLatin1 = new Uint8Array(65536);
      const expectedAscii = new Uint8Array(65536);
      for (let u = 0; u < 65536; u++) {
        expectedWin1252[u] = u <= 0x7f || (u >= 0xa0 && u <= 0xff) ? u : (win1252Reverse.get(u) ?? 0x3f);
        expectedLatin1[u] = u & 0xff;
        expectedAscii[u] = u & 0x7f;
      }

      expect(win1252Bytes).to.deep.equal(expectedWin1252);
      expect(latin1Bytes).to.deep.equal(expectedLatin1);
      expect(asciiBytes).to.deep.equal(expectedAscii);
    });

    it('should handle empty inputs across all supported encodings', () => {
      const empty = new Uint8Array(0);
      for (const encoding of allDecodeEncodings) {
        expect(textDecode(empty, encoding), `decode ${encoding}`).to.equal('');
        expect(
          textDecode(empty, encoding.toUpperCase() as SupportedEncoding),
          `decode ${encoding.toUpperCase()}`
        ).to.equal('');
      }
      for (const encoding of allEncodeEncodings) {
        const encoded = textEncode('', encoding);
        expect(encoded, `encode ${encoding}`).to.be.instanceOf(Uint8Array);
        expect(encoded.length, `encode ${encoding}`).to.equal(0);
        expect(textEncode('', encoding.toUpperCase() as SupportedEncoding).length).to.equal(0);
      }
    });

    it('should respect subarrays with non-zero even and odd byteOffsets across all encodings', () => {
      const makeView = (payload: Uint8Array, offset: number): Uint8Array => {
        const backing = new Uint8Array(offset + payload.length + 5);
        backing.fill(0xaa);
        backing.set(payload, offset);
        return backing.subarray(offset, offset + payload.length);
      };

      for (const offset of [1, 2, 3, 17]) {
        // Single-byte encodings with full 256-byte range
        for (const encoding of ['ascii', 'latin1', 'windows-1252', ...decodeOnlyCodePages] as SupportedEncoding[]) {
          const direct = textDecode(allBytes, encoding);
          expect(textDecode(makeView(allBytes, offset), encoding), `${encoding} offset=${offset}`).to.equal(direct);
        }

        // UTF-8 with BOM at subarray index 0
        const utf8Payload = Uint8Array.of(0xef, 0xbb, 0xbf, 0x48, 0x69, 0x20, 0xf0, 0x9f, 0x8c, 0x8d);
        expect(textDecode(makeView(utf8Payload, offset), 'utf-8'), `utf-8 offset=${offset}`).to.equal('Hi 🌍');

        // UTF-16LE with BOM, BMP, astral emoji, lone low & lone high surrogates, and odd trailing byte
        const utf16Payload = Uint8Array.of(
          0xff,
          0xfe,
          0x41,
          0x00,
          0x3d,
          0xd8,
          0x00,
          0xde,
          0x00,
          0xdc,
          0x00,
          0xd8,
          0x42,
          0x00,
          0x99
        );
        expect(textDecode(makeView(utf16Payload, offset), 'utf-16le'), `utf-16le offset=${offset}`).to.equal(
          'A😀\ufffd\ufffdB\ufffd'
        );
      }
    });

    it('should handle >64KB inputs without stack overflow across all encodings', () => {
      const len = 80_000;
      const asciiBuf = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        asciiBuf[i] = 0x20 + (i % 95);
      }
      const asciiStr = textDecode(asciiBuf, 'ascii');
      expect(asciiStr).to.have.length(len);
      expect(textEncode(asciiStr, 'ascii')).to.deep.equal(asciiBuf);

      const latin1Buf = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        latin1Buf[i] = i & 0xff;
      }
      const latin1Str = textDecode(latin1Buf, 'latin1');
      expect(latin1Str).to.have.length(len);
      expect(textEncode(latin1Str, 'latin1')).to.deep.equal(latin1Buf);

      const win1252Pattern = Uint8Array.of(0x41, 0x80, 0x85, 0x97, 0x9f, 0xe9, 0xff);
      const win1252Buf = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        win1252Buf[i] = win1252Pattern[i % win1252Pattern.length];
      }
      const win1252Str = textDecode(win1252Buf, 'windows-1252');
      expect(win1252Str).to.have.length(len);
      expect(textEncode(win1252Str, 'windows-1252')).to.deep.equal(win1252Buf);

      const win1251Buf = new Uint8Array(len).fill(0xcc);
      expect(textDecode(win1251Buf, 'windows-1251')).to.equal('М'.repeat(len));

      // >64KB UTF-16LE (both BMP and emoji, aligned and odd-offset subarrays)
      const utf16Str = 'Hello Привет 你好 😀 '.repeat(2500); // > 40,000 UTF-16 code units (> 80 KB)
      const utf16Bytes = textEncode(utf16Str, 'utf-16le');
      expect(utf16Bytes.length).to.equal(utf16Str.length * 2);
      expect(textDecode(utf16Bytes, 'utf-16le')).to.equal(utf16Str);

      const oddBacking = new Uint8Array(utf16Bytes.length + 3);
      oddBacking.set(utf16Bytes, 1);
      expect(textDecode(oddBacking.subarray(1, 1 + utf16Bytes.length), 'utf-16le')).to.equal(utf16Str);
    });

    it('should handle UTF-16LE surrogate pairs, lone surrogates, and odd trailing bytes across block boundaries', () => {
      // Standalone odd byte, BOM + odd byte, lone high surrogate + odd byte
      expect(textDecode(Uint8Array.of(0x41), 'utf-16le')).to.equal('\ufffd');
      expect(textDecode(Uint8Array.of(0xff, 0xfe, 0x41), 'utf-16le')).to.equal('\ufffd');
      expect(textDecode(Uint8Array.of(0x00, 0xd8, 0x41), 'utf-16le')).to.equal('\ufffd\ufffd');

      // Surrogate pairs and lone surrogates straddling 32-code-unit boundaries (both aligned & unaligned)
      for (let prefixLen = 29; prefixLen <= 35; prefixLen++) {
        const prefix = 'A'.repeat(prefixLen);
        const valid = `${prefix}😀𝄞${'B'.repeat(40)}`;
        const encoded = textEncode(valid, 'utf-16le');
        expect(textDecode(encoded, 'utf-16le'), `valid prefix=${prefixLen}`).to.equal(valid);

        const oddBacking = new Uint8Array(encoded.length + 2);
        oddBacking.set(encoded, 1);
        expect(
          textDecode(oddBacking.subarray(1, 1 + encoded.length), 'utf-16le'),
          `odd valid prefix=${prefixLen}`
        ).to.equal(valid);

        // Lone high surrogate followed by valid surrogate pair and lone low surrogate
        const malformedUnits = [
          ...Array.from({ length: prefixLen }, () => 0x0041),
          0xd800,
          0xd83d,
          0xde00,
          0xdc00,
          0x0042,
          0xd800
        ];
        const expected = `${prefix}\ufffd😀\ufffdB\ufffd`;

        // Encode path (tests both <128 and >=128 code units)
        for (const pad of ['', 'C'.repeat(160)]) {
          const input = `${pad}${String.fromCharCode(...malformedUnits)}`;
          const outBytes = textEncode(input, 'utf-16le');
          expect(textDecode(outBytes, 'utf-16le'), `encode malformed pad=${pad.length} prefix=${prefixLen}`).to.equal(
            `${pad}${expected}`
          );
        }

        // Direct decode path with raw lone surrogates + odd trailing byte (both aligned & unaligned)
        const raw = new Uint8Array(malformedUnits.length * 2 + 1);
        for (let i = 0; i < malformedUnits.length; i++) {
          raw[i * 2] = malformedUnits[i] & 0xff;
          raw[i * 2 + 1] = malformedUnits[i] >>> 8;
        }
        raw[raw.length - 1] = 0x77;

        expect(textDecode(raw, 'utf-16le'), `raw aligned prefix=${prefixLen}`).to.equal(`${expected}\ufffd`);
        const rawOdd = new Uint8Array(raw.length + 2);
        rawOdd.set(raw, 1);
        expect(textDecode(rawOdd.subarray(1, 1 + raw.length), 'utf-16le'), `raw odd prefix=${prefixLen}`).to.equal(
          `${expected}\ufffd`
        );
      }
    });

    describe('pure-JS UTF-8 fallback (isolated module without native TextDecoder/TextEncoder)', () => {
      let fallbackDecode: typeof textDecode;
      let fallbackEncode: typeof textEncode;
      let nativeDecoder: TextDecoder | undefined;
      let nativeEncoder: TextEncoder | undefined;

      before(async () => {
        const utf8Globals: Partial<Pick<typeof globalThis, 'TextDecoder' | 'TextEncoder'>> = globalThis;
        nativeDecoder = utf8Globals.TextDecoder ? new utf8Globals.TextDecoder('utf-8') : undefined;
        nativeEncoder = utf8Globals.TextEncoder ? new utf8Globals.TextEncoder() : undefined;
        const origTD = utf8Globals.TextDecoder;
        const origTE = utf8Globals.TextEncoder;

        utf8Globals.TextDecoder = undefined;
        utf8Globals.TextEncoder = undefined;
        try {
          const loadCodec = (label: string): Promise<typeof import('../lib/index.js')> =>
            import(`../lib/index.js?${label}`);
          const mod = await loadCodec('pure-js-utf8-fallback');
          fallbackDecode = mod.textDecode;
          fallbackEncode = mod.textEncode;
          // Trigger lazy cache while TextDecoder/TextEncoder are undefined
          expect(fallbackDecode(Uint8Array.of(0x41), 'utf-8')).to.equal('A');
          expect([...fallbackEncode('A', 'utf-8')]).to.deep.equal([0x41]);
        } finally {
          utf8Globals.TextDecoder = origTD;
          utf8Globals.TextEncoder = origTE;
        }
      });

      it('should handle empty inputs, BOMs, and subarrays with non-zero byteOffset', () => {
        expect(fallbackDecode(new Uint8Array(0), 'utf-8')).to.equal('');
        expect([...fallbackEncode('', 'utf-8')]).to.deep.equal([]);

        // Initial BOM stripped, standalone BOM empty, second BOM preserved, truncated BOM replaced
        expect(fallbackDecode(Uint8Array.of(0xef, 0xbb, 0xbf), 'utf-8')).to.equal('');
        expect(fallbackDecode(Uint8Array.of(0xef, 0xbb, 0xbf, 0xef, 0xbb, 0xbf, 0x41), 'utf-8')).to.equal('\ufeffA');
        expect(fallbackDecode(Uint8Array.of(0xef, 0xbb), 'utf-8')).to.equal('\ufffd');

        // Subarray with non-zero byteOffset starting with BOM
        const backing = Uint8Array.of(0x99, 0x88, 0xef, 0xbb, 0xbf, 0xf0, 0x9f, 0x8c, 0x8d, 0x77);
        expect(fallbackDecode(backing.subarray(2, 9), 'utf-8')).to.equal('🌍');
      });

      it('should match native TextDecoder across all 256 single bytes and 20,400 continuation boundaries', () => {
        if (!nativeDecoder) {
          return;
        }
        for (let b = 0; b < 256; b++) {
          const bytes = Uint8Array.of(b);
          expect(fallbackDecode(bytes, 'utf-8'), `byte 0x${b.toString(16)}`).to.equal(nativeDecoder.decode(bytes));
        }

        const boundaries = [0x00, 0x7f, 0x80, 0x8f, 0x90, 0x9f, 0xa0, 0xbf, 0xc0, 0xff];
        for (let lead = 0xc2; lead <= 0xf4; lead++) {
          for (const second of boundaries) {
            for (const third of boundaries) {
              const seq = [lead, second, third, 0x80];
              for (let length = 1; length <= seq.length; length++) {
                const bytes = Uint8Array.from(seq.slice(0, length));
                expect(fallbackDecode(bytes, 'utf-8'), bytes.toString()).to.equal(nativeDecoder.decode(bytes));
              }
            }
          }
        }
      });

      it('should reject overlong, surrogate, out-of-range, and truncated UTF-8 sequences', () => {
        // Overlong 2-byte, 3-byte, 4-byte
        expect(fallbackDecode(Uint8Array.of(0xc0, 0x80), 'utf-8')).to.equal('\ufffd\ufffd');
        expect(fallbackDecode(Uint8Array.of(0xc1, 0xbf), 'utf-8')).to.equal('\ufffd\ufffd');
        expect(fallbackDecode(Uint8Array.of(0xe0, 0x80, 0x80), 'utf-8')).to.equal('\ufffd\ufffd\ufffd');
        expect(fallbackDecode(Uint8Array.of(0xe0, 0x9f, 0xbf), 'utf-8')).to.equal('\ufffd\ufffd\ufffd');
        expect(fallbackDecode(Uint8Array.of(0xf0, 0x80, 0x80, 0x80), 'utf-8')).to.equal('\ufffd\ufffd\ufffd\ufffd');
        expect(fallbackDecode(Uint8Array.of(0xf0, 0x8f, 0xbf, 0xbf), 'utf-8')).to.equal('\ufffd\ufffd\ufffd\ufffd');

        // UTF-16 surrogates encoded in UTF-8 (U+D800 and U+DFFF)
        expect(fallbackDecode(Uint8Array.of(0xed, 0xa0, 0x80), 'utf-8')).to.equal('\ufffd\ufffd\ufffd');
        expect(fallbackDecode(Uint8Array.of(0xed, 0xbf, 0xbf), 'utf-8')).to.equal('\ufffd\ufffd\ufffd');

        // Above U+10FFFF (U+110000) and impossible lead bytes
        expect(fallbackDecode(Uint8Array.of(0xf4, 0x90, 0x80, 0x80), 'utf-8')).to.equal('\ufffd\ufffd\ufffd\ufffd');
        expect(fallbackDecode(Uint8Array.of(0xf5, 0x80, 0x80, 0x80), 'utf-8')).to.equal('\ufffd\ufffd\ufffd\ufffd');

        // Valid prefix interrupted by ASCII
        expect(fallbackDecode(Uint8Array.of(0xf0, 0x9f, 0x98, 0x41), 'utf-8')).to.equal('\ufffdA');
        expect(fallbackDecode(Uint8Array.of(0xe2, 0x82, 0x41), 'utf-8')).to.equal('\ufffdA');
      });

      it('should encode lone surrogates, valid astral pairs, and all boundary code points matching TextEncoder', () => {
        const samples = [
          '\u0000\u007f\u0080\u07ff\u0800\ud7ff\ue000\uffff\ud800\udc00\udbff\udfff',
          '\ud800',
          '\udc00',
          '\ud800A',
          '\ud800\ud83d\ude00',
          '\ud83d\ude00\udc00',
          // >2048 chars starting with ASCII, starting with CJK, and pure ASCII (exercises all encoder branches)
          `${'A'.repeat(3000)}`,
          `${'A'.repeat(2500)}🌍你好\ud800\udc00${'B'.repeat(500)}`,
          `${'你好世界🌍'.repeat(600)}\ud800`
        ];

        for (const sample of samples) {
          const encoded = fallbackEncode(sample, 'utf-8');
          expect(encoded.byteOffset).to.equal(0);
          expect(encoded.buffer.byteLength).to.equal(encoded.byteLength);
          if (nativeEncoder) {
            expect(encoded).to.deep.equal(nativeEncoder.encode(sample));
          }
        }
      });

      it('should decode and encode >64KB UTF-8 inputs including astral pairs straddling scratch boundaries', () => {
        // Test 4-byte UTF-8 sequence landing on scratch index 31 (forces carry-over across 32-unit flush)
        for (let prefixLen = 28; prefixLen <= 35; prefixLen++) {
          const str = `${'a'.repeat(prefixLen)}😀𝄞${'b'.repeat(40)}`;
          const bytes = fallbackEncode(str, 'utf-8');
          expect(fallbackDecode(bytes, 'utf-8'), `prefix=${prefixLen}`).to.equal(str);
        }

        const bigAscii = 'Hello, World! 0123456789\n'.repeat(4000); // 100,000 bytes
        const bigAsciiBytes = fallbackEncode(bigAscii, 'utf-8');
        expect(bigAsciiBytes.length).to.equal(bigAscii.length);
        expect(fallbackDecode(bigAsciiBytes, 'utf-8')).to.equal(bigAscii);

        const bigMixed = 'Hello Héllo €— Привет 你好 🌍🎵 '.repeat(2500); // >100 KB UTF-8
        const bigMixedBytes = fallbackEncode(bigMixed, 'utf-8');
        expect(bigMixedBytes.length).to.be.greaterThan(65536);
        expect(fallbackDecode(bigMixedBytes, 'utf-8')).to.equal(bigMixed);
      });
    });
  });
});
