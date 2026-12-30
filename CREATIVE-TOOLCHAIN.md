# Creative development toolchain

A field guide for building games, 3D scenes, animated films and soundscapes with a coding agent. These small independent tools complement the engine and editors you already use; they are not official OpenAI products or a replacement for artists.

| Stage | Tool | Evidence to ask for |
| --- | --- | --- |
| Create scene assets | [Scene Lab](https://github.com/itsdways/astra-scene-lab) | Show the original rig moving, shader responding and icons exported. |
| Make a production 3D model | [Tripo Studio MCP](https://github.com/Tripo-Developer/Tripo-Studio-MCP) (third party) | Inspect the model, license, scale and animation in your own engine; service access and terms may apply. |
| Validate GLB handoff | [glTF Asset Receipt](https://github.com/itsdways/gltf-asset-receipt) | Check the exact exported bytes, required animation names and fresh receipt. |
| Animate and integrate | [Game Launch Check](https://github.com/itsdways/game-launch-check) | Test real runtime clip playback, save/resume, renderer and geometry round trips. |
| Draw HUD and motion graphics | [SVG Scope Check](https://github.com/itsdways/svg-scope-check) | Inspect the assembled page for clashing mask, gradient and icon IDs. |
| Design sound | [Soundstage Cues](https://github.com/itsdways/soundstage-cues) | Preview individual effects, mixed ambience and listener movement; export editable cues and WAV. |
| Find licensed sound effects | [SFX Kit](https://github.com/wyzowl/sfx-kit) (third party) | Review individual asset license and use appropriate attribution. |
| Profile browser performance | [FrameStall](https://github.com/itsdways/framestall) | Inspect slow frames and cold transitions, not only average FPS. |
| Review a trailer or film | [ShotReview Kit](https://github.com/itsdways/shot-review-kit) | Check the actual shots, edit intervals, render/recording labels and source hashes. |
| Check subtitle timing | [CuePair](https://github.com/itsdways/cuepair) | Check timing, overlaps and bilingual revision coverage. |

## Other useful resources

- [Awesome GameDev Agent Skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) is an existing skills directory; use the relevant skill rather than installing every skill.
- [A-Frame image target example](https://github.com/8thwall/aframe-image-targets-example) is a starting reference for AR, not needed for ordinary 3D browser games.
- [Official OpenAI browser game workflow](https://learn.chatgpt.com/use-cases/browser-games), [Afterlight](https://developers.openai.com/blog/building-afterlight-with-astra), and [3D world sound design](https://developers.openai.com/blog/how-to-make-your-3d-worlds-sound-better) illustrate visual and audible iteration in real projects.

The third-party tools remain the work of their respective authors. Link to the original, respect licenses, and use the smallest set that solves your project. No third-party assets or code have been republished here.

## Example iteration

"Make one small scene convincing. Use one original asset, one editable animation and one sound cue. Play the real build, capture the same camera before and after, and verify that the final asset works after saving and loading."

Not every check applies to every project. Do not install another tool merely to satisfy this list. These projects do not establish photorealism, asset rights, or physical-device performance by themselves.
