/**
 * The tool and filesystem surfaces this package registers against.
 *
 * Declared locally, and structurally, so the package compiles without the host
 * packages at build time while still matching what the Cordis registry and the
 * filesystem provider expose at runtime.
 *
 * @module dsh-engineering-migration/core/tool
 */
/**
 * Render one tool answer as pretty JSON.
 *
 * @param _args - Accepted arguments; unused by this renderer.
 * @param value - The validated canonical value.
 * @returns One text block.
 */
export function jsonText(_args, value) {
    return [{ type: 'text', text: JSON.stringify(value, undefined, 2) }];
}
