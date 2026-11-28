// js/features/mini-game.js
(function() {
    const getGameTimeKey = () => `GAME_TIME_${localStorage.getItem('lastSessionId') || 'default'}`;
    let playSeconds = parseInt(localStorage.getItem(getGameTimeKey()) || '0', 10);
    let gameTimer = null;
    let isGameRunning = false;

    document.addEventListener('DOMContentLoaded', () => {
        const advancedList = document.querySelector('#advanced-modal .settings-item-list');
        if (advancedList) {
            const btn = document.createElement('div');
            btn.className = 'settings-item';
            btn.innerHTML = '<i class="fas fa-gamepad"></i><span>一起玩小游戏</span>';
            btn.onclick = window.openGameModal;
            advancedList.appendChild(btn);
        }
    });

    window.openGameModal = function() {
        let modal = document.getElementById('game-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.className = 'modal';
            modal.id = 'game-modal';
            modal.innerHTML = `
                <div class="modal-content" style="max-width: 600px; width: 95%;">
                    <div class="modal-title" style="margin-bottom: 16px;">
                        <i class="fas fa-gamepad"></i><span>一起玩小游戏</span>
                    </div>
                    <div class="game-timer-box" style="display: flex; align-items: center; justify-content: space-between; padding: 12px 20px;">
                        <div class="timer-label" style="margin-bottom: 0;">一起玩了：</div>
                        <div id="game-timer-display" class="timer-value" style="font-size: 18px;">00:00:00</div>
                    </div>
                    <div class="game-input-row">
                        <input type="text" id="game-url-input" placeholder="粘贴小游戏链接 (需支持 iframe 嵌入)">
                        <button onclick="window.loadGame()" class="modal-btn modal-btn-primary" style="padding: 10px 20px; border-radius: 12px;">开始玩</button>
                    </div>
                    <div class="game-iframe-container">
                        <div id="game-placeholder">
                            <i class="fas fa-gamepad" style="font-size: 32px; opacity: 0.3;"></i>
                            <span>粘贴链接后，游戏会在这里打开</span>
                        </div>
                        <iframe id="game-iframe"></iframe>
                    </div>
                    <div class="modal-buttons" style="margin-top: 16px;">
                        <button class="modal-btn modal-btn-secondary" onclick="window.stopGame()">停止游戏</button>
                        <button class="modal-btn modal-btn-secondary" onclick="window.closeGameModal()">关闭</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
        }
        updateGameTimerDisplay();
        showModal(modal);
    };

    window.closeGameModal = function() {
        window.stopGame();
        hideModal(document.getElementById('game-modal'));
    };

    window.loadGame = function() {
        const url = document.getElementById('game-url-input').value.trim();
        if (!url) { showNotification('请先粘贴一个游戏链接', 'warning'); return; }
        const iframe = document.getElementById('game-iframe');
        const placeholder = document.getElementById('game-placeholder');
        iframe.src = url; iframe.style.display = 'block'; placeholder.style.display = 'none';
        isGameRunning = true;
        startGameTimer();
        if (typeof addMessage === 'function') {
            addMessage({ id: Date.now(), sender: 'system', text: `🎮 开始一起玩小游戏啦`, timestamp: new Date(), type: 'system' });
        }
    };

    window.stopGame = function() {
        const iframe = document.getElementById('game-iframe');
        const placeholder = document.getElementById('game-placeholder');
        if (iframe) { iframe.src = ''; iframe.style.display = 'none'; }
        if (placeholder) { placeholder.style.display = 'flex'; }
        isGameRunning = false;
        stopGameTimer();
    };

    function startGameTimer() {
        if (gameTimer) clearInterval(gameTimer);
        gameTimer = setInterval(() => {
            if (document.visibilityState === 'visible' && isGameRunning) {
                playSeconds++;
                localStorage.setItem(getGameTimeKey(), playSeconds);
                updateGameTimerDisplay();
            }
        }, 1000);
    }
    function stopGameTimer() { if (gameTimer) clearInterval(gameTimer); gameTimer = null; }
    function updateGameTimerDisplay() {
        const display = document.getElementById('game-timer-display');
        if (!display) return;
        const h = String(Math.floor(playSeconds / 3600)).padStart(2, '0');
        const m = String(Math.floor((playSeconds % 3600) / 60)).padStart(2, '0');
        const s = String(playSeconds % 60).padStart(2, '0');
        display.textContent = `${h}:${m}:${s}`;
    }
})();