/**
 * Indexed and bit-level usage of one array tag.
 *
 * Reviewing alarm words, HMI index maps and timer tables means asking which
 * elements and bits a program already uses. Parsing references answers that from
 * the same evidence the reference tools report; it does not prove runtime
 * consumption by an external HMI or another controller.
 */
import { type ProjectSnapshot } from '../session.ts';
/** Map one declared tag's indexed and bit-level occurrences.
 * @param project - Opened export.
 * @param scope - Declaring scope: `controller` or a program name.
 * @param name - Declared tag name.
 * @returns Used and free element bits, read/write counts and examples.
 */
export declare function usageMap(project: ProjectSnapshot, scope: string, name: string): object;
