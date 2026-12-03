/**
 * Makes a header value safe to pass to `new Response()`, `new Headers()` and
 * Node's `res.setHeader()`.
 *
 * All three encode a header value as bytes and reject code points above U+00FF.
 * PHP's header bytes have already been decoded from UTF-8 into a JavaScript
 * string by the time we see them, so a translated message (for example the
 * `X-WP-DeprecatedParam` notice WordPress emits when `WP_DEBUG` is on) makes the
 * whole response fail to construct.
 *
 * Re-encoding to UTF-8 and keeping one character per byte puts the exact bytes
 * PHP emitted back on the wire, which is what a non-Playground web server does.
 * Every value goes through it: `caf\u00e9` came from the two bytes `c3 a9`, so
 * passing it through unchanged would send the single byte `e9` instead.
 * ASCII is unchanged either way. Apply it exactly once per value: a second pass
 * would encode the first pass's bytes again.
 *
 * @param  value The header value to make representable.
 * @returns The value re-encoded as one character per UTF-8 byte.
 */
export function toLatin1HeaderValue(value: string): string {
	let encoded = '';
	for (const byte of new TextEncoder().encode(value)) {
		encoded += String.fromCharCode(byte);
	}
	return encoded;
}
