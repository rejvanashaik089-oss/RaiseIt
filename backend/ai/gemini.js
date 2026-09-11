const { GoogleGenAI } = require("@google/genai");
const fs = require("fs");
const path = require("path");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});


async function analyzeComplaintImage(imagePath) {

    try {

        console.log("Gemini analyzing:", imagePath);


        /* -----------------------------------------
           READ IMAGE
           ----------------------------------------- */

        const absolutePath =
            path.resolve(imagePath);

        const imageData =
            fs.readFileSync(absolutePath);

        const base64Image =
            imageData.toString("base64");


        /* -----------------------------------------
           DETECT IMAGE TYPE
           ----------------------------------------- */

        const extension =
            path.extname(absolutePath)
                .toLowerCase();

        let mimeType =
            "image/jpeg";


        if (extension === ".png") {

            mimeType =
                "image/png";

        }

        else if (extension === ".webp") {

            mimeType =
                "image/webp";

        }

        else if (
            extension === ".jpg" ||
            extension === ".jpeg"
        ) {

            mimeType =
                "image/jpeg";

        }


        /* -----------------------------------------
           GEMINI PROMPT
           ----------------------------------------- */

        const prompt = `

You are an AI assistant for a village grievance portal called Raise It.

Analyze the uploaded photograph.

Identify the MAIN public problem visible in the image.

Return ONLY valid JSON.

Use exactly this format:

{
  "problem_type": "Garbage",
  "description": "Garbage is dumped beside the road."
}

Choose problem_type ONLY from:

- Garbage
- Road Damage
- Street Light
- Drainage
- Water Leakage
- Water Supply
- Electricity
- Sewage
- Public Toilet
- Other

Rules:

1. Identify only the main visible problem.
2. Do not invent information.
3. Do not guess information that cannot be seen.
4. Keep the description short and simple.
5. Describe what is visibly wrong in the photograph.
6. Do not mention things that are not visible.
7. Return ONLY JSON.
8. Do not use markdown.
9. Do not add explanations outside JSON.

`;


        /* -----------------------------------------
           CALL GEMINI
           ----------------------------------------- */

        const response =
            await ai.models.generateContent({

                
                  model: "gemini-3.6-flash",

                contents: [

                    {
                        inlineData: {

                            mimeType:
                                mimeType,

                            data:
                                base64Image

                        }

                    },

                    {
                        text:
                            prompt
                    }

                ]

            });


        /* -----------------------------------------
           GET RESPONSE
           ----------------------------------------- */

        let result =
            response.text;


        if (typeof result === "function") {

            result =
                result();

        }


        if (!result) {

            throw new Error(
                "Gemini returned an empty response"
            );

        }


        result =
            result.trim();


        console.log(
            "Raw Gemini response:",
            result
        );


        /* -----------------------------------------
           REMOVE MARKDOWN IF GEMINI ADDS IT
           ----------------------------------------- */

        result =
            result
                .replace(/^```json\s*/i, "")
                .replace(/^```\s*/i, "")
                .replace(/```\s*$/i, "")
                .trim();


        /* -----------------------------------------
           CONVERT JSON
           ----------------------------------------- */

        const data =
            JSON.parse(result);


        /* -----------------------------------------
           VALIDATE RESULT
           ----------------------------------------- */

        const allowedTypes = [

            "Garbage",
            "Road Damage",
            "Street Light",
            "Drainage",
            "Water Leakage",
            "Water Supply",
            "Electricity",
            "Sewage",
            "Public Toilet",
            "Other"

        ];


        let problemType =
            data.problem_type;


        if (
            !allowedTypes.includes(
                problemType
            )
        ) {

            problemType =
                "Other";

        }


        const description =
            data.description ||
            "Problem detected in the uploaded image.";


        return {

            problem_type:
                problemType,

            description:
                description

        };


    }

    catch (error) {

        console.error(
            "Gemini AI error:",
            error
        );

        throw error;

    }

}


module.exports = {

    analyzeComplaintImage

};