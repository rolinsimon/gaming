# KMS Developer Guide

KMS is a compile-time mock comms layer. The framework defaults `__KMS__` to `false`. Override it in the game Vite config when you need mocks. Selected fixtures (`KmsRawResponseData`) are then returned by `KmsDelegatingProtocol` instead of the real wager API.

Wager mocks are the supported path. Init still uses the real provider unless an init mock is selected **and** the protocol wrap is in place before `connect()`. Current game libraries (including Tiki Chomp) register `KumuAction.wager` only.

---

## Enable it

Set `__KMS__` on the **game** Vite config. The framework default is always `false`; games must override it.

[`config/vite.base.ts`](../config/vite.base.ts) ships:

```ts
__KMS__: JSON.stringify(false)
```

After `makeAlohaViteConfig()`, override `define.__KMS__` in `game/vite.config.ts`:

```ts
export default async (configEnv: any) => {
  const { default: makeAlohaViteConfig } = await import(
    '../kumu/config/vite.base'
  );

  const config = makeAlohaViteConfig(configRoot);
  const resolved = typeof config === 'function' ? config(configEnv) : config;

  return {
    ...resolved,
    define: {
      ...resolved.define,
      __KMS__: JSON.stringify(
        process.env.KMS === '1' || process.env.KMS === 'true'
      ),
    },
  };
};
```

Use any game-owned expression in that `define.__KMS__` slot (env var, `configEnv.mode === 'development'`, a hard `true` for a KMS-only prototype). Restart Vite after changing it — `__KMS__` is compile-time.

| Requirement | Why |
|-------------|-----|
| `__KMS__` true in the game Vite `define` | Compile-time flag. The base config leaves it `false` until the game overrides it. |
| `__DEBUG__` or `__STAGING__` | Debug tool, protocol wrap, and the Hacksaw adapter are gated on this. Production builds that leave `__KMS__` false tree-shake the adapter and game mock import. |

Scripts that set the env var the game override above reads:

| Script | Where |
|--------|--------|
| `bun run start:kms` | game `package.json` (`NODE_ENV=development PROVIDER=hacksaw KMS=1 bun vite`) |
| `aloha:hot` | also sets `KMS=1` |

---

## Wire a game

Do this in the game setup class. Reference: `game/src/setup/chomp-setup.ts`.

`Core.init()` ([`src/core.ts`](../src/core.ts)) calls `connect()` **before** `registerDebug()`. The first `init` request still hits the real protocol unless an init mock is already restored **and** the wrap happens earlier than `registerDebug()`.

### 1. Wrap comms in `registerDebug()`

```ts
if (__KMS__) {
  const comms = registry.getService(CommsService);
  comms.setProtocol(new KmsDelegatingProtocol(comms.getProtocol()));
}
```

### 2. Register the mock library (dynamic import)

Put this in the same game setup `registerDebug()` as the protocol wrap — `game/src/setup/<game>-setup.ts`. Chomp: `game/src/setup/chomp-setup.ts`. The library module itself lives at `game/src/debug/kms/<game>-kms-mocks.ts`. Chomp fixtures are one file each under `game/src/debug/kms/fixtures/`; shared types and validation live in `kms-fixture.ts`.

`registerDebug()` only runs when `__DEBUG__` or `__STAGING__`. Keep the import dynamic so the fixture module is dropped from production bundles.

```ts
public registerDebug(): void {
  if (!(__DEBUG__ || __STAGING__)) {
    return;
  }

  if (__KMS__) {
    const comms = registry.getService(CommsService);
    comms.setProtocol(new KmsDelegatingProtocol(comms.getProtocol()));
  }

  void import('@game/debug/kms/chomp-kms-mocks')
    .then(({ chompKmsMockLibrary }) => {
      registry.getService(DebugToolService).registerKmsMocks(chompKmsMockLibrary);
    })
    .catch((error: unknown) => {
      console.error('[KMS] Failed to register mocks', error);
    });
}
```

