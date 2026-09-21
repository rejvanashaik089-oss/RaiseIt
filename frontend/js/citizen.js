
const API_URL = "https://raiseit-qxfj.onrender.com";
async function getCitizenToken() {

    // Check if token already exists
    let token = localStorage.getItem("citizen_token");

    if (token) {
        return token;
    }

    // Create a new anonymous citizen
    try {

        const response = await fetch(
            `${API_URL}/api/citizens/get-or-create`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({})
            }
        );

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.message);
        }

        // Save token in browser
        localStorage.setItem(
            "citizen_token",
            data.citizen_token
        );

        return data.citizen_token;

    } catch (error) {

        console.error(
            "Failed to create citizen token:",
            error
        );

        return null;
    }
}
