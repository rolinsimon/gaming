# Feature Ready — KMS Whitebox Product

Scope: **Milestone A** only. A fully operational Tiki Chomp driven by KMS, presented in whitebox 3D. No production art. No live RGS.

Companion: [TODO_LIST.md](./TODO_LIST.md) (design rules and schema mapping). GDD: [Tiki-CHOMP_GDD_2026-09-15.pdf](./Tiki-CHOMP_GDD_2026-09-15.pdf) (11 pages).

A task is **ready** when a KMS mock can be selected in the debug tab and the state machine plays that feature through to Idle on whitebox. Tick here when that is true.

Work top to bottom. A later category depends on the one above it.

**GDD** column = page + section in that PDF. `—` means implementation-only (not a GDD feature).

### GDD map

| Page | Section | What it covers |
|------|---------|----------------|
| p1 | Game Overview / Pillars / USPs | 3×3, 9 lines, BoosterBelt + station, CHOMP, Multiplier Trail, chilli, royal reset, 3D roam, FS carry-in |
| p2 | Targeting | Brazilian market (Milestone B copy) |
| p3 | Technical Overview | Spin + CHOMP-clear, 3×3 + 5-stop belt, line pays, medium vol, max 5000×, layout |
| p4 | Gameplay / Game Modes | Base, FS table (3× scatters = 9–27), Bonus hunt, four buy bonuses |
| p5 | Symbol List | Royals, fruit, scatter + Free Spins Meter, chilli / apple / royal-remove / Black Hole / wheel / blanks |
| p6 | Bonus Win Gamble | Collect vs red/green double-or-nothing after FS |
| p6–p7 | Max Win Wheel | 10 sectors (5×–5000×), trigger on CHOMP if wheel in station, pause then resume or stop |
| p7 | Game rules | 9 lines, any win = CHOMP all, trail +1/line + chilli, applied to subsequent wins |
| p7–p8 | Order of a spin | 1 drop → 2 assess → 3 pay → 4 CHOMP → 5 increment trail → 6 belt cascade (mouth closed) → 7 mouth open → 8 respin |
| p8 | Persist / reset | Belt spin-in on new wager; trail reset per base wager; trail + royal removal carry into FS |
| p9 | Game Art | Production totem / fruit / jungle / night (Milestone B). Whitebox stands in for A. |

---

## Definition of done (product)

- [ ] Every fixture in category 3 is registered and tagged
- [ ] Selecting any of those mocks plays the correct GDD sequence (whitebox) — **p7–p8 Order of a spin**
- [ ] Kumu states never call Babylon/GSAP; all motion goes through `Chomp3DAnimationAdapter` protected methods
- [ ] New feature data lives in Kumu schema unless it is truly Chomp-only (symbol IDs, 9-line map, buy recipes)
- [ ] No Pack Luck / ways / leftover Tikitopia IDs on the KMS path

---

## 1. Kumu schema

Ship types the fixtures can fill. Blocker for everything else.

| ID | Task | GDD | Ready when |
|----|------|-----|------------|
| A1.1 | [x] Add `KumuGlobalMultiplierData` (`previous`, `delta`, `current`, `applyTo: 'nextDropTotal'`). Do not reuse `KumuMultiplierWin`. | p1 Pillars; p7 Game rules | Type exists; KMS raw can carry it |
| A1.2 | [x] Add `KumuActivationData` (`symbol`, `position`, `mode: 'station' \| 'allVisible'`, `effects[]`). | p1 Pillars (station fire); p5 Black Hole | Belt fire is explicit data, not inferred from line positions |
| A1.3 | [x] Add `KumuWagerFeatureState` on each spin (`globalMultiplier`, `removedSymbols`, `activations`). | p8 Persist / reset | Snapshot readable from `KumuSpin` |
| A1.4 | [x] Attach `KumuCascadeData` to the spin + `clearMode: 'winning' \| 'allVisible'`. | p3 Game Type; p7 Game rules (CHOMP all) | CHOMP-all is data, not a Chomp win class |
| A1.5 | [x] Add `KumuCollectMeterData` (`symbol`, `collected`, `required`, `awarded?`). | p5 Special Symbols (Free Spins Meter) | Pre-FS scatter progress is data |
| A1.6 | [x] Add `KumuWheelData` / `KumuWheelWin` (10 sectors, `resultIndex`, `prizeMultiplier`). Distinct from `KumuMaxWin`. | p6–p7 Max Win Wheel | Wheel result is a win type |
| A1.7 | [x] Add `KumuGambleData` + a Kumu request/action for collect vs gamble. | p6 Bonus Win Gamble | FS-end choice and outcome are data |
| A1.8 | [x] Optional: `KumuActivationStationConfig` on init (reel + index). | p1 / p3 central activation station | Station `2` can come from data |
| A1.9 | [x] Add generic adapter hooks on the Kumu abstract: `showWheel`, `showGamble`. Scene consume stays on `animateActivationStations`. | p6–p7 overlays; p1 station fire | States have methods to call |

