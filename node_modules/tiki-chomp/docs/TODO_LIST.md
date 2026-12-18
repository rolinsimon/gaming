# Tiki Chomp — Project TODO

Source of truth: [Tiki-CHOMP_GDD_2026-09-15.pdf](./Tiki-CHOMP_GDD_2026-09-15.pdf).

This list is the front-to-back build plan. Tick items when they are **playable and GDD-correct from a KMS fixture**, not when a stub or leftover Pack Luck hook exists.

**Milestone A (now): a fully-featured KMS product.** Every GDD feature is reachable from the debug KMS tab. The state machine plays the whole wager. Presentation is whitebox 3D (placeholder meshes + adapter tweens). No live backend required.

**Milestone B (later): production art, then live RGS.** Swap whitebox for real models. Point parsers at the real server. KMS stays as the debug harness.

---

## How we build

1. **KMS is the product.** Author fixtures first; the state machine and adapter consume those Kumu objects. A feature is not done until a KMS mock drives it end to end.
2. **Kumu first.** Represent fixture (and later server) results as Kumu data/schema. If a type is reusable across games, add it in Kumu. Write Chomp-only types only when the concept cannot be expressed generically.
3. **Math is in the fixture.** The client does not invent chilli totals, trail steps, or FS awards. It plays what the parsed Kumu wager already contains.
4. **Animation is one door.** Kumu states make general adapter calls. [`Chomp3DAnimationAdapter`](../../3d/src/components/chomp-3d-animation-adapter.ts) is the only presentation implementation. Each public override delegates to a **protected, isolated** function. Do not call Babylon/GSAP from states. Whitebox placeholders are enough for Milestone A.
5. **Backend last.** When RGS arrives, parsers must emit the **same** Kumu objects the fixtures already use. Do not block the state machine on a server.

### Ownership

| Kind of thing | Where it lives |
|---------------|----------------|
| Spin / win / wager / feature snapshot types | Kumu (`src/services/comms/data`, `schema`) |
| Reusable overlay types (wheel, gamble, collect meter) | Kumu |
| Adapter *call* + payload interfaces | Kumu (`animation-adapter-interfaces.ts`) |
| Adapter *implementation* | `Chomp3DAnimationAdapter` protected methods |
| Symbol IDs, 9-line map, station index `2`, buy recipes, CHOMP-clear-all rule | Game (`@game`) |
| Whitebox / totem / jungle meshes | `@3d` |

---

## 0. Foundation (already in)

- [x] Aloha monorepo boot: `CoreSetup` + `ChompSetup` + `Chomp3DSetup` + `HacksawSetup`
- [x] 3×3 standard reels (`chomp-reels-props.ts`)
- [x] 5-stop BoosterBelt, vertical on the right, spinning down, window size 5
- [x] Activation station position hardcoded: BoosterBelt reel `0`, symbol index `2`
- [x] Kumu state graph (idle → spin → wins → cascade → FS / max-win / ceremony)
- [x] KMS protocol wrap + debug tab (`KMS=1` via game `vite.config.ts`)
- [x] One KMS fixture: `base-line-win` (Queen middle line + cascade)
- [x] Whitebox 3×3 + belt symbols (`WhiteboxSymbolGrid`, proto catalog)
- [x] `Chomp3DAnimationAdapter` registered; HIGHLIGHT / CASCADE_OUT / REMOVE / CASCADE_IN on whitebox symbols
- [x] Hacksaw init/wager parsers + KMS skip (`isKmsRawResponseData`)
- [x] Symbol ID catalog (royals, fruit, scatter, chilli, apple, royal-remove, black hole, blank)
- [x] Idle resets reel-strip `allowAll()` and requests `sceneClearMultipliers` / `sceneClearRoyals`

---

## 1. Data and schema (Kumu unless noted)

Do this before wiring features. Fixtures and states are useless if the types cannot hold the result.

### Reuse as-is

