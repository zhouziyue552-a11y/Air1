// 嘲讽语句列表
const taunts = [
    '你打不到我！',
    '太弱了！',
    '就这点本事？',
    '来追我呀！',
    '你的技术真烂！',
    '哈哈哈，好蠢！',
    '不堪一击！',
    '放弃吧！',
    '我是无敌的！',
    '菜鸟！'
];

class Enemy {
    constructor() {
        this.x = Math.random() * (canvas.width - 40);
        this.y = -50;
        this.width = 40;
        this.height = 40;
        this.speed = 2;
        this.health = 1;
        this.points = 10;
        this.shootCooldown = 0;
        this.maxShootCooldown = 120;
        this.movePattern = Math.floor(Math.random() * 3); // 0: 直线, 1: 左右移动, 2: 螺旋
        this.moveCounter = 0;
        this.direction = 1;
        // 嘲讽相关属性
        this.tauntCooldown = 0;
        this.maxTauntCooldown = Math.random() * 200 + 300;
        this.currentTaunt = null;
        this.tauntDuration = 0;
        this.maxTauntDuration = 120;
    }

    update() {
        // 移动
        switch (this.movePattern) {
            case 0:
                // 直线移动
                this.y += this.speed;
                break;
            case 1:
                // 左右移动
                this.y += this.speed;
                this.x += Math.sin(this.moveCounter * 0.1) * 2;
                this.moveCounter++;
                break;
            case 2:
                // 螺旋移动
                this.y += this.speed;
                this.x += Math.cos(this.moveCounter * 0.05) * 3;
                this.moveCounter++;
                break;
        }

        // 射击冷却
        if (this.shootCooldown > 0) {
            this.shootCooldown--;
        }

        // 嘲讽逻辑
        this.updateTaunt();

        // 边界检查
        if (this.x < 0) {
            this.x = 0;
            this.direction = 1;
        }
        if (this.x > canvas.width - this.width) {
            this.x = canvas.width - this.width;
            this.direction = -1;
        }
    }
    
    updateTaunt() {
        // 检查是否可以触发新的嘲讽
        if (this.currentTaunt === null && this.tauntCooldown <= 0) {
            if (Math.random() < 0.01) { // 1%的概率触发嘲讽
                this.currentTaunt = taunts[Math.floor(Math.random() * taunts.length)];
                this.tauntDuration = this.maxTauntDuration;
                this.tauntCooldown = this.maxTauntCooldown;
            }
        }
        
        // 更新嘲讽冷却时间
        if (this.tauntCooldown > 0) {
            this.tauntCooldown--;
        }
        
        // 更新嘲讽持续时间
        if (this.currentTaunt !== null && this.tauntDuration > 0) {
            this.tauntDuration--;
            if (this.tauntDuration <= 0) {
                this.currentTaunt = null;
            }
        }
    }

    draw() {
        ctx.save();
        
        // 绘制嘲讽气泡
        this.drawTaunt();
        
        // 主体
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x + this.width / 2, this.y + this.height);
        ctx.lineTo(this.x + this.width, this.y);
        ctx.closePath();
        ctx.fillStyle = '#ec407a';
        ctx.fill();
        
        // 发光效果
        ctx.shadowColor = '#ec407a';
        ctx.shadowBlur = 15;
        