---

## 2. KMS parse path

| ID | Task | GDD | Ready when |
|----|------|-----|------------|
| A2.1 | [x] Copy `features` through `createCommonKmsResponseParsers` onto `KumuSpin`. | — (carries p7–p8 state) | Fixture `features` survive parse |
| A2.2 | [x] Parse `'lines'` → `KumuLinesWin` (already exists; confirm KMS path, do not use ways). | p3 Win Type; p7 Game rules | Line fixtures become line wins |
| A2.3 | [x] Parse cascade `clearMode`, activations, trail, collect meter, wheel, gamble from raw → Kumu types. | p5–p8 (all feature packets) | One parse path for all A1 types |
| A2.4 | [x] Keep vendor wager parser rejecting KMS raw (`!isKmsRawResponseData`). | — | KMS never hits Hacksaw event parse |

---

## 3. Fixture library

Library: `game/src/debug/kms/chomp-kms-mocks.ts` (one fixture per file under `fixtures/`). Geometry validation stays (1×5 belt, 3×3, known IDs, win positions match symbols).

| ID | Task | GDD | Status |
|----|------|-----|--------|
| A3.1 | `base-line-win` — Queen middle line + CHOMP-all | p5 Royals; p7–p8 Order of a spin | [x] |
| A3.2 | Non-middle line win (prove 9-line map) | p1 / p3 / p7 max 9 lines | [x] |
| A3.3 | Multi-line win (trail `delta` = line count) | p7 Game rules (+1 per payline) | [x] |
| A3.4 | Dead spin (no win, belt does not fire) | p1 / p5 (activate only on a win) | [x] |
| A3.5 | Chilli +5 in station on a win | p5 chilli bronze; p7 Game rules | [x] |
| A3.6 | Chilli +10 in station on a win | p5 chilli silver; p7 Game rules | [x] |
| A3.7 | Chilli +25 in station on a win | p5 chilli gold; p7 Game rules | [x] |
| A3.8 | Royal remove Ace — persists on next cascade | p5 Royal removal; p8 Persist | [x] |
| A3.9 | Royal remove King — persists on next cascade | p5 Royal removal; p8 Persist | [x] |
| A3.10 | Royal remove Queen — persists on next cascade | p5 Royal removal; p8 Persist | [x] |
| A3.11 | Blank in station on a win (no power-up; station still eaten, belt one-step fills) | p5 Blanks; p7–p8 station eat | [x] |
| A3.12 | Black Hole collects mixed visible power-ups | p5 Black Hole | [x] |
| A3.13 | Line win + scatters same drop (chomp → meter → respin, no FS intro yet) | p5 Special Symbols (FS + win) | [x] |
| A3.14 | Scatter collect across two CHOMPs, then FS award (cover 9 and at least one higher table: 12–27) and play all 12 FS to Idle | p4 Standard Free spins table; p5 Free Spins Meter | [x] |
| A3.15 | FS with trail + royal-remove carry-in — all 9 FS to Idle | p1 last bullet; p8 Persist / reset | [x] |
| A3.16 | Golden Apple +3 during FS — all 12 FS to Idle | p5 Golden apple | [x] |
| A3.17 | Buy: Big ’UM Eat start snapshot | p4 Buy Bonus / Big ’UM Eat | [ ] |
| A3.18 | Buy: Fruit Smoothy start snapshot (royals already removed) | p4 Buy Bonus / Fruit Smoothy | [ ] |
| A3.19 | Buy: Extra Spicy start snapshot (5× trail) | p4 Buy Bonus / Extra Spicy | [ ] |
| A3.20 | Buy: Inferno start snapshot (18 FS, 5×, chilli/BH weight) | p4 Buy Bonus / Inferno | [ ] |
| A3.21 | Bonus hunt wager | p4 Bonus hunt | [ ] |
| A3.22 | Max-win wheel mid prize, then resume wager | p6–p7 Max Win Wheel / feature flow | [x] |
| A3.23 | Max-win wheel 5000×, then stop | p3 Max Exposure; p6–p7 Max Win sector | [x] |
| A3.24 | Bonus gamble win | p6 Bonus Win Gamble | [x] |
| A3.25 | Bonus gamble lose | p6 Bonus Win Gamble | [x] |

