//#usage : Bun run aloha:build:assets:translations "filePath.json"
//In package JSON : "aloha:build:assets:translations": "bun .aloha/hacksaw/scripts/update-translations.ts"

const fs = require("fs");
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';


const scriptDir = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(scriptDir, '../../..');
const translationsSrcPath = resolve(projectRoot, 'aloha/assets/src/i18n/');
const translationsLocalePath = resolve(projectRoot, 'locale');

/**
 * reads your mapping file, opens each referenced JSON file, replaces the specified keys with their new values, and writes the files back.
 * @param {*} mappingFile Path for the file containing the new values
 */
function replaceValues(mappingFile) {
  //Load the file containing filenames, keys and new values
  const replacements = JSON.parse(
    fs.readFileSync(mappingFile, "utf8")
  );

  for (let [filename, values] of Object.entries(replacements)) {
    filename = `${filename}/${filename}.json`;
    const jsonFile = resolve(translationsSrcPath, filename);

    if (!fs.existsSync(jsonFile)) {
      console.log(`[WARNING] File not found: ${filename}`);
      continue;
    }

    // Load the JSON file to modify
    const data = JSON.parse(
      fs.readFileSync(jsonFile, "utf8")
    );
    console.log(`-- ${filename} --`);

    let changed = false;

    // Iterate through the top-level objects (x, y, ...)
    for (const [section, sectionData] of Object.entries(data)) {
      if (
        typeof sectionData !== "object" ||
        sectionData === null ||
        Array.isArray(sectionData)
      ) {
        continue;
      }

      for (const [key, newValue] of Object.entries(values)) {
        if (Object.prototype.hasOwnProperty.call(sectionData, key)) {
          const oldValue = sectionData[key];

          if (oldValue === newValue) {
            console.log(
              `[ALREADY UP TO DATE] ${key}`);
            continue;
          }

          sectionData[key] = newValue;
          changed = true;

          console.log(
            `[UPDATED] ${key} with: ${JSON.stringify(newValue)}`
          );
        }
      }
    }

    //Save only if something was changed
    if (changed) {
      fs.writeFileSync(
        jsonFile,
        JSON.stringify(data, null, 2) + "\n",
        "utf8"
      );
      console.log(`--> ${filename}: Saved \n`);
    } else {
      console.log(`--> ${filename}: No changes found in \n`);
    }
  }
}


function copyDirectory(src, dest) {
  if (!existsSync(src)) {
    return;
  }

  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dirname(dest), { recursive: true });
  cpSync(src, dest, { recursive: true, force: true });
}



// Run the script
console.log(Bun.argv);
replaceValues(Bun.argv[2]);
copyDirectory(translationsSrcPath, translationsLocalePath);

/** Example replacements.json
{
  "filename1.json": {
    "key1": "new_value1",
      "key2": "new_value2"
  },
  "filename2.json": {
    "key3": "new_value3"
  }
}

Example filename1.json

Before:

{
  "x": {
    "key1": "old_value1",
      "key2": "old_value2"
  },
  "y": {
    "key3": "old_value3"
  }
}


After running:

{
  "x": {
    "key1": "new_value1",
      "key2": "new_value2"
  },
  "y": {
    "key3": "old_value3"
  }
}*/

