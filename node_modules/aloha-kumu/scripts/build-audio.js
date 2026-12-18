const fs = require('fs');
const path = require('path');
const { execFile, execFileSync } = require('child_process');

// Function to get all audio file durations
async function getAudioDurations(sourceDir, audioFiles) {
  const durations = [];

  for (const file of audioFiles) {
    const filePath = path.join(sourceDir, file);
    const duration = await new Promise((resolve, reject) => {
      execFile(
        'ffprobe',
        [
          '-i',
          filePath,
          '-show_entries',
          'format=duration',
          '-v',
          'quiet',
          '-of',
          'csv=p=0',
        ],
        (err, stdout, stderr) => {
          if (err) {
            reject(err);
          } else {
            resolve(parseFloat(stdout));
          }
        }
      );
    });
    durations.push({ file, duration });
  }

  return durations;
}

// Function to create a concat.txt file
function createConcatFile(dir, audioFiles) {
  const concatFilePath = path.join(dir, 'concat.txt');
  const fileContents = audioFiles
    .map(
      (file) =>
        `file '${path.join(dir, file)}'\r\nfile '${path.join(dir, 'gap.wav')}'`
    )
    .join('\n');
  fs.writeFileSync(concatFilePath, fileContents);
  return concatFilePath;
}

// Function to generate sprite TypeScript file
function generateSpriteTS(audioDurations, gap, outputFilePath) {
  let currentTime = 0;
  const gapMs = gap * 1000;
  const spriteData = {};

  audioDurations.forEach(({ file, duration }) => {
    const durationMs = duration * 1000;
    const fileName = file.replace('normalized_', '').replace('.wav', '');
    const isLoop = fileName.includes('(loop)');

    // Remove (loop) from filename for the sprite key
    const cleanFileName = fileName.replace('(loop)', '');

    const roundedStartMs = Math.round(currentTime * 1000) / 1000;
    const roundedDurationMs = Math.round(durationMs * 1000) / 1000;

    // Howler sprites are stored as [startMs, durationMs, loop?].
    spriteData[cleanFileName] = [roundedStartMs, roundedDurationMs];
    if (isLoop) {
      spriteData[cleanFileName].push(isLoop);
    }

    currentTime += durationMs + gapMs;
  });

  validateSpriteRanges(spriteData);

  // Generate TypeScript file content
  const tsContent = `const audioSpritesConfig = ${JSON.stringify(spriteData, null, 2)};

export default audioSpritesConfig;
`;

  // Write TypeScript file
  const tsFilePath = outputFilePath.replace('.mp3', '.ts');
  fs.writeFileSync(tsFilePath, tsContent);
  console.log(
    `[build-audiosprite] TypeScript sprite file created: ${tsFilePath}`
  );
}

function validateSpriteRanges(spriteData) {
  let previousEndMs = -Infinity;

  for (const [name, value] of Object.entries(spriteData)) {
    const [startMs, durationMs] = value;
    const endMs = startMs + durationMs;

    if (durationMs < 0) {
      throw new Error(
        `[build-audiosprite] Invalid sprite duration for '${name}': ${durationMs}`
      );
    }

    if (startMs < previousEndMs) {
      throw new Error(
        `[build-audiosprite] Sprite range for '${name}' overlaps the previous range: ${startMs} < ${previousEndMs}`
      );
    }

    previousEndMs = endMs;
  }
}

// Function to normalize audio files to a common format
async function normalizeAudioFiles(
  sourceDir,
  targetDir,
  bitrate,
  sampleRate,
  channels
) {
  const audioFiles = fs
    .readdirSync(sourceDir)
    .filter(
      (file) =>
        file.endsWith('.mp3') || file.endsWith('.wav') || file.endsWith('.ogg')
    )
    .sort((a, b) => a.localeCompare(b));

  if (audioFiles.length === 0) {
    throw new Error(`[build-audiosprite] No audio files found in ${sourceDir}`);
  }

  console.log(
    `[build-audiosprite] Normalizing audio to ${bitrate}k, ${sampleRate}Hz, ${channels} channels`
  );

  const normalizedFiles = [];
  for (const file of audioFiles) {
    const inputFilePath = path.join(sourceDir, file);
    const parsedFile = path.parse(file);
    const normalizedFile = `normalized_${parsedFile.name}.wav`;
    const outputFilePath = path.join(targetDir, normalizedFile);
    normalizedFiles.push(normalizedFile);

    // Convert audio to a common format (e.g., .mp3)
    await new Promise((resolve, reject) => {
      execFile(
        'ffmpeg',
        [
          '-i',
          inputFilePath,
          '-ar',
          String(sampleRate),
          '-b:a',
          `${bitrate}k`,
          '-ac',
          channels === 1 ? '1' : '2',
          '-y',
          outputFilePath,
        ],
        (err, stdout, stderr) => {
          if (err) {
            console.error(
              `[build-audiosprite] Error normalizing '${file}':`,
              err
            );
            reject(err);
          } else {
            console.log(
              `[build-audiosprite] '${file}' normalized successfully.`
            );
            resolve();
          }
        }
      );
    });
  }
  return normalizedFiles;
}

