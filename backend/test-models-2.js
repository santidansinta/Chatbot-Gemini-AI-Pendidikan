import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const models = ['gemini-flash-latest', 'gemini-3-flash-preview', 'gemini-2.0-flash-lite', 'gemini-1.5-pro'];

const test = async () => {
    for (const m of models) {
        try {
            console.log("Testing:", m);
            const res = await ai.models.generateContent({ model: m, contents: 'halo' });
            console.log("SUCCESS:", m, "->", res.text.substring(0, 50));
        } catch(e) {
            console.log("FAILED:", m, e.message.substring(0,120));
        }
    }
};
test();
