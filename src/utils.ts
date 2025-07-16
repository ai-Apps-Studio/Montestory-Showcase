/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

const jsonFenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s;

export const parseJsonFromAiResponse = (responseText: string): any => {
    let jsonStr = responseText.trim();
    const match = jsonStr.match(jsonFenceRegex);
    if (match && match[2]) {
        jsonStr = match[2].trim();
    }
    try {
        return JSON.parse(jsonStr);
    } catch (e) {
        console.error("Failed to parse JSON response:", e, "\nOriginal text:", responseText);
        throw new Error(`AI response was not valid JSON. ${ (e as Error).message }`);
    }
};