---

## 4. Game catalog and setup

| ID | Task | GDD | Ready when |
|----|------|-----|------------|
| A4.1 | [x] Add max-win wheel symbol to proto catalog + belt strip. | p5 Max win wheel; p7 Max Win Wheel Symbol | Wheel id exists in KMS known-symbol set |
| A4.2 | Remove leftover proto IDs `J`, `3`, `6`, `R`. | p5 Symbol List (GDD set only) | Catalog is GDD symbols only |
| A4.3 | Document 9-line geometry in one game-owned place (reuse mock comments). | p1 / p3 / p7 maximum win lines = 9 | Line fixtures and win presentation share one map |
| A4.4 | Replace Pack Luck buy SKUs with Big ’UM Eat, Fruit Smoothy, Extra Spicy, Inferno. | p4 Free spins Buy Bonus types | Buy UI lists GDD names; Inferno exists |
| A4.5 | Debug-side game info: 3×3, 9 lines, 5000×, four buys. | p3 Technical Overview; p4 Game Modes | KMS product does not advertise 3125 ways / 15000× |

---

## 5. State machine — core CHOMP loop

| ID | Task | GDD | Ready when |
|----|------|-----|------------|
| A5.1 | Present wins as 9 lines (`KumuLinesWin`), not ways. | p3 Win Type; p7 Game rules | A3.1–A3.3 highlight the correct cells |
| A5.2 | [x] Pay drop total using `features.globalMultiplier.previous` (1× on new base wager). | p7 Game rules (pay, then increment); p8 reset | A3.3 / chilli drop 2 pays trail × drop |
| A5.3 | [x] On any line win, clear the entire 3×3 (`clearMode: 'allVisible'`). | p3 Game Type; p7 Game rules | A3.1 removes all nine symbols, not only winners |
| A5.4 | [x] Sequence: HIGHLIGHT → pay → fly `Nx` if previous > 1 → jaw close + eat station → CASCADE_OUT 3×3 → trail increment → jaw open → `CascadeReelsState` (grid + belt). | p7–p8 Order of a spin steps 3–8 | A3.1 / A3.5 play the storyboard |
| A5.5 | New wager: trail 1×, royals allowed (Idle already hooks clears; data must match). | p1 royal reset; p8 Global multiplier is reset per wager | A3.4 then A3.1 does not keep old trail/removes |
| A5.6 | Win ceremony path actually runs from KMS (un-stub `isBigWin` / ceremony). | p6–p7 (celebrate wheel / max); p3 Max Exposure | A big-win fixture reaches ceremony then Idle |

---

## 6. State machine — trail

| ID | Task | GDD | Ready when |
|----|------|-----|------------|
| A6.1 | [x] States call `sceneShowMultipliers` / `sceneApplyMultipliers` from `KumuGlobalMultiplierData`, not `KumuMultiplierWin`. | p1 Pillars (Multiplier Trail); p7 Game rules | A3.3 / chilli fixtures advance proto Multiplier Trail |
| A6.2 | [x] Trail applies to the **next** drop total. | p7 “increase the global multiplier that is applied to subsequent wins”; p8 step 5 | Chilli drop 2 pays `previous` from drop 1 |
| A6.3 | [x] `sceneClearMultipliers` on Idle / new base wager. | p8 Global multiplier is reset per wager | Headdress resets to `1x` |
| A6.4 | Trail persists through FS and buy start snapshots. | p1 / p8 carry into FS; p4 Extra Spicy / Inferno 5× start | A3.15 / A3.19 show starting or carried value |

---

## 7. State machine — BoosterBelt

Belt never pays lines. Fire only when this drop has a 3×3 win (or Black Hole collect).

| ID | Task | GDD | Ready when |
|----|------|-----|------------|
| A7.1 | [x] `animateActivationStations` reads `KumuActivationData`. | p1 / p3 belt does not contribute to win evaluation; p1 activate on a win | Station fire no longer requires the belt cell to be a line position |
| A7.2 | [x] Chilli consume + trail `delta` already in fixture + station vacate. | p5 chilli; p7 Game rules | A3.5–A3.7 |
| A7.3 | Royal-remove apply + reel-strip `disallow` for rest of wager / FS. | p5 Royal removal; p8 Persist | A3.8–A3.10; next drop has no that royal |
| A7.4 | Blank in station: no award. The symbol shrinks in place; the belt still one-step fills. | p5 Blanks; p7–p8 station vacate | A3.11 |
| A7.5 | Black Hole: `mode: 'allVisible'` applies every visible belt effect. | p5 Black Hole | A3.12 |
| A7.6 | [x] Vacated station cascades in with the 3×3 after the eat (jaw already open). | p8 steps 6–7 | Visible on A3.5+ |
| A7.7 | Belt spin-in on new wager (`showAnticipation`). | p8 “BoosterBelt spins in at the start of each new wager” | A3.4 / A3.1 start with proto belt spin |

