// js/features/dashboard.js
(function() {
    // 背景图获取
    const getDashBgKey = () => 'DASHBOARD_BG';
    let currentBg = localStorage.getItem(getDashBgKey()) || 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=1000&auto=format&fit=crop'; // 默认星空背景

    document.addEventListener('DOMContentLoaded', () => {
        const settingsBtn = document.getElementById('settings-btn');
        const settingsModal = document.getElementById('settings-modal');
        if (!settingsBtn || !settingsModal) return;

        // 接管设置按钮的点击事件
        const newSettingsBtn = settingsBtn.cloneNode(true);
        settingsBtn.parentNode.replaceChild(newSettingsBtn, settingsBtn);
        
        newSettingsBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            openDashboard();
        });

        // 隐藏原来的长列表设置面板
        settingsModal.style.display = 'none';
    });

    function openDashboard() {
        let dash = document.getElementById('custom-dashboard-modal');
        if (!dash) {
            dash = document.createElement('div');
            dash.className = 'modal';
            dash.id = 'custom-dashboard-modal';
            dash.style.zIndex = '3000';
            dash.innerHTML = `
                <div class="dashboard-container" id="dash-bg-container">
                    <div class="dashboard-overlay"></div>
                    <div class="dashboard-content">
                        <div class="dashboard-header">
                            <div class="dashboard-title">控制中心</div>
                            <button class="dashboard-close" onclick="hideModal(document.getElementById('custom-dashboard-modal'))"><i class="fas fa-times"></i></button>
                        </div>
                        
                        <div class="dashboard-grid">
                            <!-- 1. 双梦角 -->
                            <div class="dash-card" onclick="window.openCharSwitcherFromDash()">
                                <div class="dash-icon"><i class="fas fa-users"></i></div>
                                <div>
                                    <div class="dash-title">梦角切换</div>
                                    <div class="dash-sub">当前：切换中</div>
                                </div>
                            </div>

                            <!-- 2. 朋友圈 -->
                            <div class="dash-card" onclick="window.openMomentsFromDash()">
                                <div class="dash-icon"><i class="fas fa-camera-retro"></i></div>
                                <div>
                                    <div class="dash-title">朋友圈</div>
                                    <div class="dash-sub">分享与互动</div>
                                </div>
                            </div>

                            <!-- 3. 外观美化 -->
                            <div class="dash-card" onclick="window.openOriginModal('appearance-modal')">
                                <div class="dash-icon"><i class="fas fa-palette"></i></div>
                                <div>
                                    <div class="dash-title">外观美化</div>
                                    <div class="dash-sub">主题/背景/气泡</div>
                                </div>
                            </div>

                            <!-- 4. 聊天设置 -->
                            <div class="dash-card" onclick="window.openOriginModal('chat-modal')">
                                <div class="dash-icon"><i class="fas fa-comments"></i></div>
                                <div>
                                    <div class="dash-title">聊天设置</div>
                                    <div class="dash-sub">节奏/音效/显示</div>
                                </div>
                            </div>

                            <!-- 5. 一起听歌 -->
                            <div class="dash-card" onclick="window.openMusicFromDash()">
                                <div class="dash-icon"><i class="fas fa-headphones"></i></div>
                                <div>
                                    <div class="dash-title">一起听歌</div>
                                    <div class="dash-sub">陪伴播放</div>
                                </div>
                            </div>

                            <!-- 6. 一起玩小游戏 -->
                            <div class="dash-card" onclick="window.openGameFromDash()">
                                <div class="dash-icon"><i class="fas fa-gamepad"></i></div>
                                <div>
                                    <div class="dash-title">一起玩</div>
                                    <div class="dash-sub">小游戏时间</div>
                                </div>
                            </div>

                            <!-- 7. 高级功能 -->
                            <div class="dash-card" onclick="window.openOriginModal('advanced-modal')">
                                <div class="dash-icon"><i class="fas fa-tools"></i></div>
                                <div>
                                    <div class="dash-title">高级功能</div>
                                    <div class="dash-sub">占卜/手账/信箱</div>
                                </div>
                            </div>

                            <!-- 8. 数据管理 -->
                            <div class="dash-card" onclick="window.openOriginModal('data-modal')">
                                <div class="dash-icon"><i class="fas fa-database"></i></div>
                                <div>
                                    <div class="dash-title">数据管理</div>
                                    <div class="dash-sub">备份与恢复</div>
                                </div>
                            </div>

                            <!-- 全宽：更换面板背景 -->
                            <div class="dash-card full-width" onclick="window.changeDashboardBg()">
                                <div class="dash-info" style="display:flex;align-items:center;gap:12px;">
                                    <div class="dash-icon"><i class="fas fa-image"></i></div>
                                    <div>
                                        <div class="dash-title">更换桌面壁纸</div>
                                        <div class="dash-sub">当前面板的背景图</div>
                                    </div>
                                </div>
                                <i class="fas fa-chevron-right" style="color:#fff;opacity:0.5;"></i>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(dash);
        }

        // 应用背景
        document.getElementById('dash-bg-container').style.backgroundImage = `url('${currentBg}')`;
        
        // 更新梦角名字
        const partnerName = (typeof settings !== 'undefined' && settings.partnerName) ? settings.partnerName : '梦角';
        const charSub = document.querySelector('#custom-dashboard-modal .dash-card:nth-child(1) .dash-sub');
        if (charSub) charSub.textContent = '当前：' + partnerName;

        showModal(dash);
    }

    // 桥接原版功能
    window.openOriginModal = function(modalId) {
        hideModal(document.getElementById('custom-dashboard-modal'));
        setTimeout(() => {
            const m = document.getElementById(modalId);
            if (m && typeof showModal === 'function') showModal(m);
        }, 300);
    };

    // 桥接新功能
    window.openCharSwitcherFromDash = function() {
        hideModal(document.getElementById('custom-dashboard-modal'));
        setTimeout(() => {
            const sel = document.getElementById('char-switcher-container');
            if (sel) {
                sel.style.transform = 'translateX(-50%) scale(1.1)';
                sel.style.zIndex = '9999';
                setTimeout(() => { sel.style.transform = 'translateX(-50%) scale(1)'; }, 500);
            }
        }, 300);
    };

    window.openMomentsFromDash = function() {
        hideModal(document.getElementById('custom-dashboard-modal'));
        setTimeout(() => { if (typeof window.openMomentsModal === 'function') window.openMomentsModal(); }, 300);
    };

    window.openMusicFromDash = function() {
        hideModal(document.getElementById('custom-dashboard-modal'));
        setTimeout(() => { if (typeof window.openPlaylistModal === 'function') window.openPlaylistModal(); }, 300);
    };

    window.openGameFromDash = function() {
        hideModal(document.getElementById('custom-dashboard-modal'));
        setTimeout(() => { if (typeof window.openGameModal === 'function') window.openGameModal(); }, 300);
    };

    // 更换面板背景
    window.changeDashboardBg = function() {
        const url = prompt('请输入新的壁纸链接（支持网络图片地址）：\n\n如果你想恢复默认星空，直接清空输入框点确定。', currentBg);
        if (url === null) return;
        
        if (url.trim() === '') {
            currentBg = 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=1000&auto=format&fit=crop';
        } else {
            currentBg = url.trim();
        }
        localStorage.setItem(getDashBgKey(), currentBg);
        
        const bgContainer = document.getElementById('dash-bg-container');
        if (bgContainer) {
            bgContainer.style.backgroundImage = `url('${currentBg}')`;
        }
        if (typeof showNotification === 'function') showNotification('面板壁纸已更新', 'success');
    };
})();