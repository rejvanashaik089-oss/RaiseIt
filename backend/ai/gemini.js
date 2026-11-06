/* =========================================================
   RAISE IT - GEMINI AI PHOTO ANALYSIS BACKEND
   ========================================================= */

const fs = require("fs");
const path = require("path");

const { GoogleGenAI } = require("@google/genai");

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.warn("⚠️ GEMINI_API_KEY is missing in backend/.env");
}

const ai = new GoogleGenAI({
    apiKey: apiKey
});


/*
=========================================================
GET IMAGE DATA
=========================================================
*/

function getImageData(imagePath) {

    const imageData = fs.readFileSync(imagePath);

    const extension = path
        .extname(imagePath)
        .toLowerCase();

    let mimeType = "image/jpeg";

    if (extension === ".png") {
        mimeType = "image/png";
    }
    else if (extension === ".webp") {
        mimeType = "image/webp";
    }
    else if (
        extension === ".jpg" ||
        extension === ".jpeg"
    ) {
        mimeType = "image/jpeg";
    }

    return {
        data: imageData.toString("base64"),
        mime_type: mimeType
    };
}


/*
=========================================================
ANALYZE COMPLAINT IMAGE
=========================================================
*/

async function analyzeComplaintImage(imagePath) {
const prompt = `
You are an AI assistant for Raise It, a village public grievance portal.

Analyze the uploaded image and return ONLY valid JSON.

Use exactly this format:

{
  "problem_type": "Road Damage",
  "description": "A clear simple description of the public problem visible in the image."
}

Choose problem_type ONLY from:
- Road Damage
- Garbage
- Drainage
- Street Light
- Water Supply
- Electricity
- Public Toilet
- Sanitation
- Other

Rules:
1. Return ONLY JSON.
2. Do not include markdown.
3. Do not include \`\`\`json.
4. Describe only what is visible.
5. Use simple English.
6. If the image is unclear, unrelated, personal, medical,
   or does not show a public problem, use "Other".
7. Do not diagnose people or medical conditions.
8. Do not invent information that is not visible.
`;
    console.log("Gemini analyzing:", imagePath);

    if (!fs.existsSync(imagePath)) {
        throw new Error(
            "Uploaded image file not found"
        );
    }

    if (!apiKey) {
        throw new Error(
            "GEMINI_API_KEY is missing"
        );
    }

    const image = getImageData(imagePath);


    /*
    =====================================================
    PROMPT
    =====================================================
    */

  


    let interaction;

const maxAttempts = 3;

for (let attempt = 1; attempt <= maxAttempts; attempt++) {

    try {

        interaction = await ai.interactions.create({

            model: "gemini-3.8-flash",

            input: [
                {
                    type: "text",
                    text: prompt
                },
                {
                    type: "image",
                    data: image.data,
                    mime_type: image.mime_type
                }
            ]

        });

        break;

    } catch (error) {

        const errorMessage =
            String(error.message || error);

        const temporaryError =
            /503|high demand|fetch failed|429|timeout|temporarily unavailable|ECONNRESET/i
                .test(errorMessage);

        if (
            !temporaryError ||
            attempt === maxAttempts
        ) {
            throw error;
        }

        const delay = 2000 * attempt;

        console.log(
            `Gemini temporary error. Retry ${attempt + 1}/${maxAttempts} after ${delay / 1000} seconds.`
        );

        await new Promise(
            resolve => setTimeout(resolve, delay)
        );

    }
}
    /*
    =====================================================
    GET RESPONSE TEXT
    =====================================================
    */

    const text =
        interaction.output_text?.trim() || "";

    console.log(
        "Raw Gemini response:",
        text
    );


    /*
    =====================================================
    CLEAN RESPONSE
    =====================================================
    */

    const cleanedText = text
        .replace(/^```json/i, "")
        .replace(/^```/i, "")
        .replace(/```$/i, "")
        .trim();


    /*
    =====================================================
    PARSE JSON
    =====================================================
    */

    let analysis;

    try {

        analysis = JSON.parse(
            cleanedText
        );

    }
    catch (error) {

        console.error(
            "Could not parse Gemini JSON response:",
            cleanedText
        );

        return {
            problem_type: "Other",
            description:
                "The uploaded image could not be reliably analyzed."
        };
    }


    /*
    =====================================================
    VALIDATE PROBLEM TYPE
    =====================================================
    */

    const allowedTypes = [

        "Road Damage",
        "Garbage",
        "Drainage",
        "Street Light",
        "Water Supply",
        "Electricity",
        "Public Toilet",
        "Sanitation",
        "Other"

    ];


    if (
        !allowedTypes.includes(
            analysis.problem_type
        )
    ) {

        analysis.problem_type = "Other";

    }


    /*
    =====================================================
    RETURN RESULT
    =====================================================
    */

    return {

        problem_type:
            analysis.problem_type || "Other",

        description:
            analysis.description ||
            "A public problem was detected in the uploaded image."

    };

}


/*
=========================================================
EXPORT
=========================================================
*/

module.exports = {
    analyzeComplaintImage
};