---

## 8. State machine — free spins

| ID | Task | GDD | Ready when |
|----|------|-----|------------|
| A8.1 | First scatter award still runs `SHOW_WINS` (chomp → meter → respin). | p5 Special Symbols (win + FS in view) | A3.13 never jumps to FS intro |
| A8.2 | Start FS only when the board is quiet (`KumuFreeSpinWin` after collect). | p5 “If no further wins or FS symbols… FS bonus will begin” | [x] A3.14 |
| A8.3 | Free Spins Trail via `sceneShowFreeSpinsTrail` + `KumuCollectMeterData`. Meter is the 9/10 text (`freeSpinsShowMeter`), hidden when FS ends. | p5 Special Symbols | Trail lights on A3.13 / A3.14; meter hides after FS |
| A8.4 | Award / intro / extra / end / exit go through the adapter (not HTML as source of truth). | p4 Standard Free spins; p9 Game Art (whitebox stand-in) | A3.14–A3.16 |
| A8.5 | Whitebox night tint on intro, day tint on exit. | p9 Game Art (night mode / UV) | Visible colour swap |
| A8.6 | Hold trail + removed royals for the whole bonus. | p1 last bullet; p8 Persist | A3.15 |
| A8.7 | Golden Apple → extra FS (`freeSpinsExtra`). | p5 Golden apple | A3.16 |
| A8.8 | Retrigger-in-bonus uses collect → chomp → meter, same as base. | p5 Special Symbols (repeat process) | Covered by A3.16 or a tagged retrigger mock |
| A8.9 | After FS total, go to gamble (category 10), then Idle. | p6 Bonus Win Gamble | [x] A3.24 / A3.25 |

---

## 9. State machine — buy bonus and hunt

| ID | Task | GDD | Ready when |
|----|------|-----|------------|
| A9.1 | Buy entry uses `KumuBuyBonus` + feature snapshot on first spin. | p4 Free spins Buy Bonus types | A3.17–A3.20 start with correct trail / `removedSymbols` / FS count |
| A9.2 | Hunt is a selectable KMS wager (weighted `wager` or hunt flag). | p4 Bonus hunt (3× bet, 5× chance of 3+ FS) | A3.21 plays through |

---

## 10. State machine — wheel and gamble

| ID | Task | GDD | Ready when |
|----|------|-----|------------|
| A10.1 | Wheel symbol in station + CHOMP → pause wager, `showWheel`, resume. | p7 The feature flow | [x] A3.22 |
| A10.2 | Wheel 5000× → `KumuMaxWin`, stop wager, max-win message. | p3 Max Exposure; p6–p7 Max Win sector | [x] A3.23 |
| A10.3 | `ShowMaxWinState` remains cap-hit only; wheel is `KumuWheelWin`. | p6–p7 wheel vs cap | [x] Two distinct fixtures, two distinct presentations |
| A10.4 | Collect awards FS total and returns to Idle. | p6 Collect | [x] Collect / Gamble choice after FS; Collect keeps `amountFrom` |
| A10.5 | Gamble plays proto red/green wheel; win doubles, lose → 0, then Idle. | p6 Gamble / Red/Green wheel | [x] Wheel only after the player picks Gamble; A3.24 / A3.25 |

---

## 11. Whitebox adapter

Kumu state → public method → **protected** function in `Chomp3DAnimationAdapter`.

