// Authored decode the model cannot hold yet (docs/reshape.md). The data stays in
// the tree; the walk skips it. Delete this file and its call sites (`loadDoc`,
// `buildCatalog`) when the PDU classes land.
import type { Doc } from '../src/io.ts';

/** the dir of catalogs, unwalked until one shape replaces the four authored */
export const PARKED_TABLE = 'pdu_catalog';

const PARKED_DEVICE_KEYS = ['pdu', 'variable'];
const PARKED_BINDING_KEYS = ['pdu', 'pdu_catalog', 'register_type'];
const BINDINGS = ['link_binding', 'service_binding'];

const without = (row: Doc, keys: string[]): Doc =>
	Object.fromEntries(Object.entries(row).filter(([k]) => !keys.includes(k)));

/** a device doc minus its parked keys, at the root and on each binding */
export function parkDecode(doc: Doc): Doc {
	const out = without(doc, PARKED_DEVICE_KEYS);
	for (const block of BINDINGS)
		if (out[block])
			out[block] = Object.fromEntries(
				Object.entries(out[block] as Record<string, Doc>).map(([slug, row]) => [
					slug,
					without(row, PARKED_BINDING_KEYS),
				]),
			);
	return out;
}
