const test = async () => {
    try {
        const dummyPdfBase64 = "JVBERi0xLjQKJcOkw7zDtsOfCjIgMCBvYmoKPDwvTGVuZ3RoIDMgMCBSL0ZpbHRlci9GbGF0ZURlY29kZT4+CnN0cmVhbQp4nDPQM1Qo5ypUMFAwALJMLYyMwFjBwEQBgwZcIQMDLpUwhTSF5BQAa60I3gplbmRzdHJlYW0KZW5kb2JqCgozIDAgb2JqCjM1CmVuZG9iagoKMSAwIG9iago8PC9UeXBlL1BhZ2UvTWVkaWFCb3hbMCAwIDU5NSA4NDJdL1BhcmVudCA0IDAgUi9SZXNvdXJjZXM8PC9Gb250PDwvRjEgNSAwIFI+Pj4+L0NvbnRlbnRzIDIgMCBSPj4KZW5kb2JqCgo0IDAgb2JqCjw8L1R5cGUvUGFnZXMvQ291bnQgMS9LaWRzWzEgMCBSXT4+CmVuZG9iagoKNSAwIG9iago8PC9UeXBlL0ZvbnQvU3VidHlwZS9UeXBlMS9CYXNlRm9udC9UaW1lcy1Sb21hbj4+CmVuZG9iagoKNiAwIG9iago8PC9UeXBlL0NhdGFsb2cvUGFnZXMgNCAwIFI+PgplbmRvYmoKCjcgMCBvYmoKPDwvUHJvZHVjZXIoaU1hYyBPUyBYIDEwLjEwLjQgUXVhcnR6IFBERkNvbnRleHQpL0NyZWF0aW9uRGF0ZShEOjIwMTUwNzA4MjE0MjU4WjAwJzAwJyk+PgplbmRvYmoKCntSRWYKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMTcwIDAwMDAwIG4gCjAwMDAwMDAwMTggMDAwMDAgbiAKMDAwMDAwMDEwNCAwMDAwMCBuIAowMDAwMDAwMjcyIDAwMDAwIG4gCjAwMDAwMDAzMzEgMDAwMDAgbiAKMDAwMDAwMDQyMCAwMDAwMCBuIAowMDAwMDAwNDY5IDAwMDAwIG4gCnRyYWlsZXIKPDwKL1NpemUgOAovUm9vdCA2IDAgUgovSW5mbyA3IDAgUgo+PgpzdGFydHhyZWYKNTEwCiUlRU9GCg==";
        const payload = {
            message: "Tolong baca ini file [Terlampir: test.pdf]",
            history: [],
            file: { data: dummyPdfBase64, mimeType: "application/pdf" }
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
