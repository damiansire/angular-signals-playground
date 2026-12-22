<div align="center">

<a href="https://damiansire.github.io/angular-signals-adventure/">
  <img src="docs/preview/angie-viaja.webp" width="820" alt="Angie, a pink gem with a face, stands on her tiny planet while it turns from sunset to night. She becomes a star, crosses the sky, falls through the clouds and sits on her stone while the sun comes up. The title comes in: Las aventuras de Angie por el SignalVerso.">
</a>

# Angular Signals, the adventure

**Three ships that only speak RxJS get pulled into a world where none of their operators work.<br>
The way out is learning Signals.**

### [▶ Play it now](https://damiansire.github.io/angular-signals-adventure/)

Nothing to install. Headphones recommended. The game speaks Spanish and
[English](https://damiansire.github.io/angular-signals-adventure/en/) (with recorded voices up to
chapter 2, for now); the code speaks Angular 22.

**🚧 Alpha:** you can play it from start to end, but bugs are being fixed actively and parts of the
story are still on the way.

</div>

---

## The story so far

At first, the AI needed the programmers. Then it stopped needing them.

Humanity fled to **Zone.js space**, a slow place where every little event makes someone check the
whole tree. One day, on their way back to the fleet, three ships are swallowed by an anomaly. They
fire every operator they have: `map`, `tap`, `filter`. All of them work. None of them is enough.

On the other side there is only chaos, until a calm voice tells them it isn't chaos. It is order, and
they haven't learned to read it yet.

That voice is **Angie**. She knows the rules of this place, and she seems to know a bit too much about
the crew.

<table>
  <tr>
    <td width="33%"><img src="docs/preview/lore.jpg" alt="A programmer seen from behind, with headphones, at a desk at night. A small smiling AI watches from the corner of the screen."></td>
    <td width="33%"><img src="docs/preview/cinematica.jpg" alt="A chapter cinematic: the crew's ships feed the number 142 into an orange repeater, which sends it out the other side, while Angie explains it."></td>
    <td width="33%"><img src="docs/preview/pagina.jpg" alt="A page of the trip about computed signals: two amber boxes, firstName and surname, wired to a green fullName, next to their code and a challenge to fix."></td>
  </tr>
  <tr>
    <td align="center"><b>Watch</b><br>how it all went wrong</td>
    <td align="center"><b>Meet</b><br>each rule as a thing of that world</td>
    <td align="center"><b>Touch</b><br>the real code until it works</td>
  </tr>
</table>

## How you play

- **You fix broken code by touching it.** Every page has a live demo and a challenge: a snippet with
  one piece you can swap, and a reading that answers. No "well done!" banner. When the number is right,
  you'll know.
- **The game can't lie to you about Angular.** The tests run the code of every position of those
  challenges in real Angular and compare the readings; only one is missing, the Zone.js side of
  chapter 11.
- **Solving pays.** One coin per challenge, to spend on trails, decals and antennas for the ships.
  There are 36 challenges and the whole workshop costs 36 coins.
- **It has a soundtrack.** There is a theme for each moment of the story and a radio to change it,
  voices for the whole crew, and one switch that mutes everything.
- **It waits for you.** Your browser remembers the trip: close the tab and it goes on where you left it.
  It plays on a phone too.

## Or just stay a while

The first thing Angie asks is what you want to do today. If you came to work and not to learn, pick
_Escuchar música_: she goes on with her day on her little planet, and you get the music. She
waters her garden, naps under the apple tree and watches the sunset more than once. If you make it
rain, she goes home and watches it from the window with a cup of coffee.

<p align="center">
  <img src="docs/preview/angie-musica.webp" width="720" alt="The first screen: Angie stands on her planet, half day and half night. On the side of the day, music comes out of her headphones; on the side of the night, a trail of eleven little planets comes out of her lamp. Someone picks the music: the night goes away and she walks to her rose, with the music controls below.">
</p>

## The trip

Eleven chapters. In each one the crew runs into a thing of that world, and the thing turns out to be an
Angular API.

|   #    | The crew finds…        | The rule of the place                                     | You learn                                                                                                             |
| :----: | ---------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **0**  | The on-board manual    | Back home, someone checks the whole tree                  | The DOM tree, what a change costs, Zone.js change detection, and the same tree with a signal                          |
| **1**  | The coin that notifies | A value tells only whoever reads it                       | `signal()`, the getter, `set` and `update`, `asReadonly()`                                                            |
| **2**  | The market network     | Don't touch a derived value: it follows its source        | `computed()`, dynamic dependencies, lazy and memoized                                                                 |
| **3**  | The beacon             | Whoever acts, acts again when what it read changes        | `effect()`, its dependencies, `onCleanup`, what happens on destroy                                                    |
| **4**  | The twin coordinates   | Before telling, the value compares: did it really change? | `Object.is` and a custom `equal`                                                                                      |
| **5**  | The route map          | You can override a derived value; its source resets it    | `linkedSignal()`: reset, or keep the choice while it is valid                                                         |
| **6**  | The transmission       | Data on its way has a state                               | `resource()`, `rxResource()`, `httpResource()`                                                                        |
| **7**  | The relay              | A device listens on one edge and tells on the other       | `input()`, `output()`, `model()`, `input.required()`, transforms, and Signal Forms up to `submit()`                   |
| **8**  | Pipes get translated   | The screen and the streams can be read as values too      | `viewChild()`, `viewChildren()`, `contentChild()`, `contentChildren()`, `toSignal()`, `toObservable()`, `untracked()` |
| **9**  | The antenna            | To measure the screen, wait until it is painted           | `afterRenderEffect()` and cleaning up without leaks                                                                   |
| **10** | The storm              | When everyone talks at once, act when it calms down       | Debounce three ways: RxJS, by hand, and the native `debounced()` (experimental in v22)                                |
| **11** | Whoever reads, tells   | Nobody checks the whole tree                              | Why signals let Angular drop Zone.js (the default since v21; `provideZoneChangeDetection()` brings it back)           |