// Function to clean up temporary files
function cleanupFiles(targetDir, normalizedFiles, concatFilePath) {
  normalizedFiles.forEach((filePath) => {
    fs.rmSync(path.join(targetDir, filePath), { force: true });
  });
  fs.rmSync(path.join(targetDir, 'gap.wav'), { force: true });
  fs.rmSync(concatFilePath, { force: true });
  // console.log('[build-audiosprite] Temporary files cleaned up.');
}

async function createAudioSprite(opts) {
  try {
    // Step 1: Normalize audio files to a common format
    const normalizedFiles = await normalizeAudioFiles(
      opts.SRC,
      opts.DIST,
      opts.BITRATE,
      opts.SAMPLERATE,
      opts.CHANNELS
    );

    // Step 2: Get all audio durations
    const audioDurations = await getAudioDurations(opts.DIST, normalizedFiles);

    console.log(`[build-audiosprite] audioDurations.`, audioDurations);

    // Step 3: Generate silent audio at correct sample rate
    const cl = opts.CHANNELS === 1 ? 'mono' : 'stereo';
    execFileSync('ffmpeg', [
      '-f',
      'lavfi',
      '-t',
      String(opts.GAP),
      '-i',
      `anullsrc=r=${opts.SAMPLERATE}:cl=${cl}`,
      '-c:a',
      'pcm_s16le',
      path.join(opts.DIST, 'gap.wav'),
    ]);
    console.log(
      `[build-audiosprite] ${opts.GAP}s 'gap.wav' created successfully.`
    );

    // Step 4: Create concat.txt
    const concatFilePath = createConcatFile(opts.DIST, normalizedFiles);

    // Step 5: Run FFmpeg to create the final audio sprite
    const outputFilePath = path.join(opts.DIST, opts.FILENAME);
    await new Promise((resolve, reject) => {
      execFile(
        'ffmpeg',
        [
          '-f',
          'concat',
          '-safe',
          '0',
          '-i',
          concatFilePath,
          '-c:a',
          'libmp3lame',
          '-ac',
          String(opts.CHANNELS),
          '-b:a',
          `${opts.BITRATE}k`,
          '-ar',
          String(opts.SAMPLERATE),
          '-y',
          outputFilePath,
        ],
        (err, stdout, stderr) => {
          if (err) {
            console.error(
              '[build-audiosprite] Error creating audio sprite:',
              err
            );
            reject(err);
            return;
          }

          resolve();
        }
      );
    });

    console.log('[build-audiosprite] Audio sprite created successfully.');

    // Step 6: Generate sprite TypeScript file
    generateSpriteTS(audioDurations, opts.GAP, outputFilePath);
    console.log('[build-audiosprite] Sprite TypeScript file created.');

    // Step 7: Clean up temporary files
    cleanupFiles(opts.DIST, normalizedFiles, concatFilePath);
  } catch (error) {
    console.error('[build-audiosprite] Error:', error);
    process.exitCode = 1;
  }
}

const audioSrcPath =
  process.env.SRC || path.join(process.cwd(), 'lib/assets/src/snd');
const audioDistPath =
  process.env.DIST || path.join(process.cwd(), 'lib/assets/src/audio');

if (!fs.existsSync(audioSrcPath)) {
  console.error('[build-audiosprite] SRC path does not exist', audioSrcPath);
  process.exit(1);
}

if (!fs.existsSync(audioDistPath)) {
  fs.mkdirSync(audioDistPath, { recursive: true });
}

const opts = {
  SRC: audioSrcPath,
  DIST: audioDistPath,
  FILENAME: process.env.FILENAME || 'audio-sprite.mp3',
  GAP: parseFloat(process.env.GAP) || 0.2,
  BITRATE: parseFloat(process.env.BITRATE) || 64, //96,
  SAMPLERATE: parseFloat(process.env.SAMPLERATE) || 32000, // 44100,
  CHANNELS: parseFloat(process.env.CHANNELS) || 1,
};

console.log(`[build-audiosprite] options`, opts);

fs.rmSync(opts.DIST, { recursive: true, force: true });
fs.mkdirSync(opts.DIST, { recursive: true });

createAudioSprite(opts).catch((error) => {
  console.error('[build-audiosprite] Error:', error);
  process.exit(1);
});
