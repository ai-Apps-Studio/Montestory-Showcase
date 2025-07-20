/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

const fs = require('fs');
const readline = require('readline');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../data');

async function convertFile(inputFile, outputFile) {
  const inputFilePath = path.join(DATA_DIR, inputFile);
  const outputFilePath = path.join(DATA_DIR, outputFile);

  if (!fs.existsSync(inputFilePath)) {
    console.warn(`Atenție: Fișierul sursă ${inputFile} nu a fost găsit. Se omite.`);
    return 0;
  }

  console.log(`\nProcesare: ${inputFile} -> ${outputFile}`);
  const fileStream = fs.createReadStream(inputFilePath);
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });
  const writeStream = fs.createWriteStream(outputFilePath);

  let lineCount = 0;
  for await (const line of rl) {
    try {
      lineCount++;
      const source = JSON.parse(line);

      const userParts = [{ text: source.prompt }];
      if (source.fileUri && source.mimeType) {
        userParts.unshift({ fileData: { fileUri: source.fileUri, mimeType: source.mimeType } });
      }

      const newFormat = {
        contents: [
          { role: 'user', parts: userParts },
          { role: 'model', parts: [{ text: source.completion }] },
        ],
      };

      writeStream.write(JSON.stringify(newFormat) + '\n');
    } catch (error) {
      console.error(`Eroare la procesarea liniei ${lineCount} din ${inputFile}:`, error);
    }
  }
  writeStream.end();
  console.log(`Finalizat. Au fost procesate ${lineCount} linii.`);
  return lineCount;
}

async function main() {
  console.log('Începem conversia datelor de antrenament...');
  await convertFile('text_tuning_source.jsonl', 'tuning_data_text.jsonl');
  await convertFile('image_tuning_source.jsonl', 'tuning_data_image.jsonl');
  await convertFile('document_tuning_source.jsonl', 'tuning_data_document.jsonl');
  console.log('\n✅ Conversie completă. Fișierele finale se află în folderul /data.');
}

main();