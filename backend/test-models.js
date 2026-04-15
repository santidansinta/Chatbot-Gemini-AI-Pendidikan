import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const test = async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    for (const model of ['gemini-1.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash']) {
        try {
            console.log("Testing " + model + "...");
            const res = await ai.models.generateContent({
                model: model,
                contents: 'halo'
            });
            console.log(model + " SUCCESS:", res.text.substring(0, 50));
        } catch(e) {
            console.log(model + " ERROR:", e.message);
        }
    }
};
test();
