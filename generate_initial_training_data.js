/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';

const OUTPUT_DIR = './';
const TRAINING_FILE = 'training_data.jsonl';
const VALIDATION_FILE = 'validation_data.jsonl';
const VALIDATION_SPLIT = 0.2; // 20% of data for validation

/**
 * Contains high-quality, "golden" examples for initial model tuning.
 * Each item represents a perfect prompt-response pair.
 */
const goldenExamples = [
  // Example 1: Workshop Kit
  {
    input_text: "Creează un blueprint JSON complet pentru un atelier pe tema 'aventură în safari', în stilul nostru pedagogic.",
    output_text: JSON.stringify({
      "guideTitle": "Exploratori în Safari: O Aventură în Savană",
      "guideIntroduction": "Bun venit, tineri exploratori! Pregătiți-vă binoclurile și pălăriile de soare, pentru că astăzi pornim într-o aventură de neuitat în savana africană. Vom descoperi animale maiestuoase, vom învăța despre habitatul lor și vom crea propriile noastre amintiri din safari.",
      "learningObjectives": [
        "Recunoașterea animalelor specifice savanei (leu, elefant, girafă, zebră).",
        "Dezvoltarea motricității fine prin activități de decupare și lipire.",
        "Stimularea creativității prin crearea unei măști de animal."
      ],
      "componentInstructions": [],
      "suggested_component_list": [
        { "name": "Mască de Leu Curajos", "type": "coloringPage" },
        { "name": "Hartă Safari de Explorat", "type": "activitySheet" },
        { "name": "Diplomă de Explorator Expert", "type": "certificate" }
      ]
    })
  },
  // Example 2: Marketing Content
  {
    input_text: "Generează conținut de marketing (titlu, descriere, tag-uri) pentru un produs pe tema 'aventură în safari'.",
    output_text: JSON.stringify({
        "tptTitle": "Kit Complet de Activități Safari | Resurse Printabile pentru Preșcolari",
        "tptDescription": "Captivați atenția clasei cu acest kit de activități tematice despre safari! Include pagini de colorat, fișe de lucru și o diplomă, toate concepute pentru a sprijini obiectivele de învățare timpurie într-un mod distractiv și interactiv. Perfect pentru centrele de activități și planurile de lecție.",
        "etsyTitle": "Kit de Activități Safari Printabil | Joc Educativ pentru Copii, Resursă Montessori",
        "etsyDescription": "Transformați o zi obișnuită într-o aventură în savană cu kit-ul nostru de activități safari! Ideal pentru părinții care caută activități educative și creative, acest pachet digital oferă ore de distracție, dezvoltând în același timp abilități esențiale. Descărcați, printați și începeți explorarea!",
        "tags": ["activități copii", "printabile safari", "resurse preșcolari", "joc educativ", "montessori acasă", "craft copii", "animale savană", "fișe de lucru", "învățare prin joc", "petrecere tematică", "homeschooling", "pagini de colorat", "kit diy"],
        "suggested_holiday": null,
        "suggested_occasion": "Birthday"
    })
  },
  // Example 3: Story Spark
  {
    input_text: "Creează un blueprint JSON complet pentru o carte de povești pe tema 'pirați' cu un personaj principal 'un papagal vorbăreț numit Piri'.",
    output_text: JSON.stringify({
      "storyTitle": "Piri Papagalul și Comoara Ascunsă",
      "plotOutline": [
        { "step": 1, "plot_point": "Piri, un papagal colorat, găsește o bucată dintr-o hartă veche în cabina căpitanului Barbă-Roșie." },
        { "step": 2, "plot_point": "Piri se strecoară de pe corabie pe o insulă misterioasă, urmând indiciile de pe hartă." },
        { "step": 3, "plot_point": "El trebuie să treacă de o maimuță șireată care păzește un pod de liane pentru a ajunge la 'Stânca Asemenea unui Craniu'." },
        { "step": 4, "plot_point": "În peștera de sub stâncă, Piri rezolvă o ghicitoare simplă pentru a deschide un cufăr vechi." },
        { "step": 5, "plot_point": "În loc de aur, comoara este o colecție de semințe exotice, cea mai mare bucurie pentru un papagal. Piri se întoarce fericit pe corabie cu noua sa comoară." }
      ],
      "fullStoryPages": []
    })
  }
  // Add more high-quality examples here in the future
];

function main() {
    console.log(`Processing ${goldenExamples.length} golden examples...`);

    const allFormattedExamples = goldenExamples.map(ex => JSON.stringify(ex));

    // Shuffle the examples to ensure randomness
    allFormattedExamples.sort(() => 0.5 - Math.random());

    const validationSize = Math.floor(allFormattedExamples.length * VALIDATION_SPLIT);
    // Ensure we have at least 1 validation example if there's any data
    const finalValidationSize = Math.max(1, validationSize);

    if (allFormattedExamples.length < 2) {
        console.warn("Warning: Not enough data for a train/validation split. Using all data for training.");
        fs.writeFileSync(path.join(OUTPUT_DIR, TRAINING_FILE), allFormattedExamples.join('\n'));
        console.log(`Successfully created ${TRAINING_FILE} (${allFormattedExamples.length} examples). Validation file was not created.`);
        return;
    }

    const validationSet = allFormattedExamples.slice(0, finalValidationSize);
    const trainingSet = allFormattedExamples.slice(finalValidationSize);

    fs.writeFileSync(path.join(OUTPUT_DIR, TRAINING_FILE), trainingSet.join('\n'));
    fs.writeFileSync(path.join(OUTPUT_DIR, VALIDATION_FILE), validationSet.join('\n'));

    console.log(`Successfully created ${TRAINING_FILE} (${trainingSet.length} examples) and ${VALIDATION_FILE} (${validationSet.length} examples).`);
    console.log(`You can now upload these two files to the 'ai-tuning-data' folder in your 'ai-play-learn-app.appspot.com' bucket.`);
}

main();