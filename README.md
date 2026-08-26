# 🌾 Crop Talk

**AI Farming Assistant for Indian Farmers — Powered by Google Gemini**

Crop Talk is a browser-based AI assistant that helps Indian farmers diagnose crop diseases, analyze soil health, plan seasonal crop calendars, and get market price advice — all through text, voice, or photo input, in 9 Indian languages.

---

## ✨ Features

### 🩺 Crop Doctor
- Ask farming questions via **text**, **voice input** (speech-to-text), or by **uploading a photo** of a crop for Gemini Vision analysis
- Select a specific crop (Wheat, Rice, Cotton, Sugarcane, Tomato, Maize, Potato, or General) for more targeted advice
- Quick-question chips for common issues (yellowing leaves, brown spots, fertilizer advice, pest infestation, irrigation timing, etc.)

### 🧪 Soil Analysis
- Enter soil test values — pH, Nitrogen, Phosphorus, Potassium, Organic Carbon, soil type, target crop, and location
- Get an AI-generated soil health report and recommendations from Gemini

### 📅 Crop Calendar Generator
- Input your crop, region/state, farm size, and irrigation type
- Receive a personalized, season-by-season planting and care calendar

### 📊 Market Advisor
- Enter crop name, quantity, mandi/market, and current price
- Get AI-driven advice on pricing, timing of sale, and market trends

### 🌍 Multi-language Support
Available in **English, Hindi, Tamil, Telugu, Kannada, Marathi, Punjabi, Bengali, and Gujarati**

### 🎙️ Additional Capabilities
- **Voice input** for hands-free questions
- **Text-to-speech (TTS)** playback of AI responses
- **Weather widget** with farming tips based on current conditions
- **Response history** of previous questions
- **Copy-to-clipboard** for AI responses

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript (ES Modules) |
| AI Engine | Google Gemini API (Gemini 2.0 Flash) |
| Build Tool | [Vite](https://vitejs.dev/) |
| Fonts | Google Fonts (Syne, Instrument Serif, JetBrains Mono) |

**Project structure:**

Croptalk/
├── index.html # Main app UI (tabs: Crop Doctor, Soil, Calendar, Market)
├── app.js # App logic — Gemini API calls, tabs, voice, TTS, image upload
├── styles.css # Styling
├── list_models.js # Utility script to list available Gemini models
├── test_quota.js # Utility script to test Gemini API key/quota
├── package.json
└── package-lock.json


---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) installed
- A **Google Gemini API key** ([get one here](https://aistudio.google.com/app/apikey))

### Installation

```bash
# Clone the repository
git clone https://github.com/Abhinav-2103/Croptalk.git
cd Croptalk

# Install dependencies
npm install
```

### Running the app

```bash
npm run dev
```

This starts the Vite development server. Open the local URL shown in your terminal (typically `http://localhost:5173`).

### Setting up your API key

On first launch, enter your **Gemini API key** in the app's API key field (the key is used directly from the browser to call the Gemini API). Get a free key from [Google AI Studio](https://aistudio.google.com/app/apikey).

---

## 📁 Utility Scripts

- **`list_models.js`** — lists Gemini models available to your API key
- **`test_quota.js`** — checks your Gemini API key's quota/rate limits

Run with:
```bash
node list_models.js
node test_quota.js
```
*(These scripts may require your API key to be set as an environment variable or configured directly in the file — check the script before running.)*

---

## 🎯 Use Case

Built with **140M+ Indian farmers** in mind, Crop Talk aims to make expert-level agricultural guidance accessible in local languages — reducing dependency on delayed or unavailable in-person agronomist visits.

---

## 📄 License

ISC

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome. Feel free to open an issue or submit a PR.

---

## 👤 Author

**Abhinav** — [@Abhinav-2103](https://github.com/Abhinav-2103)
