/**
 * A named catalog of ready-made ME display objects.
 *
 * `ftview_draft_object_add` takes every attribute by hand, so a screen re-types
 * the same button geometry, the same palette and the same two state faces over and
 * over. This module captures those measured patterns once — a recipe is an object
 * type plus its default attributes, caption, state faces and connections — so a
 * common control is one call (`ftview_draft_object_recipe`) instead of a guessed
 * attribute list. Every recipe is still validated against the installed Gfx-ME
 * schema by the same path `ftview_draft_object_add` uses, so a recipe that does not
 * fit the export fails the same way a hand-written object would.
 *
 * Colours come from `SCAFFOLD_THEME` so recipes match the chrome `ftview_draft_scaffold`
 * and `ftview_draft_screen` already draw. Geometry defaults are placeholders the
 * caller overrides with `attributes_json`; a recipe never invents a position the
 * caller did not ask for.
 *
 * @module dsh-engineering-ftview/edit/object-recipes
 */
/** One state face a recipe puts on a stateful control. */
export interface RecipeState {
    readonly stateId: string;
    readonly backColor?: string;
    readonly foregroundColor?: string;
    readonly caption?: string;
}
/** A ready-made object: the type plus the defaults the caller may override. */
export interface ObjectRecipe {
    readonly type: string;
    readonly summary: string;
    readonly attributes: Readonly<Record<string, string>>;
    readonly caption?: string;
    readonly states?: readonly RecipeState[];
    readonly connections?: Readonly<Record<string, string>>;
}
/** The catalog. Keys are the recipe names the tool accepts. */
export declare const RECIPES: Readonly<Record<string, ObjectRecipe>>;
/** Every recipe name, sorted, for the tool description and error hints. */
export declare const RECIPE_NAMES: readonly string[];
/** Resolve a recipe by name, refusing an unknown one with the nearest names. */
export declare function resolveRecipe(name: string): ObjectRecipe;
