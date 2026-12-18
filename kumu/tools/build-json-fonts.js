const file = require('file');
const path = require('path');
const fs = require('fs');
const opentype = require('opentype.js');

const FONT_LAYOUT_TABLE_TAGS = ['GDEF', 'GPOS', 'GSUB'];

function replaceVariables(value) {
  return (
    value
      // remove [[ and ]]
      .replace(/[\[\[|\]\]]/g, '')
      // replace variables like :varName
      .replace(/:([A-Za-z_][A-Za-z0-9_]*)/g, '')
      // remove special characters
      .replace(/[™®]/g, '')
  );
}

function getAllLangChars(allLangs) {
  const allLanghCharsPerLang = {};
  allLangs.forEach((lang) => {
    const i18nFile = fs.readFileSync(
      path.join(i18nSrc, lang, `${lang}.json`),
      'utf8'
    );
    const i18nData = JSON.parse(i18nFile);
    const allValues = [
      '0123456789.,xX',
      ...Object.values(i18nData['3d']).map((value) => replaceVariables(value)),
    ];
    const allChars = allValues.flatMap((value) => value.split(''));
    const allUniqueChars = [...new Set(allChars)];
    allLanghCharsPerLang[lang] = allUniqueChars;
  });
  return allLanghCharsPerLang;
}

function getLangChars(langCode, allLangChars) {
  if (langCode !== null) {
    return allLangChars[langCode];
  }
  return null;
}

function ignoreFontLayoutTables(arrayBuffer) {
  const data = new DataView(arrayBuffer);
  const numTables = data.getUint16(4);
  const sanitized = new Uint8Array(arrayBuffer.slice(0));

  for (let i = 0; i < numTables; i++) {
    const tableRecordOffset = 12 + i * 16;
    const tag = String.fromCharCode(
      data.getUint8(tableRecordOffset),
      data.getUint8(tableRecordOffset + 1),
      data.getUint8(tableRecordOffset + 2),
      data.getUint8(tableRecordOffset + 3)
    );

    if (FONT_LAYOUT_TABLE_TAGS.includes(tag)) {
      sanitized[tableRecordOffset] = 'i'.charCodeAt(0);
      sanitized[tableRecordOffset + 1] = tag.charCodeAt(1);
      sanitized[tableRecordOffset + 2] = tag.charCodeAt(2);
      sanitized[tableRecordOffset + 3] = tag.charCodeAt(3);
    }
  }

  return sanitized.buffer;
}

async function parseFont(fontPath) {
  const buffer = await fs.promises.readFile(fontPath);
  const arrayBuffer = buffer.buffer.slice(
    buffer.byteOffset,
    buffer.byteOffset + buffer.byteLength
  );

  return opentype.parse(ignoreFontLayoutTables(arrayBuffer));
}

async function fontCanDisplayCharacters(fontPath, characters) {
  const font = await parseFont(fontPath);
  for (const char of characters) {
    const glyph = font.charToGlyph(char);
    if (!glyph || glyph.index === 0) {
      return { verdict: false, reason: `Missing glyph: '${char}' :(` };
    }
  }
  return { verdict: true, reason: 'All glyphs present :)' };
}

function getI18nSrc() {
  let i18nSrc = process.argv.find((arg) => arg.startsWith('--i18nSrc='));
  if (!i18nSrc) {
    console.error('[build-json-fonts] No i18n src path detected.');
    process.exit(1);
  }
  i18nSrc = i18nSrc.split('=')[1];
  if (!fs.existsSync(i18nSrc)) {
    console.error('[build-json-fonts] No i18n src path detected.');
    process.exit(1);
  }
  return i18nSrc;
}

function getFontSrc() {
  let fontSrc = process.argv.find((arg) => arg.startsWith('--fontSrc='));
  if (!fontSrc) {
    console.error('[build-json-fonts] No font src path detected.');
    process.exit(1);
  }
  fontSrc = fontSrc.split('=')[1];
  if (!fs.existsSync(fontSrc)) {
    console.error('[build-json-fonts] No font src path detected.');
    process.exit(1);
  }
  return fontSrc;
}

function getFontOutDir() {
  const arg = process.argv.find((arg) => arg.startsWith('--fontOutDir='));
  return arg ? arg.split('=')[1] : null;
}

function getLangCodeFromFileName(fileName, allLangs) {
  for (const lang of allLangs) {
    if (fileName.toLowerCase().includes(lang.toLowerCase())) {
      return lang.toLowerCase();
    }
  }
  return null;
}

/**
 * Reverse the winding direction of all contours in a set of path commands.
 * Ported from https://gero3.github.io/facetype.js/
 */
