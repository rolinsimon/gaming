const fs = require('fs');
const path = require('path');
const { exec, execSync } = require('child_process');

// Function to get all audio file durations
async function getAudioDurations(sourceDir) {
  const files = fs.readdirSync(sourceDir);
  const audioFiles = files.filter(
    (file) =>
      file.endsWith('.mp3') || file.endsWith('.wav') || file.endsWith('.ogg')
  );
  const durations = [];

  for (const file of audioFiles) {
    const filePath = path.join(sourceDir, file);
    const duration = await new Promise((resolve, reject) => {
      exec(
        `ffprobe -i "${filePath}" -show_entries format=duration -v quiet -of csv="p=0"`,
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

    const roundedCurrTime = Math.round(currentTime * 1000) / 1000;
    const roundedDurationMs = Math.round(durationMs * 1000) / 1000;

    // Create sprite entry with loop boolean
    spriteData[cleanFileName] = [roundedCurrTime, roundedDurationMs];
    if (isLoop) {
      spriteData[cleanFileName].push(isLoop);
    }

    currentTime += durationMs + gapMs;
  });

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

// Function to normalize audio files to a common format
async function normalizeAudioFiles(
  sourceDir,
  targetDir,
  bitrate,
  sampleRate,
  channels
) {
  const files = fs.readdirSync(sourceDir);

  const audioFiles = files.filter(
    (file) =>
      file.endsWith('.mp3') || file.endsWith('.wav') || file.endsWith('.ogg')
  );

  console.log(
    `[build-audiosprite] Normalizing audio to ${bitrate}k, ${sampleRate}Hz, ${channels} channels`
  );

  const normalizedFiles = [];
  for (const file of audioFiles) {
    const inputFilePath = path.join(sourceDir, file);
    const outputFilePath = path.join(
      targetDir,
      `normalized_${file.split('.')[0]}.wav`
    );
    normalizedFiles.push(`normalized_${file.split('.')[0]}.wav`);

    // Convert audio to a common format (e.g., .mp3)
    await new Promise((resolve, reject) => {
      const bitrateOption = `-b:a ${bitrate}k`;
      const sampleRateOption = `-ar ${sampleRate}`;
      const channelOption = channels === 1 ? '-ac 1' : '-ac 2';

      exec(
        `ffmpeg -i "${inputFilePath}" ${sampleRateOption} ${bitrateOption} ${channelOption} "${outputFilePath}"`,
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
    fs.unlinkSync(path.join(targetDir, filePath));
  });
  fs.unlinkSync(path.join(targetDir, 'gap.wav'));
  fs.unlinkSync(concatFilePath);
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
    const audioDurations = await getAudioDurations(opts.DIST);

    console.log(`[build-audiosprite] audioDurations.`, audioDurations);

    // Step 3: Generate silent audio at correct sample rate
    const cl = opts.CHANNELS === 1 ? 'mono' : 'stereo';
    execSync(
      `ffmpeg -f lavfi -t ${opts.GAP} -i anullsrc=r=${opts.SAMPLERATE}:cl=${cl} -c:a pcm_s16le "${opts.DIST}/gap.wav"`
    );
    console.log(
      `[build-audiosprite] ${opts.GAP}s 'gap.wav' created successfully.`
    );

    // Step 4: Create concat.txt
    const concatFilePath = createConcatFile(opts.DIST, normalizedFiles);

    // Step 5: Run FFmpeg to create the final audio sprite
    const outputFilePath = path.join(opts.DIST, opts.FILENAME);
    exec(
      `ffmpeg -f concat -safe 0 -i "${concatFilePath}" -c:a libmp3lame -ac ${opts.CHANNELS} -b:a ${opts.BITRATE}k -ar ${opts.SAMPLERATE} -y "${outputFilePath}"`,

      (err, stdout, stderr) => {
        if (err) {
          console.error(
            '[build-audiosprite] Error creating audio sprite:',
            err
          );
          return;
        }
        console.log('[build-audiosprite] Audio sprite created successfully.');

        // Step 6: Generate sprite TypeScript file
        generateSpriteTS(audioDurations, opts.GAP, outputFilePath);
        console.log('[build-audiosprite] Sprite TypeScript file created.');

        // Step 7: Clean up temporary files
        cleanupFiles(opts.DIST, normalizedFiles, concatFilePath);
      }
    );
  } catch (error) {
    console.error('[build-audiosprite] Error:', error);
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

execSync(`rm -Rf ${opts.DIST}/*`);

createAudioSprite(opts);
