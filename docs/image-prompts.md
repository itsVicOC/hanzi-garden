# Image generation prompts

All assets use `gpt-image-2` through the configured OpenAI-compatible Image API. Originals are PNG. Web assets are optimized WebP copies. No prompt contains personal data.

## Generation parameters

- Model: `gpt-image-2` only; the service was checked through the OpenAI-compatible models endpoint before generation.
- Requested sizes: home background `2048x1152`, six scene backgrounds `1536x1024`, and three mascot states `1024x1024`.
- Output: RGB PNG originals retained under `output/imagegen/originals`; WebP derivatives in `public/assets/generated` are used by the app.
- The base URL and API key are intentionally omitted from this document and from all production files. No image request runs in the built app.

## Shared direction

Use case: illustration-story
Asset type: children's literacy PWA scene illustration
Style/medium: polished layered cut-paper collage, tactile paper fibers, crisp simple shapes, handmade picture-book finish
Color palette: coral red, sunflower yellow, leaf green, sky blue, warm white, deep ink accents
Lighting/mood: bright, calm, welcoming, even daylight
Constraints: no text, letters, numbers, symbols, logos, brands, watermarks, gradients, blur, bokeh, or dark atmosphere; no UI mockup; no embedded interface

## Backgrounds

1. `home-garden.png` (2048x1152): A joyful paper-craft learning garden with a winding path, a small open book-shaped pavilion, flowers, simple trees, paper clouds and flags. Wide scene, main focal objects around the edges, generous calm open space through the middle for app controls.
2. `scene-family.png` (1536x1024): A cozy family room with a low bookshelf, framed blank-color paper shapes, sofa, plant, building blocks and a warm rug. No people and no writing.
3. `scene-home.png` (1536x1024): A playful small home interior showing a front door, round window, open shelf, table, box and clear inside/outside and up/down spatial cues. No signs or writing.
4. `scene-actions.png` (1536x1024): A cheerful activity playground with a picnic table, cup, fruit bowl, ball, jump rope, reading mat and open picture book with blank pages. No people and no writing.
5. `scene-body.png` (1536x1024): A friendly feelings and body discovery room with a rounded mirror, handprint-shaped paper cutout, listening horn, face-expression tiles made only from simple eyes and mouth shapes, and soft cushions. No writing.
6. `scene-nature.png` (1536x1024): A sunny paper-craft nature trail with a hill, stream, sun, moon mobile, flowers, grass, rain cloud, wind pinwheel and stepping stones. No writing.
7. `scene-town.png` (1536x1024): A quiet child-friendly town crossing with a bookstore, small clinic, park gate, road, compact bus and traffic light. All storefront areas must be blank with absolutely no letters or symbols.

## Learning companion

8. `mascot-welcome.png` (1024x1024): A charming anthropomorphic folded-paper book companion, coral cover, cream pages, tiny leaf-green bookmark, simple dot eyes and a warm smile, waving hello. Centered full body on a plain pale sky-blue paper background with generous padding.
9. `mascot-thinking.png` (1024x1024 edit): Preserve the exact same book companion design, proportions, colors, face and paper texture. Change only the pose to one hand at the chin with a curious thinking expression. Keep the same plain background, framing and padding.
10. `mascot-celebrate.png` (1024x1024 edit): Preserve the exact same book companion design, proportions, colors, face and paper texture. Change only the pose to an open joyful celebration with a few large flat paper confetti squares. Keep the same plain background, framing and padding.
