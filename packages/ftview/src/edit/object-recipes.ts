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

import { EngineeringError } from '../core.ts'
import { nearNames } from '../xsd.ts'
import { SCAFFOLD_THEME } from './scaffold.ts'

/** One state face a recipe puts on a stateful control. */
export interface RecipeState {
  readonly stateId: string
  readonly backColor?: string
  readonly foregroundColor?: string
  readonly caption?: string
}

/** A ready-made object: the type plus the defaults the caller may override. */
export interface ObjectRecipe {
  readonly type: string
  readonly summary: string
  readonly attributes: Readonly<Record<string, string>>
  readonly caption?: string
  readonly states?: readonly RecipeState[]
  readonly connections?: Readonly<Record<string, string>>
}

const FONT = 'Arial'

/** The catalog. Keys are the recipe names the tool accepts. */
export const RECIPES: Readonly<Record<string, ObjectRecipe>> = {
  backdrop: {
    type: 'panel',
    summary: 'Full-display backdrop in the house background.',
    attributes: { backColor: SCAFFOLD_THEME.backdrop, borderWidth: '0' },
  },
  header_band: {
    type: 'panel',
    summary: 'Header bar across the top in the accent colour.',
    attributes: { left: '0', top: '0', width: '800', height: '64', backColor: SCAFFOLD_THEME.header, borderWidth: '0' },
  },
  footer_band: {
    type: 'panel',
    summary: 'Footer bar across the bottom in the deep footer colour.',
    attributes: { left: '0', top: '544', width: '800', height: '56', backColor: SCAFFOLD_THEME.footer, borderWidth: '0' },
  },
  surface: {
    type: 'panel',
    summary: 'A card surface with a hairline border.',
    attributes: { backColor: SCAFFOLD_THEME.surface, foregroundColor: SCAFFOLD_THEME.titleColor, borderWidth: '1', borderColor: '#2A4152' },
  },
  title: {
    type: 'text',
    summary: 'Large bold title text in the header title colour.',
    attributes: { left: '16', top: '16', width: '400', height: '28', foregroundColor: SCAFFOLD_THEME.titleColor, fontFamily: FONT, fontSize: '20', fontWeight: 'bold' },
    caption: 'TITLE',
  },
  subtitle: {
    type: 'text',
    summary: 'Small subtitle text in the footer text colour.',
    attributes: { left: '16', top: '44', width: '400', height: '18', foregroundColor: SCAFFOLD_THEME.footerColor, fontFamily: FONT, fontSize: '12' },
    caption: 'SUBTITLE',
  },
  label: {
    type: 'text',
    summary: 'A plain field label in the footer text colour.',
    attributes: { left: '8', top: '8', width: '160', height: '18', foregroundColor: SCAFFOLD_THEME.footerColor, fontFamily: FONT, fontSize: '12' },
    caption: 'LABEL',
  },
  value_readout: {
    type: 'numericDisplay',
    summary: 'A numeric readout on a surface; bind it with connections_json {"Value":"<tag>"}.',
    attributes: { left: '8', top: '24', width: '120', height: '24', backColor: SCAFFOLD_THEME.surface, foregroundColor: SCAFFOLD_THEME.titleColor, fontFamily: FONT, fontSize: '14' },
  },
  lamp: {
    type: 'momentaryButton',
    summary: 'A two-state indicator lamp (off grey, on accent); bind it with connections_json {"Value":"<tag>"}.',
    attributes: { left: '8', top: '8', width: '24', height: '24', backColor: '#3A4A57', fontFamily: FONT, fontSize: '10' },
    states: [
      { stateId: '0', backColor: '#3A4A57' },
      { stateId: '1', backColor: SCAFFOLD_THEME.header },
    ],
  },
  start_button: {
    type: 'momentaryButton',
    summary: 'A momentary START button in the accent colour.',
    attributes: { left: '20', top: '20', width: '120', height: '50', backColor: SCAFFOLD_THEME.header, foregroundColor: '#FFFFFF', fontFamily: FONT, fontSize: '14', fontWeight: 'bold' },
    states: [
      { stateId: '0', caption: 'START', backColor: SCAFFOLD_THEME.header, foregroundColor: '#FFFFFF' },
      { stateId: '1', caption: 'START', backColor: '#33A9DE', foregroundColor: '#FFFFFF' },
    ],
  },
  stop_button: {
    type: 'momentaryButton',
    summary: 'A momentary STOP button in the danger colour.',
    attributes: { left: '20', top: '20', width: '120', height: '50', backColor: '#B91C1C', foregroundColor: '#FFFFFF', fontFamily: FONT, fontSize: '14', fontWeight: 'bold' },
    states: [
      { stateId: '0', caption: 'STOP', backColor: '#B91C1C', foregroundColor: '#FFFFFF' },
      { stateId: '1', caption: 'STOP', backColor: '#E23B3B', foregroundColor: '#FFFFFF' },
    ],
  },
  reset_button: {
    type: 'momentaryButton',
    summary: 'A momentary RESET button on a surface.',
    attributes: { left: '20', top: '20', width: '120', height: '50', backColor: SCAFFOLD_THEME.surface, foregroundColor: SCAFFOLD_THEME.titleColor, fontFamily: FONT, fontSize: '14' },
    states: [
      { stateId: '0', caption: 'RESET', backColor: SCAFFOLD_THEME.surface, foregroundColor: SCAFFOLD_THEME.titleColor },
      { stateId: '1', caption: 'RESET', backColor: '#2A4A5C', foregroundColor: SCAFFOLD_THEME.titleColor },
    ],
  },
  nav_button: {
    type: 'gotoButton',
    summary: 'A footer navigation button; bind its target with connections_json {"Value":"<display>"}.',
    attributes: { left: '16', top: '16', width: '120', height: '32', backColor: SCAFFOLD_THEME.footer, foregroundColor: SCAFFOLD_THEME.footerColor, fontFamily: FONT, fontSize: '12' },
    caption: 'NAV',
  },
  close_button: {
    type: 'closeButton',
    summary: 'A CLOSE button that dismisses the display.',
    attributes: { left: '20', top: '20', width: '120', height: '50', backColor: SCAFFOLD_THEME.surface, foregroundColor: SCAFFOLD_THEME.titleColor, fontFamily: FONT, fontSize: '14' },
    caption: 'CLOSE',
  },
}

/** Every recipe name, sorted, for the tool description and error hints. */
export const RECIPE_NAMES: readonly string[] = Object.keys(RECIPES).sort()

/** Resolve a recipe by name, refusing an unknown one with the nearest names. */
export function resolveRecipe(name: string): ObjectRecipe {
  const recipe = RECIPES[name]
  if (recipe === undefined) {
    const near = nearNames(name, RECIPE_NAMES)
    throw new EngineeringError(
      'UNKNOWN_RECIPE',
      `${JSON.stringify(name)} is not an object recipe.`,
      near.length > 0 ? `Nearest recipes: ${near.join(', ')}.` : `ftview_draft_object_recipe offers ${RECIPE_NAMES.join(', ')}.`,
      RECIPE_NAMES,
    )
  }
  return recipe
}