        // 机翼
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 4, this.y + this.height * 0.3);
        ctx.lineTo(this.x, this.y + this.height * 0.6);
        ctx.lineTo(this.x + this.width / 4, this.y + this.height * 0.9);
        ctx.closePath();
        ctx.fillStyle = '#f48fb1';
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(this.x + this.width * 3 / 4, this.y + this.height * 0.3);
        ctx.lineTo(this.x + this.width, this.y + this.height * 0.6);
        ctx.lineTo(this.x + this.width * 3 / 4, this.y + this.height * 0.9);
        ctx.closePath();
        ctx.fillStyle = '#f48fb1';
        ctx.fill();
        
        // 引擎
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + this.height, this.width * 0.15, 0, Math.PI * 2);
        ctx.fillStyle = '#f6ad55';
        ctx.fill();
        
        // 引擎火焰
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y + this.height);
        ctx.lineTo(this.x + this.width / 2 - this.width * 0.1, this.y + this.height + this.height * 0.3);
        ctx.lineTo(this.x + this.width / 2 + this.width * 0.1, this.y + this.height + this.height * 0.3);
        ctx.closePath();
        ctx.fillStyle = '#fc8181';
        ctx.fill();
        
        ctx.restore();
    }
    
    drawTaunt() {
        if (this.currentTaunt) {
            ctx.save();
            
            // 计算气泡位置
            const bubbleX = this.x + this.width / 2;
            const bubbleY = this.y - 30;
            
            // 绘制气泡
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.strokeStyle = '#ffeb3b';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(bubbleX, bubbleY, 40, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            
            // 绘制嘲讽文字
            ctx.fillStyle = '#333';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(this.currentTaunt, bubbleX, bubbleY);
            
            ctx.restore();
        }
    }

    shoot() {
        if (this.shootCooldown === 0 && this.y > 0) {
            bullets.push(new Bullet(this.x + this.width / 2 - 2, this.y + this.height, 'enemy'));
            this.shootCooldown = this.maxShootCooldown;
        }
    }

    takeDamage() {
        this.health--;
        if (this.health <= 0) {
            this.die();
        }
    }

    die() {
        // 增加分数
        score += this.points;
        enemiesKilled++;
        updateUI();
        
        // 更新成就进度
        if (typeof achievementProgress !== 'undefined') {
            achievementProgress.score = score;
            achievementProgress.enemiesKilled = enemiesKilled;
            // 检查成就
            if (typeof checkAchievements === 'function') {
                checkAchievements();
            }
        }
        
        // 生成道具
        if (Math.random() < 0.1) {
            powerUps.push(new PowerUp(this.x + this.width / 2, this.y + this.height));
        }
        
        // 播放爆炸音效
        if (audioSystem) {
            audioSystem.playSound('explosion');
        }
        
        // 创建爆炸特效
        if (effectSystem) {
            effectSystem.createExplosion(this.x + this.width / 2, this.y + this.height / 2, 'enemy');
        }
        
        // 移除敌人
        const index = enemies.indexOf(this);
        if (index > -1) {
            enemies.splice(index, 1);
        }
    }

    createExplosion() {
        // 创建爆炸效果
        for (let i = 0; i < 10; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 5 + 2;
            const x = this.x + this.width / 2;
            const y = this.y + this.height / 2;
            
            // 可以在这里添加粒子效果
        }
    }
}

// 精英敌人类
class EliteEnemy extends Enemy {
    constructor() {
        super();
        this.width = 60;
        this.height = 60;
        this.speed = 1.5;
        this.health = 3;
        this.points = 30;
        this.maxShootCooldown = 80;
        this.movePattern = 1;
    }

    draw() {
        ctx.save();
        
        // 主体
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x + this.width / 2, this.y + this.height);
        ctx.lineTo(this.x + this.width, this.y);
        ctx.closePath();
        ctx.fillStyle = '#9c27b0';
        ctx.fill();
        
        // 发光效果
        ctx.shadowColor = '#9c27b0';
        ctx.shadowBlur = 20;
        
        // 机翼
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 4, this.y + this.height * 0.3);
        ctx.lineTo(this.x - this.width * 0.2, this.y + this.height * 0.6);
        ctx.lineTo(this.x + this.width / 4, this.y + this.height * 0.9);
        ctx.closePath();
        ctx.fillStyle = '#ba68c8';
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(this.x + this.width * 3 / 4, this.y + this.height * 0.3);
        ctx.lineTo(this.x + this.width * 1.2, this.y + this.height * 0.6);
        ctx.lineTo(this.x + this.width * 3 / 4, this.y + this.height * 0.9);
        ctx.closePath();
        ctx.fillStyle = '#ba68c8';
        ctx.fill();
        
        // 引擎
        ctx.beginPath();
        ctx.arc(this.x + this.width / 4, this.y + this.height, this.width * 0.15, 0, Math.PI * 2);
        ctx.fillStyle = '#f6ad55';
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(this.x + this.width * 3 / 4, this.y + this.height, this.width * 0.15, 0, Math.PI * 2);
        ctx.fillStyle = '#f6ad55';
        ctx.fill();
        
        // 引擎火焰
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 4, this.y + this.height);
        ctx.lineTo(this.x + this.width / 4 - this.width * 0.1, this.y + this.height + this.height * 0.3);
        ctx.lineTo(this.x + this.width / 4 + this.width * 0.1, this.y + this.height + this.height * 0.3);
        ctx.closePath();
        ctx.fillStyle = '#fc8181';
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(this.x + this.width * 3 / 4, this.y + this.height);
        ctx.lineTo(this.x + this.width * 3 / 4 - this.width * 0.1, this.y + this.height + this.height * 0.3);
        ctx.lineTo(this.x + this.width * 3 / 4 + this.width * 0.1, this.y + this.height + this.height * 0.3);
        ctx.closePath();
        ctx.fillStyle = '#fc8181';
        ctx.fill();
        
        // 护盾
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2 + 5, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(156, 39, 176, 0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.restore();
    }

    shoot() {
        if (this.shootCooldown === 0 && this.y > 0) {
            // 精英敌人发射三发子弹
            bullets.push(new Bullet(this.x + this.width / 2 - 2, this.y + this.height, 'enemy'));
            bullets.push(new Bullet(this.x + this.width / 2 - 12, this.y + this.height, 'enemy'));
            bullets.push(new Bullet(this.x + this.width / 2 + 8, this.y + this.height, 'enemy'));
            this.shootCooldown = this.maxShootCooldown;
        }
    }
}