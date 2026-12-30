# Scene Lab

**A small, working collection of editable browser-game creative components.** Start here when a coding agent makes a character that looks fine but cannot move, a material that never changes in motion, or a set of UI icons that lacks a common visual language.

![Scene Lab workbench: original articulated explorer and procedural material sphere](preview.png)

This is an independent, MIT-licensed community project aimed at Astra/Codex and other coding-agent workflows. No model, API key, paid asset service, or proprietary game files are required. The demos are intentionally small and standalone; do not treat them as an AAA art pack.

## Run

Requires Node.js 22.12+ and a modern WebGL 2 browser.

```sh
npm ci
npm run dev
# Open the localhost address printed by Vite.
```

```sh
npm test
npm run build
npm run test:browser
```

The browser test needs a Chromium-family executable. It finds macOS Chrome and common Linux paths; alternatively set `CHROME_PATH`. The production build is served locally during testing. Use `npm run preview` to inspect it yourself. Deploy the contents of `dist/` as a static website.

## Creative modules

| Module | What is editable | What it is not |
| --- | --- | --- |
| `src/rig.js` | A 3D articulated explorer with named shoulder, elbow, hip, knee, neck and chest pivots. Adjust height, shoulder width, limb length and accent; blend idle, walk-in-place and wave. | No skinned mesh, humanoid retargeting, IK/foot planting, locomotion or GLB exporter. |
| `src/swatches.js` | Original GLSL water-like, etched-metal and strata surface patterns, with common time, scale and color uniforms. | An artistic swatch, not a PBR-calibrated water or material simulation. |
| `src/icons.js` | Twelve standalone original SVGs on a 24px grid, consistent stroke, configurable colors and size. Export from the UI. | An exhaustive icon library. Give icon-only buttons accessible text. |
| `src/main.js` | Lit preview environment, camera controls, responsive workbench, JSON configuration download and SVG export. | A complete engine or asset-management application. |

### Example: add an animated character to an existing Three.js scene

```js
import { createCharacter, motionPose, blendPoses } from './src/rig.js';

const scout = createCharacter({height:1.15, shoulders:1.05, limbLength:1.1, accent:'#73b5e6'});
scene.add(scout.root);

// In your render loop, using your elapsed game time:
scout.apply(blendPoses(motionPose('idle', elapsedSeconds),
                      motionPose('walk', elapsedSeconds), walkWeight));
// When replacing the rig:
scene.remove(scout.root);
scout.dispose();
```

The curves are deterministic (seconds in, joint angles out); the demo uses a single shared clock. Joint signs follow a character facing local +Z. The sample walk is in place. A real game should synchronize root movement, ground contact and collision with the animation. JSON download is the normalized configuration and current motion, not a finished model.

### Example: share a shader time uniform

```js
import { createSwatch } from './src/swatches.js';

const surface = createSwatch('Water');
const mesh = new THREE.Mesh(geometry, surface.material);
surface.uniforms.uScale.value = 6.5;
// Update once per frame, with seconds (not milliseconds):
surface.setTime(elapsedSeconds);
surface.setKind('Strata');
```

### Example: use an SVG

```js
import { iconSvg } from './src/icons.js';
const svg = iconSvg('waypoint', {color:'#40d7cb', size:48});
```

## Working with Astra

Keep the brief short and refer to the source module. A concrete iteration:

> Make the Scout walk read clearly from a gameplay camera. Keep the named pivots and deterministic pose API. Show idle → walk → idle with a real browser recording. Test that limb dimensions can change without destroying the hierarchy.

For an outdoor game, replace the material swatch with your own reference-driven material; compare the same camera in motion. Start with the actual user experience rather than adding a huge instruction pack. Test after each improvement.

## Why this repo exists

Three.js itself offers a much broader [animation system](https://threejs.org/docs/#api/en/animation/AnimationMixer), [ShaderMaterial](https://threejs.org/docs/pages/ShaderMaterial.html), and excellent [skeletal animation examples](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_animation_skinning_morph.html). Existing repositories like [ThreeJS Starter](https://github.com/tomhsiao1260/three-starter) provide wider scaffolding, and [awesome-gpt-6.3-astra-games](https://github.com/JackChen-me/awesome-gpt-6.3-astra-games) catalogs games and prompts. Scene Lab instead offers a small bundle of directly adaptable, original components, in one visible test environment, with reproducible tests. This is a convenience and learning aid, not a claim that existing tools cannot solve these problems.

Reference workflow: [Building games with Astra](https://developers.openai.com/blog/how-to-build-games-with-astra), [Building Afterlight](https://developers.openai.com/blog/building-afterlight-with-astra), and [Little Ritual](https://developers.openai.com/showcase/little-ritual). Their assets and code are not included; examples and artwork here were created specifically for Scene Lab.

## Verification and limits

- Seven deterministic unit tests verify bounded rig configuration, hierarchy, motion curves, blending, material uniforms and SVG export structure.
- Chromium browser smoke test checks actual scene rendering, changing joint poses, paused time, distinct shader renders, settings and icon downloads, and mobile viewport overflow. The test uses the installed Chromium's rendering backend by default; set `SOFTWARE_GPU=1` for software mode. Neither headless mode establishes device performance.
- No physical-device Safari, Firefox, Linux or mobile GPU performance benchmark is claimed. No WebGPU renderer is included.
- Zero external image, font, animation, music or sound-asset downloads at runtime. Three.js is the only runtime package; Vite and Playwright Core are development dependencies.

MIT — original demo source and art. Third-party dependencies retain their respective licenses. No affiliation with OpenAI.

## More creative tools

See [the creative development toolchain](CREATIVE-TOOLCHAIN.md) for original companion projects and established third-party resources across 3D, sound, video, and release checks.