function reverseCommands(commands) {
  const paths = [];
  let currentPath;
  for (const c of commands) {
    if (c.type.toLowerCase() === 'm') {
      currentPath = [c];
      paths.push(currentPath);
    } else if (c.type.toLowerCase() !== 'z') {
      currentPath.push(c);
    }
  }

  const reversed = [];
  for (const p of paths) {
    reversed.push({ type: 'M', x: p[p.length - 1].x, y: p[p.length - 1].y });
    for (let i = p.length - 1; i > 0; i--) {
      const command = p[i];
      const result = { type: command.type };
      if (command.x2 !== undefined && command.y2 !== undefined) {
        result.x1 = command.x2;
        result.y1 = command.y2;
        result.x2 = command.x1;
        result.y2 = command.y1;
      } else if (command.x1 !== undefined && command.y1 !== undefined) {
        result.x1 = command.x1;
        result.y1 = command.y1;
      }
      result.x = p[i - 1].x;
      result.y = p[i - 1].y;
      reversed.push(result);
    }
  }
  return reversed;
}

/**
 * Serialize glyph path commands to the facetype.js format used by
 * Babylon.js / Three.js. Parameter order matches facetype.js:
 * endpoint first, then control points.
 */
function serializeFontPath(commands, scale) {
  const parts = [];
  for (const cmd of commands) {
    switch (cmd.type) {
      case 'M':
        parts.push(
          `m ${Math.round(cmd.x * scale)} ${Math.round(cmd.y * scale)}`
        );
        break;
      case 'L':
        parts.push(
          `l ${Math.round(cmd.x * scale)} ${Math.round(cmd.y * scale)}`
        );
        break;
      case 'Q':
        parts.push(
          `q ${Math.round(cmd.x * scale)} ${Math.round(cmd.y * scale)} ${Math.round(cmd.x1 * scale)} ${Math.round(cmd.y1 * scale)}`
        );
        break;
      case 'C':
        parts.push(
          `b ${Math.round(cmd.x * scale)} ${Math.round(cmd.y * scale)} ${Math.round(cmd.x1 * scale)} ${Math.round(cmd.y1 * scale)} ${Math.round(cmd.x2 * scale)} ${Math.round(cmd.y2 * scale)}`
        );
        break;
      case 'Z':
        parts.push('z');
        break;
    }
  }
  if (parts.length === 0) return '';
  return parts.join(' ') + ' ';
}

/**
 * Convert opentype Font to Babylon.js CreateText FontData format.
 * Matches the facetype.js conversion at https://gero3.github.io/facetype.js/
 */
function fontToBabylonFontData(font, langChars, reverse) {
  const head = font.tables.head;
  const os2 = font.tables.os2 || {};
  const post = font.tables.post || {};
  const scale = (1000 * 100) / ((font.unitsPerEm || 2048) * 72);

  const glyphs = {};
  const numGlyphs = font.numGlyphs || 0;

  const allowedChars =
    langChars == null
      ? null
      : new Set(
        Array.isArray(langChars) ? langChars : Array.from(String(langChars))
      );

  const includeCodepoint = (cp) => {
    if (allowedChars == null) return true;
    return allowedChars.has(String.fromCodePoint(cp));
  };

  for (let i = 0; i < numGlyphs; i++) {
    const glyph = font.glyphs.get(i);
    if (!glyph) continue;

    const cps =
      Array.isArray(glyph.unicodes) && glyph.unicodes.length
        ? glyph.unicodes
        : glyph.unicode != null
          ? [glyph.unicode]
          : [];

    for (const cp of cps) {
      if (cp == null) continue;
      if (!includeCodepoint(cp)) continue;

      let pathData = '';
      if (glyph.path && glyph.path.commands && glyph.path.commands.length > 0) {
        let cmds = glyph.path.commands;
        if (reverse) {
          cmds = reverseCommands(cmds);
        }
        pathData = serializeFontPath(cmds, scale);
      }

      glyphs[String.fromCodePoint(cp)] = {
        ha: Math.round((glyph.advanceWidth || 0) * scale),
        x_min: Math.round((glyph.xMin || 0) * scale),
        x_max: Math.round((glyph.xMax || 0) * scale),
        o: pathData,
      };
    }
  }

  const names = font.names || {};
  const familyName = (names.fontFamily && names.fontFamily.en) || 'Unknown';

  const spaceCp = 32;
  if (includeCodepoint(spaceCp)) {
    const spaceGlyph = font.charToGlyph(' ');
    glyphs[' '] = {
      ha:
        familyName === 'Crash-a-Like'
          ? 300
          : Math.round((spaceGlyph?.advanceWidth || 0) * scale),
      x_min: 0,
      x_max: 0,
      o: '',
    };
  }

  return {
    glyphs,
    familyName,
    ascender: Math.round((font.ascender || 0) * scale),
    descender: Math.round((font.descender || 0) * scale),
    underlinePosition: Math.round((post.underlinePosition ?? -100) * scale),
    underlineThickness: Math.round((post.underlineThickness ?? 50) * scale),
    boundingBox: {
      yMin: Math.round(head.yMin * scale),
      xMin: Math.round(head.xMin * scale),
      yMax: Math.round(head.yMax * scale),
      xMax: Math.round(head.xMax * scale),
    },
    resolution: 1000,
    cssFontWeight:
      os2.usWeightClass && os2.usWeightClass >= 700 ? 'bold' : 'normal',
    cssFontStyle:
      post.italicAngle && post.italicAngle !== 0 ? 'italic' : 'normal',
  };
}

