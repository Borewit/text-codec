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
    });

    it('should throw on unsupported encode encoding', () => {
      expect(() => textEncode('A', 'utf-32' as SupportedEncoding)).to.throw(
        RangeError,
        "Encoding 'utf-32' not supported"
      );
    });
  });
});
