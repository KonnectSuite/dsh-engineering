/**
 * Byte-to-text decoding for one Studio 5000 export.
 *
 * An export's encoding is a property of the machine that wrote it: Studio
 * writes UTF-16 with a byte-order mark for some generated files and UTF-8 for
 * others. The byte-order mark wins; the XML declaration is consulted only when
 * there is none.
 *
 * @module dsh-engineering-l5x/fs
 */
/**
 * Decode one export's bytes.
 *
 * @param bytes - The file contents.
 * @returns The decoded XML text.
 */
export declare function decodeExport(bytes: Uint8Array): string;