async function convertFontToJson(fontSrc, langChars, reverse) {
  const font = await parseFont(fontSrc);
  const data = fontToBabylonFontData(font, langChars, reverse);
  return data;
}

const fontSrc = getFontSrc();
const fontOutDir = getFontOutDir();
const i18nSrc = getI18nSrc();
const allLangs = fs.readdirSync(i18nSrc);
const allLangChars = getAllLangChars(allLangs);

const tasks = [];
file.walkSync(fontSrc, (dir, dirs, files) => {
  const allFontFiles = files.filter((f) => /\.(ttf|otf|woff|woff2)$/i.test(f));
  const fallbackFontFile = allFontFiles.find((f) => /^fallback\./.test(f));
  const langSpecificFontFiles = allFontFiles.filter((f) => {
    const langCode = getLangCodeFromFileName(f, allLangs);
    return langCode !== null;
  });
  const filteredFontFiles = allFontFiles.filter((f) => {
    const langCode = getLangCodeFromFileName(f, allLangs);
    return langCode === null && !/^fallback\./.test(f);
  });
  const langCodesCoveredBySpecific = new Set(
    langSpecificFontFiles
      .map((f) => getLangCodeFromFileName(f, allLangs))
      .filter(Boolean)
  );
  console.log(`fallbackFontFile      : `, fallbackFontFile);
  console.log(`filteredFontFiles     : `, filteredFontFiles);
  console.log(`langSpecificFontFiles : `, langSpecificFontFiles);

  /**
   * 1. Process lang-specific font files first. These overwrite if present.
   */
  langSpecificFontFiles.forEach((fontFile) => {
    tasks.push(
      (async () => {
        const fontPath = path.join(dir, fontFile);
        const fontName = path.basename(fontFile, path.extname(fontFile));
        const langCode = getLangCodeFromFileName(fontFile, allLangs);
        const langChars = getLangChars(langCode, allLangChars);
        if (langChars) {
          console.log(
            `${fontFile}: langChars for ${langCode} : `,
            langChars.length
          );
        }
        const reverse = path.basename(fontFile).startsWith('rev_');
        if (reverse) {
          console.log(
            `[build-json-fonts] Reversing path winding for '${fontFile}'`
          );
        }
        const fontJson = await convertFontToJson(fontPath, langChars, reverse);
        const outFileName = `font-${langCode}.json`;
        const outDir = fontOutDir || dir;
        if (fontOutDir && !fs.existsSync(fontOutDir)) {
          fs.mkdirSync(fontOutDir, { recursive: true });
        }
        const fontJsonPath = path.join(outDir, outFileName);
        fs.writeFileSync(fontJsonPath, JSON.stringify(fontJson));
        console.log(
          `[build-json-fonts] '${fontName}' written to ${fontJsonPath}`
        );
      })()
    );
  });

  /**
   * 2. Process filtered/fallback fonts. Fallbacks apply only to lang codes
   *    that were NOT already produced by lang-specific files.
   */
  filteredFontFiles.forEach((fontFile) => {
    allLangs.forEach((langCode) => {
      if (langCodesCoveredBySpecific.has(langCode)) return;

      tasks.push(
        (async () => {
          let fontPath = path.join(dir, fontFile);
          let fontName = path.basename(fontFile, path.extname(fontFile));
          const langChars = getLangChars(langCode, allLangChars);
          const { verdict, reason } = await fontCanDisplayCharacters(
            fontPath,
            langChars
          );

          console.log(`'${langCode}' all chars :`, langChars);
          console.log(
            `'${fontName}' can display '${langCode}'? : `,
            verdict,
            reason,
            verdict ? '' : `Falling back to fallback font: ${fallbackFontFile}`
          );

          if (!verdict && fallbackFontFile) {
            fontName = path.basename(
              fallbackFontFile,
              path.extname(fallbackFontFile)
            );
            fontPath = path.join(dir, fallbackFontFile);
          }

          const reverse = path.basename(fontPath).startsWith('rev_');
          if (reverse) {
            console.log(
              `[build-json-fonts] Reversing path winding for '${fontName}'`
            );
          }

          const outDir = fontOutDir || dir;
          const outFileName = `font-${langCode}.json`;
          const fontJsonPath = path.join(outDir, outFileName);
          const fontJson = await convertFontToJson(
            fontPath,
            langChars,
            reverse
          );
          fs.writeFileSync(fontJsonPath, JSON.stringify(fontJson));
          console.log(
            `[build-json-fonts] '${fontName}' written to ${fontJsonPath}`
          );
        })()
      );
    });
  });
});
Promise.all(tasks).catch((err) => {
  console.error('[build-json-fonts] Error:', err);
  process.exit(1);
});