| ID | Task | GDD | Status |
|----|------|-----|--------|
| A11.1 | `HIGHLIGHT` / `CASCADE_OUT` / `REMOVE` / `CASCADE_IN` on symbols | p7–p8 steps 2–4, 8 | [x] |
| A11.2 | `playTotemChomp` inside `animateActivationStations` (jaw close / open) | p1 Tiki mouth; p7–p8 steps 4, 7 | [x] |
| A11.3 | Belt refill stays on existing `cascadeSymbols` / CASCADE_IN (no second cascade hook) | p8 step 6 | [x] |
| A11.4 | `playActivationStation`: power-up flies into the mouth; blank only shrinks | p1 / p5 power-up consume; p5 Blanks | [x] |
| A11.5 | `playMultiplierTrailAdvance` / `playMultiplierTrailApply` / `resetMultiplierTrail` | p1 / p7–p8 Multiplier Trail | [x] |
| A11.6 | `playRoyalRemoval` / `resetRoyalRemoval` | p5 Royal removal; p8 Persist / reset | [ ] |
| A11.7 | `playFreeSpinsMeter` behind `freeSpinsShowMeter` (9/10 text, hide on FS end) | p5 Free Spins Meter | [x] |
| A11.7b | `playFreeSpinsTrail` behind `sceneShowFreeSpinsTrail` / `sceneClearFreeSpinsTrail` | p5 scatter collect | [x] |
| A11.8 | `playFreeSpinsAward` / `Intro` / `Extra` / `End` / `Exit` | p4 Standard Free spins; p5 | [x] award / extra / end via proto boards; Intro / Exit still open |
| A11.9 | `playWinValue` / `playWinCeremony` / `playMaxWinCap` | p7 step 3; p3 / p7 max win | [x] `playMaxWinCap` on proto board; ceremony still open |
| A11.10 | `playMaxWinWheel` / `playBonusGamble` | p6–p7 overlays | [x] |
| A11.11 | `playReelAnticipation` (belt spin-in) | p8 belt spins in each new wager | [x] |
| A11.12 | `playGameIntro` / `skipGameIntro` (optional proto boot) | p9 Game Art (whitebox stand-in) | [x] proto intro board |

---

## 12. Whitebox scene

Placeholder meshes only. Production models are **p9 Game Art** (Milestone B).

| ID | Task | GDD | Status |
|----|------|-----|--------|
| A12.1 | Babylon scene, camera, proto light, ground, ID-faced symbol boxes | p9 stand-in | [x] |
| A12.2 | Proto totem / jaw (readable CHOMP) | p1 Tiki totem mouth; p9 Big ’Um mask | [x] |
| A12.3 | Proto Multiplier Trail headdress `Nx` | p1 / p7 Multiplier Trail | [x] |
| A12.4 | Proto Free Spins Trail tokens | p5 scatter collect | [x] |
| A12.5 | Proto belt that can cascade the station | p1 / p3 / p8 BoosterBelt | [ ] |
| A12.6 | Proto wheel overlay | p6–p7 The Wheel description | [x] |
| A12.7 | Proto red/green gamble overlay | p6 Red/Green wheel | [x] |
| A12.8 | Day / night colour swap | p9 jungle → night / UV | [ ] |
| A12.9 | Proto camera-parented win boards (intro / FS / max win) | p6–p7 overlays; Dynamike board flow | [x] |

---

## 13. KMS product controls

| ID | Task | GDD | Ready when |
|----|------|-----|------------|
| A13.1 | KMS debug tab lists all A3 fixtures, filterable by tag. | — | [x] harness exists; [ ] complete once A3 is full |
| A13.2 | Buy panel shows four GDD SKUs; selecting one plays the matching fixture. | p4 Free spins Buy Bonus types | A3.17–A3.20 |
| A13.3 | Hunt is triggerable from debug / placeholder control. | p4 Bonus hunt | A3.21 |
| A13.4 | Collect / Gamble buttons appear after FS and resolve from fixture data. | p6 Bonus Win Gamble | [x] A3.24 / A3.25 |

---

## Sign-off

Play each row from the KMS tab. All must reach Idle on whitebox.

| Feature | Fixture IDs | GDD | Signed |
|---------|-------------|-----|--------|
| Base line + cascade | A3.1, A3.2 | p7–p8 Order of a spin; p7 9 lines | [ ] |
| Multi-line trail | A3.3 | p7 +1 per payline | [ ] |
| Dead spin | A3.4 | p1 activate only on a win | [ ] |
| Chillis | A3.5–A3.7 | p5 chilli; p7 Game rules | [ ] |
| Royal removes | A3.8–A3.10 | p5 Royal removal; p8 Persist | [ ] |
| Blank station | A3.11 | p5 Blanks | [ ] |
| Black Hole | A3.12 | p5 Black Hole | [ ] |
| Scatter collect then FS | A3.13, A3.14 | p4 FS table; p5 Special Symbols | [ ] |
| FS carry-in + apple | A3.15, A3.16 | p8 Persist; p5 Golden apple | [ ] |
| Four buys | A3.17–A3.20 | p4 Buy Bonus types | [ ] |
| Hunt | A3.21 | p4 Bonus hunt | [ ] |
| Wheel resume / cap | A3.22, A3.23 | p6–p7 Max Win Wheel; p3 5000× | [ ] |
| Gamble win / lose | A3.24, A3.25 | p6 Bonus Win Gamble | [ ] |

**Product ready** when every row above is signed. Then, and only then, start Milestone B (production art **p9**, live backend) in [TODO_LIST.md](./TODO_LIST.md).
