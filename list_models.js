const fs = require('fs');

const envContent = fs.readFileSync('.env', 'utf-8');
const keyMatch = envContent.match(/VITE_GEMINI_API_KEY=(.*)/);
const apiKey = keyMatch ? keyMatch[1].trim() : null;

if (!apiKey) {
    console.error("No API key found in .env");
    process.exit(1);
}

const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

fetch(url)
    .then(res => res.json())
    .then(data => {
        if (data.models) {
            console.log("Available generateContent models:");
            data.models.filter(m => m.supportedGenerationMethods.includes('generateContent')).forEach(m => {
                console.log(m.name);
            });
        } else {
            console.log("Response:", data);
        }
    })
    .catch(err => console.error(err));
