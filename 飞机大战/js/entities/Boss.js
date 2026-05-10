class Boss {
    constructor(level) {
        this.level = level;
        this.x = canvas.width / 2 - 100;
        this.y = -200;
        this.width = 200;
        this.height = 200;
        this.health = 100 * level;
        this.maxHealth = 100 * level;
        this.speed = 1;
        this.attackPattern = 0;
        this.attackCooldown = 0;
        this.maxAttackCooldown = 120;
        this.phase = 1;
        this.phaseThreshold = this.maxHealth * 0.7;
        this.movePattern = 0;
        this.moveCounter = 0;
        this.direction = 1;
    }

    update() {
        // 入场动画
        if (this.y < 50) {
            this.y += 1;
            return;
        }

        // 移动
        switch (this.movePattern) {
            case 0:
                // 左右移动
                this.x += this.speed * this.direction;
                if (this.x <= 0 || this.x >= canvas.width - this.width) {
                    this.direction *= -1;
                }
                break;
            case 1:
                // 上下移动
                this.y += Math.sin(this.moveCounter * 0.01) * 2;
                this.moveCounter++;
                break;
        }

        // 攻击冷却
        if (this.attackCooldown > 0) {
            this.attackCooldown--;
        }

        // 攻击
        if (this.attackCooldown === 0) {
            this.attack();
            this.attackCooldown = this.maxAttackCooldown;
        }

        // 阶段变化
        if (this.health <= this.phaseThreshold && this.phase === 1) {
            this.phase = 2;
            this.phaseThreshold = this.maxHealth * 0.3;
            this.speed *= 1.5;
            this.maxAttackCooldown = 80;
            this.movePattern = 1;
        }

        if (this.health <= this.phaseThreshold && this.phase === 2) {
            this.phase = 3;
            this.speed *= 1.3;
            this.maxAttackCooldown = 60;
        }
    }

    draw() {
        ctx.save();
        
        // 主体
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y);
        ctx.lineTo(this.x, this.y + this.height * 0.7);
        ctx.lineTo(this.x + this.width / 4, this.y + this.height);
        ctx.lineTo(this.x + this.width * 3 / 4, this.y + this.height);
        ctx.lineTo(this.x + this.width, this.y + this.height * 0.7);
        ctx.closePath();
        ctx.fillStyle = '#d32f2f';
        ctx.fill();
        
        // 发光效果
        ctx.shadowColor = '#d32f2f';
        ctx.shadowBlur = 30;
        
        // 机翼
        ctx.beginPath();
        ctx.moveTo(this.x, this.y + this.height * 0.3);
        ctx.lineTo(this.x - this.width * 0.3, this.y + this.height * 0.5);
        ctx.lineTo(this.x, this.y + this.height * 0.7);
        ctx.closePath();
        ctx.fillStyle = '#ef5350';
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(this.x + this.width, this.y + this.height * 0.3);
        ctx.lineTo(this.x + this.width * 1.3, this.y + this.height * 0.5);
        ctx.lineTo(this.x + this.width, this.y + this.height * 0.7);
        ctx.closePath();
        ctx.fillStyle = '#ef5350';
        ctx.fill();
        
        // 引擎
        ctx.beginPath();
        ctx.arc(this.x + this.width / 4, this.y + this.height, this.width * 0.1, 0, Math.PI * 2);
        ctx.fillStyle = '#f6ad55';
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(this.x + this.width * 2 / 4, this.y + this.height, this.width * 0.1, 0, Math.PI * 2);
        ctx.fillStyle = '#f6ad55';
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(this.x + this.width * 3 / 4, this.y + this.height, this.width * 0.1, 0, Math.PI * 2);
        ctx.fillStyle = '#f6ad55';
        ctx.fill();
        
        // 引擎火焰
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 4, this.y + this.height);
        ctx.lineTo(this.x + this.width / 4 - this.width * 0.08, this.y + this.height + this.height * 0.2);
        ctx.lineTo(this.x + this.width / 4 + this.width * 0.08, this.y + this.height + this.height * 0.2);
        ctx.closePath();
        ctx.fillStyle = '#fc8181';
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(this.x + this.width * 2 / 4, this.y + this.height);
        ctx.lineTo(this.x + this.width * 2 / 4 - this.width * 0.08, this.y + this.height + this.height * 0.2);
        ctx.lineTo(this.x + this.width * 2 / 4 + this.width * 0.08, this.y + this.height + this.height * 0.2);
        ctx.closePath();
        ctx.fillStyle = '#fc8181';
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(this.x + this.width * 3 / 4, this.y + this.height);
        ctx.lineTo(this.x + this.width * 3 / 4 - this.width * 0.08, this.y + this.height + this.height * 0.2);
        ctx.lineTo(this.x + this.width * 3 / 4 + this.width * 0.08, this.y + this.height + this.height * 0.2);
        ctx.closePath();
        ctx.fillStyle = '#fc8181';
        ctx.fill();
        
        // 护盾
        if (this.phase < 3) {
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2 + 10, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(211, 47, 47, 0.5)';
            ctx.lineWidth = 3;
            ctx.stroke();
        }
        
        // 生命值条
        this.drawHealthBar();
        
        ctx.restore();
    }

    drawHealthBar() {
        const barWidth = this.width;
        const barHeight = 10;
        const barX = this.x;
        const barY = this.y - 20;
        
        // 背景
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        // 生命值
        const healthPercentage = this.health / this.maxHealth;
        ctx.fillStyle = '#d32f2f';
        ctx.fillRect(barX, barY, barWidth * healthPercentage, barHeight);
        
        // 边框
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
    }

    attack() {
        switch (this.attackPattern) {
            case 0:
                // 弹幕攻击
                this.barrageAttack();
                break;
            case 1:
                // 追踪导弹
                this.missileAttack();
                break;
            case 2:
                // 激光攻击
                this.laserAttack();
                break;
        }
        
        // 切换攻击模式
        this.attackPattern = (this.attackPattern + 1) % 3;
    }

    barrageAttack() {
        // 发射大量子弹
        for (let i = 0; i < 18; i++) {
            const angle = (i / 18) * Math.PI * 2;
            const speed = 3;
            const x = this.x + this.width / 2;
            const y = this.y + this.height;
            
            const bullet = new Bullet(x, y, 'enemy');
            bullet.speedX = Math.cos(angle) * speed;
            bullet.speedY = Math.sin(angle) * speed;
            bullets.push(bullet);
        }
    }

    missileAttack() {
        // 发射追踪导弹
        if (player) {
            const angle = Math.atan2(player.y - (this.y + this.height), player.x - (this.x + this.width / 2));
            const speed = 2;
            
            for (let i = -1; i <= 1; i++) {
                const bullet = new Bullet(this.x + this.width / 2, this.y + this.height, 'enemy');
                bullet.speedX = Math.cos(angle + i * 0.2) * speed;
                bullet.speedY = Math.sin(angle + i * 0.2) * speed;
                bullet.isMissile = true;
                bullets.push(bullet);
            }
        }
    }

    laserAttack() {
        // 激光攻击
        // 可以在这里添加激光效果
    }

    takeDamage() {
        this.health--;
        if (this.health <= 0) {
            this.die();
        }
    }

    die() {
        // 增加分数
        score += 1000 * this.level;
        enemiesKilled++;
        updateUI();
        
        // 生成大量道具
        for (let i = 0; i < 5; i++) {
            powerUps.push(new PowerUp(
                this.x + Math.random() * this.width,
                this.y + Math.random() * this.height
            ));
        }
        
        // 播放爆炸音效
        if (audioSystem) {
            audioSystem.playSound('explosion');
        }
        
        // 创建BOSS击败特效
        if (effectSystem) {
            effectSystem.createBossDefeatEffect(this.x + this.width / 2, this.y + this.height / 2);
        }
        
        // 移除Boss
        boss = null;
    }

    createExplosion() {
        // 创建大型爆炸效果
        for (let i = 0; i < 50; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 8 + 3;
            const x = this.x + this.width / 2;
            const y = this.y + this.height / 2;
            
            // 可以在这里添加粒子效果
        }
    }
}