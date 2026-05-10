// 成就系统配置
const achievements = [
    // 得分类成就
    {
        id: 1,
        name: '初出茅庐',
        description: '获得1000分',
        icon: '🥉',
        type: 'score',
        condition: (score) => score >= 1000,
        unlocked: false,
        date: null
    },
    {
        id: 2,
        name: '小有成就',
        description: '获得5000分',
        icon: '🥈',
        type: 'score',
        condition: (score) => score >= 5000,
        unlocked: false,
        date: null
    },
    {
        id: 3,
        name: '大师级',
        description: '获得10000分',
        icon: '🥇',
        type: 'score',
        condition: (score) => score >= 10000,
        unlocked: false,
        date: null
    },
    {
        id: 4,
        name: '传奇',
        description: '获得50000分',
        icon: '🏆',
        type: 'score',
        condition: (score) => score >= 50000,
        unlocked: false,
        date: null
    },
    
    // 战斗类成就
    {
        id: 5,
        name: '新手杀手',
        description: '击败10个敌人',
        icon: '🔪',
        type: 'combat',
        condition: (enemiesKilled) => enemiesKilled >= 10,
        unlocked: false,
        date: null
    },
    {
        id: 6,
        name: '战士',
        description: '击败50个敌人',
        icon: '⚔️',
        type: 'combat',
        condition: (enemiesKilled) => enemiesKilled >= 50,
        unlocked: false,
        date: null
    },
    {
        id: 7,
        name: '屠杀者',
        description: '击败100个敌人',
        icon: '💀',
        type: 'combat',
        condition: (enemiesKilled) => enemiesKilled >= 100,
        unlocked: false,
        date: null
    },
    {
        id: 8,
        name: 'BOSS杀手',
        description: '击败1个BOSS',
        icon: '🐉',
        type: 'combat',
        condition: (bossesKilled) => bossesKilled >= 1,
        unlocked: false,
        date: null
    },
    
    // 探索类成就
    {
        id: 9,
        name: '收藏家',
        description: '收集10个道具',
        icon: '🎁',
        type: 'exploration',
        condition: (powerUpsCollected) => powerUpsCollected >= 10,
        unlocked: false,
        date: null
    },
    {
        id: 10,
        name: '探险家',
        description: '收集50个道具',
        icon: '🗺️',
        type: 'exploration',
        condition: (powerUpsCollected) => powerUpsCollected >= 50,
        unlocked: false,
        date: null
    },
    
    // 特殊操作类成就
    {
        id: 11,
        name: '幸存者',
        description: '生命值低于10%时存活30秒',
        icon: '❤️',
        type: 'special',
        condition: (survivalTime) => survivalTime >= 30,
        unlocked: false,
        date: null
    },
    {
        id: 12,
        name: '技术大师',
        description: '使用技能10次',
        icon: '🔧',
        type: 'special',
        condition: (skillsUsed) => skillsUsed >= 10,
        unlocked: false,
        date: null
    },
    {
        id: 13,
        name: '连击大师',
        description: '连续击败5个敌人',
        icon: '🔥',
        type: 'special',
        condition: (combo) => combo >= 5,
        unlocked: false,
        date: null
    },
    {
        id: 14,
        name: '双人合作',
        description: '在双人模式中完成一局游戏',
        icon: '🤝',
        type: 'special',
        condition: (twoPlayerGames) => twoPlayerGames >= 1,
        unlocked: false,
        date: null
    },
    {
        id: 15,
        name: 'PK之王',
        description: '在PK模式中击败另一个玩家',
        icon: '👑',
        type: 'special',
        condition: (playerKills) => playerKills >= 1,
        unlocked: false,
        date: null
    }
];

// 成就进度跟踪
let achievementProgress = {
    score: 0,
    enemiesKilled: 0,
    bossesKilled: 0,
    powerUpsCollected: 0,
    survivalTime: 0,
    skillsUsed: 0,
    combo: 0,
    twoPlayerGames: 0,
    playerKills: 0
};

// 检查成就
function checkAchievements() {
    let newlyUnlocked = [];
    
    achievements.forEach(achievement => {
        if (!achievement.unlocked) {
            let achieved = false;
            
            switch(achievement.type) {
                case 'score':
                    achieved = achievement.condition(score);
                    break;
                case 'combat':
                    if (achievement.id === 8) {
                        achieved = achievement.condition(achievementProgress.bossesKilled);
                    } else {
                        achieved = achievement.condition(achievementProgress.enemiesKilled);
                    }
                    break;
                case 'exploration':
                    achieved = achievement.condition(achievementProgress.powerUpsCollected);
                    break;
                case 'special':
                    switch(achievement.id) {
                        case 11:
                            achieved = achievement.condition(achievementProgress.survivalTime);
                            break;
                        case 12:
                            achieved = achievement.condition(achievementProgress.skillsUsed);
                            break;
                        case 13:
                            achieved = achievement.condition(achievementProgress.combo);
                            break;
                        case 14:
                            achieved = achievement.condition(achievementProgress.twoPlayerGames);
                            break;
                        case 15:
                            achieved = achievement.condition(achievementProgress.playerKills);
                            break;
                    }
                    break;
            }
            
            if (achieved) {
                achievement.unlocked = true;
                achievement.date = new Date().toLocaleString();
                newlyUnlocked.push(achievement);
            }
        }
    });
    
    // 显示新解锁的成就
    newlyUnlocked.forEach(achievement => {
        showAchievementUnlock(achievement);
    });
    
    // 保存成就数据
    saveAchievements();
}

