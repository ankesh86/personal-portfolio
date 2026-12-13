# The Electric Grid

Open grid/index.html from the extracted project.

### Controls

- Space plays or pauses. Home restarts the timeline. Left and right seek five seconds. Hold Shift for one second.
- Use **Chapters** to jump to any of the nine scenes. Select the speed to cycle through 1, 1.25, 1.5, 2, 0.5 and 0.75 times normal speed.
- **i** in the upper right pauses on an equipment explanation, the power-flow snapshot and color key. Close it to resume the previous playback state.
- Drag to orbit or scroll to zoom in WebGL story mode. Double-click or use **Reset view** to restore the directed camera. A switches modes. F toggles full screen.
- Reduced-motion preferences pause autoplay on a completed view. Press Play or Space to start. The camera and story are composed for 16:9. Use landscape orientation for detailed labels.
- On devices without WebGL 2, the player uses a local, compressed video of the same animation. The timeline, chapter menu and model readout still work. The video has a fixed camera. The two separate 1080p MP4 files are the higher-quality presentation exports.

### Embed it

Copy the `grid` and `assets` directories to the site root. Use the exact filenames and allow byte-range requests for the fallback videos.

```html
<iframe src="/grid/index.html?mode=story" title="How the Electric Grid Works"
  allow="autoplay; fullscreen" allowfullscreen
  style="display:block;width:100%;aspect-ratio:16/9;border:0"></iframe>
```

For a hero, position the ambient iframe behind the page content. Disabling pointer events keeps the mode switch hidden. Leave it enabled for the interactive player.

```html
<section style="position:relative;isolation:isolate;min-height:80vh">
  <iframe src="/grid/index.html?mode=ambient" title="Operating power grid"
    aria-hidden="true" tabindex="-1" allow="autoplay"
    style="position:absolute;inset:0;width:100%;height:100%;border:0;pointer-events:none;z-index:-1"></iframe>
</section>
```

For a video-only hero, use the supplied ambient MP4 with the native HTML video attributes `autoplay muted loop playsinline`. Respect visitors' reduced-motion preference on the host page.

### Edit the film

The browser reads the scripts in `grid/src` directly. Save your changes and reload.

- **Duration** is `settings.duration` in `grid/src/director.js`. Set it to 120 for a two-minute version. The authored cues still use 0 to 90. Playback and chapter timings scale together.
- **Camera** uses the `shots` array in the same file. Each row is time, target X, Y, Z, visible world width, azimuth and elevation in radians. Increase the separation between adjacent times for a slower move. `settings.orbit` controls the ambient sweep. For a slower ambient loop, increase duration.
- **Text** is in `chapters`, `annotations` and the `tag()` calls. Each call specifies start and end, XYZ anchor, text, pixel offset, color and optional second line. Extra equipment notes are in `grid/src/app.js`.
- **Colors** are hexadecimal RGB values in `settings.colors`. Physical materials are in `grid/src/world.js`. Lighting is in `grid/src/render.js` and the offline counterpart in `tools/render.cpp`.
- **Network** buses, regional loads, reactances, limits, shunts, dispatch and switching times are in `grid/src/model.js`. Each transmission route in `grid/src/world.js` uses the corresponding branch ID. After model or timing edits, check the caption numbers and run `node tools/verify.js`.
- Re-export the fallback clips after changing the film. The browser always uses existing MP4s when WebGL is unavailable.

### Engineering basis

The 42 buses and 51 branches include 25 transformer equivalents. The lossless DC solver uses 100 MVA as its common base, the western 345 kV bus as angle reference and positive series reactances. It solves a reduced nodal susceptance matrix. Signed active flow on branch ij is 100 times the angle difference in radians divided by per-unit reactance. Generation and storage balance demand at each operating point. The reference angle does not supply unreported power.

The film condenses geography, equipment scale and time. Plant and feeder construction is a staged visual reveal. Local connection traces during assembly illustrate wiring. Regional load equivalents enter the MW solution when the transmission system energizes, before all individual assets appear. Transformers use common-base equivalents at nominal ratios. The detailed breaker arrangement is a physical illustration within one electrical bus equivalent. Conductors and service drops are representative, with one animated path per circuit. A crossing alone does not create a bus.

| Story time | Operating point |
| --- | --- |
| 00:44 | Higher load depresses the illustrative local bus voltage to 0.94 pu. |
| 00:47 to 00:52 | A separate light-load condition raises voltage. Reactor absorption brings it down. |
| 01:00 | A 6 MW aggregate residential load has 11 MW of rooftop PV. The service exports 5 MW. |
| 01:05 to 01:09 | The campus ramps from 100 to 500 MW. A fixed 0.97 lagging power factor implies about 125 MVAr at full load. |
| 01:10 | South carries about 284 MW against a 275 MW screening value. |
| 01:11.9 | Closing the parallel Central II circuit redistributes MW and lowers South to about 223 MW. |
| 01:17.5 | Central I opens. Its flow is zero. South rises to about 285 MW. |
| 01:19.6 to 01:22.9 | Battery dispatch changes from charging to discharging, with thermal redispatch. South falls below 275 MW. |
| 01:24.3 | The scenario explicitly returns Central I to service. |

The 275 MW screen approximates a thermal limit at near-unity power factor. It is not an AC MVA rating. Voltage, reactive response and nominal frequency are authored illustrations. The DC solver does not calculate any of them. The battery is rated 200 MW and 800 MWh with a 220 MVA converter. Positive battery MW is discharge. Inverter support respects the apparent-power circle. The idealized ambient cycle has zero net stored-energy change and omits conversion losses. The campus has two 360 MVA transformers. Their combined rating does not guarantee full-load redundancy following loss of either transformer. The N−1 example concerns a transmission circuit. The standby generators have zero scheduled output.

This teaching model has no utility study validation. It omits dynamic stability, protection timing, detailed AC limits and unbalanced distribution calculations. Moving light traces indicate the direction and relative magnitude of net MW transfer.

### Offline rendering

The included rendering tools are optional. Under Linux or Windows Subsystem for Linux, use Node 20+, Python 3 with Pillow, GNU C++ with OpenMP, Bash and FFmpeg with libx264. Run `bash tools/export.sh` to render both films into `exports`. Set `FALLBACK=1 bash tools/export.sh` to refresh the website videos too. The script overwrites previous exports of the same name. Use `bash tools/export-home.sh` to regenerate the enhanced website loop. Copy the output from `exports/grid-loop.mp4` into `assets/video/` after reviewing. This loop shares the electrical model and uses the separate geometry, camera settings and shadow renderer in `tools/hero/`.

The default is 1920×1080 at 30 fps with 2× supersampling on each axis. For 4K use `WIDTH=3840 AA=1 THREADS=3 bash tools/export.sh`. For a lower-memory run, reduce THREADS or AA. Files are generated from the shared 3D geometry and timeline using a deterministic CPU rasterizer. Browser hardware, font rendering and antialiasing can cause small appearance differences.

The film uses Inter, Space Grotesk and DM Mono. Each font's SIL Open Font License is included under `assets/fonts`. No third-party 3D models or texture downloads are required.
