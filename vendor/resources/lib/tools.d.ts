/**
 * The resource tools: read the corpus, profile the open project, and read the
 * dependency board.
 *
 * They are deliberately thin. The corpus tool reads generated files; the profile
 * tool asks the product package that owns the parser; the dependency board
 * (`dependenciesTool`) reads the machine through its own manifest and probes in
 * `dependencies.ts`, shared with the row's settings page.
 *
 * @module dsh-engineering-resources/tools
 */
import { getProfile } from './store.ts';
/** The reference tool definition. */
export declare const referenceTool: {
    name: string;
    description: string;
    parameters: {
        type: string;
        properties: {
            query: {
                type: string;
                description: string;
            };
            id: {
                type: string;
                description: string;
            };
            domain: {
                type: string;
                description: string;
            };
            limit: {
                type: string;
                description: string;
                minimum: number;
                maximum: number;
            };
        };
        additionalProperties: boolean;
        required: never[];
    };
    output: {
        schema: {
            type: string;
            additionalProperties: boolean;
        };
        render: (_args: unknown, value: unknown) => Array<{
            type: "text";
            text: string;
        }>;
    };
    execute(args?: Readonly<Record<string, unknown>>): Promise<unknown>;
};
/** The profile tool, bound to the product services the composition provides. */
export declare function profileTool(getService: (name: string) => unknown): {
    name: string;
    description: string;
    parameters: {
        type: string;
        properties: {
            project_id: {
                type: string;
                description: string;
            };
            view_id: {
                type: string;
                description: string;
            };
        };
        additionalProperties: boolean;
        required: never[];
    };
    output: {
        schema: {
            type: string;
            additionalProperties: boolean;
        };
        render: (_args: unknown, value: unknown) => Array<{
            type: "text";
            text: string;
        }>;
    };
    execute(args?: Readonly<Record<string, unknown>>, exec?: unknown): Promise<unknown>;
};
/** Every tool this package registers: the corpus pair, and the dependency board. */
export declare function resourceTools(getService: (name: string) => unknown): ({
    name: string;
    description: string;
    parameters: {
        type: string;
        properties: {
            action: {
                type: string;
                enum: string[];
                description: string;
            };
            need: {
                type: string;
                description: string;
            };
        };
        additionalProperties: boolean;
        required: never[];
    };
    output: {
        schema: {
            type: string;
            additionalProperties: boolean;
        };
        render: (_args: unknown, value: unknown) => Array<{
            type: "text";
            text: string;
        }>;
    };
    presentCall: () => {
        card: string;
        title: string;
        kind: "read";
    };
    execute(args?: Readonly<Record<string, unknown>>, exec?: {
        signal?: AbortSignal;
    }): Promise<unknown>;
} | {
    name: string;
    description: string;
    parameters: {
        type: string;
        properties: {
            query: {
                type: string;
                description: string;
            };
            id: {
                type: string;
                description: string;
            };
            domain: {
                type: string;
                description: string;
            };
            limit: {
                type: string;
                description: string;
                minimum: number;
                maximum: number;
            };
        };
        additionalProperties: boolean;
        required: never[];
    };
    output: {
        schema: {
            type: string;
            additionalProperties: boolean;
        };
        render: (_args: unknown, value: unknown) => Array<{
            type: "text";
            text: string;
        }>;
    };
    execute(args?: Readonly<Record<string, unknown>>): Promise<unknown>;
} | {
    name: string;
    description: string;
    parameters: {
        type: string;
        properties: {
            project_id: {
                type: string;
                description: string;
            };
            view_id: {
                type: string;
                description: string;
            };
        };
        additionalProperties: boolean;
        required: never[];
    };
    output: {
        schema: {
            type: string;
            additionalProperties: boolean;
        };
        render: (_args: unknown, value: unknown) => Array<{
            type: "text";
            text: string;
        }>;
    };
    execute(args?: Readonly<Record<string, unknown>>, exec?: unknown): Promise<unknown>;
})[];
export { getProfile };
