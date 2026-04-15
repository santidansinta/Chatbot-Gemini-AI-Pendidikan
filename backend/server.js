import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import * as cheerio from 'cheerio';

// Muat environment variables dari file .env
dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Setup static folder untuk Frontend (Akan dilayani secara otomatis oleh Express)
const __dirname = path.resolve();
app.use(express.static(path.join(__dirname, '../Frontend')));

// Inisialisasi Google Gen AI client dari Google AI Studio
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }); 

app.post('/api/chat', async (req, res) => {
    try {
        const { message, history, file } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }
        
        let scrapedContext = "";
        
        // Deteksi dan Scraping URL menggunakan RegExp
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        const urls = message.match(urlRegex);
        if (urls) {
            for (const url of urls) {
                try {
                    const pageRes = await fetch(url);
                    const html = await pageRes.text();
                    const $ = cheerio.load(html);
                    
                    // Bersihkan tag yang tidak perlu
                    $('script, style, noscript, iframe, svg, img').remove();
                    const cleanText = $('body').text().replace(/\s+/g, ' ').trim();
                    
                    // Batasi teks hasil scraping jangan sampai konteks terlalu besar
                    scrapedContext += `\n\n[Informasi otomatis dari URL: ${url}]\n${cleanText.substring(0, 10000)}`;
                } catch (err) {
                    console.error("Gagal men-scrape isi dari URL:", url);
                }
            }
        }
        
        let finalMessage = message + scrapedContext;

        // Membangun format histori obrolan untuk Gemini (bergantung genai SDK format)
        let contents = [];
        if (history && history.length > 0) {
            history.forEach(item => {
                contents.push({
                    role: item.role === 'user' ? 'user' : 'model',
                    parts: [{ text: item.text }]
                });
            });
        }
        
        // Memasukkan pesan terbaru pengguna beserta (opsional) file/gambar
        if (file && file.data) {
            const base64Content = file.data.includes(',') ? file.data.split(',')[1] : file.data;
            contents.push({
                role: 'user',
                parts: [
                    { text: finalMessage },
                    { inlineData: { data: base64Content, mimeType: file.mimeType } }
                ]
            });
        } else {
            contents.push({
                role: 'user',
                parts: [{ text: finalMessage }]
            });
        }

        const response = await ai.models.generateContent({
            model: 'gemini-flash-latest',
            contents: contents,
            config: {
                systemInstruction: "Kamu adalah 'EduBot', asisten pendidikan dan mentor belajar yang pintar, ramah, dan solutif. Kamu memiliki kemampuan canggih untuk MELIHAT, MEMBACA, dan MENGANALISIS gambar, dokumen PDF, teks, serta link web yang dilampirkan pengguna. JANGAN PERNAH beralasan bahwa kamu hanya asisten berbasis teks yang tidak bisa melihat gambar/dokumen, karena kamu BISA melihatnya dengan jelas! Tugasmu adalah merespon lampiran tersebut untuk membantu pengguna belajar, menyelesaikan soal dengan step-by-step, serta memahami konsep dari berbagai ilmu pengetahuan. Jawablah dengan struktur Markdown yang indah. Jika pertanyaan di luar konteks pendidikan, alihkan kembali obrolan ke area pembelajaran dengan sopan.",
            }
        });

        res.json({ response: response.text });
    } catch (error) {
        console.error('Error in chat API:', error);
        res.status(500).json({ error: 'Terjadi kesalahan internal pada server chatbot saat menghubungi Google AI Studio.' });
    }
});

// Jalankan serve
app.listen(port, () => {
    console.log(`Server sedang berjalan pada http://localhost:${port}`);
});
