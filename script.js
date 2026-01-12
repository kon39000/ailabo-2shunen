document.addEventListener('DOMContentLoaded', () => {
    // --- Index Page Logic ---
    const loginScreen = document.getElementById('login-screen');
    const mainContent = document.getElementById('main-content');
    const passwordInput = document.getElementById('password-input');
    const loginBtn = document.getElementById('login-btn');
    const CORRECT_PASS = '20260124';

    // Simple session storage to remember login state
    if (sessionStorage.getItem('isLoggedIn') === 'true') {
        if (loginScreen) loginScreen.style.display = 'none';
        if (mainContent) mainContent.style.display = 'block';
    }

    if (loginBtn) {
        loginBtn.addEventListener('click', () => {
            if (passwordInput.value === CORRECT_PASS) {
                loginScreen.style.opacity = '0';
                setTimeout(() => {
                    loginScreen.style.display = 'none';
                    mainContent.style.display = 'block';
                    sessionStorage.setItem('isLoggedIn', 'true');
                }, 500); // Wait for transition
            } else {
                alert('パスワードが違います。');
                passwordInput.value = '';
                passwordInput.classList.add('shake'); // CSS animation for shake could be added
            }
        });
    }

    // --- Board Page Logic ---
    const boardContainer = document.getElementById('board-container');

    if (boardContainer) {
        // Check Auth again
        if (sessionStorage.getItem('isLoggedIn') !== 'true') {
            // Redirect to index if not logged in (Optional security, client-side only)
            window.location.href = 'index.html';
            return;
        }

        /* 
           Using local data to avoid CORS issues when opening with file://
           YOSEGAKI_DATA is defined in data.js 
        */
        if (typeof YOSEGAKI_DATA !== 'undefined') {
            renderBoard(YOSEGAKI_DATA);
        } else {
            boardContainer.innerHTML = '<p style="text-align:center;">データの読み込みに失敗しました。(data.js not found)</p>';
        }

        /* 
        Papa.parse was causing CORS errors on local file://
        Papa.parse('yosegaki.csv', { ... });
        */
    }
});

function renderBoard(data) {
    const container = document.getElementById('board-container');
    const modal = document.getElementById('message-modal');
    const modalName = document.getElementById('modal-name');
    const modalBody = document.getElementById('modal-body');
    const closeModal = document.getElementById('modal-close');
    const modalOverlay = document.querySelector('.modal-overlay');

    // Filter valid rows (must have name and message)
    const validMessages = data.filter(row => row['お名前'] && row['AIらぼ/りこさんへのメッセージ']);

    // Layout Logic
    // Simple random placement is chaotic. 
    // We'll use a Masonry-like or bin-packing approach if we want it tidy, 
    // but the request asks for "random position/angle" and "Yosegaki feel".
    // Let's settle for a calculated random position that expands the container height as needed.

    // We will distribute them in a fluid grid but add random offsets to simulate "randomness" without total overlap.
    const noteSize = 150; // Approximated size with margin
    const columns = Math.floor(window.innerWidth / noteSize);
    // If mobile, maybe 2 columns. If PC, more.

    let currentX = 20;
    let currentY = 20;
    const padding = 10;

    validMessages.forEach((msg, index) => {
        const note = document.createElement('div');
        note.className = `sticky-note note-color-${Math.floor(Math.random() * 6) + 1}`;

        // Content
        const nameEl = document.createElement('div');
        nameEl.className = 'note-name';
        nameEl.textContent = msg['お名前'];

        const textEl = document.createElement('div');
        textEl.className = 'note-text';
        textEl.textContent = msg['AIらぼ/りこさんへのメッセージ'];

        note.appendChild(nameEl);
        note.appendChild(textEl);

        // Show "Read More" button if text is long enough to potentially be clamped
        if (msg['AIらぼ/りこさんへのメッセージ'].length > 35) {
            const btn = document.createElement('div');
            btn.className = 'read-more-btn';
            btn.textContent = '続き';
            note.appendChild(btn);
        }

        note.appendChild(nameEl);
        note.appendChild(textEl);

        // Random Position Logic (Improved)
        // Instead of pure random, let's slot them but jitter the position.
        // Or just pure random within a growing height?
        // Let's try pure random within a constrained width, but ensure we grow vertically.
        // Actually, for 80 messages, pure collision-free random is hard.
        // Let's use flexbox with transformations? No, request said "random position".
        // Let's use a flow layout (inline-block or flex wrap) and apply `transform: rotate(...) translate(...)`.
        // This keeps them flowable but looks messy/random.

        // WAIT: "付箋がボード状に並ぶレイアウト ... ランダムな位置"
        // If I make them `position: absolute`, I need to manage height.
        // If I make them `float/flex` and just rotate, handles responsive better.
        // Let's go with Flex-wrap for container, and random rotation/margins on items.

        // note.style.position = 'relative'; // Changed to relative for flex flow
        // The CSS has it as absolute. Let's override CSS for the Flow strategy or update CSS?
        // Let's update CSS in my mind or just override here.
        // "board-container" in CSS was just a relative container.

        // actually, let's change style logic in JS to be simpler and responsive.
        note.style.position = 'relative';
        note.style.float = 'left';
        note.style.margin = '10px';
        const randomRotate = (Math.random() * 10 - 5); // -5 to 5 deg
        const randomTransX = (Math.random() * 10 - 5);
        const randomTransY = (Math.random() * 10 - 5);
        note.style.transform = `rotate(${randomRotate}deg) translate(${randomTransX}px, ${randomTransY}px)`;

        // Modal Event
        note.addEventListener('click', () => {
            modalName.textContent = msg['お名前'];
            modalBody.textContent = msg['AIらぼ/りこさんへのメッセージ'];
            modalOverlay.classList.add('active');
        });

        container.appendChild(note);
    });

    // Modal Close
    closeModal.addEventListener('click', () => {
        modalOverlay.classList.remove('active');
    });

    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) {
            modalOverlay.classList.remove('active');
        }
    });
}
