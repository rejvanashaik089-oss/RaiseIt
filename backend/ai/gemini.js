/* =========================================================
   RAISE IT - GEMINI AI PHOTO ANALYSIS BACKEND
   ========================================================= */

const fs = require("fs");
const path = require("path");

const {
  GoogleGenerativeAI,
} = require("@google/generative-ai");

/*
  GEMINI_API_KEY must be present in backend/.env

  Example:

  GEMINI_API_KEY=your_api_key_here
*/

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn("⚠️ GEMINI_API_KEY is missing in backend/.env");
}

const genAI = new GoogleGenerativeAI(apiKey);

/*
  Gemini model
*/
const model = genAI.getGenerativeModel({
  model: "gemini-3.6-flash",
});

/*
  Convert image file to Gemini format
*/
function getImagePart(imagePath) {
  const imageData = fs.readFileSync(imagePath);

  const extension = path
    .extname(imagePath)
    .toLowerCase();

  let mimeType = "image/jpeg";

  if (extension === ".png") {
    mimeType = "image/png";
  } else if (extension === ".webp") {
    mimeType = "image/webp";
  } else if (extension === ".jpg" || extension === ".jpeg") {
    mimeType = "image/jpeg";
  }

  return {
    inlineData: {
      data: imageData.toString("base64"),
      mimeType: mimeType,
    },
  };
}

/*
  Main function used by server.js
*/
async function analyzeComplaintImage(imagePath) {
  console.log("Gemini analyzing:", imagePath);

  if (!fs.existsSync(imagePath)) {
    throw new Error("Uploaded image file not found");
  }

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing");
  }

  const imagePart = getImagePart(imagePath);

  const prompt = `
You are an AI assistant for Raise It, a village public grievance portal.

Analyze the uploaded image and return ONLY valid JSON.

Use exactly this format:

{
  "problem_type": "Road Damage",
  "description": "A clear simple description of the public problem visible in the image."
}

Choose problem_type from one of these:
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
1. Do not include markdown.
2. Do not include json.
3. Return only JSON.
4. If the image is unclear, use "Other".
5. Describe only what is visible.
6. Use simple English.
7. This is a public grievance, not a medical or personal diagnosis.
`;

  const result = await model.generateContent([
    prompt,
    imagePart,
  ]);

  const response = await result.response;
  const text = response.text().trim();

  console.log("Raw Gemini response:", text);

  /*
    Remove markdown fences if Gemini adds them
  */
  const cleanedText = text
    .replace(/^```json/i, "")
    .replace(/^```/i, "")
    .replace(/```$/i, "")
    .trim();

  let analysis;

  try {
    analysis = JSON.parse(cleanedText);
  } catch (error) {
    console.error(
      "Could not parse Gemini JSON response:",
      cleanedText
    );

    /*
      Fallback if Gemini returns normal text
    */
    analysis = {
      problem_type: "Other",
      description: cleanedText,
    };
  }

  return {
    problem_type:
      analysis.problem_type || "Other",

    description:
      analysis.description ||
      "A public problem was detected in the uploaded image.",
  };
}

/*
  Export function for server.js
*/
module.exports = {
  analyzeComplaintImage,
};
