class PowerUp {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 30;
        this.height = 30;
        this.speed = 2;
        this.type = this.getRandomType();
        this.rotation = 0;
        this.rotationSpeed = 0.05;
    }

    getRandomType() {
        const types = ['health', 'shield', 'weapon', 'speed', 'energy'];
        return types[Math.floor(Math.random() * types.length)];
    }

    update() {
        // 移动
        this.y += this.speed;
        
        // 旋转
        this.rotation += this.rotationSpeed;
    }

    draw() {
        ctx.save();
        
        // 移动到中心并旋转
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        ctx.rotate(this.rotation);
        
        // 根据类型绘制不同的道具
        switch (this.type) {
            case 'health':
                // 生命值道具
                ctx.fillStyle = '#4caf50';
                ctx.beginPath();
                ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
                ctx.fill();
                
                // 十字标志
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(-3, -10, 6, 20);
                ctx.fillRect(-10, -3, 20, 6);
                break;
                
            case 'shield':
                // 护盾道具
                ctx.fillStyle = '#2196f3';
                ctx.beginPath();
                ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
                ctx.fill();
                
                // 护盾标志
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(0, 0, this.width / 3, 0, Math.PI * 2);
                ctx.stroke();
                break;
                
            case 'weapon':
                // 武器道具
                ctx.fillStyle = '#ff9800';
                ctx.beginPath();
                ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
                ctx.fill();
                
                // 武器标志
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.moveTo(0, -10);
                ctx.lineTo(-5, 5);
                ctx.lineTo(0, 0);
                ctx.lineTo(5, 5);
                ctx.closePath();
                ctx.fill();
                break;
                
            case 'speed':
                // 速度道具
                ctx.fillStyle = '#9c27b0';
                ctx.beginPath();
                ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
                ctx.fill();
                
                // 速度标志
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.moveTo(-8, 0);
                ctx.lineTo(8, 0);
                ctx.lineTo(4, -4);
                ctx.moveTo(8, 0);
                ctx.lineTo(4, 4);
                ctx.stroke();
                break;
                
            case 'energy':
                // 能量道具
                ctx.fillStyle = '#ffeb3b';
                ctx.beginPath();
                ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
                ctx.fill();
                
                // 能量标志
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(0, 0, this.width / 4, 0, Math.PI * 2);
                ctx.fill();
                break;
        }
        
        // 发光效果
        ctx.shadowColor = this.getTypeColor();
        ctx.shadowBlur = 20;
        
        ctx.restore();
    }

    getTypeColor() {
        switch (this.type) {
            case 'health': return '#4caf50';
            case 'shield': return '#2196f3';
            case 'weapon': return '#ff9800';
            case 'speed': return '#9c27b0';
            case 'energy': return '#ffeb3b';
            default: return '#ffffff';
        }
    }

    applyEffect(player) {
        // 应用道具效果
        player.collectPowerUp(this.type);
        
        // 播放道具收集音效
        if (audioSystem) {
            audioSystem.playSound('powerUp');
        }
        
        // 创建收集特效
        if (effectSystem) {
            effectSystem.createPowerUpEffect(this.x + this.width / 2, this.y + this.height / 2);
        }
        
        // 更新成就进度
        if (typeof achievementProgress !== 'undefined') {
            achievementProgress.powerUpsCollected = (achievementProgress.powerUpsCollected || 0) + 1;
            // 检查成就
            if (typeof checkAchievements === 'function') {
                checkAchievements();
            }
        }
    }

    createCollectEffect() {
        // 创建收集道具的视觉效果
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const speed = 5;
            const x = this.x + this.width / 2;
            const y = this.y + this.height / 2;
            
            // 可以在这里添加粒子效果
        }
    }
}