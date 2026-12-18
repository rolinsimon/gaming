# Build Fonts

Font builds differ by game type.

`build-fonts.ts` covers both game types. When `aloha/assets/src/cgi/font/json-font-config.json` is missing, it copies source fonts into `assets/dist/fonts`. When that manifest exists, it generates Babylon JSON fonts instead.

3D runtime code loads those JSON files from `cgi/font`, passes them to Babylon's `CreateText`, and uses the embedded translation metadata for the 3D-only text strings.

## Quick Start

### 2D

From the project root:

```sh
bun aloha/kumu/scripts/build-fonts.ts \
  --fontSrc=aloha/assets/src/font \
  --fontOutDir=aloha/assets/dist/fonts
```

With no `--configFile`, a missing default manifest selects this copy. Source files stay in `aloha/assets/src/font`. The published files are the copies in `aloha/assets/dist/fonts`.

### 3D

From the project root:

```sh
bun aloha/kumu/scripts/build-fonts.ts \
  --configFile=aloha/assets/src/cgi/font/json-font-config.json \
  --fontSrc=aloha/assets/src/font \
  --fontOutDir=aloha/assets/dist/cgi/font
```

The normal asset build runs the same step through:

```sh
bun aloha/hacksaw/scripts/build-assets.ts --only=fonts
```

## 2D Games

A 2D game uses the font files directly. The script copies `.ttf`, `.otf`, `.woff`, and `.woff2` files from:

```text
aloha/assets/src/font
```

to:

```text
aloha/assets/dist/fonts
```

That copy is the whole 2D font step. Passing `--configFile`, or leaving the default CGI manifest in place, selects the JSON font build below.

## 3D Games

`build-fonts.ts` writes Babylon JSON fonts for 3D text.

### Inputs

The build has three inputs:

- `--configFile`: the JSON font manifest. Defaults to `aloha/assets/src/cgi/font/json-font-config.json`.
- `--fontSrc`: directory containing `.ttf`, `.otf`, `.woff`, or `.woff2` source fonts. Defaults to `aloha/assets/src/font`.
- `--fontOutDir`: directory where generated JSON fonts are written. Defaults to `aloha/assets/dist/cgi/font`.

Both `--flag=value` and `--flag value` are supported.

### Manifest Format

The manifest is a single JSON file with a `configs` array:

```json
{
  "translationSrc": "../../i18n",
  "configs": [
    {
      "name": "locale-fonts",
      "outputName": "font-{lang}.json",
      "font": {
        "default": "fallback.ttf",
        "byLanguage": {
          "en-us": "Tenada.ttf",
          "ja-jp": "NotoSans-ja-JP.ttf"
        }
      },
      "targetLanguages": ["en-us", "ja-jp"],
      "targetTranslationKeys": ["total_win", "fs_played"],
      "include": ["0", "1", "2", "3", ".", ",", "x", "X", " "],
      "reverseWinding": false
    }
  ]
}
```

#### `translationSrc`

Optional path to the i18n source directory. It is resolved relative to the manifest file.

For the current asset layout, `../../i18n` points from:

```text
aloha/assets/src/cgi/font/json-font-config.json
```

to:

```text
aloha/assets/src/i18n
```

#### `configs`

Each config describes one generated font family or group of output files.

### Config Fields

#### `name`

Human-readable name used in logs and errors.

#### `outputName`

Generated JSON filename.

Use `{lang}` when one config should generate one output per target language:

```json
"outputName": "font-{lang}.json"
```

For a single shared output, omit `{lang}`:

```json
"outputName": "font_numbers.json"
```

The resolved output name must be a filename only. Path separators are rejected so configs cannot write outside `--fontOutDir`.

#### `font`

Font file to use. This can be a direct filename:

```json
"font": "Tenada.ttf"
```

or a default with language-specific overrides:

```json
"font": {
  "default": "fallback.ttf",
  "byLanguage": {
    "ja-jp": "NotoSans-ja-JP.ttf",
    "ko-kr": "NotoSans-ko-KR.ttf"
  }
}
```

Relative font paths are resolved against `--fontSrc` first, then against the manifest directory. Absolute paths are also accepted.

#### `targetLanguages`

Languages to process. Each language maps to:

```text
<translationSrc>/<lang>/<lang>.json
```

For example, `en-us` reads:

```text
aloha/assets/src/i18n/en-us/en-us.json
```

Use an empty array for configs that do not depend on translations, such as `font_numbers.json`.

