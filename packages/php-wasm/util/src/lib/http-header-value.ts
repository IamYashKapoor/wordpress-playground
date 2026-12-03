/**
 * Makes a header value safe to pass to `new Response()` and `new Headers()`.
 *
 * Both reject strings holding code points above U+00FF, because the fetch spec
 * encodes header values as bytes. PHP hands us header values that have already
 * been decoded from UTF-8, so a translated message (for example the
 * `X-WP-DeprecatedParam` notice WordPress emits when `WP_DEBUG` is on) makes the
 * whole response fail to construct.
 *
 * Re-encoding to UTF-8 and keeping one character per byte puts the exact bytes
 * PHP emitted back on the wire, which is what a non-Playground web server does.
 *
 * @param  value The header value to make representable.
 * @returns The value if it is already Latin-1, its UTF-8 bytes otherwise.
 */
export function toLatin1HeaderValue(value: string): string {
	// eslint-disable-next-line no-control-regex
	if (!/[^\u0000-ÿ]/.test(value)) {
		return value;
	}
	let encoded = '';
	for (const byte of new TextEncoder().encode(value)) {
		encoded += String.fromCharCode(byte);
	}
	return encoded;
}