- [ ] **Line wins** → `KumuLinesWin` / raw `'lines'` + `lineIndex`. Stop treating Chomp as ways. Hacksaw `hsParseWins` still emits `KumuWaysWin` only.
- [ ] **Cascade / respin spin** → `KumuCascade` (raw `'cascade'`). Use `KumuReSpin` only if math literally emits `'reSpin'`.
- [ ] **Scatter award** → `KumuFreeSpinWin` + `KumuFreeSpinsData` (`total`, `awarded`, `played`, `remaining`)
- [ ] **Retrigger / extra spins** → `KumuFreeSpinRetrigger` when the fixture awards extra FS as a retrigger (golden apple can map here if the packet is “+N FS”)
- [ ] **On-grid symbol removal** → `KumuSymbolRemovalWin` / `KumuSymbolRemovalTransform` / `KumuRemoveData`
- [ ] **Buy entry** → `KumuBuyBonus` + `KumuAction.buy` + existing `BuyBonusFeature`
- [ ] **Cap hit** → `KumuMaxWin` (cap reached). **Do not** reuse this for the prize wheel.
- [ ] **Belt reel** → `KumuReelType.BoosterBeltReel` + `KumuReelData`
- [ ] **Adapter payloads** → existing `KumuAnimAdapter*` interfaces (stations, royals, multipliers, FS meter, ceremony)

### Add in Kumu (game-agnostic)

These are missing or dropped today (`KmsRawSpinData.features` is never copied onto `KumuSpin`).

- [ ] **`KumuWagerFeatureState`** on each spin: snapshot the fixture already computed  
  `{ globalMultiplier: { previous, delta, current, applyTo: 'nextDropTotal' }, removedSymbols: string[], activations: KumuActivationData[] }`
- [ ] **`KumuGlobalMultiplierData`** — trail state. **Do not** reuse `KumuMultiplierWin` (that is a per-symbol fruit multiplier).
- [ ] **`KumuActivationData`** — explicit “this belt slot fired”  
  `{ symbol, position, mode: 'station' | 'allVisible', effects: [...] }`  
  Needed because today’s `isWin` is “station cell is in a line-win position”, which belt power-ups never are.
- [ ] **`KumuCascadeData` on the spin** (interface already exists, unused) + `clearMode: 'winning' | 'allVisible'` so CHOMP can clear the whole 3×3 without a Chomp-only win class.
- [ ] **`KumuCollectMeterData`** — scatter progress across respins *before* FS starts `{ symbol, collected, required, awarded? }`
- [ ] **`KumuWheelData` / `KumuWheelWin`** — studio overlay wheel `{ sectorCount, resultIndex, prizeMultiplier, prizes[] }`. Universal, not Chomp-themed.
- [ ] **`KumuGambleData`** + a Kumu request action (today: `init | wager | buy | finish | *Scenario`)  
  `{ choice: 'collect' | 'gamble', outcome?: 'win' | 'lose', multiplier: 2, amountFrom, amountTo }`
- [x] **Parse `features` through** `createCommonKmsResponseParsers` onto `KumuSpin` so KMS and live parsers share one path.
- [ ] Optional **`KumuActivationStationConfig`** on init (`reelType`, `reelIndex`, `symbolIndex`) so station `2` is data, not a magic constant.

### Chomp-only (keep out of Kumu types)

- [ ] Symbol IDs: `A K Q`, fruit `1 2 4 5`, `S`, `CH5 CH10 CH25`, `GA`, `RA RK RQ`, `BH`, `BL`, wheel symbol (add to catalog)
- [ ] Nine-line geometry
- [ ] CHOMP rule: any line win → `clearMode: 'allVisible'` on the 3×3
- [ ] Trail formula is math: `+1` per paying line + chilli `5/10/25` (client only displays `KumuGlobalMultiplierData`)
- [ ] Black Hole = `activations.mode: 'allVisible'`
- [ ] Golden Apple = activation effect `{ kind: 'freeSpins', amount: 3 }` during FS
- [ ] Four buy recipes (names, start trail, royals already removed, chilli/BH weights)
- [ ] Drop leftover IDs from proto catalog: `J`, `3`, `6`, `R` (Pack Luck / Tikitopia)

