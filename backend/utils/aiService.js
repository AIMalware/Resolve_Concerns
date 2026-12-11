import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

// Ensure API key exists
if (!process.env.GEMINI_API_KEY) {
  console.error("❌ GEMINI_API_KEY is missing in .env file");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const analyzeGrievance = async (title, description) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      Analyze the following grievance for a college system.
      Title: "${title}"
      Description: "${description}"
      
      Tasks:
      1. Determine priority (Low, Medium, High). Issues involving safety, harassment, or major infrastructure failure are High.
      2. Generate a very short 1-sentence summary (max 15 words).
      
      Output strictly in this JSON format:
      {
        "priority": "High/Medium/Low",
        "summary": "The summary text here"
      }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Log the raw response for debugging
    console.log("🤖 AI Raw Response:", text);

    // Clean up markdown code blocks if the AI adds them
    const cleanText = text.replace(/```json|```/g, "").trim();

    return JSON.parse(cleanText);
  } catch (error) {
    console.error("❌ AI Service Error:", error);
    // Fallback if AI fails
    return { priority: "Medium", summary: "Auto-summary unavailable" };
  }
};

// Helper: sleep for ms milliseconds
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Try generateContent with retries on 429 rate-limit errors
const generateWithRetry = async (model, parts, retries = 3, delayMs = 3000) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const result = await model.generateContent(parts);
      return result.response.text();
    } catch (err) {
      const is429 = err.message?.includes("429") || err.message?.includes("quota");
      if (is429 && attempt < retries) {
        console.warn(`⚠️ Rate limit hit (attempt ${attempt}/${retries}), retrying in ${delayMs / 1000}s...`);
        await sleep(delayMs);
        delayMs *= 2; // exponential backoff
      } else {
        throw err;
      }
    }
  }
};

export const analyzeImage = async (filePath, mimeType) => {
  // Try these models in order until one works
  const modelsToTry = [
    "gemini-2.5-flash",
    "gemini-2.5-pro",
    "gemini-1.5-pro",
  ];

  const prompt = `You are analyzing an image submitted as part of a college grievance report.
Write a clear 3 to 5 sentence description of the issue visible in the image.
Focus on the specific problem, what looks wrong, and why it might be a concern.
Be factual and concise. Do not use markdown or bullet points.`;

  const fileData = fs.readFileSync(filePath);
  const imagePart = {
    inlineData: {
      data: Buffer.from(fileData).toString("base64"),
      mimeType: mimeType || "image/jpeg",
    },
  };

  for (const modelName of modelsToTry) {
    try {
      console.log(`🤖 Trying image analysis with model: ${modelName}`);
      const model = genAI.getGenerativeModel({ model: modelName });
      const text = await generateWithRetry(model, [prompt, imagePart]);
      console.log(`✅ Image analysis succeeded with ${modelName}:`, text.slice(0, 100));
      return text.trim();
    } catch (err) {
      console.warn(`❌ ${modelName} failed: ${err.message?.slice(0, 120)}`);
      // Continue to next model
    }
  }

  console.error("❌ All models failed for image analysis.");
  return null;
};
