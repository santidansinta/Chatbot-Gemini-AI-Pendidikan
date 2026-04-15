import { GoogleGenAI } from '@google/genai';
import * as cheerio from 'cheerio';
import dotenv from 'dotenv';
dotenv.config();

const url = "https://jabar.nu.or.id/ngalogat/sejarah-dan-wawasan-singkat-nahdlatul-ulama-kEaSX";

const test = async () => {
    try {
        console.log("Fetching URL...");
        const pageRes = await fetch(url);
        const html = await pageRes.text();
        const $ = cheerio.load(html);
        $('script, style, noscript, iframe, svg, img').remove();
        const cleanText = $('body').text().replace(/\s+/g, ' ').trim();
        
        const scrapedContext = `\n\n[Informasi otomatis dari URL: ${url}]\n${cleanText.substring(0, 10000)}`;
        const message = url + scrapedContext;

        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        console.log("Sending to Gemini...");
        const res = await ai.models.generateContent({
            model: 'gemini-2.0-flash',
            contents: [{ role: 'user', parts: [{ text: message }] }],
            config: {
                systemInstruction: "Kamu adalah 'EduBot', asisten pendidikan dan mentor belajar yang pintar.",
            }
        });
        console.log("RESPONSE:", res.text.substring(0, 100));
    } catch(e) {
        console.error("ACTUAL ERROR:", e.message);
    }
};

test();