#### `targetTranslationKeys`

Translation keys to read for each target language.

The script searches deterministic sections in this order:

1. `game`
2. `external`
3. Any other top-level object except `3d`

The build fails if a requested key is missing, or if it exists in multiple searchable sections.

The old `3d` i18n section is intentionally ignored. 3D-specific runtime strings are embedded into generated font JSON under `translations`, and `FontCreator.getTranslatedText()` reads them from the loaded font before falling back to the normal i18n service.

#### `include`

Explicit character list. This is an array for readability:

```json
"include": ["0", "1", "2", "3", ".", ",", ":", ";", "-", " "]
```

Use `include` for:

- Digits or punctuation inserted at runtime.
- Characters used by variable replacements.
- Shared symbols not guaranteed to appear in translations.

For example, `:fsPlayed` is replaced by a number at runtime. The variable name is stripped before glyph extraction, so digits must be listed explicitly in `include`.

#### `reverseWinding`

Optional boolean. When true, glyph contour winding is reversed before serialisation.

Use this only for fonts that need the old `rev_` filename behavior.

### Character Extraction

The final glyph set for a generated font is built from:

1. Every character in `include`.
2. Every character in the configured translation values.

Before extracting translation characters, the script strips:

- Aloha markup brackets: `[[` and `]]`.
- Translation variables: `:variableName`.
- Registered trademark symbols: `®`.

This means:

```text
:fsPlayed FREE SPINS PLAYED
```

adds the characters from:

```text
 FREE SPINS PLAYED
```

but does not add `f`, `s`, `P`, `l`, `a`, `y`, `e`, or `d` from the variable name.

### Output Format

Each output JSON contains Babylon/Three facetype-compatible font data:

- `glyphs`
- `familyName`
- `ascender`
- `descender`
- `underlinePosition`
- `underlineThickness`
- `boundingBox`
- `resolution`
- `cssFontWeight`
- `cssFontStyle`

Locale font outputs also include:

- `translations`

Runtime 3D text uses this metadata through `FontCreator.getTranslatedText()`.

### Validation

The build fails before writing an output if:

- The manifest is missing or malformed.
- A font file cannot be resolved.
- Two configs resolve to the same output filename.
- A translation key is missing or ambiguous.
- A requested glyph is unavailable in the selected font.

Configured languages whose locale file is missing are skipped with a warning. This keeps local development builds working when a game has copied a mature `json-font-config.json` from another project but has not yet added every locale file.

Missing glyph errors include both the missing characters and the available glyph list for the font. Characters are printed with code points, for example:

```text
Missing: 💩 (U+1F4A9)
Available: A (U+0041), B (U+0042), ...
```

### Adding Text Coverage

To make a translated 3D string available to a generated font:

1. Add or confirm the key exists in `aloha/assets/src/i18n/<lang>/<lang>.json`.
2. Add the key to `targetTranslationKeys` in `aloha/assets/src/cgi/font/json-font-config.json`.
3. Run the font build.

If runtime substitution adds characters not present in the translation value, add those characters to `include`.

### Adding a Language

1. Add the language to `targetLanguages`.
2. Ensure the translation file exists at `aloha/assets/src/i18n/<lang>/<lang>.json`.
3. If the default font does not cover the language, add a `font.byLanguage` override.
4. Run the font build and fix any missing glyph errors.

If the translation file is not present yet, the builder logs a warning and skips that language. Once the file exists, all configured `targetTranslationKeys` for that language are required.

### Generated Files

The source directory should contain only the manifest:

```text
aloha/assets/src/cgi/font/json-font-config.json
```

Generated runtime font JSON belongs in:

```text
aloha/assets/dist/cgi/font
```

The builder clears existing `.json` files in `--fontOutDir` before writing new outputs. It also removes any copied `config` directory from the output folder, so build-only config files are not shipped.

### Troubleshooting

#### Missing Glyph

If the build reports a missing glyph:

1. Check whether the character should be part of the font.
2. If it should not be included, remove it from the translation or `include`.
3. If it should be included, choose a font that supports it or add a language-specific font override.

#### Missing Translation Key

If a key is missing, add it to the relevant locale file or remove it from `targetTranslationKeys`.

The script ignores the old `3d` section, so do not add new 3D text there.

#### Ambiguous Translation Key

If the same key exists in multiple searchable sections, rename one key or remove the duplicate. The builder fails instead of guessing.
