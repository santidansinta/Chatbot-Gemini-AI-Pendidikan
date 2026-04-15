const test = async () => {
    try {
        const payload = {
            message: "https://jabar.nu.or.id/ngalogat/sejarah-dan-wawasan-singkat-nahdlatul-ulama-kEaSX",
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
