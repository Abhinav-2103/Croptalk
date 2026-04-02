const fs = require('fs');

const envContent = fs.readFileSync('.env', 'utf-8');
const keyMatch = envContent.match(/VITE_GEMINI_API_KEY=(.*)/);
const apiKey = keyMatch ? keyMatch[1].trim() : null;

async function testModel(modelName) {
    console.log(`Testing ${modelName}...`);
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
    const res = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{text: "hi"}] }] })
    });
    const data = await res.json();
    if (res.ok) {
        console.log(`✅ Success with ${modelName}`);
    } else {
        console.log(`❌ Error with ${modelName}:`, data.error.message.split('.')[0]); // only print first sentence
    }
}

async function run() {
    await testModel('gemini-2.5-flash');
    await testModel('gemini-2.0-flash');
    await testModel('gemini-2.0-flash-lite');
}
run();