---

## 2. KMS fixture contract (Kumu mapping)

KMS fixtures **are** the backend for Milestone A. Author `raw` so the common KMS parsers produce these Kumu objects. When a live server arrives (Milestone B), its parsers must emit the same shapes — the state machine does not change.

### Fixture / future server packet → Kumu

| Fixture presents | Represent in Kumu as | Notes |
|-----------------|----------------------|--------|
| New paid spin | `KumuSpin` (`type: 'spin'`) | First drop of a wager or buy. |
| Free drop after CHOMP | `KumuCascade` (`type: 'cascade'`) + `clearMode: 'allVisible'` on the *previous* spin | GDD: any win consumes the whole 3×3. |
| 9-line evaluation | `KumuLinesWin[]` (`lineIndex` 0–8, `positions`, `payout`) | Current displayed trail multiplies the **drop total**, not each line. Put the applied trail on `wager.financial` / spin payout; put the *next* trail on `features.globalMultiplier`. |
| Trail after this drop | `KumuGlobalMultiplierData` | `previous` used to pay this drop; `delta` / `current` are for the next drop. Reset `current = 1` on a new base wager. |
| Chilli in station during a win | `KumuActivationData` on the station + trail `delta` already includes +5/+10/+25 | Client does not add chilli itself. |
| Royal-remove in station during a win | `KumuSymbolRemovalWin` + `features.removedSymbols` | Persist for the rest of the wager / FS. Idle / new wager clears. |
| Black Hole in station during a win | one `KumuActivationData` `{ mode: 'allVisible' }` + linked activations for every visible belt power-up | Chilli stack, apples, royal-removes all appear as linked effects. |
| Golden Apple consumed on a winning FS drop | `KumuFreeSpinRetrigger` **or** activation `{ kind: 'freeSpins', amount: 3 }` | Prefer activation if it is “consumed on win”, not a scatter. |
| 3+ scatters in view | `KumuCollectMeterData` each drop; `KumuFreeSpinWin` only when the board goes quiet | GDD: chomp, add FS to the Free Spins Meter, respin; start bonus only when no further wins/FS. |
| FS awarded | `KumuFreeSpinsData.awarded = 3 * scatterCount` (9–27) | Table is math. |
| Carry trail + removed royals into FS | same `KumuWagerFeatureState` on the triggering cascade **and** every `KumuFreeSpin` | Do not invent a second “carryOver” win. |
| Buy bonus start | `KumuBuyBonus` + feature snapshot (start trail, `removedSymbols`) | Variant id = `BuyBonusFeature.bonusGameId`. |
| Bonus hunt | `KumuAction.wager` with hunt flag **or** `KumuBonusHuntData` if hunt is a real mode | 3× bet, 5× chance of 3+ scatters — math. |
| Max-win wheel symbol in station + chomp | `KumuWheelWin` then resume the wager | `KumuMaxWin` only if the wheel (or drop) hits 5000×. |
| Bonus-end collect / gamble | new `KumuAction` + `KumuGambleData` | 50/50 double or zero. Math TBD. |
| Cap 5000× | `KumuMaxWin` + stop the wager | Game-info today still says 15000× — fix when math lands. |

### KMS contract (Milestone A)

