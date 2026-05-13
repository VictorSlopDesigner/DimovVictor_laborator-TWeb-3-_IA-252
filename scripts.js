const PAGE = document.body.className;


//  KONAMI CODE 
if (PAGE === 'page-frontpage') {
    const KONAMI = [
        'ArrowUp', 'ArrowUp',
        'ArrowDown', 'ArrowDown',
        'ArrowLeft', 'ArrowRight',
        'ArrowLeft', 'ArrowRight',
        'b', 'a'
    ];

    let konamiProgress = 0;

    document.addEventListener('keydown', (e) => {
        if (e.key === KONAMI[konamiProgress]) {
            konamiProgress++;
            if (konamiProgress === KONAMI.length) {
                konamiProgress = 0;
                window.location.href = 'https://store.steampowered.com/app/2731330/TROLEU/';
            }
        } else {
            konamiProgress = (e.key === KONAMI[0]) ? 1 : 0;
        }
    });
}

//  FORUM
if (PAGE === 'page-forum') {
    let convos = JSON.parse(localStorage.getItem('omc_convos')) || [];
    let comments = JSON.parse(localStorage.getItem('omc_comments')) || [];
    let username = localStorage.getItem('omc_username') || "Anonymous";
    let activeConvoId = null;

    const EMOJI_ROWS = [
        ['⬆️','⬇️','❤️','😂','🐢','😢','🥀','🎮'],
        ['🔥','💯','👀','🤔','💀','🙏','👏','😭'],
        ['⭐','💎','🚀','🎯','🎉','🌹','✅','😎'],
    ];

    function save() {
        localStorage.setItem('omc_convos', JSON.stringify(convos));
        localStorage.setItem('omc_comments', JSON.stringify(comments));
        localStorage.setItem('omc_username', username);
        updateStats();
    }

    function formatTimestamp(ts) {
        if (!ts) return '';
        const d = new Date(ts);
        const date = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
        const time = d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
        return `${date} at ${time}`;
    }

    window.changeUsername = function () {
        let newName = prompt("Enter your new username:", username);
        if (newName && newName.trim()) {
            username = newName.trim();
            document.getElementById('user-display').innerText = username;
            save();
        }
    };

    window.createNewConvo = function () {
        let title = prompt("What's the topic?");
        if (title && title.trim()) {
            let newId = Date.now();
            convos.push({ id: newId, title: title.trim(), author: username, ts: Date.now() });
            save();
            renderConvos();
        }
    };

    function renderConvos() {
        const container = document.getElementById('convo-container');
        container.innerHTML = "";
        convos.slice().reverse().forEach(c => {
            const tsStr = c.ts ? `<br><small style="color:#999; font-size:11px;">${formatTimestamp(c.ts)}</small>` : '';
            container.innerHTML += `
                <div class="convo-card" onclick="openConvo(${c.id}, '${c.title.replace(/'/g, "\\'")}')">
                    <h4>${c.title}</h4>
                    <small>Started by: <b>${c.author}</b></small>
                    ${tsStr}
                </div>`;
        });
    }

    window.openConvo = function (id, title) {
        activeConvoId = id;
        document.getElementById('list-view').style.display = 'none';
        document.getElementById('comment-view').style.display = 'block';
        document.getElementById('view-title').innerText = title;
        renderComments();
    };

    window.showList = function () {
        activeConvoId = null;
        document.querySelectorAll('.emoji-picker').forEach(p => p.remove());
        document.getElementById('list-view').style.display = 'block';
        document.getElementById('comment-view').style.display = 'none';
    };

    window.postComment = function () {
        let text = document.getElementById('new-comment-text').value.trim();
        if (text && activeConvoId) {
            comments.push({
                id: Date.now(),
                convoId: activeConvoId,
                author: username,
                text: text,
                ts: Date.now(),
                reactions: {}
            });
            document.getElementById('new-comment-text').value = "";
            save();
            renderComments();
        }
    };

    window.addReaction = function (commentId, emoji) {
        document.querySelectorAll('.emoji-picker').forEach(p => p.remove());
        const comment = comments.find(c => c.id === commentId);
        if (!comment) return;
        if (!comment.reactions) comment.reactions = {};
        comment.reactions[emoji] = (comment.reactions[emoji] || 0) + 1;
        save();
        renderComments();
    };

    window.toggleEmojiPicker = function (commentId, btnEl) {
        document.querySelectorAll('.emoji-picker').forEach(p => p.remove());

        const picker = document.createElement('div');
        picker.className = 'emoji-picker';
        picker.innerHTML = EMOJI_ROWS.map(row =>
            `<div class="emoji-row">${row.map(e =>
                `<span class="emoji-opt" onclick="addReaction(${commentId}, '${e}')">${e}</span>`
            ).join('')}</div>`
        ).join('');

        btnEl.parentElement.style.position = 'relative';
        btnEl.parentElement.appendChild(picker);

        setTimeout(() => {
            document.addEventListener('click', function closePicker(ev) {
                if (!picker.contains(ev.target) && ev.target !== btnEl) {
                    picker.remove();
                    document.removeEventListener('click', closePicker);
                }
            });
        }, 0);
    };

    function renderReactions(comment) {
        if (!comment.reactions || Object.keys(comment.reactions).length === 0) return '';
        return Object.entries(comment.reactions)
            .map(([emoji, count]) =>
                `<span class="reaction-badge" onclick="addReaction(${comment.id}, '${emoji}')" title="React">${emoji} ${count}</span>`
            ).join('');
    }

    function renderComments() {
        const container = document.getElementById('comment-container');
        container.innerHTML = "";
        comments.filter(com => com.convoId === activeConvoId).forEach(com => {
            container.innerHTML += `
                <div class="comment" id="comment-${com.id}">
                    <div class="comment-header">
                        <b>${com.author}</b>
                        <span class="comment-ts">${formatTimestamp(com.ts)}</span>
                    </div>
                    <p>${com.text}</p>
                    <div class="comment-footer">
                        <div class="reactions-bar">${renderReactions(com)}</div>
                        <div class="reaction-add-wrap">
                            <button class="reaction-add-btn" onclick="toggleEmojiPicker(${com.id}, this)">+ React</button>
                        </div>
                    </div>
                </div>`;
        });
    }

    function updateStats() {
        let allAuthors = [...convos.map(c => c.author), ...comments.map(m => m.author)];
        let uniqueUsers = [...new Set(allAuthors)];
        document.getElementById('stat-count').innerText = uniqueUsers.length || 1;

        if (allAuthors.length > 0) {
            let counts = {};
            allAuthors.forEach(a => counts[a] = (counts[a] || 0) + 1);
            let topUser = Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
            document.getElementById('stat-active').innerText = topUser;
        }

        if (convos.length > 0) {
            let lengths = convos.map(c => ({
                title: c.title,
                count: comments.filter(m => m.convoId === c.id).length
            }));
            let longest = lengths.reduce((a, b) => a.count > b.count ? a : b);
            document.getElementById('stat-longest').innerText = longest.count > 0 ? longest.title : "None yet";
        }
    }

    // Init
    document.getElementById('user-display').innerText = username;
    renderConvos();
    updateStats();
}