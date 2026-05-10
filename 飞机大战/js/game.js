// 游戏全局变量
let canvas, ctx;
let gameState = 'menu'; // menu, playing, paused, gameOver, levelSelect
let gameMode = 'classic'; // classic, endless, boss, twoPlayer
let twoPlayerMode = 'coop'; // coop, versus
let gameLoopId;
let player1, player2;
let enemies = [];
let bullets = [];
let powerUps = [];
let boss;
let score = 0;
let score2 = 0;
let lives = 3;
let lives2 = 3;
let level = 1;
let energy = 100;
let energy2 = 100;
let enemiesKilled = 0;
let wave = 1;
let waveEnemies = 0;
let maxWaveEnemies = 10;
let bossSpawned = false;
let audioSystem;
let effectSystem;
let currentLevel = 1;
let selectedLevel = 1;

// 成就系统

// 角色数据 - 调整速度使游戏更合理
const characters = [
    { id: 1, name: '闪电战机', speed: 5.0, weaponLevel: 1, shield: 0, specialPower: '快速射击', icon: '⚡' },
    { id: 2, name: '重装战机', speed: 4.0, weaponLevel: 2, shield: 1, specialPower: '防护盾', icon: '🛡️' },
    { id: 3, name: '速度战机', speed: 6.0, weaponLevel: 1, shield: 0, specialPower: '瞬间移动', icon: '💨' },
    { id: 4, name: '火力战机', speed: 4.5, weaponLevel: 3, shield: 0, specialPower: '弹幕攻击', icon: '🔥' },
    { id: 5, name: '平衡战机', speed: 5.5, weaponLevel: 2, shield: 1, specialPower: '能量回复', icon: '⚖️' }
];

// 双人模式按键映射
const player1Keys = {
    up: 'ArrowUp',
    down: 'ArrowDown',
    left: 'ArrowLeft',
    right: 'ArrowRight',
    shoot: ' ',
    special: 'Shift'
};

const player2Keys = {
    up: 'w',
    down: 's',
    left: 'a',
    right: 'd',
    shoot: 'q',
    special: 'e'
};

// 皮肤数据 - 使用photo.png中的12种战机皮肤
const skins = [
    { id: 1, name: '闪电战机', price: 0, unlocked: true, equipped: true, image: 'assets/images/photo.png', position: 0, color: '#4299e1' },
    { id: 2, name: '烈火战机', price: 5000, unlocked: false, equipped: false, image: 'assets/images/photo.png', position: 1, color: '#ef4444' },
    { id: 3, name: '钢铁战机', price: 8000, unlocked: false, equipped: false, image: 'assets/images/photo.png', position: 2, color: '#6b7280' },
    { id: 4, name: '幻影战机', price: 12000, unlocked: false, equipped: false, image: 'assets/images/photo.png', position: 3, color: '#8b5cf6' },
    { id: 5, name: '雷霆战机', price: 15000, unlocked: false, equipped: false, image: 'assets/images/photo.png', position: 4, color: '#3b82f6' },
    { id: 6, name: '飓风战机', price: 18000, unlocked: false, equipped: false, image: 'assets/images/photo.png', position: 5, color: '#10b981' },
    { id: 7, name: '暗黑战机', price: 20000, unlocked: false, equipped: false, image: 'assets/images/photo.png', position: 6, color: '#1f2937' },
    { id: 8, name: '极光战机', price: 25000, unlocked: false, equipped: false, image: 'assets/images/photo.png', position: 7, color: '#8b5cf6' },
    { id: 9, name: '赤焰战机', price: 30000, unlocked: false, equipped: false, image: 'assets/images/photo.png', position: 8, color: '#dc2626' },
    { id: 10, name: '玄武战机', price: 35000, unlocked: false, equipped: false, image: 'assets/images/photo.png', position: 9, color: '#059669' },
    { id: 11, name: '青龙战机', price: 0, unlocked: false, equipped: false, image: 'assets/images/photo.png', position: 10, color: '#0284c7', isPremium: true, premiumPrice: 15 },
    { id: 12, name: '凤凰战机', price: 0, unlocked: false, equipped: false, image: 'assets/images/photo.png', position: 11, color: '#f43f5e', isPremium: true, premiumPrice: 20 }
];

// 皮肤图片缓存
window.skinImages = {};

// 预加载皮肤图片
function preloadSkinImages() {
    const uniqueImages = [...new Set(skins.map(skin => skin.image))];
    uniqueImages.forEach(imgPath => {
        const img = new Image();
        img.src = imgPath;
        window.skinImages[imgPath] = img;
    });
}

// 当前选中的皮肤
let selectedSkin = 1;

// 关卡数据 - 20关，分数每次加2000
const levels = [
    { id: 1, name: '关卡 1', scoreRequired: 0, unlocked: true, waves: 3, enemySpeed: 1.0, enemyCount: 3 },
    { id: 2, name: '关卡 2', scoreRequired: 2000, unlocked: false, waves: 4, enemySpeed: 1.2, enemyCount: 4 },
    { id: 3, name: '关卡 3', scoreRequired: 4000, unlocked: false, waves: 5, enemySpeed: 1.4, enemyCount: 5 },
    { id: 4, name: '关卡 4', scoreRequired: 6000, unlocked: false, waves: 6, enemySpeed: 1.6, enemyCount: 6 },
    { id: 5, name: '关卡 5', scoreRequired: 8000, unlocked: false, waves: 7, enemySpeed: 1.8, enemyCount: 7 },
    { id: 6, name: '关卡 6', scoreRequired: 10000, unlocked: false, waves: 8, enemySpeed: 2.0, enemyCount: 8 },
    { id: 7, name: '关卡 7', scoreRequired: 12000, unlocked: false, waves: 9, enemySpeed: 2.2, enemyCount: 9 },
    { id: 8, name: '关卡 8', scoreRequired: 14000, unlocked: false, waves: 10, enemySpeed: 2.4, enemyCount: 10 },
    { id: 9, name: '关卡 9', scoreRequired: 16000, unlocked: false, waves: 11, enemySpeed: 2.6, enemyCount: 11 },
    { id: 10, name: '关卡 10', scoreRequired: 18000, unlocked: false, waves: 12, enemySpeed: 2.8, enemyCount: 12 },
    { id: 11, name: '关卡 11', scoreRequired: 20000, unlocked: false, waves: 13, enemySpeed: 3.0, enemyCount: 13 },
    { id: 12, name: '关卡 12', scoreRequired: 22000, unlocked: false, waves: 14, enemySpeed: 3.2, enemyCount: 14 },
    { id: 13, name: '关卡 13', scoreRequired: 24000, unlocked: false, waves: 15, enemySpeed: 3.4, enemyCount: 15 },
    { id: 14, name: '关卡 14', scoreRequired: 26000, unlocked: false, waves: 16, enemySpeed: 3.6, enemyCount: 16 },
    { id: 15, name: '关卡 15', scoreRequired: 28000, unlocked: false, waves: 17, enemySpeed: 3.8, enemyCount: 17 },
    { id: 16, name: '关卡 16', scoreRequired: 30000, unlocked: false, waves: 18, enemySpeed: 4.0, enemyCount: 18 },
    { id: 17, name: '关卡 17', scoreRequired: 32000, unlocked: false, waves: 19, enemySpeed: 4.2, enemyCount: 19 },
    { id: 18, name: '关卡 18', scoreRequired: 34000, unlocked: false, waves: 20, enemySpeed: 4.4, enemyCount: 20 },
    { id: 19, name: '关卡 19', scoreRequired: 36000, unlocked: false, waves: 21, enemySpeed: 4.6, enemyCount: 21 },
    { id: 20, name: '关卡 20', scoreRequired: 38000, unlocked: false, waves: 22, enemySpeed: 5.0, enemyCount: 25 }
];

