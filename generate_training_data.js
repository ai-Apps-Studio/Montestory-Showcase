/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

const fs = require('fs');
const path = require('path');

const SOURCE_DIR = './training_data_source';
const OUTPUT_DIR = './';
const TRAINING_FILE = 'training_data.jsonl';
const VALIDATION_FILE = 'validation_data.jsonl';
const VALIDATION_SPLIT = 0.2; // 20% of data for validation

function createPromptForFile(fileName, fileContent) {
    if (fileName.startsWith('blueprint_')) {
        const theme = fileName.replace('blueprint_', '').replace('.json', '').replace(/_/g, ' ');
        return {
            input_text: `Creează un blueprint JSON complet pentru un atelier pe tema '${theme}', în stilul nostru pedagogic.`,
            output_text: fileContent
        };
    }
    if (fileName.startsWith('marketing_')) {
        const theme = fileName.replace('marketing_', '').replace('.txt', '').replace(/_/g, ' ');
        return {
            input_text: `Generează conținut de marketing (titlu, descriere, tag-uri) pentru un produs pe tema '${theme}'.`,
            output_text: fileContent
        };
    }
    // You can add more rules for other file types here
    return null;
}

async function main() {
    if (!fs.existsSync(SOURCE_DIR)) {
        console.error(`Source directory not found: ${SOURCE_DIR}`);
        console.log('Please create it and add your "golden example" files.');
        return;
    }

    const allExamples = [];
    const files = fs.readdirSync(SOURCE_DIR);

    for (const file of files) {
        const filePath = path.join(SOURCE_DIR, file);
        const content = fs.readFileSync(filePath, 'utf-8');
        const example = createPromptForFile(file, content);
        if (example) {
            allExamples.push(JSON.stringify(example));
        }
    }

    console.log(`Processed ${allExamples.length} examples.`);

    allExamples.sort(() => 0.5 - Math.random()); // Shuffle

    const validationSize = Math.floor(allExamples.length * VALIDATION_SPLIT);
    const validationSet = allExamples.slice(0, validationSize);
    const trainingSet = allExamples.slice(validationSize);

    fs.writeFileSync(path.join(OUTPUT_DIR, TRAINING_FILE), trainingSet.join('\n'));
    fs.writeFileSync(path.join(OUTPUT_DIR, VALIDATION_FILE), validationSet.join('\n'));

    console.log(`Successfully created ${TRAINING_FILE} (${trainingSet.length} examples) and ${VALIDATION_FILE} (${validationSet.length} examples).`);
    console.log('You can now upload these two files to a Google Cloud Storage bucket.');
}

main();