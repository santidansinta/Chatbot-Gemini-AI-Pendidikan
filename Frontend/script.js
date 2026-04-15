// Inisialisasi history percakapan
let chatHistory = [];
let currentSessionId = null;
let allSessions = JSON.parse(localStorage.getItem('eduBotSessions')) || [];
let currentFilePayload = null; // Menyimpan data base64 dari file terlampir

const chatContainer = document.getElementById('chat-container');
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const attachBtn = document.getElementById('attach-btn');
const fileInput = document.getElementById('file-input');

// Event listener untuk tombol tambah
if (attachBtn) {
    attachBtn.addEventListener('click', () => {
        fileInput.click(); // Memicu element input file tersembunyi
    });
}

// Menampilkan indikator jika user memilih file (untuk sementara)
if (fileInput) {
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function (event) {
                currentFilePayload = {
                    data: event.target.result,
                    mimeType: file.type
                };
                userInput.value = `[Terlampir: ${file.name}] ` + userInput.value;
            };
            reader.readAsDataURL(file);
        }
    });
}

// Konfigurasi marked.js
marked.setOptions({
    highlight: function (code, lang) {
        const language = hljs.getLanguage(lang) ? lang : 'plaintext';
        return hljs.highlight(code, { language }).value;
    },
    breaks: true
});

// Auto-resize textarea berdasarkan teks
userInput.addEventListener('input', function () {
    this.style.height = 'auto';
    this.style.height = (this.scrollHeight) + 'px';
    if (this.value === '') {
        this.style.height = 'auto';
    }
});

// Kirim dengan menekan Enter (tanpa Shift)
userInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        chatForm.dispatchEvent(new Event('submit'));
    }
});

chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const message = userInput.value.trim();
    if (!message) return;

    // Reset input
    userInput.value = '';
    userInput.style.height = 'auto';

    // Tambah pesan user ke UI
    appendMessage('user', message);

    // Siapkan memori history
    const historyPayload = [...chatHistory];

    // Simpan ke history lokal
    chatHistory.push({ role: 'user', text: message });
    saveSession(message); // Simpan log obrolan dengan localStorage

    // Tambahkan indikator loading bot
    const loadingId = appendLoading();

    try {
        // Panggil endpoint backend Express kita
        const response = await fetch('http://localhost:3000/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: message,
                history: historyPayload,
                file: currentFilePayload
            })
        });

        // Reset file attachment state after sending
        currentFilePayload = null;
        fileInput.value = '';

        const data = await response.json();

        // Hapus indikator loading
        removeLoading(loadingId);

        if (response.ok) {
            const botResponseText = data.response;
            // Tampilkan pesan bot di UI menggunakan fungsi type text
            appendMessage('model', botResponseText);
            // Simpan respon ke history lokal
            chatHistory.push({ role: 'model', text: botResponseText });
            saveSession(); // Simpan balasan AI
        } else {
            appendMessage('system', 'Pesan Error: ' + data.error);
        }
    } catch (error) {
        removeLoading(loadingId);
        console.error("Fetch API Error:", error);
        appendMessage('system', 'Maaf, gagal terhubung ke server.');
    }
});

function appendMessage(role, text) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message');

    // Styling role
    if (role === 'user') {
        messageDiv.classList.add('user-message');
    } else {
        messageDiv.classList.add('bot-message');
    }

    // Avatar
    const avatarDiv = document.createElement('div');
    avatarDiv.classList.add('avatar');
    if (role === 'user') {
        avatarDiv.classList.add('user-avatar');
        avatarDiv.textContent = 'A'; // Inisial default
    } else {
        avatarDiv.classList.add('bot-avatar');
        avatarDiv.textContent = '🤖';
    }

    // Body content (Render markdown if model)
    const contentDiv = document.createElement('div');
    contentDiv.classList.add('message-content');

    if (role === 'model') {
        contentDiv.innerHTML = marked.parse(text); // parse text to markdown html
    } else if (role === 'system') {
        contentDiv.style.color = '#ff6b6b';
        contentDiv.textContent = text;
    } else {
        contentDiv.textContent = text;
    }

    messageDiv.appendChild(avatarDiv);
    messageDiv.appendChild(contentDiv);

    chatContainer.appendChild(messageDiv);

    // Auto Scroll ke bawah
    scrollToBottom();
}

