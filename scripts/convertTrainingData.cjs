/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

const fs = require('fs');
const readline = require('readline');
const path = require('path');

// --- CONFIGURARE ---
// Specificați calea către fișierul de date original.
const inputFilePath = path.join(__dirname, '../validation_data.jsonl');

// Numele fișierului nou, convertit, care va fi creat.
const outputFilePath = path.join(__dirname, '../validation_data_converted.jsonl');
// --- SFÂRȘIT CONFIGURARE ---

async function convertDataFormat() {
  console.log(`Începem conversia fișierului: ${inputFilePath}`);

  if (!fs.existsSync(inputFilePath)) {
    console.error(`EROARE: Fișierul de intrare nu a fost găsit la calea: ${inputFilePath}`);
    return;
  }

  const fileStream = fs.createReadStream(inputFilePath);
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });
  const writeStream = fs.createWriteStream(outputFilePath);

  let lineCount = 0;
  for await (const line of rl) {
    try {
      lineCount++;
      const oldFormat = JSON.parse(line);

      const newFormat = {
        contents: [
          { role: 'user', parts: [{ text: oldFormat.prompt || oldFormat.input_text }] },
          { role: 'model', parts: [{ text: oldFormat.completion || oldFormat.output_text }] },
        ],
      };

      writeStream.write(JSON.stringify(newFormat) + '\n');
    } catch (error) {
      console.error(`Eroare la procesarea liniei ${lineCount}:`, error);
    }
  }

  writeStream.end();
  console.log(`\n✅ Conversie finalizată. Au fost procesate ${lineCount} linii.`);
  console.log(`Fișierul nou a fost salvat la: ${outputFilePath}`);
}

convertDataFormat();