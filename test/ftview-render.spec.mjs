/**
 * The review-sheet composer `packages/ftview/src/render-svg.ts` builds for
 * `ftview_render sheet=yes`.
 *
 * Headless Chrome cannot rasterise an SVG nested inside an `<image>` element, so a
 * sheet assembled from SVG documents rendered every panel as a broken-image glyph.
 * The composer now embeds each display's rasterised PNG, which rasterises cleanly.
 *
 * Run with: node --import tsx --test test/ftview-render.spec.mjs
 *
 * @module dsh-engineering/test/ftview-render.spec.mjs
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { composeSheet } from '../packages/ftview/lib/render-svg.js'

test('the review sheet embeds each display as a PNG raster, not a nested SVG', () => {
  const composed = composeSheet([
    { name: 'MAIN', image: { mime: 'image/png', base64: 'iVBORw0KGgo=' }, width: 800, height: 600 },
    { name: 'CONTROL', image: { mime: 'image/png', base64: 'iVBORw0KGgo=' }, width: 800, height: 600 },
  ], 800, '2 displays')
  const images = composed.svg.match(/<image[^>]*href="data:([^;]+);base64,/g) ?? []
  assert.equal(images.length, 2, 'one embedded raster per display')
  for (const image of images) {
    assert.match(image, /image\/png/, 'the sheet embeds PNG bytes so headless Chrome rasterises them')
    assert.doesNotMatch(image, /image\/svg/, 'a nested SVG would render as a broken-image glyph')
  }
})

test('the sheet falls back to the SVG document when no browser rasterised a display', () => {
  const composed = composeSheet([
    { name: 'MAIN', image: { mime: 'image/svg+xml', base64: 'PHN2Zz4=' }, width: 800, height: 600 },
  ], 800)
  assert.match(composed.svg, /href="data:image\/svg\+xml;base64,PHN2Zz4="/, 'an un-rasterised display is embedded as its SVG content')
})
