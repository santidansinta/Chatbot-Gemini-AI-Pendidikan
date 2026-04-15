import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const test = async () => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const res = await ai.models.generateContent({
            model: 'gemini-2.0-flash',
            contents: [
                {
                    role: 'user',
                    parts: [
                        { text: "Jelaskan apa isi dokumen ini." },
                        { inlineData: { data: Buffer.from("Ini adalah isi dokumen rahasia.").toString('base64'), mimeType: 'text/plain' } }
                    ]
                }
            ]
        });
        console.log("RESPONSE:", res.text.substring(0, 100));
    } catch(e) {
        console.error("ERROR:", e);
    }
};

test();
