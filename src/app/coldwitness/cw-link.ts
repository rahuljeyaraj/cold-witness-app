// Cold-witness addition to the fork.
// The NFC tag's link is https://<host>/<path>#cw1.M.S.P (FORMAT.md
// section 7). When the page opens with such a fragment it shows the
// verdict screen instead of the Bluetooth terminal.

export const CW_LINK_PREFIX = '#cw1.';

export function isColdWitnessLink(): boolean {
	return (
		typeof location !== 'undefined' && location.hash.startsWith(CW_LINK_PREFIX)
	);
}

/** Key IDs (hex) this phone already trusts. Filled by commissioning later. */
export const KNOWN_KEYS_STORAGE = 'coldwitness.knownKeys';

/** The public test key from the Cold-witness test vectors. Anyone can sign with it. */
export const TEST_KEY_ID = '04cf75c68a6ab243';
