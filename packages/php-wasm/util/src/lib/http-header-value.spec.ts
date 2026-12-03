import { describe, expect, it } from 'vitest';
import { toLatin1HeaderValue } from './http-header-value';

describe('toLatin1HeaderValue', () => {
	it('leaves an ASCII value alone', () => {
		expect(toLatin1HeaderValue('application/json')).toBe(
			'application/json'
		);
	});

	it('leaves a Latin-1 value alone', () => {
		expect(toLatin1HeaderValue('café')).toBe('café');
	});

	it('encodes a value that is not Latin-1 as its UTF-8 bytes', () => {
		const encoded = toLatin1HeaderValue('パラメータ');
		const bytes = Uint8Array.from(encoded, (char) => char.charCodeAt(0));
		expect(new TextDecoder().decode(bytes)).toBe('パラメータ');
	});

	it('returns a value new Headers() accepts', () => {
		const headers = new Headers({
			'x-wp-deprecatedparam': toLatin1HeaderValue('非推奨'),
		});
		expect(headers.get('x-wp-deprecatedparam')).toBeTruthy();
	});
});