// 显示成就解锁通知
function showAchievementUnlock(achievement) {
    // 创建成就解锁通知
    const notification = document.createElement('div');
    notification.className = 'achievement-notification';
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
    notification.style.color = '#ffffff';
    notification.style.padding = '15px 20px';
    notification.style.borderRadius = '8px';
    notification.style.display = 'flex';
    notification.style.alignItems = 'center';
    notification.style.zIndex = '1000';
    notification.style.animation = 'slideIn 0.5s ease-out forwards';
    
    notification.innerHTML = `
        <div style="font-size: 2rem; margin-right: 15px;">${achievement.icon}</div>
        <div>
            <div style="font-weight: bold; margin-bottom: 5px;">成就解锁！</div>
            <div style="font-size: 0.9rem;">${achievement.name}</div>
            <div style="font-size: 0.8rem; opacity: 0.8;">${achievement.description}</div>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // 添加CSS动画
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            0% { transform: translateX(100%); opacity: 0; }
            100% { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    // 3秒后移除通知
    setTimeout(() => {
        if (notification) {
            notification.style.animation = 'slideOut 0.5s ease-in forwards';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
                if (style.parentNode) {
                    style.parentNode.removeChild(style);
                }
            }, 500);
        }
    }, 3000);
    
    // 播放成就解锁音效
    if (audioSystem) {
        audioSystem.playSound('powerUp');
    }
}

// 保存成就数据
function saveAchievements() {
    const data = {
        achievements: achievements,
        progress: achievementProgress
    };
    localStorage.setItem('gameAchievements', JSON.stringify(data));
}

// 加载成就数据
function loadAchievements() {
    const data = localStorage.getItem('gameAchievements');
    if (data) {
        const parsedData = JSON.parse(data);
        if (parsedData.achievements) {
            achievements.forEach((achievement, index) => {
                if (parsedData.achievements[index]) {
                    achievement.unlocked = parsedData.achievements[index].unlocked;
                    achievement.date = parsedData.achievements[index].date;
                }
            });
        }
        if (parsedData.progress) {
            achievementProgress = { ...achievementProgress, ...parsedData.progress };
        }
    }
}

// 生成勋章展馆
function generateMedalGallery() {
    const gallery = document.getElementById('medalGallery');
    if (!gallery) return;
    
    gallery.innerHTML = '';
    
    // 按解锁时间排序
    const unlockedAchievements = achievements.filter(a => a.unlocked).sort((a, b) => {
        return new Date(a.date) - new Date(b.date);
    });
    
    // 时间轴容器
    const timeline = document.createElement('div');
    timeline.className = 'medal-timeline';
    timeline.style.position = 'relative';
    timeline.style.padding = '20px 0';
    
    // 时间轴线
    const timelineLine = document.createElement('div');
    timelineLine.style.position = 'absolute';
    timelineLine.style.left = '50%';
    timelineLine.style.top = '0';
    timelineLine.style.bottom = '0';
    timelineLine.style.width = '2px';
    timelineLine.style.backgroundColor = '#4299e1';
    timeline.appendChild(timelineLine);
    
    // 添加成就项
    unlockedAchievements.forEach((achievement, index) => {
        const medalItem = document.createElement('div');
        medalItem.className = 'medal-item';
        medalItem.style.position = 'relative';
        medalItem.style.marginBottom = '40px';
        medalItem.style.display = 'flex';
        medalItem.style.alignItems = 'center';
        
        // 时间点
        const timelineDot = document.createElement('div');
        timelineDot.style.position = 'absolute';
        timelineDot.style.left = '50%';
        timelineDot.style.top = '50%';
        timelineDot.style.transform = 'translate(-50%, -50%)';
        timelineDot.style.width = '20px';
        timelineDot.style.height = '20px';
        timelineDot.style.borderRadius = '50%';
        timelineDot.style.backgroundColor = '#4299e1';
        timelineDot.style.border = '4px solid #ffffff';
        medalItem.appendChild(timelineDot);
        
        // 成就内容
        const medalContent = document.createElement('div');
        medalContent.style.width = '45%';
        medalContent.style.padding = '20px';
        medalContent.style.backgroundColor = 'rgba(66, 153, 225, 0.1)';
        medalContent.style.borderRadius = '8px';
        medalContent.style.border = '1px solid rgba(66, 153, 225, 0.3)';
        medalContent.style.textAlign = index % 2 === 0 ? 'right' : 'left';
        medalContent.style.marginLeft = index % 2 === 0 ? '0' : '55%';
        
        medalContent.innerHTML = `
            <div style="font-size: 2rem; margin-bottom: 10px;">${achievement.icon}</div>
            <div style="font-weight: bold; margin-bottom: 5px; color: #4299e1;">${achievement.name}</div>
            <div style="margin-bottom: 10px; color: #e2e8f0;">${achievement.description}</div>
            <div style="font-size: 0.8rem; color: #a0aec0;">${achievement.date}</div>
        `;
        
        medalItem.appendChild(medalContent);
        timeline.appendChild(medalItem);
    });
    
    gallery.appendChild(timeline);
    
    // 如果没有解锁的成就
    if (unlockedAchievements.length === 0) {
        const emptyState = document.createElement('div');
        emptyState.style.textAlign = 'center';
        emptyState.style.padding = '60px 20px';
        emptyState.style.color = '#a0aec0';
        emptyState.innerHTML = `
            <div style="font-size: 3rem; margin-bottom: 20px;">🏅</div>
            <div style="font-size: 1.2rem; margin-bottom: 10px;">暂无成就</div>
            <div>开始游戏，解锁你的第一个勋章吧！</div>
        `;
        gallery.appendChild(emptyState);
    }
}

// 显示勋章展馆
function showMedalGallery() {
    document.getElementById('mainMenu').style.display = 'none';
    document.getElementById('medalGalleryMenu').style.display = 'flex';
    generateMedalGallery();
}

// 初始化成就系统
function initAchievements() {
    loadAchievements();
}