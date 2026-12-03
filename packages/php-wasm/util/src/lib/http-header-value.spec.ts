import { describe, expect, it } from 'vitest';
import { toLatin1HeaderValue } from './http-header-value';

/** Reads the value back as the bytes it would put on the wire. */
function wireBytes(value: string): Uint8Array {
	return Uint8Array.from(value, (char) => char.charCodeAt(0));
}

describe('toLatin1HeaderValue', () => {
	it('leaves an ASCII value alone', () => {
		expect(toLatin1HeaderValue('application/json')).toBe(
			'application/json'
		);
	});

	it('re-encodes a Latin-1 value to the UTF-8 bytes PHP sent', () => {
		// 'é' reached us from the two bytes c3 a9, so those two must go back out.
		const encoded = toLatin1HeaderValue('café');
		expect([...wireBytes(encoded)]).toEqual([0x63, 0x61, 0x66, 0xc3, 0xa9]);
		expect(new TextDecoder().decode(wireBytes(encoded))).toBe('café');
	});

	it('encodes a value that is not Latin-1 as its UTF-8 bytes', () => {
		const encoded = toLatin1HeaderValue('パラメータ');
		expect(new TextDecoder().decode(wireBytes(encoded))).toBe('パラメータ');
	});

	it('returns a value new Headers() keeps byte for byte', () => {
		const encoded = toLatin1HeaderValue('非推奨');
		const headers = new Headers({ 'x-wp-deprecatedparam': encoded });
		expect(headers.get('x-wp-deprecatedparam')).toBe(encoded);
	});

	it('leaves an empty value alone', () => {
		expect(toLatin1HeaderValue('')).toBe('');
	});
});