### 3. Keep provider parsers; skip KMS raw on the wager parser

In `registerComms()`, still add the provider init/wager parsers. The wager parser must reject KMS fixtures so the common KMS parsers own that data.

```ts
public validate(data, response, kumuData) {
  return super.validate(data, response, kumuData) && !isKmsRawResponseData(response);
}
```

Reference: `game/src/comms/parser/hacksaw/chomp-hs-casino-wager-response-parser.ts`.

### 4. Author `IKmsMockLibrary` under `game/src/debug/kms/`

Export one library (`version`, optional `gameId` / `provider`, `mocks[]`). See [Fixture contract](#fixture-contract).

---

## Fixture contract

Types: [`src/services/comms/protocol/kms/kms-types.ts`](../src/services/comms/protocol/kms/kms-types.ts)
Raw schema: [`src/services/comms/schema/raw/kms/kms-raw-response-schema.ts`](../src/services/comms/schema/raw/kms/kms-raw-response-schema.ts)

### Library

| Field | Type | Notes |
|-------|------|--------|
| `id` | `string` | Unique. Used as the selection key. |
| `label` | `string` | Shown in the debug list. |
| `tags` | `string[]` | AND-filtered in the UI. |
| `actions` | `KumuAction[]` | Must include the request action (`wager`, `init`, …) or the mock will not fire. |
| `raw` | `KmsRawResponseData` | Packet below. |
| `notes` | `string?` | Optional. |

`IKmsMockLibrary`: `{ version, gameId?, provider?, mocks }`.

`isKmsRawResponseData()` is true when the object has string `kind`, `status`, and `message`.

### Raw packet

| Field | Type | Notes |
|-------|------|--------|
| `kind` | `'init' \| 'wager'` | Discriminator. |
| `status` | `string` | Copied onto the parsed response. |
| `message` | `string` | Copied onto the parsed response. |
| `action` | `KumuAction?` | Used by the debug UI when inferring `actions` on save. |
| `wager` | `KmsRawWagerData?` | Required for wager mocks. |
| `initData` | `Record<string, unknown>?` | Init packets only. |
| `features` | `Record<string, unknown>?` | Pass-through. |

`wager`:

| Field | Type | Notes |
|-------|------|--------|
| `financial.totalBet` | `number` | |
| `financial.totalWin` | `number` | |
| `financial.balance.start` / `.end` | `number` | |
| `spins` | `KmsRawSpinData[]` | Raw field name is `spins`. Parsers map this to `wager.spin`. |
| `spinIndex` | `number?` | Defaults to `0`. |

### Spin

`type`: `spin` | `cascade` | `freeSpin` | `reSpin` | `buyBonus`

| Field | Notes |
|-------|--------|
| `reels[]` | `reelType` (`StandardReel` / `BoosterBeltReel`), `reelIndex`, `reelSet`, `stopIndex`, `symbols[]` |
| `wins[]` | Optional. See win types. |
| `removes[]` | `{ symbol, position }` |
| `transforms[]` | `{ symbolFrom, symbolTo, position }` |
| `freeSpins` | `{ total, awarded, played, remaining, index? }` |
| `features` | Copied onto `KumuSpin.features` (`globalMultiplier`, `activations`, `removedSymbols`, `collectMeter`). |
| `cascade` | Copied onto `KumuSpin.cascade` (`positions`, `clearMode`). |

`KumuSymbolPosition`: `{ reelType, reelIndex, symbolIndex, symbolId? }`.

### Win

`type`: `ways` | `lines` | `scatter` | `retrigger` | `special` | `multiplier` | `symbolRemoval` | `maxWin` | `wheel`

| Field | When it matters |
|-------|------------------|
| `direction` | Defaults to `NONE`. Use `LEFT_TO_RIGHT` / `RIGHT_TO_LEFT` for lines. |
| `symbol` | Winning symbol id. |
| `positions` | Must match the symbols on `reels` if `symbolId` is set. |
| `ofAKind` | Defaults to `positions.length`. |
| `payout` | `{ multiplier, rawPay, amount, groupCount }`. Defaults to zeros. |
| `lineIndex` | `lines` wins. |
| `ways` | `ways` wins. |
| `bonusGameId` / `bonusGameName` / `freeSpinsAwarded` | `scatter` / `retrigger`. |
| `linkedWins` | Nested wins, parsed recursively. |
| `wheel` | `wheel` wins → `KumuWheelWin.wheel`. |

### Example (Chomp `base-line-win`)

Fixtures are written as full packets in `game/src/debug/kms/fixtures/<id>.ts`. Example (`base-line-win`):

```ts
{
  kind: 'wager',
  status: 'ok',
  message: 'Base Queen middle line win',
  action: 'wager',
  wager: {
    financial: {
      totalBet: 1,
      totalWin: 20,
      balance: { start: 500000, end: 499920 },
    },
    spinIndex: 0,
    spins: [
      {
        type: 'spin',
        reels: [
          {
            reelType: 'BoosterBeltReel',
            reelIndex: 0,
            reelSet: 'default',
            stopIndex: 0,
            symbols: ['5', '6', '5', 'K', '6'],
          },
          {
            reelType: 'StandardReel',
            reelIndex: 0,
            reelSet: 'default',
            stopIndex: 0,
            symbols: ['K', 'Q', 'A'],
          },
          {
            reelType: 'StandardReel',
            reelIndex: 1,
            reelSet: 'default',
            stopIndex: 1,
            symbols: ['A', 'Q', 'K'],
          },
          {
            reelType: 'StandardReel',
            reelIndex: 2,
            reelSet: 'default',
            stopIndex: 2,
            symbols: ['K', 'Q', 'A'],
          },
        ],
        wins: [
          {
            type: 'lines',
            direction: 'LEFT_TO_RIGHT',
            symbol: 'Q',
            lineIndex: 0,
            ofAKind: 3,
            positions: [
              { reelType: 'StandardReel', reelIndex: 0, symbolIndex: 1, symbolId: 'Q' },
              { reelType: 'StandardReel', reelIndex: 1, symbolIndex: 1, symbolId: 'Q' },
              { reelType: 'StandardReel', reelIndex: 2, symbolIndex: 1, symbolId: 'Q' },
            ],
            payout: { multiplier: 1, rawPay: 20, amount: 20, groupCount: 1 },
          },
        ],
        freeSpins: { total: 0, played: 0, awarded: 0, remaining: 0 },
      },
      {
        type: 'cascade',
        reels: [
          /* BoosterBelt unchanged; standard reels drop the Qs and refill from the top */
        ],
        wins: [],
        freeSpins: { total: 0, played: 0, awarded: 0, remaining: 0 },
      },
    ],
  },
}
```

Authoring rules worth copying from Chomp:

- Reel geometry is fixed per game (Chomp: 1 BoosterBelt × 5 symbols, 3 Standard reels × 3 symbols).
- Every symbol id must exist in the game symbol map.
- If a win `position.symbolId` is set, it must equal `reels[reelIndex].symbols[symbolIndex]`.
- Until CHOMP-all is wired, cascade only the winning cells. Drop 2 is the window after a down-tumble, not a full 3×3 replace. Survivors stay and fall; new symbols enter at the top.

---

## Runtime path

Source: [`src/services/comms/protocol/kms-protocol.ts`](../src/services/comms/protocol/kms-protocol.ts)

1. Select a mock in the KMS debug tab, or restore one from `localStorage`.
2. The game sends `KumuAction.wager`.
3. `KmsDelegatingProtocol.send()` checks `DebugToolService.hasActiveKmsMockForAction(action)`.
   - Match → `KMSProtocol` (50ms delay).
   - No match → fallback provider protocol (Hacksaw, etc.).
4. `KMSProtocol` runs `createCommonKmsResponseParsers()` **then** the game response parsers.
5. If a mock was selected for that action but `getNextKmsMockForAction` returns nothing → `CommsError` with code `KMS_NO_MOCK`.

---

## Debug UI and service API

Open the debug tool with **D** (`__DEBUG__` or `__STAGING__`). The KMS tab is mounted first.

UI: [`src/components/debug-tool/content/kms-debug-content.ts`](../src/components/debug-tool/content/kms-debug-content.ts)

| Control | What it does |
|---------|----------------|
| **KMS Tags** | AND-filter the mock list. |
| **Mocks** | Click to select. Loads the editor and calls `setActiveKmsMock(id, sticky)`. |
| **Sticky selection** | Default on. Sticky keeps the mock for every matching request. Off = one-shot: cleared after `getNextKmsMockForAction`. |
| **Clear** | `clearActiveKmsMock()`. |
| **Load Current Raw** | Copies `CommsService.gameSession().current()` into the editor. Does not register until you save. |
| **Save Local Mock** | JSON must parse and pass `isKmsRawResponseData()`. `id` and `label` required. `actions` come from `raw.action`, or `[wager]`. Persists via `registerKmsMock(mock, true)`. |
| **Copy Export** | Clipboard: `export const <sanitizedId> = { ...mock };` |

Service: [`src/services/debug-tool/debug-tool-service.ts`](../src/services/debug-tool/debug-tool-service.ts)

| Method | Behavior |
|--------|----------|
| `registerKmsMocks(library)` | In-memory only. Emits `kmsMocksRegistered`. |
| `registerKmsMock(mock, persist?)` | `persist: true` writes `kms-local-mocks`. |
| `getKmsMocks()` / `getKmsMock(id)` / `getKmsTags()` | List, lookup, unique tags. |
| `setActiveKmsMock(id, sticky = true, action?)` | Persists `kms-active-selection`. Optional `action` further filters. |
| `clearActiveKmsMock()` | Clears memory and `kms-active-selection`. |
| `getActiveKmsSelection()` / `getActiveKmsMock()` | Current selection. |
| `hasActiveKmsMockForAction(action)` | Peek. Used by `KmsDelegatingProtocol`. |
| `getNextKmsMockForAction(action)` | Consumes a non-sticky selection after return. |
| `saveKmsMockFromCurrentRecord(...)` | Builds a mock from the current comms record and persists it. |
| `createKmsMockExport(id)` | `{ name, mock }` for the Copy Export button. |

`localStorage` keys: `kms-local-mocks` (JSON array of mocks), `kms-active-selection` (`{ mockId, sticky, action? }`). Both are loaded in the service constructor.

A mock fires only when the selection exists, the mock exists, `mock.actions` includes the request action, and `selection.action` is unset or equal to that action.

---

## Parser pipeline

Source: [`src/services/comms/parser/response/common/kms-response-parsers.ts`](../src/services/comms/parser/response/common/kms-response-parsers.ts)

`KMSProtocol` prepends these seven parsers (all gated on `isKmsRawResponseData`). Game parsers run after.

| Order | Parser | Reads | Writes |
|-------|--------|--------|--------|
| 1 | `KmsStatusResponseParser` | `status`, `message`, `initData`, `wager?`, `gamble?` | Top-level status/message. If `wager` is present, constructs `KumuWagerResponse` and copies `gamble`. |
| 2 | `KmsFinancialResponseParser` | `wager.financial` | `totalBet`, `totalWin`, `balance.start/end` |
| 3 | `KmsSpinResponseParser` | `wager.spins[]`, `spinIndex` | Spin class by `type`; copies `features` and `cascade` onto each `KumuSpin` |
| 4 | `KmsReelResponseParser` | `spins[].reels[]` | `reelType`, `reelIndex`, `reelSet`, `stopIndex`, `symbols` |
| 5 | `KmsWinResponseParser` | `spins[].wins[]` | Win class by `type` (`lines` → `KumuLinesWin`, `wheel` → `KumuWheelWin`) |
| 6 | `KmsMutationResponseParser` | `spins[].removes[]`, `transforms[]` | `KumuSymbolRemovalTransform`, `KumuSymbolRewriteTransform` |
| 7 | `KmsFreeSpinResponseParser` | `spins[].freeSpins` | `{ total, played, awarded, remaining, index }` |

The game wager parser must skip KMS raw (`!isKmsRawResponseData(response)`). Without that skip, the Hacksaw event parser treats `{ kind, status, wager.spins }` as a vendor event packet.

---

## Hacksaw-only behavior

The Hacksaw adapter is not part of Kumu. It is required for the current provider loop.

| Fact | Detail |
|------|--------|
| Load gate | `initKmsAdapter()` in `hacksaw/src/services/events/hs-casino-events-service.ts` dynamic-imports the adapter only when `__KMS__ && (__DEBUG__ \|\| __STAGING__)`. |
| When it arms | A **wager** mock is selected (`hasActiveKmsMockForAction(KumuAction.wager)`). |
| Transport | `HacksawKmsCasinoAdapter` blocks non-GET/HEAD/OPTIONS calls to the Hacksaw API host. |
| Spin intercept | Capture-phase click on `.CircleButton--place-bet`. Emits `onRoundStarted`, then `onWagerAccepted` (`rawResponse: null`) locally. |
| Init | Still the real Hacksaw casino shell / PubSub. Chomp’s library does not register `KumuAction.init`. |

---

## Troubleshooting

| Symptom | Cause | Fix |
|---------|--------|-----|
| Real RGS wager still fires | No mock selected, or `actions` does not include `wager` | Select a wager mock. Check sticky. |
| `KMS_NO_MOCK` | Selection exists but peek failed | `selection.action` mismatch, missing mock id, or `actions` does not include the request. |
| No KMS tab / no wrap | `__KMS__` false, or production mode | Set `define.__KMS__` in `game/vite.config.ts`, or restart Vite with `KMS=1` in `development` or `staging`. |
| Mock works once, then live API | Sticky is off | Non-sticky clears after `getNextKmsMockForAction`. |
| Stale or missing mocks | `localStorage` | Clear `kms-local-mocks` / `kms-active-selection`, or re-select. |
| Hacksaw parser errors on a fixture | Game wager parser does not skip KMS raw | Add `!isKmsRawResponseData(response)` to `validate()`. |
| Init is never mocked | Wrap runs after `connect()`; no init mock registered | Expected today. Init uses the real provider. |
| Adapter / mocks missing from bundle | `__KMS__` false at build | Compile-time flag. Override it in `game/vite.config.ts`; `aloha:build:code:*` does not set `KMS=1`. |

---

## Source map

| Area | Path |
|------|------|
| Vite `__KMS__` (game) | `game/vite.config.ts` |
| Vite `__KMS__` (framework default: `false`) | `config/vite.base.ts` |
| Core boot order | `src/core.ts` |
| Types | `src/services/comms/protocol/kms/kms-types.ts` |
| Raw schema | `src/services/comms/schema/raw/kms/kms-raw-response-schema.ts` |
| Protocol | `src/services/comms/protocol/kms-protocol.ts` |
| Common parsers | `src/services/comms/parser/response/common/kms-response-parsers.ts` |
| Debug service | `src/services/debug-tool/debug-tool-service.ts` |
| Debug UI | `src/components/debug-tool/content/kms-debug-content.ts` |
| Game wrap + registration | `game/src/setup/chomp-setup.ts` |
| Game fixtures | `game/src/debug/kms/chomp-kms-mocks.ts` + `fixtures/` |
| Game parser skip | `game/src/comms/parser/hacksaw/chomp-hs-casino-wager-response-parser.ts` |
| Hacksaw adapter | `hacksaw/src/services/events/hs-kms-casino-adapter.ts` |
| Hacksaw load gate | `hacksaw/src/services/events/hs-casino-events-service.ts` |
