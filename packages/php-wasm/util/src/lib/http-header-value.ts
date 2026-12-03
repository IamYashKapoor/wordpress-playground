/**
 * Makes a header value safe to pass to `new Response()` and `new Headers()`.
 *
 * Both encode a header value as a ByteString and reject code points above
 * U+00FF. PHP's header bytes have already been decoded from UTF-8 into a
 * JavaScript string by the time we see them, so a translated message (for
 * example the `X-WP-DeprecatedParam` notice WordPress emits when `WP_DEBUG` is
 * on) makes the whole response fail to construct.
 *
 * Re-encoding to UTF-8 and keeping one character per byte puts the exact bytes
 * PHP emitted back on the wire. Every value goes through it: `café` came from
 * the two bytes `c3 a9`, so passing it through unchanged would send the single
 * byte `e9` instead. ASCII is unchanged either way.
 *
 * Two things to know before calling it:
 *
 * - Apply it exactly once per value. A second pass encodes the first pass's
 *   bytes again.
 * - It is for ByteString sinks only. Node's `res.setHeader()` serializes header
 *   values as UTF-8 itself, so encoding before that call double-encodes them.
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
