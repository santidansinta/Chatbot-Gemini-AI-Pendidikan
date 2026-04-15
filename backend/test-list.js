import dotenv from 'dotenv';
dotenv.config();

const test = async () => {
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
        const data = await response.json();
        
        if (data.models) {
            console.log("AVAILABLE MODELS:");
            data.models.forEach(m => {
                if(m.name.includes('gemini') && m.name.includes('flash')) {
                    console.log(`- ${m.name}`);
                }
            });
        } else {
            console.log("DATA:", data);
        }
    } catch(e) {
        console.error("ERROR:", e);
    }
};
test();