- [ ] Every row in [§8 KMS fixtures](#8-kms-fixtures-the-stand-in-server) exists and validates reel geometry + known IDs
- [ ] Fixture `raw` matches the Kumu types above so a later live parser swap does not change states or the adapter
- [ ] Selecting a mock in the KMS debug tab plays that feature through the full state graph (whitebox presentation)

---

## 3. Core loop (GDD order)

GDD spin order: drop → assess → pay (lines × **current** trail) → CHOMP (mouth closes) → increment trail from lines + belt → belt cascades into vacated station (mouth still closed) → mouth opens → respin.

- [x] Drop / stop 3×3 + belt
- [x] Highlight paying line positions (whitebox scale pulse)
- [x] Evaluate / present **9 lines**, not ways. Document and render the 9-line map from the mock comments
- [x] Pay the **drop total** using `features.globalMultiplier.previous` (starts at 1× each new base wager)
- [x] **CHOMP clears the entire 3×3**, not only winning cells (`clearMode: 'allVisible'`)
- [x] Mouth-close / mouth-open is an adapter call, not a reel-only scale
- [x] After CHOMP: increment trail (data already on the spin) then belt cascade into the vacated station
- [ ] Respin from the next `KumuCascade` in `wager.spins`
- [ ] New base wager resets trail to 1× and re-allows royals (Idle already calls the clear hooks; make the data match)
- [ ] Win ceremony actually plays (today `ChompWinCeremony` is a no-op and `isBigWin()` is hardcoded `false`)

---

## 4. BoosterBelt power-ups

Belt never pays lines. A power-up **fires only if a 3×3 win occurred this drop** and the symbol is in the station (or collected by Black Hole).

- [x] Belt symbols exist in catalog / reel strip: `CH5`, `CH10`, `CH25`, `GA`, `RA`, `RK`, `RQ`, `BH`, `BL`
- [x] Station index `2` passed into `SHOW_WINS` as `bonusSymbolPositions`
- [x] `animateActivationStations` consumes `KumuActivationData` (not “station is a line position”)
- [x] **Chilli** in station on a win → trail `delta` includes +5 / +10 / +25; station symbol then leaves; belt cascades
- [ ] **Royal remove** `RA`/`RK`/`RQ` → `removedSymbols` + reel-strip `disallow` for the rest of the wager / FS
- [ ] **Black Hole** → activate every visible belt power-up (chillis stack, apples add FS, royal-removes apply)
- [ ] **Golden Apple** → FS only; +3 to FS meter when consumed on a win
- [ ] **Blank** → no effect
- [ ] **Max-win wheel symbol** added to catalog + belt strip; triggers overlay (see §7)
- [x] Vacated station cascades in with the 3×3 after the eat (jaw already open)
- [ ] Belt also spins in on each new wager (GDD anticipation)

---

## 5. Global multiplier trail

- [x] Kumu states call `sceneShowMultipliers` / `sceneApplyMultipliers` / `sceneClearMultipliers` from **trail data**, not `KumuMultiplierWin`
- [x] Adapter draws the Multiplier Trail: headdress `Nx` text, fly on drop 2+
- [x] Trail applies to the **next** drop’s total outcome, not to individual lines on the current drop
- [x] Reset to 1× on every new base wager
- [ ] Persist through FS (including carry-in from the triggering base drop)
- [ ] Buy variants can start at 5× via the feature snapshot, not client math

---

## 6. Free spins

Award table (math): 3 scatters → 9 FS … 9 scatters → 27 FS (`3 × count`).

- [x] Generic FS state path (award → intro → FS spins → extra → end)
- [x] Scatter symbol `S` on the 3×3
- [ ] **Do not skip `SHOW_WINS` on first award.** GDD: if a line win *and* scatters, CHOMP, add FS to the Free Spins Meter, respin; start bonus only when the board is quiet
- [ ] Free Spins Meter (`freeSpinsShowMeter` + `KumuCollectMeterData`) — collected scatter count before and during FS
- [ ] Award / intro / extra / exit all go through the adapter (whitebox placeholder is enough; no HTML popup as the source of truth)
- [ ] Whitebox “night” swap on FS intro and back on FS exit (tint / ground colour). Production night set is Milestone B.
- [ ] Trail + royal removal **held** for the whole bonus
- [ ] Golden Apple extra spins during FS
- [ ] Retrigger-in-bonus uses the same collect → chomp → meter path
- [ ] After FS total is known → Bonus Win Gamble (see §7) → then Idle

---

## 7. Studio overlays and extra modes

### Max-win wheel (studio-wide, not themed)

10 sectors: `5000, 1000, 500, 250, 200, 100, 50, 25, 10, 5` × bet. Cash prize, not a trail multiplier.

- [ ] Wheel symbol on the belt
- [ ] On CHOMP, if wheel is in the station: pause the wager, play overlay, celebrate, resume
- [ ] If 5000× lands: stop the wager, show max-win achieved
- [ ] `ShowMaxWinState` stays “cap hit”. Wheel is `KumuWheelWin` + a new adapter method (see §9)
- [ ] Fix published max exposure to **5000×**

### Bonus Win Gamble (after FS)

- [ ] Collect → award FS total, return to base
- [ ] Gamble → 50/50 red/green wheel; win doubles total, lose → 0 (math TBD)
- [ ] Then return to base. Needs `KumuGambleData` + a request action

### Bonus hunt

- [ ] 3× base bet, 5× chance of 3+ scatters
- [ ] UI + comms flag; no Chomp-specific schema if it is just a weighted `wager`

### Buy bonus (replace Pack Luck)

| GDD name | Start | Notes |
|----------|--------|--------|
| Big ’UM Eat | 9 FS, trail 1×, royals in play | Natural 3-scatter equivalent |
| Fruit Smoothy | 9 FS, royals already removed | Buy only |
| Extra Spicy | 9 FS, trail 5×, more chilli | Buy only |
| Inferno | 18 FS, trail 5×, more high chilli + Black Hole | Buy only |

- [ ] Replace `Pack Luck` / `fs` / `fs_2` / `fs_3` in `chomp-setup.ts` and game-info
- [ ] First buy spin carries `KumuWagerFeatureState` for start trail / `removedSymbols`
- [ ] Fourth SKU (Inferno) — currently missing entirely

---

## 8. KMS fixtures (the stand-in server)

Library: `game/src/debug/kms/chomp-kms-mocks.ts`. Keep geometry validation (1×5 belt, 3×3, known IDs, win positions match symbols).

- [x] `base-line-win` — one middle Queen line + cascade
- [ ] Remaining eight lines (at least one fixture covering a non-middle line)
- [ ] Multi-line win (trail `delta` = line count)
- [x] Chilli +5 / +10 / +25 in station on a win
- [x] Royal remove A / K / Q, persist on the following cascade
- [ ] Black Hole collecting mixed visible power-ups
- [ ] Blank in station on a win (no belt effect)
- [ ] Scatter collect across two CHOMP respins, then FS award (9 / 12 / … / 27)
- [ ] Line win + scatters on the same drop (chomp → meter → respin, no FS intro yet)
- [ ] FS with trail + royal-remove carry-in
- [ ] Golden Apple +3 during FS
- [ ] Each buy variant start snapshot
- [ ] Bonus hunt wager
- [ ] Max-win wheel hit (mid prize) then resume
- [ ] Max-win wheel 5000× then stop
- [ ] Bonus gamble win / lose
- [ ] Dead spin (no win, belt does not fire)

---

## 9. Animation adapter

**Rule:** Kumu state → public adapter method → `protected` implementation in `Chomp3DAnimationAdapter`. No presentation code in states.

### Public API — implement / override

| Method | Status | Protected delegate (target) | Driven by |
|--------|--------|-----------------------------|-----------|
| `symbolExecuteBehaviour(HIGHLIGHT)` | [x] whitebox pulse | `highlightSymbol` | Line positions |
| `symbolExecuteBehaviour(CASCADE_OUT / REMOVE)` | [x] whitebox scale-out | `cascadeOutSymbol` | CHOMP / tumble |
| `symbolExecuteBehaviour(CASCADE_IN)` | [x] whitebox scale-in | `animateCascadeInByUid` | Next drop |
| other behaviours | [ ] log only | per-behaviour protected fn | as needed |
| `animateActivationStations` | [x] jaw + eat | `playActivationStation` + `playTotemChomp` | `KumuActivationData` |
| `sceneShowMultipliers` | [x] headdress | `playMultiplierTrailAdvance` | `KumuGlobalMultiplierData` |
| `sceneApplyMultipliers` | [x] fly `Nx` | `playMultiplierTrailApply` | same |
| `sceneClearMultipliers` | [x] reset `1x` | `resetMultiplierTrail` | Idle / new wager |
| `sceneRemoveRoyals` | [ ] TODO log | `playRoyalRemoval` | `removedSymbols` |
| `sceneClearRoyals` | [ ] TODO log | `resetRoyalRemoval` | Idle / new wager |
| `freeSpinsShowMeter` | [x] whitebox garland | `playFreeSpinsMeter` | `KumuCollectMeterData` |
| `freeSpinsAward` | [ ] HTML popup | `playFreeSpinsAward` | `KumuFreeSpinsData` |
| `freeSpinsIntro` | [ ] stub | `playFreeSpinsIntro` + night scene | FS start |
| `freeSpinsExtra` | [ ] stub | `playFreeSpinsExtra` | apple / retrigger |
| `freeSpinsEnd` | [ ] HTML popup | `playFreeSpinsEnd` | FS total |
| `freeSpinsExit` | [ ] stub | `playFreeSpinsExit` + day scene | back to base |
| `sceneShowGameIntro` / `sceneSkipGameIntro` | [ ] stub | `playGameIntro` / `skipGameIntro` | first load |
| `showAnticipation` | [x] reel outline | `playReelAnticipation` | near-FS / chilli / wheel |
| `winValueShow` / `winValueUpdate` | [x] mouth text | `playWinValue` | drop pay |
| `winCeremonyShow` / `winCeremonyUpdate` | [ ] stub | `playWinCeremony` | big win |
| `showMaxWin` | [ ] stub | `playMaxWinCap` | `KumuMaxWin` |
| `sceneBeforeTransformation` / `sceneAfterTransformation` | [ ] stub | only if a transform feature needs it | — |

### New public adapter methods (add on the Kumu abstract, implement here)

Only if Kumu has no hook. Keep them generic.

- [ ] `showWheel(data: KumuWheelData)` → `playMaxWinWheel` — studio overlay.
- [ ] `showGamble(data: KumuGambleData)` → `playBonusGamble` — collect vs red/green.

### Whitebox presentation beats (Milestone A — required)

Placeholder meshes and tweens. Each is a protected function so production art can replace the body later without touching states.

- [x] `playTotemChomp` — from `animateActivationStations`; whitebox mouth close / hold / open (box or proto jaw is fine)
- [x] `playMultiplierTrailAdvance` / `playMultiplierTrailApply` / `resetMultiplierTrail` — proto headdress `Nx`
- [x] `playFreeSpinsMeter` — proto meter tokens (9-circle garland, red → green)
- [x] `playActivationStation` — proto consume for chilli / apple / royal-remove / black hole / wheel
- [ ] `playMaxWinWheel` / `playBonusGamble` — proto overlay wheels
- [ ] Whitebox day / night tint on FS intro / exit
- [ ] Belt spin-in anticipation (proto)

### Production presentation (Milestone B — after KMS product)

- [ ] Forced-perspective totem; touch roam (`camera-creator.ts` is debug-only `attachControl` today)
- [ ] Shape-key Big ’Um CHOMP; fruit scared / happy
- [ ] Real Multiplier Trail, Free Spins Meter, belt, jungle waterfall, UV night set
- [ ] Production wheel / gamble art

Do **not** implement `animatePackLuck` / `animateCardLuck` for this game.

---

## 10. 3D scene

### Whitebox (Milestone A)

- [x] Babylon engine / scene / camera / proto light
- [x] Whitebox ground + symbol boxes with ID faces
- [x] Proto totem / jaw (enough to see CHOMP)
- [x] Proto Multiplier Trail headdress `Nx` and Free Spins Meter tokens
- [x] Proto belt that can cascade the station
- [ ] Proto wheel + gamble overlays
- [ ] Day / night colour swap

### Production art (Milestone B)

- [ ] Replace whitebox symbols with animated fruit / royal / scatter meshes
- [ ] Big ’Um totem (array = mouth), shape-key CHOMP
- [ ] Multiplier Trail, Free Spins Meter, physical BoosterBelt
- [ ] Jungle waterfall base set and night / psychedelic FS set
- [ ] Production camera: forced perspective + touch roam
- [ ] Theme-agnostic max-win wheel and red/green gamble art

---

## 11. KMS product UI and config

Needed so every feature is selectable and completable without a backend.

- [x] `KmsDelegatingProtocol` + Chomp mock registration in `registerDebug()`
- [x] SuperTurbo FeatureBuy flags (wrong SKUs)
- [ ] Buy-bonus UI copy = GDD names; four SKUs driven by KMS buy fixtures
- [ ] Bonus hunt selectable as a KMS wager (debug or placeholder control)
- [ ] Collect / Gamble after FS, resolved from the fixture (`KumuGambleData`)
- [ ] Debug-side game info: 3×3, 9 lines, 5000×, four buys (leave published `gameinfoconfig.json` until live math)

---

## 12. Build order

### Milestone A — fully-featured KMS product

Whitebox 3D only. Each step is done when a KMS mock plays through the state machine.

1. **Kumu schema + KMS parse** — `KumuWagerFeatureState`, activations, cascade `clearMode`, `features` copied onto `KumuSpin`.
2. **Fixture library** — every row in §8, including dead spin, all belt effects, FS collect, buys, hunt, wheel, gamble.
3. **CHOMP loop** — 9 lines, `clearMode: 'allVisible'`, whitebox mouth + belt cascade, respin from the next `KumuCascade`.
4. **Trail** — states call multiplier adapter hooks from the feature snapshot; Idle resets.
5. **Belt activations** — chilli, royal-remove, blank, black hole, apple; station fire from `KumuActivationData`.
6. **FS collect meter** — chomp → meter → respin; start bonus only when the board is quiet; carry-in snapshot; whitebox night tint.
7. **Buys + hunt** — replace Pack Luck; start snapshots on the first buy spin.
8. **Wheel + gamble** — `KumuWheelWin` / `KumuGambleData`; proto overlays; resume or stop as the fixture says.
9. **State-graph gaps** — first-award must still run `SHOW_WINS`; ceremony / max-win / gamble paths completable from KMS.

**Milestone A exit:** every GDD feature can be selected in the KMS tab and plays to Idle on whitebox. No live RGS.

### Milestone B — after the KMS product

10. **Production art and audio** — replace whitebox meshes; roam camera; stingers.
11. **Live server** — Hacksaw / RGS parsers emit the same Kumu objects as §2. Keep `!isKmsRawResponseData` on the vendor wager parser. Align symbol ID spaces. Fix published game-info (5000×, 9 lines, four buys). KMS remains the debug harness.

---

## 13. Live backend (Milestone B only)

Do not start this until Milestone A is signed off.

- [ ] Hacksaw (or native) wager parser → `KumuLinesWin`, not ways
- [ ] Map belt cells and station into `KumuActivationData` (do not infer `isWin` from line positions)
- [ ] Map trail / removed royals / collect meter from server fields onto `KumuWagerFeatureState`
- [ ] Wheel and gamble parsers → `KumuWheelWin` / `KumuGambleData`
- [ ] Keep `!isKmsRawResponseData(response)` on the vendor wager parser so KMS stays on common Kumu parsers
- [ ] One ID space: today proto/KMS `'1'` = passionfruit and Hacksaw `'1'` = Queen. Align when math IDs land (`chomp-hs-symbol-map.ts`)
- [ ] Init: paytable, coin values, buy-bonus catalog, max exposure 5000×, 9 lines (not 3125 ways)
- [ ] Brazilian-market copy / i18n. Strip leftover Tikitopia FS strings
- [ ] Production audio pass

---

## Quick status

| Pillar | Now | Milestone |
|--------|-----|-----------|
| 3×3 + 5-stop belt + KMS harness | In | A |
| 9-line pays, CHOMP-all, trail, belt power-ups | Not playable | A |
| FS collect-then-start, four buys, hunt | Generic / wrong product | A |
| Wheel, gamble | Missing | A |
| State machine covers all GDD features from KMS | No | A |
| 3D whitebox feature hooks (not just symbol tweens) | Logs only | A |
| Production art / roam / audio | Not started | B |
| Live backend | None | B |
