// js/features/multi-character.js
(function() {
    // 初始化时，检查是否已经存在角色列表，如果没有，默认生成两个角色
    let charList = JSON.parse(localStorage.getItem('MILK_CHAR_LIST'));
    if (!charList || charList.length === 0) {
        charList = [
            { id: 'char_A', name: '梦角 A' },
            { id: 'char_B', name: '梦角 B' }
        ];
        localStorage.setItem('MILK_CHAR_LIST', JSON.stringify(charList));
    }

    // 生成切换按钮的 UI 并插入到顶部栏
    window.renderCharacterSwitcher = function() {
        if (document.getElementById('char-switcher-container')) return;
        
        const currentSid = localStorage.getItem('lastSessionId') || charList[0].id;
        let optionsHtml = charList.map(c => `<option value="${c.id}" ${c.id === currentSid ? 'selected' : ''}>${c.name}</option>`).join('');

        const container = document.createElement('div');
        container.id = 'char-switcher-container';
        container.style.cssText = 'position:absolute; top:env(safe-area-inset-top, 0px); left:0; width:100%; display:flex; justify-content:center; z-index:999; pointer-events:none; padding-top:4px;';
        container.innerHTML = `
            <div style="pointer-events:auto; background:rgba(var(--accent-color-rgb),0.15); backdrop-filter:blur(10px); border:1px solid rgba(var(--accent-color-rgb),0.3); border-radius:20px; padding:4px 12px; display:flex; align-items:center; gap:8px; box-shadow:0 4px 12px rgba(0,0,0,0.1);">
                <i class="fas fa-users" style="font-size:12px; color:var(--accent-color);"></i>
                <select id="char-switcher-select" onchange="window.switchCharacter(this.value)" style="background:transparent; border:none; color:var(--text-primary); font-size:12px; font-weight:600; outline:none; font-family:var(--font-family); cursor:pointer;">
                    ${optionsHtml}
                </select>
            </div>
        `;
        document.body.appendChild(container);
    };

    // 执行切换逻辑
    window.switchCharacter = function(targetSid) {
        const currentSid = localStorage.getItem('lastSessionId');
        if (currentSid === targetSid) return;
        
        if (confirm('确定要切换到另一个梦角吗？当前聊天记录会自动保存。')) {
            if (window.localforage) {
                localforage.setItem(APP_PREFIX + 'lastSessionId', targetSid).then(() => {
                    window.location.reload();
                });
            } else {
                localStorage.setItem(APP_PREFIX + 'lastSessionId', targetSid);
                window.location.reload();
            }
        } else {
            // 如果用户取消，把下拉框重置回原来的值
            document.getElementById('char-switcher-select').value = currentSid;
        }
    };

    // 页面加载完成后渲染
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(window.renderCharacterSwitcher, 500);
    });
})();