function appendLoading() {
    const id = "loading-" + Date.now();
    const loadingDiv = document.createElement('div');
    loadingDiv.classList.add('message', 'bot-message');
    loadingDiv.id = id;

    loadingDiv.innerHTML = `
        <div class="avatar bot-avatar">🤖</div>
        <div class="message-content">
            <div class="typing-indicator">
                <span></span><span></span><span></span>
            </div>
        </div>
    `;

    chatContainer.appendChild(loadingDiv);
    scrollToBottom();
    return id;
}

function removeLoading(id) {
    const el = document.getElementById(id);
    if (el) {
        el.remove();
    }
}

function scrollToBottom() {
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Fitur Obrolan Baru
function startNewChat() {
    chatHistory = [];
    currentSessionId = null;
    chatContainer.innerHTML = `
        <div class="message bot-message">
            <div class="avatar bot-avatar">🤖</div>
            <div class="message-content">
                Obrolan baru telah dimulai! Silakan bertanya atau berikan file/link yang ingin Anda pelajari.
            </div>
        </div>
    `;
    renderSidebarHistory();
}

function saveSession(firstMessageTitle = null) {
    if (!currentSessionId) {
        currentSessionId = Date.now().toString();
        let title = firstMessageTitle ? firstMessageTitle.substring(0, 25) + (firstMessageTitle.length > 25 ? "..." : "") : "Obrolan Baru";
        allSessions.unshift({
            id: currentSessionId,
            title: title,
            chats: chatHistory
        });
    } else {
        const sessionIndex = allSessions.findIndex(s => s.id === currentSessionId);
        if (sessionIndex !== -1) {
            allSessions[sessionIndex].chats = chatHistory;
        }
    }
    localStorage.setItem('eduBotSessions', JSON.stringify(allSessions));
    renderSidebarHistory();
}

function loadSession(sessionId) {
    const session = allSessions.find(s => s.id === sessionId);
    if (!session) return;

    currentSessionId = session.id;
    chatHistory = [...session.chats];

    chatContainer.innerHTML = '';
    chatHistory.forEach(chat => {
        appendMessage(chat.role, chat.text);
    });
    renderSidebarHistory();
}

function deleteSession(e, sessionId) {
    e.stopPropagation(); // Mencegah loadSession terpanggil otomatis saat menghapus
    allSessions = allSessions.filter(s => s.id !== sessionId);
    localStorage.setItem('eduBotSessions', JSON.stringify(allSessions));

    if (currentSessionId === sessionId) {
        startNewChat();
    } else {
        renderSidebarHistory();
    }
}

function renderSidebarHistory() {
    const listContainer = document.getElementById('history-list');
    if (!listContainer) return;

    listContainer.innerHTML = '';

    allSessions.forEach(session => {
        const item = document.createElement('div');
        item.classList.add('history-item');
        if (session.id === currentSessionId) {
            item.classList.add('active');
        }
        item.onclick = () => loadSession(session.id);

        item.innerHTML = `
            <span class="history-title" title="${session.title}">${session.title}</span>
            <button class="delete-chat-btn" onclick="deleteSession(event, '${session.id}')" title="Hapus Riwayat">×</button>
        `;

        listContainer.appendChild(item);
    });
}

// Inisialisasi awal UI saat pertama web dimuat
window.addEventListener('DOMContentLoaded', () => {
    if (allSessions.length > 0) {
        renderSidebarHistory();
        loadSession(allSessions[0].id);
    } else {
        startNewChat();
    }
});
