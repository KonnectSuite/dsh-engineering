/**
 * The tool contract shared by every MWI row.
 *
 * The legacy surface declared 63 tools in one file. The redesign keeps one
 * builder here so every tool carries a description, described parameters, the
 * canonical output declaration and the shared failure document.
 *
 * @module dsh-engineering-mwi/core/tool
 */
import { errorEnvelope, MwiError } from "./errors.js";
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
/**
 * Attach the canonical output declaration and the shared failure handling.
 *
 * @param spec - The tool body and its metadata.
 * @returns The definition the registry receives.
 */
export function tool(spec) {
    if (!spec.name.startsWith('mw_')) {
        throw new Error(`MWI tool ${spec.name} must use the mw_ prefix so the motionworks-iec switch governs it`);
    }
    if (spec.description.trim() === '')
        throw new Error(`MWI tool ${spec.name} has no description`);
    return {
        name: spec.name,
        description: spec.description,
        parameters: spec.parameters,
        output: { schema: { type: 'object', additionalProperties: true }, render: jsonText },
        async execute(args, exec) {
            try {
                return await spec.run(args, exec ?? {});
            }
            catch (error) {
                return errorEnvelope(error);
            }
        },
    };
}
/** Read one required string argument, or refuse with a fix. */
export function requiredString(args, name) {
    const value = args[name];
    if (typeof value !== 'string' || value.trim() === '') {
        throw new MwiError('INVALID_ARGUMENT', `Argument ${name} must be a non-empty string.`, `Pass ${name} as a non-empty string; see the tool description for its expected value.`);
    }
    return value;
}