// 跳关技能
let skipLevelTokens = 2;
let selectedCharacter = 1;
let selectedCharacter2 = 1; // 玩家2选择的角色

// 输入控制
let keys = {};
let mouse = { x: 0, y: 0 };
let controlMode = 'keyboard';

// 游戏设置
let settings = {
    volume: 70,
    difficulty: 'normal',
    control: 'keyboard'
};

// 游戏难度与氛围系统
const difficultySettings = {
    stages: [
        { scoreThreshold: 0, difficultyMultiplier: 1.0, bgm: 'assets/sounds/bgm.mp3', name: '轻松' },
        { scoreThreshold: 5000, difficultyMultiplier: 1.3, bgm: 'assets/sounds/bgm_intense.mp3', name: '紧张' },
        { scoreThreshold: 15000, difficultyMultiplier: 1.6, bgm: 'assets/sounds/bgm_boss.mp3', name: '危机' },
        { scoreThreshold: 25000, difficultyMultiplier: 2.0, bgm: 'assets/sounds/bgm_boss.mp3', name: '终极' }
    ],
    boss: {
        scoreThreshold: 30000,
        health: 10000,
        speed: 2,
        damage: 50,
        points: 10000
    }
};

// 当前难度阶段
let currentDifficultyStage = 0;
let bossEncountered = false;

// 检查并更新难度阶段
function checkDifficultyStage() {
    const totalStages = difficultySettings.stages.length;
    for (let i = totalStages - 1; i >= 0; i--) {
        if (score >= difficultySettings.stages[i].scoreThreshold) {
            if (i !== currentDifficultyStage) {
                currentDifficultyStage = i;
                // 切换BGM
                if (audioSystem) {
                    const newBgm = difficultySettings.stages[i].bgm;
                    audioSystem.loadMusic(newBgm).then(() => {
                        audioSystem.playMusic();
                    }).catch(e => console.error('Error loading BGM:', e));
                }
                console.log(`难度阶段变更: ${difficultySettings.stages[i].name} (${difficultySettings.stages[i].difficultyMultiplier}x)`);
            }
            break;
        }
    }
    
    // 检查BOSS出场条件
    if (score >= difficultySettings.boss.scoreThreshold && !bossEncountered) {
        spawnBoss();
    }
}

// 生成BOSS
function spawnBoss() {
    bossEncountered = true;
    
    // 播放BOSS出场动画
    showBossIntro();
    
    // 生成BOSS敌人
    const boss = new Enemy(
        canvas.width / 2 - 100,
        -200,
        200,
        200,
        difficultySettings.boss.speed,
        difficultySettings.boss.health,
        difficultySettings.boss.damage,
        difficultySettings.boss.points,
        'boss'
    );
    
    enemies.push(boss);
    console.log('BOSS出现！');
}

// BOSS出场动画
function showBossIntro() {
    // 创建BOSS出场动画元素
    const bossIntro = document.createElement('div');
    bossIntro.id = 'bossIntro';
    bossIntro.style.position = 'fixed';
    bossIntro.style.top = '0';
    bossIntro.style.left = '0';
    bossIntro.style.width = '100%';
    bossIntro.style.height = '100%';
    bossIntro.style.backgroundColor = 'rgba(0, 0, 0, 0.9)';
    bossIntro.style.display = 'flex';
    bossIntro.style.alignItems = 'center';
    bossIntro.style.justifyContent = 'center';
    bossIntro.style.zIndex = '1000';
    bossIntro.style.fontSize = '3rem';
    bossIntro.style.color = '#ff6b6b';
    bossIntro.style.textShadow = '0 0 20px #ff6b6b';
    bossIntro.style.animation = 'bossIntro 3s ease-out forwards';
    
    bossIntro.innerHTML = `
        <div>
            <div style="margin-bottom: 20px;">终极BOSS出现！</div>
            <div style="font-size: 1.5rem; color: #ffd93d;">准备战斗！</div>
        </div>
    `;
    
    document.body.appendChild(bossIntro);
    
    // 添加CSS动画
    const style = document.createElement('style');
    style.textContent = `
        @keyframes bossIntro {
            0% { opacity: 0; transform: scale(0.5); }
            50% { opacity: 1; transform: scale(1.1); }
            100% { opacity: 0; transform: scale(1); }
        }
    `;
    document.head.appendChild(style);
    
    // 3秒后移除动画
    setTimeout(() => {
        if (bossIntro) {
            document.body.removeChild(bossIntro);
        }
        if (style) {
            document.head.removeChild(style);
        }
    }, 3000);
}

