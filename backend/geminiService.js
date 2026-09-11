require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");
const fs = require("fs");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

async function classifyComplaintImage(filePath, mimeType) {

    console.log("Reading image...");

    const imageData = fs
        .readFileSync(filePath)
        .toString("base64");

    console.log("Image converted to base64.");
    console.log("Sending request to Gemini...");

    const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",

        contents: [
            {
                inlineData: {
                    mimeType: mimeType,
                    data: imageData
                }
            },
            {
                text: `
Look at this image and classify the civic problem.

Choose exactly ONE category:

Street Light Damage
Drainage
Road Damage
Garbage
Water Supply
Other

Return ONLY valid JSON:

{
  "category": "Street Light Damage",
  "description": "short description of the visible problem"
}

Use exactly one category from the list.
Describe only what is visible.
Do not include markdown or extra text.
`
            }
        ],

        config: {
            temperature: 0,
            maxOutputTokens: 500,
            responseMimeType: "application/json"
        }
    });

    console.log("Gemini response received.");

    const result = response.text.trim();

    console.log("Gemini raw result:", result);

    const jsonStart = result.indexOf("{");
    const jsonEnd = result.lastIndexOf("}");

    if (jsonStart === -1 || jsonEnd === -1) {
        throw new Error("Gemini did not return valid JSON");
    }

    const jsonText = result.substring(
        jsonStart,
        jsonEnd + 1
    );

    console.log("Extracted JSON:", jsonText);

    return JSON.parse(jsonText);
}

module.exports = {
    classifyComplaintImage
};
