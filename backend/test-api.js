const test = async () => {
    try {
        const payload = {
            message: "Tolong baca dan sebutkan judul artikel web ini: https://example.com",
            history: [],
            file: null
        };
        const res = await fetch('http://localhost:3000/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        console.log("RESPONSE:", data);
    } catch(e) {
        console.error("ERROR:", e);
    }
};
test();
