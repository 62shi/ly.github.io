// js/features/moments.js
(function() {
    // 按梦角隔离朋友圈数据
    const getMomentsKey = () => `MOMENTS_${localStorage.getItem('lastSessionId') || 'default'}`;
    let moments = JSON.parse(localStorage.getItem(getMomentsKey()) || '[]');

    // 默认的梦角发圈文案池（不需要AI，纯预设）
    const partnerMomentTemplates = [
        "今天天气真好，想和你一起出门走走。",
        "刚才发呆的时候，脑子里全都是你。",
        "分享一首最近单曲循环的歌，猜猜是什么？",
        "有点累了，但想到你就觉得还能坚持。",
        "今天吃了一家很好吃的店，下次带你去。",
        "晚安，今天也很想你。"
    ];

    // 注入入口
    document.addEventListener('DOMContentLoaded', () => {
        const headerActions = document.querySelector('.header-actions');
        if (headerActions) {
            const btn = document.createElement('button');
            btn.className = 'action-btn';
            btn.title = '朋友圈';
            btn.innerHTML = '<i class="fas fa-camera-retro"></i>';
            btn.onclick = window.openMomentsModal;
            // 插到群聊按钮前面
            const groupBtn = document.getElementById('group-chat-btn');
            if (groupBtn) {
                headerActions.insertBefore(btn, groupBtn);
            } else {
                headerActions.appendChild(btn);
            }
        }
    });

    window.openMomentsModal = function() {
        let modal = document.getElementById('moments-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.className = 'modal';
            modal.id = 'moments-modal';
            modal.innerHTML = `
                <div class="modal-content" style="max-width: 480px; padding: 0; background: var(--primary-bg); overflow: hidden; display: flex; flex-direction: column; max-height: 85vh;">
                    <!-- 封面与头部 -->
                    <div style="height: 120px; background: linear-gradient(135deg, rgba(var(--accent-color-rgb),0.8), rgba(var(--accent-color-rgb),0.4)); position: relative;">
                        <button onclick="hideModal(document.getElementById('moments-modal'))" style="position: absolute; top: 12px; left: 12px; background: rgba(0,0,0,0.3); border: none; color: #fff; width: 32px; height: 32px; border-radius: 50%; cursor: pointer; backdrop-filter: blur(4px);"><i class="fas fa-arrow-left"></i></button>
                        <div style="position: absolute; bottom: -20px; right: 20px; width: 70px; height: 70px; border-radius: 12px; background: var(--secondary-bg); border: 3px solid var(--primary-bg); display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
                            <i class="fas fa-user" style="font-size: 28px; color: var(--text-secondary);"></i>
                        </div>
                    </div>
                    <div style="padding: 30px 20px 10px; font-size: 16px; font-weight: 700; color: var(--text-primary);" id="moments-partner-name">梦角的朋友圈</div>

                    <!-- 发布区 -->
                    <div style="padding: 0 20px 12px; display: flex; gap: 8px;">
                        <input type="text" id="moment-input" placeholder="分享你的此刻..." style="flex: 1; padding: 10px 14px; border: 1px solid var(--border-color); border-radius: 20px; background: var(--secondary-bg); color: var(--text-primary); outline: none; font-size: 13px;">
                        <button onclick="window.postMoment()" class="modal-btn modal-btn-primary" style="border-radius: 20px; padding: 0 16px; font-size: 13px;">发布</button>
                    </div>

                    <!-- 动态列表 -->
                    <div id="moments-list" style="flex: 1; overflow-y: auto; padding: 0 20px 20px;"></div>
                </div>
            `;
            document.body.appendChild(modal);
        }
        document.getElementById('moments-partner-name').textContent = (settings.partnerName || '梦角') + ' 的朋友圈';
        renderMoments();
        showModal(modal);

        // 每次打开，按概率触发梦角发一条动态（纯随机）
        if (Math.random() < 0.4) {
            generatePartnerMoment();
        }
    };

    // 生成梦角的动态
    function generatePartnerMoment() {
        const text = partnerMomentTemplates[Math.floor(Math.random() * partnerMomentTemplates.length)];
        moments.unshift({
            id: Date.now(),
            author: 'partner',
            text: text,
            time: new Date().toISOString(),
            likes: [],
            comments: []
        });
        saveMoments();
    }

    // 用户发动态
    window.postMoment = function() {
        const input = document.getElementById('moment-input');
        const text = input.value.trim();
        if (!text) return;
        moments.unshift({
            id: Date.now(),
            author: 'user',
            text: text,
            time: new Date().toISOString(),
            likes: [],
            comments: []
        });
        input.value = '';
        saveMoments();
    };

    // 点赞
    window.likeMoment = function(id) {
        const m = moments.find(x => x.id === id);
        if (!m) return;
        const idx = m.likes.indexOf('user');
        if (idx > -1) {
            m.likes.splice(idx, 1); // 取消点赞
        } else {
            m.likes.push('user');
            // 梦角按概率回赞
            if (Math.random() < 0.6 && !m.likes.includes('partner')) {
                setTimeout(() => {
                    m.likes.push('partner');
                    saveMoments();
                }, 1500);
            }
        }
        saveMoments();
    };

    // 评论
    window.commentMoment = function(id) {
        const text = prompt('写下你的评论：');
        if (!text || !text.trim()) return;
        const m = moments.find(x => x.id === id);
        if (!m) return;
        m.comments.push({ author: 'user', text: text.trim() });
        saveMoments();
        // 梦角按概率回复
        if (Math.random() < 0.7) {
            setTimeout(() => {
                m.comments.push({ author: 'partner', text: '回复 @我：' + (['嗯嗯！', '我也是这么想的~', '哈哈哈你好可爱', '真的吗？'][Math.floor(Math.random()*4)]) });
                saveMoments();
            }, 2000);
        }
    };

    function saveMoments() {
        localStorage.setItem(getMomentsKey(), JSON.stringify(moments));
        renderMoments();
    }

    function renderMoments() {
        const list = document.getElementById('moments-list');
        if (!list) return;
        if (moments.length === 0) {
            list.innerHTML = '<div style="text-align:center; padding: 30px; color: var(--text-secondary); font-size: 13px;">还没有动态，发一条试试吧~</div>';
            return;
        }
        const partnerName = settings.partnerName || '梦角';
        list.innerHTML = moments.map(m => {
            const isPartner = m.author === 'partner';
            const name = isPartner ? partnerName : '我';
            const avatarColor = isPartner ? 'var(--accent-color)' : '#7BC8A4';
            
            const likesHtml = m.likes.length > 0 
                ? `<div style="background: var(--secondary-bg); padding: 6px 10px; border-radius: 6px; font-size: 12px; color: var(--accent-color); margin-bottom: 6px;"><i class="fas fa-heart"></i> ${m.likes.map(l => l === 'user' ? '我' : partnerName).join('，')}</div>` 
                : '';
            
            const commentsHtml = m.comments.length > 0
                ? `<div style="background: var(--secondary-bg); padding: 8px 10px; border-radius: 6px; font-size: 12px; line-height: 1.5;">` + 
                  m.comments.map(c => `<div><span style="color:var(--accent-color);font-weight:600;">${c.author === 'user' ? '我' : partnerName}</span>：${c.text}</div>`).join('') + 
                  `</div>`
                : '';

            return `
                <div style="display: flex; gap: 10px; margin-bottom: 20px;">
                    <div style="width: 40px; height: 40px; border-radius: 8px; background: ${avatarColor}; display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: #fff; font-weight: bold;">
                        ${name.charAt(0)}
                    </div>
                    <div style="flex: 1; min-width: 0;">
                        <div style="font-size: 14px; font-weight: 600; color: var(--accent-color); margin-bottom: 4px;">${name}</div>
                        <div style="font-size: 14px; color: var(--text-primary); line-height: 1.5; margin-bottom: 8px;">${m.text}</div>
                        <div style="font-size: 11px; color: var(--text-secondary); margin-bottom: 8px;">${new Date(m.time).toLocaleString('zh-CN', {month:'numeric', day:'numeric', hour:'2-digit', minute:'2-digit'})}</div>
                        
                        <div style="display: flex; gap: 16px; font-size: 13px; color: var(--text-secondary); margin-bottom: 8px;">
                            <span onclick="window.likeMoment(${m.id})" style="cursor: pointer; ${m.likes.includes('user') ? 'color: #ff4757;' : ''}"><i class="fas fa-heart"></i> 赞</span>
                            <span onclick="window.commentMoment(${m.id})" style="cursor: pointer;"><i class="fas fa-comment"></i> 评论</span>
                        </div>

                        ${likesHtml}
                        ${commentsHtml}
                    </div>
                </div>
            `;
        }).join('');
    }
})();