// 游戏初始化
function initGame() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    
    // 设置画布尺寸
    canvas.width = 800;
    canvas.height = 600;
    
    // 预加载皮肤图片
    preloadSkinImages();
    
    // 初始化特效系统
    effectSystem = new EffectSystem();
    
    // 初始化成就系统
    initAchievements();
    
    // 初始化音频系统
    if (!audioSystem) {
        audioSystem = new Audio();
        audioSystem.setVolume(settings.volume / 100);
        
        // 加载背景音乐
        audioSystem.loadMusic('assets/sounds/bgm.mp3').then(() => {
            audioSystem.playMusic();
        }).catch(e => console.error('Error loading music:', e));
        
        // 加载音效
        const soundList = {
            shoot: 'assets/sounds/shoot.mp3',
            explosion: 'assets/sounds/explosion.mp3',
            powerUp: 'assets/sounds/powerup.mp3',
            hit: 'assets/sounds/hit.mp3',
            special: 'assets/sounds/special.mp3'
        };
        
        audioSystem.preloadAudios(soundList).catch(e => console.error('Error loading sounds:', e));
    } else {
        // 播放背景音乐
        audioSystem.playMusic();
    }
    
    // 初始化玩家
    if (gameMode === 'twoPlayer') {
        // 双人模式 - 使用各自选择的角色
        player1 = new Player(selectedCharacter);
        player1.x = canvas.width / 4 - player1.width / 2;
        player1.y = canvas.height - 100;
        player1.color = '#42a5f5'; // 蓝色
        
        player2 = new Player(selectedCharacter2);
        player2.x = canvas.width * 3 / 4 - player2.width / 2;
        player2.y = canvas.height - 100;
        player2.color = '#ff7043'; // 橙色
    } else {
        // 单人模式
        player1 = new Player(selectedCharacter);
        player2 = null;
    }
    
    // 重置游戏状态
    enemies = [];
    bullets = [];
    powerUps = [];
    boss = null;
    score = 0;
    score2 = 0;
    lives = 3;
    lives2 = 3;
    level = 1;
    currentLevel = selectedLevel; // 使用选定的关卡
    energy = 100;
    energy2 = 100;
    enemiesKilled = 0;
    wave = 1;
    waveEnemies = 0;
    maxWaveEnemies = 10;
    bossSpawned = false;
    
    // 更新UI
    updateUI();
    
    // 开始游戏循环
    gameLoopId = requestAnimationFrame(gameLoop);
}

// 游戏主循环
function gameLoop() {
    if (gameState === 'playing') {
        try {
            // 清空画布
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // 绘制背景
            drawBackground();
            
            // 检查难度阶段
            checkDifficultyStage();
            
            // 更新特效系统
            if (effectSystem) {
                effectSystem.update();
            }
            
            // 确保玩家对象存在
            if (player1) {
                // 更新和绘制玩家
                if (gameMode === 'twoPlayer' && player2) {
                    // 双人模式
                    updateTwoPlayerControls();
                    player1.update();
                    player1.draw();
                    player2.update();
                    player2.draw();
                } else {
                    // 单人模式
                    player1.update();
                    player1.draw();
                    
                    // 单人模式控制
                    if (keys[' ']) {
                        player1.shoot('player1');
                    }
                    // 全屏清怪技能 - Shift键
                    if (keys['Shift'] && energy >= 50) {
                        player1.useSpecial();
                        energy -= 50;
                        updateUI();
                    }
                    // 护盾技能 - Z键
                    if (keys['z'] && energy >= 30 && !player1.skillShield) {
                        player1.useShieldSkill();
                        energy -= 30;
                        updateUI();
                    }
                    // 时间减缓技能 - X键
                    if (keys['x'] && energy >= 40) {
                        player1.useTimeSlowSkill();
                        energy -= 40;
                        updateUI();
                    }
                    // 火力全开技能 - C键
                    if (keys['c'] && energy >= 35 && !player1.skillRapidFire) {
                        player1.useRapidFireSkill();
                        energy -= 35;
                        updateUI();
                    }
                    // 生命恢复技能 - V键
                    if (keys['v'] && energy >= 45) {
                        player1.useHealSkill();
                        energy -= 45;
                        updateUI();
                    }
                }
            }
            
            // 生成敌人
            spawnEnemies();
            
            // 更新和绘制敌人
            for (let i = enemies.length - 1; i >= 0; i--) {
                try {
                    enemies[i].update();
                    enemies[i].draw();
                    
                    // 敌人射击
                    enemies[i].shoot();
                    
                    // 检测碰撞
                    if (player1) {
                        if (gameMode === 'twoPlayer' && player2) {
                            if (checkCollision(player1, enemies[i])) {
                                player1.takeDamage();
                                enemies.splice(i, 1);
                            } else if (checkCollision(player2, enemies[i])) {
                                player2.takeDamage();
                                enemies.splice(i, 1);
                            }
                        } else {
                            if (checkCollision(player1, enemies[i])) {
                                player1.takeDamage();
                                enemies.splice(i, 1);
                            }
                        }
                    }
                } catch (e) {
                    console.error('Enemy update error:', e);
                    enemies.splice(i, 1);
                }
            }
            
            // 更新和绘制子弹
            for (let i = bullets.length - 1; i >= 0; i--) {
                try {
                    bullets[i].update();
                    bullets[i].draw();
                    
                    // 检测子弹碰撞
                    if (bullets[i].type === 'player') {
                        // 检测是否击中敌人
                        for (let j = enemies.length - 1; j >= 0; j--) {
                            if (checkCollision(bullets[i], enemies[j])) {
                                // 敌人被击中
                            if (effectSystem) {
                                effectSystem.createHitEffect(enemies[j].x + enemies[j].width / 2, enemies[j].y + enemies[j].height / 2);
                            }
                            enemies[j].takeDamage();
                                // 记录得分
                                if (bullets[i].player === 'player1') {
                                    score += enemies[j].points;
                                } else if (bullets[i].player === 'player2') {
                                    score2 += enemies[j].points;
                                }
                                bullets.splice(i, 1);
                                break;
                            }
                        }
                        
                        // 检测是否击中Boss
                        if (boss && checkCollision(bullets[i], boss)) {
                            boss.takeDamage();
                            // 记录得分
                            if (bullets[i].player === 'player1') {
                                score += 100;
                            } else if (bullets[i].player === 'player2') {
                                score2 += 100;
                            }
                            bullets.splice(i, 1);
                        }
                        
                        // PK模式：检测是否击中另一个玩家
                        if (twoPlayerMode === 'versus') {
                            if (bullets[i].player === 'player1' && player2) {
                                if (checkCollision(bullets[i], player2)) {
                                    player2.takeDamage();
                                    // 玩家1得分
                                    score += 100;
                                    bullets.splice(i, 1);
                                }
                            } else if (bullets[i].player === 'player2' && player1) {
                                if (checkCollision(bullets[i], player1)) {
                                    player1.takeDamage();
                                    // 玩家2得分
                                    score2 += 100;
                                    bullets.splice(i, 1);
                                }
                            }
                        }
                    } else if (bullets[i].type === 'enemy') {
                        // 检测是否击中玩家
                        if (player1) {
                            if (gameMode === 'twoPlayer' && player2) {
                                if (checkCollision(bullets[i], player1)) {
                                    player1.takeDamage();
                                    bullets.splice(i, 1);
                                } else if (checkCollision(bullets[i], player2)) {
                                    player2.takeDamage();
                                    bullets.splice(i, 1);
                                }
                            } else {
                                if (checkCollision(bullets[i], player1)) {
                                    player1.takeDamage();
                                    bullets.splice(i, 1);
                                }
                            }
                        }
                    }
                    
                    // 移除出界的子弹
                    if (bullets[i] && (bullets[i].y < 0 || bullets[i].y > canvas.height)) {
                        bullets.splice(i, 1);
                    }
                } catch (e) {
                    console.error('Bullet update error:', e);
                    bullets.splice(i, 1);
                }
            }
            
            // 更新和绘制道具
            for (let i = powerUps.length - 1; i >= 0; i--) {
                try {
                    powerUps[i].update();
                    powerUps[i].draw();
                    
                    // 检测玩家是否收集道具
                    if (player1) {
                        if (gameMode === 'twoPlayer' && player2) {
                            if (checkCollision(player1, powerUps[i])) {
                                powerUps[i].applyEffect(player1);
                                powerUps.splice(i, 1);
                            } else if (checkCollision(player2, powerUps[i])) {
                                powerUps[i].applyEffect(player2);
                                powerUps.splice(i, 1);
                            }
                        } else {
                            if (checkCollision(player1, powerUps[i])) {
                                powerUps[i].applyEffect(player1);
                                powerUps.splice(i, 1);
                            }
                        }
                    }
                    
                    // 移除出界的道具
                    if (powerUps[i] && powerUps[i].y > canvas.height) {
                        powerUps.splice(i, 1);
                    }
                } catch (e) {
                    console.error('PowerUp update error:', e);
                    powerUps.splice(i, 1);
                }
            }
            
            // 更新和绘制Boss
            if (boss) {
                try {
                    boss.update();
                    boss.draw();
                } catch (e) {
                    console.error('Boss update error:', e);
                    boss = null;
                }
            }
            
            // 绘制特效系统
            if (effectSystem) {
                effectSystem.draw(ctx);
            }
            
            // 检查关卡进度
            checkLevelProgress();
        } catch (e) {
            console.error('Game loop error:', e);
            // 游戏出错时，切换到游戏结束状态
            endGame(false);
        }
    }
    
    // 继续游戏循环
    gameLoopId = requestAnimationFrame(gameLoop);
}

