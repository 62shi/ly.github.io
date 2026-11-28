// js/features/music-playlist.js
(function() {
    const getPlaylistKey = () => `MUSIC_PLAYLIST_${localStorage.getItem('lastSessionId') || 'default'}`;
    const getListeningTimeKey = () => `LISTENING_TIME_${localStorage.getItem('lastSessionId') || 'default'}`;

    let playlist = JSON.parse(localStorage.getItem(getPlaylistKey()) || '[]');
    let listeningSeconds = parseInt(localStorage.getItem(getListeningTimeKey()) || '0', 10);
    let isPlaying = false;
    let audioTimer = null;
    let currentAudio = null;

    document.addEventListener('DOMContentLoaded', () => {
        const advancedList = document.querySelector('#advanced-modal .settings-item-list');
        if (advancedList) {
            const btn = document.createElement('div');
            btn.className = 'settings-item';
            btn.innerHTML = '<i class="fas fa-headphones"></i><span>一起听歌</span>';
            btn.onclick = window.openPlaylistModal;
            advancedList.appendChild(btn);
        }
    });

    window.openPlaylistModal = function() {
        let modal = document.getElementById('playlist-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.className = 'modal';
            modal.id = 'playlist-modal';
            modal.innerHTML = `
                <div class="modal-content" style="max-width: 400px;">
                    <div class="modal-title" style="margin-bottom: 16px;"><i class="fas fa-headphones"></i><span>一起听歌</span></div>
                    <div class="listen-timer-box">
                        <div class="timer-label">和 TA 一起听了</div>
                        <div id="listen-timer-display" class="timer-value">00:00:00</div>
                    </div>
                    <div class="playlist-list" id="playlist-items"></div>
                    <div class="playlist-input-row">
                        <input type="text" id="playlist-name-input" placeholder="歌曲名">
                        <input type="text" id="playlist-url-input" placeholder="音频直链 (mp3)">
                        <button onclick="window.addSongToPlaylist()" class="modal-btn modal-btn-primary" style="padding: 10px 14px; border-radius: 12px;"><i class="fas fa-plus"></i></button>
                    </div>
                    <div class="modal-buttons" style="margin-top: 0;">
                        <button class="modal-btn modal-btn-secondary" onclick="hideModal(document.getElementById('playlist-modal'))">关闭</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
        }
        renderPlaylistItems();
        updateTimerDisplay();
        showModal(modal);
    };

    function renderPlaylistItems() {
        const list = document.getElementById('playlist-items');
        if (!list) return;
        if (playlist.length === 0) {
            list.innerHTML = '<div style="text-align:center; padding: 20px; color: var(--text-secondary); font-size: 13px;">还没有添加歌曲哦~</div>';
            return;
        }
        list.innerHTML = playlist.map((song, idx) => `
            <div class="playlist-item">
                <div class="song-name">${song.name}</div>
                <button class="song-action-btn play" onclick="window.playSong(${idx})"><i class="fas fa-play"></i></button>
                <button class="song-action-btn delete" onclick="window.deleteSong(${idx})"><i class="fas fa-trash"></i></button>
            </div>
        `).join('');
    }

    window.addSongToPlaylist = function() {
        const name = document.getElementById('playlist-name-input').value.trim();
        const url = document.getElementById('playlist-url-input').value.trim();
        if (!name || !url) { showNotification('请填写歌曲名和链接', 'warning'); return; }
        playlist.push({ name, url });
        localStorage.setItem(getPlaylistKey(), JSON.stringify(playlist));
        document.getElementById('playlist-name-input').value = '';
        document.getElementById('playlist-url-input').value = '';
        renderPlaylistItems();
    };

    window.deleteSong = function(idx) {
        playlist.splice(idx, 1);
        localStorage.setItem(getPlaylistKey(), JSON.stringify(playlist));
        renderPlaylistItems();
    };

    window.playSong = function(idx) {
        const song = playlist[idx];
        if (!song) return;
        if (currentAudio) { currentAudio.pause(); currentAudio = null; }
        currentAudio = new Audio(song.url);
        currentAudio.volume = 0.5;
        currentAudio.play().then(() => {
            isPlaying = true;
            startTimer();
            showNotification(`正在播放：${song.name}`, 'success');
            if (typeof addMessage === 'function') {
                addMessage({ id: Date.now(), sender: 'system', text: `🎵 开始一起听歌：${song.name}`, timestamp: new Date(), type: 'system' });
            }
        }).catch(e => showNotification('播放失败，请检查音频链接是否有效', 'error'));
        currentAudio.onended = () => { isPlaying = false; stopTimer(); };
    };

    function startTimer() {
        if (audioTimer) clearInterval(audioTimer);
        audioTimer = setInterval(() => {
            if (document.visibilityState === 'visible' && isPlaying) {
                listeningSeconds++;
                localStorage.setItem(getListeningTimeKey(), listeningSeconds);
                updateTimerDisplay();
            }
        }, 1000);
    }
    function stopTimer() { if (audioTimer) clearInterval(audioTimer); audioTimer = null; }
    function updateTimerDisplay() {
        const display = document.getElementById('listen-timer-display');
        if (!display) return;
        const h = String(Math.floor(listeningSeconds / 3600)).padStart(2, '0');
        const m = String(Math.floor((listeningSeconds % 3600) / 60)).padStart(2, '0');
        const s = String(listeningSeconds % 60).padStart(2, '0');
        display.textContent = `${h}:${m}:${s}`;
    }
})();