What happens after chapter 11 is not in this README.

### Shortcuts

Teaching a class, or looking for one thing? Any page opens from its URL, and you can share it.

| Go to…                          | URL                                                                                                                        |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| A page of the trip              | [`/?nivel=2&sub-nivel=1`](https://damiansire.github.io/angular-signals-adventure/?nivel=2&sub-nivel=1) (chapter 2, page 1) |
| The cinematic of a chapter      | `/cine/6`, or frozen on one frame with `/cine/6?cuadro=cruce`                                                              |
| Angie's planet, with music      | `/music`                                                                                                                   |
| A shopping cart made of signals | `/practica/carrito`                                                                                                        |

## Run it on your machine

You need Node.js 22.22.3+, 24.15+ or 26+, the versions Angular 22 supports.

```bash
npm install
npm start        # http://localhost:4200
```

The unit tests run in a real headless Chromium. The first time, install it with
`npx playwright install chromium --only-shell`.

<details>
<summary><b>All the scripts</b></summary>

| Script                      | What it does                                                                                 |
| --------------------------- | -------------------------------------------------------------------------------------------- |
| `npm start`                 | Dev server with HMR at `http://localhost:4200`                                               |
| `npm run build`             | Production builds: Spanish in `dist/angular-examples`, English in `dist/angular-examples-en` |
| `npm run build:en`          | Only the English build                                                                       |
| `npm run start:en`          | Dev server of the English version                                                            |
| `npm run watch`             | Rebuild on change (development configuration)                                                |
| `npm test`                  | Unit tests, once (Vitest in headless Chromium)                                               |
| `npm run test:watch`        | Unit tests in watch mode                                                                     |
| `npm run test:scripts`      | Tests of the repo's own scripts (`node --test`)                                              |
| `npm run lint`              | ESLint with `angular-eslint`, and the direction of the imports                               |
| `npm run format`            | Format `src/` and `scripts/` with Prettier                                                   |
| `npm run format:check`      | Check the format without writing                                                             |
| `npm run gate:prosa`        | Word budget per screen: it fails if a screen gets wordier                                    |
| `npm run gate:prosa:update` | Lower that budget after making a screen shorter                                              |
| `npm run escenas`           | Capture every scene of the game to review them (dev server running)                          |
| `npm run traducciones`      | Bring `src/locale/messages.en.json` up to date with the texts of the app                     |
| `npm run video`             | Record an MP4 to share, with the game's sound (needs Edge and ffmpeg)                        |

CI runs `lint`, `format:check`, `test:scripts`, `gate:prosa`, `test` and the production `build` on
every pull request, and GitHub Pages only deploys a commit whose CI went green.

</details>

## Under the hood

A game about signals should be made of signals. Every component is standalone and `OnPush`, the state
lives in signals, and nothing calls `markForCheck()`.

- **The demos are real Angular components**, running next to the code they show.
- **Everything you see is drawn in code**, with SVG and CSS. Springs are solved by hand and fed to
  `linear()`, and they share one clock that sleeps when nothing moves. GSAP runs only the crew and the
  scenes of the manual. With `prefers-reduced-motion`, the game stays still.
- **The sound is recorded, with a plan B.** The music was made with Lyria and the voices with Gemini
  TTS, both ahead of time. The effects are CC0 recordings, except the ones on Angie's planet, which
  were made with Lyria too. If a voice or a CC0 effect doesn't arrive, Web Audio synthesizes one, RPG
  blips included.
- **No accounts, no cookies, no third-party scripts.** What the site counts, and what it saves in your
  browser, is written down in [SECURITY.md](./SECURITY.md).

```
src/app/
├── integrada-vista/  # The game (/): the first screen, the hill, the lore, the prologue, the trip and the workshop
│   ├── cinematicas/  # The chapter cinematics: player, scripts and one lazy scene per chapter
│   └── planeta/      # Angie's day on her planet, with music (/music)
├── signals/          # The chapters: one real component per page, and the concept tree
├── practice/         # Applied examples (/practica/*)
├── components/       # Feature components (histories, forms, dependency trackers)
├── components-atom/  # Small UI pieces (code block, concept card, the challenge)
├── components-draw/  # What is drawn: Angie, the crew and the signal circuit
├── layouts/          # Page layouts
├── libs/             # Logic without Angular: saved game, coins, sound, springs, challenges
├── interfaces/       # Shared types
└── app.routes.ts
```

Areas depend in one direction only, from `libs/` up to the game, and `npm run lint` fails on an import
that goes the other way ([ADR 0024](./docs/adr/0024-las-areas-dependen-en-una-sola-direccion.md)).

**Want to dig deeper?** These are in Spanish: [the canon of the story](./docs/historia/README.md)
(all the spoilers), [every decision and its reason](./docs/adr/), and how the
[music](./docs/musica.md), the [voices](./docs/voces.md) and the [effects](./docs/efectos.md) are made.

## What it isn't

- A library. The demos are here to be played and read, not to `npm install`.
- A course on all of Angular. It covers **signals**, and only signals.
- A production UI pattern. Please don't put a talking gem in your checkout.

## Join the crew

Found a demo that says one thing and does another? That is the most valuable bug you can report. Fixes,
new lessons and better docs are welcome: start with [CONTRIBUTING.md](./CONTRIBUTING.md). For a
security issue, [SECURITY.md](./SECURITY.md).

Released under the [MIT License](./LICENSE).
