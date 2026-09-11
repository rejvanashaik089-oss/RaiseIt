require("dotenv").config();

const {
    classifyComplaintImage
} = require("./geminiService");

async function test() {

    try {

        const imagePath =
            "./uploads/1787077722566-814652868-streetlight.jpg";

        console.log("Sending image to Gemini...");

        const result =
            await classifyComplaintImage(
                imagePath,
                "image/jpeg"
            );

        console.log("\n===== GEMINI RESULT =====");
        console.log("Category:", result.category);
        console.log("Description:", result.description);
        console.log("=========================\n");

    } catch (error) {

        console.error("\n===== GEMINI ERROR =====");
        console.error(error);
        console.error("========================\n");

    }
}

test();