// 绘制背景
function drawBackground() {
    // 绘制星空背景
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 绘制网格线
    ctx.strokeStyle = 'rgba(66, 153, 225, 0.1)';
    ctx.lineWidth = 1;
    
    for (let x = 0; x < canvas.width; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    
    for (let y = 0; y < canvas.height; y += 50) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

// 生成敌人
function spawnEnemies() {
    if (gameState !== 'playing') return;
    
    // 获取当前关卡数据，使用固定难度设置
    const currentLevelData = levels.find(l => l.id === currentLevel) || levels[0];
    const baseEnemySpeed = currentLevelData.enemySpeed || 1.0;
    const baseEnemyCount = currentLevelData.enemyCount || 3;
    
    // 生成率 - 固定值，不随游戏进程变化
    const spawnRate = 0.02;
    // 最大敌人数量 - 使用关卡预设值
    const maxEnemies = baseEnemyCount;
    
    // 普通敌人
    if (enemies.length < maxEnemies && !bossSpawned) {
        if (Math.random() < spawnRate) {
            const enemy = new Enemy();
            // 使用关卡预设的固定速度
            enemy.speed = baseEnemySpeed;
            enemies.push(enemy);
            if (waveEnemies < maxWaveEnemies) {
                waveEnemies++;
            }
        }
    }
    
    // 精英敌人 - 根据关卡出现
    if (currentLevel >= 3 && enemies.length < maxEnemies && !bossSpawned) {
        const eliteSpawnRate = 0.005;
        if (Math.random() < eliteSpawnRate) {
            const eliteEnemy = new EliteEnemy();
            // 精英敌人速度略慢于普通敌人
            eliteEnemy.speed = baseEnemySpeed * 0.8;
            enemies.push(eliteEnemy);
        }
    }
    
    // Boss
    if (waveEnemies >= maxWaveEnemies && !bossSpawned) {
        boss = new Boss(level);
        // Boss速度固定
        boss.speed = baseEnemySpeed * 0.5;
        bossSpawned = true;
    }
}

// 检查关卡进度
function checkLevelProgress() {
    if (bossSpawned && !boss) {
        // Boss被击败
        level++;
        wave++;
        waveEnemies = 0;
        maxWaveEnemies = 10 + (level - 1) * 5;
        bossSpawned = false;
        
        // 增加玩家属性
        if (player1) {
            player1.levelUp();
        }
        
        // 更新UI
        updateUI();
        
        // 检查游戏模式
        if (gameMode === 'classic' && level > 5) {
            // 经典模式通关
            endGame(true);
        } else if (gameMode === 'boss' && level > 3) {
            // Boss挑战模式通关
            endGame(true);
        }
    }
    
    // 确保即使在波次之间也有敌人生成
    // 如果当前没有敌人且没有Boss，强制生成一些敌人
    if (enemies.length === 0 && !boss && gameState === 'playing') {
        // 生成一些敌人，避免空窗期
        for (let i = 0; i < 2; i++) {
            const enemy = new Enemy();
            enemy.speed = 1 + Math.random() * 0.5;
            enemies.push(enemy);
            if (waveEnemies < maxWaveEnemies) {
                waveEnemies++;
            }
        }
    }
}

// 检测碰撞
function checkCollision(obj1, obj2) {
    return (
        obj1.x < obj2.x + obj2.width &&
        obj1.x + obj1.width > obj2.x &&
        obj1.y < obj2.y + obj2.height &&
        obj1.y + obj1.height > obj2.y
    );
}

// 更新UI
function updateUI() {
    if (gameMode === 'twoPlayer') {
        // 双人模式UI
        document.getElementById('score').textContent = `玩家1: ${score} | 玩家2: ${score2}`;
        document.getElementById('lives').textContent = `玩家1: ${lives} | 玩家2: ${lives2}`;
        document.getElementById('energy').textContent = `玩家1: ${Math.floor(energy)} | 玩家2: ${Math.floor(energy2)}`;
    } else {
        // 单人模式UI
        document.getElementById('score').textContent = score;
        document.getElementById('lives').textContent = lives;
        document.getElementById('energy').textContent = energy;
    }
    
    document.getElementById('level').textContent = level;
    
    // 游戏结束时更新
    document.getElementById('finalScore').textContent = score;
    document.getElementById('finalLevel').textContent = level;
    document.getElementById('enemiesKilled').textContent = enemiesKilled;
}

// 开始游戏
function startGame(mode) {
    gameMode = mode;
    gameState = 'playing';
    
    // 隐藏菜单，显示游戏界面
    document.getElementById('mainMenu').style.display = 'none';
    document.getElementById('settingsMenu').style.display = 'none';
    document.getElementById('levelSelectMenu').style.display = 'none';
    document.getElementById('gameScreen').style.display = 'flex';
    document.getElementById('pauseMenu').style.display = 'none';
    document.getElementById('gameOverMenu').style.display = 'none';
    
    // 初始化游戏
    initGame();
}

// 暂停游戏
function togglePause() {
    if (gameState === 'playing') {
        gameState = 'paused';
        document.getElementById('pauseMenu').style.display = 'flex';
    } else if (gameState === 'paused') {
        gameState = 'playing';
        document.getElementById('pauseMenu').style.display = 'none';
    }
}

// 战斗结束CG动画
function playEndGameAnimation(victory = false, canGoToNextLevel = false) {
    let animationFrameId;
    let progress = 0;
    const duration = 2000; // 动画持续时间（毫秒）
    
    function animate() {
        // 清空画布
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // 绘制背景
        drawBackground();
        
        // 计算动画进度
        progress += 16; // 假设60fps
        const t = Math.min(progress / duration, 1);
        
        if (victory) {
            // 胜利动画
            drawVictoryAnimation(t);
        } else {
            // 失败动画
            drawDefeatAnimation(t);
        }
        
        if (t < 1) {
            animationFrameId = requestAnimationFrame(animate);
        } else {
            // 动画结束，显示游戏结束菜单
            document.getElementById('gameOverMenu').style.display = 'flex';
            // 设置下一关按钮显示状态
            const nextLevelBtn = document.getElementById('nextLevelBtn');
            if (nextLevelBtn) {
                nextLevelBtn.style.display = canGoToNextLevel ? 'inline-block' : 'none';
            }
            // 确保所有动画循环都被取消
            cancelAnimationFrame(animationFrameId);
        }
    }
    
    animate();
}

// 绘制胜利动画
function drawVictoryAnimation(t) {
    // 绘制庆祝粒子
    for (let i = 0; i < 100; i++) {
        const angle = (i * 3.6) * Math.PI / 180;
        const distance = t * 200;
        const x = canvas.width / 2 + Math.cos(angle) * distance;
        const y = canvas.height / 2 + Math.sin(angle) * distance;
        
        ctx.fillStyle = `rgba(76, 175, 80, ${1 - t})`;
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // 绘制胜利文字
    ctx.font = '48px Orbitron';
    ctx.fillStyle = `rgba(76, 175, 80, ${t})`;
    ctx.textAlign = 'center';
    ctx.fillText('胜利！', canvas.width / 2, canvas.height / 2);
}

// 绘制失败动画
function drawDefeatAnimation(t) {
    // 绘制爆炸效果
    for (let i = 0; i < 50; i++) {
        const angle = Math.random() * Math.PI * 2;
        const distance = t * 300;
        const x = canvas.width / 2 + Math.cos(angle) * distance;
        const y = canvas.height / 2 + Math.sin(angle) * distance;
        
        ctx.fillStyle = `rgba(244, 67, 54, ${1 - t})`;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // 绘制失败文字
    ctx.font = '48px Orbitron';
    ctx.fillStyle = `rgba(244, 67, 54, ${t})`;
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束', canvas.width / 2, canvas.height / 2);
}

// 结束游戏
function endGame(victory = false) {
    try {
        gameState = 'gameOver';
        
        // 停止背景音乐
        if (audioSystem) {
            try {
                audioSystem.stopMusic();
            } catch (e) {
                console.error('Error stopping music:', e);
            }
        }
        
        // 检查是否解锁下一关
        let canGoToNextLevel = false;
        try {
            const currentLevelData = levels.find(level => level.id === currentLevel);
            if (currentLevelData) {
                const nextLevel = levels.find(level => level.id === currentLevel + 1);
                if (nextLevel && score >= currentLevelData.scoreRequired) {
                    nextLevel.unlocked = true;
                    canGoToNextLevel = true;
                }
            }
        } catch (e) {
            console.error('Error checking level unlock:', e);
        }
        
        // 隐藏游戏屏幕，但保持可见以播放动画
        try {
            document.getElementById('gameScreen').style.display = 'flex';
            document.getElementById('gameOverMenu').style.display = 'none';
        } catch (e) {
            console.error('Error updating UI elements:', e);
        }
        
        // 更新游戏结束信息
        try {
            document.getElementById('finalScore').textContent = score;
            document.getElementById('finalLevel').textContent = level;
            document.getElementById('enemiesKilled').textContent = enemiesKilled;
            
            // 显示不同的结束信息
            const gameOverMessage = document.getElementById('gameOverMessage');
            if (victory) {
                gameOverMessage.textContent = '胜利！';
                gameOverMessage.style.color = '#4CAF50';
            } else {
                gameOverMessage.textContent = '游戏结束';
                gameOverMessage.style.color = '#f44336';
            }
        } catch (e) {
            console.error('Error updating game over message:', e);
        }
        
        // 取消游戏循环
        try {
            cancelAnimationFrame(gameLoopId);
        } catch (e) {
            console.error('Error canceling game loop:', e);
        }
        
        // 播放战斗结束动画
        try {
            playEndGameAnimation(victory, canGoToNextLevel);
        } catch (e) {
            console.error('Error playing end game animation:', e);
            // 如果动画播放失败，直接显示游戏结束菜单
            try {
                document.getElementById('gameOverMenu').style.display = 'flex';
                // 设置下一关按钮显示状态
                const nextLevelBtn = document.getElementById('nextLevelBtn');
                if (nextLevelBtn) {
                    nextLevelBtn.style.display = canGoToNextLevel ? 'inline-block' : 'none';
                }
            } catch (e2) {
                console.error('Error showing game over menu:', e2);
            }
        }
    } catch (e) {
        console.error('Error in endGame function:', e);
        // 发生错误时，强制显示游戏结束菜单
        try {
            document.getElementById('gameOverMenu').style.display = 'flex';
        } catch (e2) {
            console.error('Error showing game over menu:', e2);
        }
    }
}

// 重新开始游戏
function restartGame() {
    startGame(gameMode);
}

// 进入下一关
function nextLevel() {
    currentLevel++;
    selectedLevel = currentLevel;
    startGame(gameMode);
}

// 返回主菜单
function backToMenu() {
    gameState = 'menu';
    
    // 隐藏所有界面，显示主菜单
    document.getElementById('mainMenu').style.display = 'flex';
    document.getElementById('settingsMenu').style.display = 'none';
    document.getElementById('gameScreen').style.display = 'none';
    document.getElementById('pauseMenu').style.display = 'none';
    document.getElementById('gameOverMenu').style.display = 'none';
    
    // 取消游戏循环
    cancelAnimationFrame(gameLoopId);
}

// 显示玩法说明菜单
function showInstructions() {
    document.getElementById('mainMenu').style.display = 'none';
    document.getElementById('instructionsMenu').style.display = 'flex';
}

// 显示双人模式菜单
function showTwoPlayerMode() {
    document.getElementById('mainMenu').style.display = 'none';
    document.getElementById('twoPlayerMenu').style.display = 'flex';
}

// 开始双人游戏
function startTwoPlayerGame(mode) {
    twoPlayerMode = mode;
    gameMode = 'twoPlayer';
    gameState = 'playing';
    
    // 隐藏菜单，显示游戏界面
    document.getElementById('mainMenu').style.display = 'none';
    document.getElementById('twoPlayerMenu').style.display = 'none';
    document.getElementById('gameScreen').style.display = 'flex';
    document.getElementById('pauseMenu').style.display = 'none';
    document.getElementById('gameOverMenu').style.display = 'none';
    
    // 初始化游戏
    initGame();
}

// 显示皮肤商店
function showSkinShop() {
    document.getElementById('mainMenu').style.display = 'none';
    document.getElementById('skinShopMenu').style.display = 'flex';
    generateSkinList();
}

// 生成皮肤列表
function generateSkinList() {
    const skinList = document.getElementById('skinList');
    skinList.innerHTML = '';
    
    skins.forEach(skin => {
        const skinItem = document.createElement('div');
        skinItem.className = `skin-item ${skin.unlocked ? 'unlocked' : 'locked'}`;
        
        // 计算背景位置百分比
        const totalSkins = 12;
        const bgPosition = (skin.position / (totalSkins - 1)) * 100;
        
        skinItem.innerHTML = `
            <div class="skin-preview" style="background-color: ${skin.unlocked ? `rgba(${hexToRgb(skin.color)}, 0.2)` : 'rgba(255, 152, 0, 0.2)'}">
                <div class="skin-sprite" style="background-image: url('${skin.image}'); background-position: ${bgPosition}% 50%;"></div>
            </div>
            <div class="skin-name">${skin.name}</div>
            <div class="skin-price">
                ${skin.unlocked ? '已解锁' : skin.isPremium ? `¥${skin.premiumPrice}` : `分数: ${skin.price}`}
            </div>
            <button class="skin-button ${skin.equipped ? 'equipped' : ''}" onclick="${skin.unlocked ? `equipSkin(${skin.id})` : skin.isPremium ? `showPayment(${skin.id})` : `buySkin(${skin.id})`}">
                ${skin.equipped ? '已装备' : skin.unlocked ? '装备' : skin.isPremium ? '购买' : '解锁'}
            </button>
        `;
        
        skinList.appendChild(skinItem);
    });
}

// 购买皮肤
function buySkin(skinId) {
    const skin = skins.find(s => s.id === skinId);
    if (!skin) return;
    
    if (score >= skin.price) {
        skin.unlocked = true;
        score -= skin.price;
        updateUI();
        generateSkinList();
        alert(`成功解锁 ${skin.name}！`);
    } else {
        alert(`分数不足，需要 ${skin.price} 分才能解锁此皮肤！`);
    }
}

// 装备皮肤
function equipSkin(skinId) {
    // 取消所有皮肤的装备状态
    skins.forEach(s => s.equipped = false);
    // 装备选中的皮肤
    const skin = skins.find(s => s.id === skinId);
    if (skin) {
        skin.equipped = true;
        selectedSkin = skinId;
        generateSkinList();
        alert(`已装备 ${skin.name}！`);
    }
}

// 显示支付界面
function showPayment(skinId) {
    const skin = skins.find(s => s.id === skinId);
    if (!skin) return;
    
    document.getElementById('skinShopMenu').style.display = 'none';
    document.getElementById('paymentMenu').style.display = 'flex';
    document.getElementById('amount').value = `¥${skin.premiumPrice}`;
    
    // 存储当前要购买的皮肤ID
    window.currentSkinId = skinId;
}

// 处理支付
function processPayment() {
    const phone = document.getElementById('phone').value;
    const paymentMethod = document.getElementById('paymentMethod').value;
    const amount = document.getElementById('amount').value;
    
    if (!phone) {
        alert('请输入手机号码！');
        return;
    }
    
    // 模拟支付过程
    alert(`支付成功！金额：${amount}，支付方式：${paymentMethod}，手机号码：${phone}`);
    
    // 解锁皮肤
    const skinId = window.currentSkinId;
    const skin = skins.find(s => s.id === skinId);
    if (skin) {
        skin.unlocked = true;
        equipSkin(skinId);
    }
    
    // 关闭支付界面
    closePayment();
}

// 关闭支付界面
function closePayment() {
    document.getElementById('paymentMenu').style.display = 'none';
    document.getElementById('skinShopMenu').style.display = 'flex';
    window.currentSkinId = null;
}

// 辅助函数：将十六进制颜色转换为RGB
function hexToRgb(hex) {
    // 移除#号
    hex = hex.replace('#', '');
    
    // 解析RGB值
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    
    return `${r}, ${g}, ${b}`;
}

// 显示角色选择菜单
function showCharacterSelect() {
    document.getElementById('mainMenu').style.display = 'none';
    document.getElementById('characterSelectMenu').style.display = 'flex';
    generateCharacterList();
}

// 生成角色列表
function generateCharacterList() {
    const characterList = document.getElementById('characterList');
    characterList.innerHTML = '';
    
    characters.forEach(character => {
        const characterItem = document.createElement('div');
        characterItem.className = `character-item ${selectedCharacter === character.id ? 'selected' : ''}`;
        characterItem.onclick = () => selectCharacter(character.id);
        
        characterItem.innerHTML = `
            <div class="character-preview">${character.icon}</div>
            <div class="character-name">${character.name}</div>
            <div class="character-stats">
                <p>速度: ${character.speed}</p>
                <p>武器: ${character.weaponLevel}级</p>
                <p>护盾: ${character.shield}</p>
                <p>技能: ${character.specialPower}</p>
            </div>
        `;
        
        characterList.appendChild(characterItem);
    });
}

// 选择角色
function selectCharacter(characterId) {
    selectedCharacter = characterId;
    generateCharacterList();
}

// 确认角色选择
function confirmCharacter() {
    document.getElementById('characterSelectMenu').style.display = 'none';
    showLevelSelect();
}

// 生成双人模式角色列表
function generateTwoPlayerCharacterList() {
    // 玩家1角色列表
    const characterList1 = document.getElementById('characterListPlayer1');
    characterList1.innerHTML = '';
    
    characters.forEach(character => {
        const characterItem = document.createElement('div');
        characterItem.className = `character-item ${selectedCharacter === character.id ? 'selected' : ''}`;
        characterItem.onclick = () => selectCharacterForPlayer(1, character.id);
        
        characterItem.innerHTML = `
            <div class="character-preview">${character.icon}</div>
            <div class="character-name">${character.name}</div>
            <div class="character-stats">
                <p>速度: ${character.speed}</p>
                <p>武器: ${character.weaponLevel}级</p>
                <p>护盾: ${character.shield}</p>
            </div>
        `;
        
        characterList1.appendChild(characterItem);
    });
    
    // 玩家2角色列表
    const characterList2 = document.getElementById('characterListPlayer2');
    characterList2.innerHTML = '';
    
    characters.forEach(character => {
        const characterItem = document.createElement('div');
        characterItem.className = `character-item ${selectedCharacter2 === character.id ? 'selected' : ''}`;
        characterItem.onclick = () => selectCharacterForPlayer(2, character.id);
        
        characterItem.innerHTML = `
            <div class="character-preview">${character.icon}</div>
            <div class="character-name">${character.name}</div>
            <div class="character-stats">
                <p>速度: ${character.speed}</p>
                <p>武器: ${character.weaponLevel}级</p>
                <p>护盾: ${character.shield}</p>
            </div>
        `;
        
        characterList2.appendChild(characterItem);
    });
    
    // 更新已选择角色信息
    updateSelectedCharacterInfo();
}

// 为玩家选择角色
function selectCharacterForPlayer(player, characterId) {
    if (player === 1) {
        selectedCharacter = characterId;
    } else {
        selectedCharacter2 = characterId;
    }
    generateTwoPlayerCharacterList();
}

// 更新已选择角色信息显示
function updateSelectedCharacterInfo() {
    const char1 = characters.find(c => c.id === selectedCharacter);
    const char2 = characters.find(c => c.id === selectedCharacter2);
    
    document.getElementById('selectedCharacterInfo1').textContent = `已选择: ${char1 ? char1.name : '闪电战机'}`;
    document.getElementById('selectedCharacterInfo2').textContent = `已选择: ${char2 ? char2.name : '闪电战机'}`;
}

// 确认双人模式角色选择
function confirmTwoPlayerCharacters() {
    document.getElementById('twoPlayerCharacterMenu').style.display = 'none';
    startGame('twoPlayer');
}

// 显示双人模式角色选择菜单
function showTwoPlayerCharacterSelect() {
    document.getElementById('mainMenu').style.display = 'none';
    document.getElementById('twoPlayerCharacterMenu').style.display = 'flex';
    generateTwoPlayerCharacterList();
}

// 返回主菜单
function backToMainMenu() {
    // 隐藏所有菜单，显示主菜单
    document.getElementById('characterSelectMenu').style.display = 'none';
    document.getElementById('levelSelectMenu').style.display = 'none';
    document.getElementById('instructionsMenu').style.display = 'none';
    document.getElementById('twoPlayerMenu').style.display = 'none';
    document.getElementById('skinShopMenu').style.display = 'none';
    document.getElementById('paymentMenu').style.display = 'none';
    document.getElementById('gameOverMenu').style.display = 'none';
    document.getElementById('gameScreen').style.display = 'none';
    document.getElementById('pauseMenu').style.display = 'none';
    document.getElementById('twoPlayerCharacterMenu').style.display = 'none';
    document.getElementById('mainMenu').style.display = 'flex';
    
    // 重置游戏状态
    gameState = 'menu';
    
    // 取消游戏循环
    cancelAnimationFrame(gameLoopId);
}

// 显示关卡选择菜单
function showLevelSelect() {
    document.getElementById('mainMenu').style.display = 'none';
    document.getElementById('characterSelectMenu').style.display = 'none';
    document.getElementById('levelSelectMenu').style.display = 'flex';
    generateLevelList();
    updateSkipLevelTokens();
}

// 生成关卡列表
function generateLevelList() {
    const levelList = document.getElementById('levelList');
    levelList.innerHTML = '';
    
    levels.forEach(level => {
        const levelItem = document.createElement('div');
        levelItem.className = `level-item ${level.unlocked ? 'unlocked' : 'locked'} ${selectedLevel === level.id ? 'selected' : ''}`;
        
        if (level.unlocked) {
            levelItem.onclick = () => selectLevel(level.id);
        }
        
        levelItem.innerHTML = `
            <div class="level-name">${level.name}</div>
            <div class="level-requirement">分数要求: ${level.scoreRequired}</div>
        `;
        
        levelList.appendChild(levelItem);
    });
}

// 选择关卡
function selectLevel(levelId) {
    selectedLevel = levelId;
    generateLevelList();
}

// 开始游戏（从关卡选择）
function startGameFromLevelSelect() {
    currentLevel = selectedLevel;
    startGame('classic');
}

// 跳过关卡
function skipLevel() {
    if (skipLevelTokens > 0) {
        // 找到第一个未解锁的关卡
        const firstLockedLevel = levels.find(level => !level.unlocked);
        if (firstLockedLevel) {
            firstLockedLevel.unlocked = true;
            skipLevelTokens--;
            updateSkipLevelTokens();
            generateLevelList();
        }
    }
}

// 更新跳关令牌显示
function updateSkipLevelTokens() {
    document.getElementById('skipLevelTokens').textContent = skipLevelTokens;
}



// 显示设置菜单
function showSettings() {
    document.getElementById('mainMenu').style.display = 'none';
    document.getElementById('settingsMenu').style.display = 'flex';
}

// 隐藏设置菜单
function hideSettings() {
    // 保存设置
    settings.volume = document.getElementById('volume').value;
    settings.difficulty = document.getElementById('difficulty').value;
    settings.control = document.getElementById('control').value;
    controlMode = settings.control;
    
    // 返回主菜单或暂停菜单
    if (gameState === 'menu') {
        document.getElementById('mainMenu').style.display = 'flex';
    } else if (gameState === 'paused') {
        document.getElementById('pauseMenu').style.display = 'flex';
    }
    document.getElementById('settingsMenu').style.display = 'none';
}

// 使用特殊技能
function useSpecial() {
    if (player && energy >= 50) {
        player.useSpecial();
        energy -= 50;
        updateUI();
    }
}

// 双人模式控制
function updateTwoPlayerControls() {
    // 玩家1控制
    if (keys[player1Keys.up] && player1.y > 0) {
        player1.y -= player1.speed;
    }
    if (keys[player1Keys.down] && player1.y < canvas.height - player1.height) {
        player1.y += player1.speed;
    }
    if (keys[player1Keys.left] && player1.x > 0) {
        player1.x -= player1.speed;
    }
    if (keys[player1Keys.right] && player1.x < canvas.width - player1.width) {
        player1.x += player1.speed;
    }
    if (keys[player1Keys.shoot]) {
        player1.shoot('player1');
    }
    if (keys[player1Keys.special] && energy >= 50) {
        player1.useSpecial();
        energy -= 50;
        updateUI();
    }
    // 护盾技能
    if (keys['z'] && energy >= 30 && !player1.skillShield) {
        player1.useShieldSkill();
        energy -= 30;
        updateUI();
    }
    // 时间减缓技能
    if (keys['x'] && energy >= 40) {
        player1.useTimeSlowSkill();
        energy -= 40;
        updateUI();
    }
    // 火力全开技能
    if (keys['c'] && energy >= 35 && !player1.skillRapidFire) {
        player1.useRapidFireSkill();
        energy -= 35;
        updateUI();
    }
    // 生命恢复技能
    if (keys['v'] && energy >= 45) {
        player1.useHealSkill();
        energy -= 45;
        updateUI();
    }
    
    // 玩家2控制
    if (keys[player2Keys.up] && player2.y > 0) {
        player2.y -= player2.speed;
    }
    if (keys[player2Keys.down] && player2.y < canvas.height - player2.height) {
        player2.y += player2.speed;
    }
    if (keys[player2Keys.left] && player2.x > 0) {
        player2.x -= player2.speed;
    }
    if (keys[player2Keys.right] && player2.x < canvas.width - player2.width) {
        player2.x += player2.speed;
    }
    if (keys[player2Keys.shoot]) {
        player2.shoot('player2');
    }
    if (keys[player2Keys.special] && energy2 >= 50) {
        player2.useSpecial();
        energy2 -= 50;
        updateUI();
    }
    // 护盾技能
    if (keys['r'] && energy2 >= 30 && !player2.skillShield) {
        player2.useShieldSkill();
        energy2 -= 30;
        updateUI();
    }
    // 时间减缓技能
    if (keys['f'] && energy2 >= 40) {
        player2.useTimeSlowSkill();
        energy2 -= 40;
        updateUI();
    }
    // 火力全开技能
    if (keys['g'] && energy2 >= 35 && !player2.skillRapidFire) {
        player2.useRapidFireSkill();
        energy2 -= 35;
        updateUI();
    }
    // 生命恢复技能
    if (keys['h'] && energy2 >= 45) {
        player2.useHealSkill();
        energy2 -= 45;
        updateUI();
    }
}

// 键盘事件监听
window.addEventListener('keydown', function(e) {
    keys[e.key] = true;
    
    if (gameMode !== 'twoPlayer' && gameState === 'playing' && player1) {
        // 阻止空格键默认行为（如页面滚动）
        if (e.key === ' ') {
            e.preventDefault();
        }
        
        // Shift键 - 全屏清怪
        if (e.key === 'Shift' && energy >= 50) {
            player1.useSpecial();
            energy -= 50;
            updateUI();
        }
        
        // Z键 - 护盾技能
        if (e.key === 'z' && energy >= 30 && !player1.skillShield) {
            player1.useShieldSkill();
            energy -= 30;
            updateUI();
        }
        
        // X键 - 时间减缓
        if (e.key === 'x' && energy >= 40) {
            player1.useTimeSlowSkill();
            energy -= 40;
            updateUI();
        }
        
        // C键 - 火力全开
        if (e.key === 'c' && energy >= 35 && !player1.skillRapidFire) {
            player1.useRapidFireSkill();
            energy -= 35;
            updateUI();
        }
        
        // V键 - 生命恢复
        if (e.key === 'v' && energy >= 45) {
            player1.useHealSkill();
            energy -= 45;
            updateUI();
        }
    }
    
    if (e.key === 'Escape' && gameState === 'playing') {
        togglePause();
    }
});

window.addEventListener('keyup', function(e) {
    keys[e.key] = false;
});

// 鼠标事件监听
window.addEventListener('mousemove', function(e) {
    if (controlMode === 'mouse' && gameState === 'playing') {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    }
});

window.addEventListener('click', function(e) {
    if (gameState === 'playing') {
        player.shoot();
    }
});

// 窗口大小调整
window.addEventListener('resize', function() {
    // 可以在这里添加响应式调整逻辑
});

// 加载游戏资源
window.onload = function() {
    try {
        // 预加载皮肤图片
        preloadSkinImages();
        
        // 初始化音频系统
        audioSystem = new Audio();
        audioSystem.setVolume(settings.volume / 100);
        
        // 初始化特效系统
        effectSystem = new EffectSystem();
        
        // 初始化成就系统
        initAchievements();
        
        // 显示主菜单
        document.getElementById('mainMenu').style.display = 'flex';
        
        console.log('游戏加载完成');
    } catch (e) {
        console.error('游戏加载失败:', e);
        // 如果初始化失败，至少显示主菜单
        try {
            document.getElementById('mainMenu').style.display = 'flex';
        } catch (e2) {
            console.error('无法显示主菜单:', e2);
        }
    }
};