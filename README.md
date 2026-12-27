# EngineBoy Advance

**A free, open-source GBA engine and no-code Game Boy Advance game maker by METROPOLAR** · First public release · v0.2.0 · [MIT License](LICENSE)

[**Website**](https://metropolar.github.io/EngineBoy-Advance/) · [**Launch the editor**](https://metropolar.github.io/EngineBoy-Advance/EngineBoy-Advance.html) · [**Download for USB**](https://github.com/METROPOLAR/EngineBoy-Advance/releases/download/v0.2.0/EngineBoy-Advance-USB.zip) · [Release files](https://github.com/METROPOLAR/EngineBoy-Advance/releases/tag/v0.2.0)

[**Make your first GBA game**](https://metropolar.github.io/EngineBoy-Advance/make-a-gba-game.html) · [Play Willow & Tide and explore its quest map](https://metropolar.github.io/EngineBoy-Advance/willow-and-tide.html) · [EngineBoy Advance on itch.io](https://metropolar.itch.io/engineboy-advance)

![EngineBoy Advance, made by METROPOLAR. A wizard discovers the AI terminal in the forest.](assets/EngineBoy-Advance-Splash.png)

## Why I built EngineBoy Advance with AI

I love experimenting with old hardware, especially the Game Boy Advance. One of the first things I wanted to do was draw a little village, walk around in it and talk to someone. Then I wanted to put that game on a cartridge and see it running on my own GBA.

After working on an earlier engine called MetroGBA, I kept coming back to one question. **What if making a GBA game felt as simple as using RPG Maker?** As an artist, I wanted to spend my time drawing the world and figuring out what happens when you open a chest, find a key or walk through a door. I wanted other hobbyists to be able to do that too, even if they’d never written a line of code.

I used AI to help turn those ideas into working tools, write and debug code, and test the ROM exporter. I chose the features, tried them out and tested an early build on real GBA hardware. Seeing that little world running on the handheld was the part I was most excited about.

AI helped me build the engine. You don’t need an AI account, an API key or an internet connection to make a game with the downloaded editor.

— METROPOLAR

## Try it in your browser

[Play the live demo](https://metropolar.github.io/EngineBoy-Advance/#demo) · [How to make a GBA game without coding](https://metropolar.github.io/EngineBoy-Advance/make-a-gba-game.html)

[Open EngineBoy Advance](https://metropolar.github.io/EngineBoy-Advance/EngineBoy-Advance.html), click the splash screen and choose **Play**. Press **Z** to talk to Fern in the example game, *Willow & Tide*. Press **Esc** to return to the editor. Try changing Fern’s first line under **Events**, then press **Play** again to hear her typing sound and see your new dialogue.

## Take it anywhere on a USB stick

1. Click **Download for USB** in the online editor’s bottom bar, or download and extract the [portable ZIP](https://github.com/METROPOLAR/EngineBoy-Advance/releases/download/v0.2.0/EngineBoy-Advance-USB.zip).
2. Copy **EngineBoy-Advance.html** to your USB stick. That one file contains the entire editor.
3. On another computer, open a new browser tab and drag the HTML file from your USB stick into the tab. You can also double-click the file or use your browser’s **Open File** command.
4. To take your game along, choose **Save** and copy the downloaded **.engineboyadvance** project to the stick too. On the other computer, choose **Open** and select that project. Browser drafts stay on the original computer.

## How it works

The editor uses **HTML5 and JavaScript**, so the same file can run on Windows, macOS, Linux, ChromeOS and other desktop operating systems with a compatible modern browser. There’s no separate engine build to install for each OS. Use a browser that allows local HTML files, JavaScript and downloads. A workspace of at least 1000 × 650 pixels works best.

When you choose **Export GBA**, JavaScript checks the size of your game, converts the graphics and sounds, and packs them together with a small, precompiled GBA program. The result is a native **.gba** file you can play in an emulator or on a compatible flash cartridge. All of this happens on your computer. The GBA itself runs the exported game directly.

| File | What it’s for |
| --- | --- |
| `EngineBoy-Advance.html` | Open the editor in your browser, even offline. |
| `.engineboyadvance` | Keep editing your game, including imported artwork and audio. |
| `.gba` | Play your exported game. [Try the example ROM](https://github.com/METROPOLAR/EngineBoy-Advance/releases/download/v0.2.0/Willow-and-Tide.gba). |

## License

EngineBoy Advance is open-source software under the [MIT License](LICENSE). Copyright © 2026 METROPOLAR. You can use, modify, distribute or sell the engine, including in closed-source projects. Keep the copyright and permission notice with copies or substantial portions of the software.

**Can I sell my game?** Yes. You choose the terms for your own code, story, artwork and audio. You can keep your game source private. Follow the terms for any third-party material you use.

**Do I need a credits screen?** No. The current [browser editor](https://metropolar.github.io/EngineBoy-Advance/EngineBoy-Advance.html) includes the MIT notice in its HTML and embeds it in unused space in every exported ROM for the included GBA runtime. This takes no space away from your game. If you distribute the original v0.2.0 downloads or games exported before this update, include a copy of [LICENSE](LICENSE) with them.

The editor's Lucide and Feather icons retain their [original notices](src/lucide-LICENSE.txt). Those notices are included in the standalone HTML.

## Startup and web hosting

The editor opens with a full-window pixel-art title screen. Click anywhere or press Enter, Space or Escape to skip it. The editor appears automatically after about three seconds. The image is embedded in the portable HTML and adds zero bytes to exported games.

For static hosting, publish the repository root. The website uses `index.html`, `make-a-gba-game.html`, `site/`, `assets/` and `Examples/`. The standalone editor still opens directly at `EngineBoy-Advance.html` and works offline with all its artwork embedded. Run `python3 site/build-demo.py` after changing the example, player or demo controls. The original PNG is included in assets for rebuilding.

## Desktop setup

For optional desktop shortcuts, extract the full project archive first. Double-click EngineBoy-Advance.html to use the portable editor directly. The optional installers copy EngineBoy Advance Project to your Desktop and create a shortcut there. Existing destinations are protected against replacement.

- **Ubuntu / Linux** — open a terminal in the extracted folder and run `sh Install-Linux.sh`. Right-click the new launcher and choose **Allow Launching** if prompted. Requires a desktop with xdg-open and desktop icons enabled.
- **Windows** — run Install-Windows.cmd. Requires Windows PowerShell and Windows Script Host.
- **macOS** — run Install-macOS.command. If unavailable, open EngineBoy-Advance.html directly. The shortcut is a symbolic link.
- Other desktop systems with modern browsers can use the HTML file directly.

## Moving an existing project

Save the editable project in the previous editor before switching files. Open that .engineboy file in EngineBoy Advance and use **Save** to download a .engineboyadvance copy. Both extensions use the same project data. The editor can read earlier drafts and playtest saves when the browser shares local storage across the two file locations. A browser may isolate each local HTML file, so keep the downloaded project as your backup.

## Your first five minutes

1. **Play** starts Willow & Tide. Press Z to talk to Fern. During typing, press Z once to reveal the rest and once more to advance. Walk one tile right and two down. Face down and use Z at the chest. Close the message, return north to the path, cross the bridge and approach the blue roof from below. Face the door and press Z. Talk to the keeper. Walk out through the bottom of the room.
2. **New** creates a blank map or a fresh example. **Save** downloads a self-contained .engineboyadvance project. Save before switching projects. Open accepts that file. Keep versioned copies. The browser may clear its local draft or isolate drafts by file location. If storage fills up the status bar asks you to save a copy.
3. **Paint** has Ground and Props layers. Drag the brush across the map, fill a connected ground area or right-click to erase. Multi-cell props replace overlapping props. A large stamp must fit inside the map. G toggles the grid. Ctrl/Cmd+Z undoes changes, Ctrl/Cmd+Shift+Z redoes. Use the scrollbars when zoomed in.
4. **Walls** shows automatic collisions and lets you block or allow individual cells. Right-click restores the automatic rule. A prop can block the ground beneath it. Clear collision explicitly for bridges painted over water. Interaction events also block their tile.
5. **Start** sets the player position. Open project settings by clicking the title to pick the player sprite and name your switches. Use the scene settings button to resize, duplicate, or delete maps. Map coordinates begin at 0,0.
6. **Events** lets you click a cell to create an interaction. Select a character or leave the sprite empty for a chest, sign, invisible step trigger or map doorway. Choose **A** to interact from the adjacent cell while facing it. Choose **Step** for walkable cells. Add actions in order. Transfers end the sequence. Use the preview map to choose an arrival cell. Add a separate return event in the destination scene.
7. For a locked door, name switch 1 **Key**. Make a chest whose actions show a message and turn Key on. Give the door four actions in order. **If Key off**, **Show dialogue “Locked.”**, **If Key on**, **Transfer player**. Each condition controls only the next action or the next 3-line dialogue page. Keep conditional messages short. The example includes this system.
8. **Play** tests the current project from its start. **Export GBA** shows ROM size and build checks. Download the .gba file, then open it in mGBA or copy it to a compatible GBA flash cartridge. Only use the .engineboyadvance project for editing.

| Playtest | Game Boy Advance | Action |
| --- | --- | --- |
| Arrows | D-pad | Walk or face a blocked tile |
| Z or Space | A | Interact or advance text |
| X | B | Advance text |
| Enter | Start | Save while standing still |
| Load save button | Boot | Restore saved progress |
| Restart button | Hold Select at boot | Ignore save and start fresh |
| Esc | — | Stop editor playtest |

The game has one SRAM save slot containing map, position, facing and switches. A changed project has a different save identifier. Back up saves before replacing a ROM. Playtest saves are browser-local and independent of cartridge saves.

## Audio studio

Open **Audio studio** in the right sidebar. The example uses footsteps, a bump, save and pickup sounds and different dialogue blips. Add your own soundtrack with the steps below. No audio files are fetched from the internet.

1. Choose **Import audio**. Use a WAV or any format your browser can decode, such as MP3. The editor converts it to 16,384 Hz mono, signed 8-bit PCM. The file remains in your project after you choose **Apply audio** and **Save**.
2. Select the clip, check its waveform, set the volume and click **Listen**. Under **Scene soundtrack**, choose the imported track and **Once** or **Loop**. The play icon previews this setting. Looping repeats the whole clip. Trim any silent lead-in or tail in your audio editor first.
3. Choose **Apply audio**. Repeat in each scene. Two neighboring scenes assigned the same music keep the current playback position. A scene set to Silence stops the track. In an event, use **Change music** to switch, restart or stop a song until the next transfer.
4. Under **Dialogue**, pick a typing sound, speed and spacing. **Hear typing** previews the rhythm. Each **Show dialogue** action can use the project default, its own sound, or silence. Typing skips spaces and line breaks and uses up to the first 78 ms of a clip. Instant text has no typing sounds.
5. Assign clips to **Footstep**, **Blocked move**, **Save game** or **Page advance**. For a treasure chest, select **Events**, click the chest, add **Play sound**, select a clip and move it above the reward message. Use **Stop effect** to interrupt a sound.
6. For a quick custom effect, click **Create effect**, select a wave, start and end frequencies and duration. Preview it, add it to the library, then name and assign it. Only unused clips can be deleted. Cancel discards changes made in Audio studio.

### Playback and limits

The mixer plays a soundtrack, one action effect and one typing blip concurrently. A new effect replaces the previous effect, including automatic cues such as footsteps. Chimes still use a separate hardware channel. Leave room in the mix by lowering clip volumes if loud sounds distort. The browser preview and GBA speakers can sound different.

Each project can hold 255 clips. Only referenced clips are exported, once per clip ID across all scenes. Allow 16 KiB per second or about 0.94 MiB per minute. **Build details** shows the packed audio size and full cartridge budget. Imported audio files must be under 100 MiB each and fit the ROM after conversion. Very long files may exceed browser decoding memory. Audio-heavy projects can outgrow browser draft storage. Always download a project file before closing, especially if the status bar asks you to save a copy.

Version 0.1 projects open with their old instant text, no soundtrack and no automatic effects. Set a non-instant speed and choose a typing clip to turn blips on. Keep the original file and save a new copy. Version 0.2 projects need the updated editor. Re-exported games use a new save identifier, so keep the old ROM and SRAM save together.

## Artwork

All artwork imports are PNG. Use crisp pixel art and hard transparency. GBA export thresholds alpha at 128 and converts colors to RGB555. Test the ROM to check palette changes. Playtest uses the original PNG colors.

| Asset | Dimensions | Details |
| --- | --- | --- |
| Ground or prop tiles | Multiples of 16 × 16 | Up to 256 tiles per import, maximum side 1024 px. Select collision on import. |
| Walk sheet | 48 × 96 | 16 × 24 per frame. Rows Down, Left, Right, Up. Columns Idle, Left step, Right step. |
| Background | Scene width × height in pixels | Replaces ground paint. Use Walls to mark obstacles. For two connected 240 × 160 screens use a 15 × 20 scene and a 240 × 320 PNG. |
| Parallax | 128 × 128 | Repeats at half camera speed. Paint Open sky or use transparent background areas. Use a scrolling map to see movement. |

## Budget and scope

The initial renderer uses 2.5D angled artwork, grid movement, vertical sprite sorting, 16 px cells and the 240 × 160 GBA viewport. It uses hardware tile maps. The caps below describe this build. They include editor design choices.

- 128 scenes, each 15–32 tiles wide and 10–32 tall. 32 MiB ROM budget (33,554,432 bytes). The meter includes the runtime reservation, font, maps, graphics, event scripts and alignment. The example is 96,904 bytes. Library art only enters the ROM when used. Assets shared by multiple scenes are packed per scene.
- One composed ground and prop background per scene, one optional parallax, plus a separate dialogue layer. Up to 736 distinct 8 × 8 tiles across background and parallax. Repeating patterns save space. A detailed full-screen image may leave too few tiles for a detailed parallax. Use a simpler image or split the scene.
- 32 sprites per scene including the player. Up to 64 events, 64 editor actions per event and 32 global switches. 253 opaque colors each for background graphics and sprites. Additional colors use the nearest available palette entry. The build report warns before export.
- Printable English ASCII text with automatic pagination. Dialogue, chimes, doors, collectibles through switches, and save/load are included. This first version has stationary NPCs. It has no built-in combat, item menu, music sequencer, 3D or alternative perspectives. The event editor supports optional small scripts. It does not execute arbitrary JavaScript.
- The exporter checks budgets and blocked destinations. It cannot determine whether a puzzle is solvable. Always play the whole route and test on target hardware before distribution.

## Optional commands

Choose Custom commands in an event to combine operations. One command per line. Switch numbers start at 1. Values are 0 for off and 1 for on. Chimes range from 0 to 4. For example, the following plays a chime, sets switch 1 and shows a conditional message.

```text
tone 2
set 1 1
if 1 1
say You found a key!
```

## Source and verification

The src directory contains the runtime, exporter, editor, artwork and assembly tool. Run `python3 src/assemble.py` after editing JavaScript, CSS or HTML. Rebuilding the ARM runtime requires devkitARM and gbafix with DEVKITPRO configured. Run `sh src/build.sh`. No development tools are needed for ordinary editing or export. Icon attribution is in src/lucide-LICENSE.txt and the HTML file.

The audio mixer was checked with a looping test signal and typing sounds in captured mGBA output. The example ROM was tested in mGBA with a scripted route covering dialogue, the key, door, keeper, SRAM save, reboot and return transfer. Editor logic was tested with an in-memory canvas harness. The first prototype ran on real GBA hardware. This audio-enabled release still needs a hardware test. Windows and macOS installers have not been verified on those systems. The Linux launcher was checked in a temporary Desktop folder. This package is a development build. Please report reproducible bugs in [Issues](https://github.com/METROPOLAR/EngineBoy-Advance/issues) with your browser, operating system and steps to reproduce.

### Optional regression tests

From the project directory, run `node tests/splash.cjs` to check the embedded art, web entry point and dismissal logic. Run `node tests/editor.cjs` with Node 24 and @napi-rs/canvas available to test the editor logic. Run `node tests/audio.cjs` to check clip packing, old project migration and the audio controls. Run `MGBA=/usr/games/mgba python3 tests/emulator.py` with the mGBA 0.10.5 SDL debugger to test the included ROM. The debugger test supplies key values at the compiled keypad read instruction. Its addresses depend on the bundled runtime build. Both tests use isolated temporary files.
