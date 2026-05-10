class EffectSystem {
    constructor() {
        this.effects = [];
        this.particles = [];
        this.screenShake = 0;
    }
    
    // 创建爆炸特效
    createExplosion(x, y, type = 'normal') {
        const explosion = {
            type: 'explosion',
            x: x,
            y: y,
            particles: [],
            life: 1.0,
            maxLife: 1.0
        };
        
        // 根据类型生成不同的粒子
        let particleCount, colors, size;
        
        switch(type) {
            case 'enemy':
                particleCount = 50;
                colors = ['#ff6b6b', '#ff9f43', '#feca57'];
                size = 3;
                break;
            case 'boss':
                particleCount = 100;
                colors = ['#ff3838', '#ff6b6b', '#ff9f43', '#ffd93d'];
                size = 4;
                break;
            case 'player':
                particleCount = 30;
                colors = ['#48dbfb', '#0abde3', '#54a0ff'];
                size = 2;
                break;
            default:
                particleCount = 20;
                colors = ['#ff6b6b', '#ff9f43'];
                size = 2;
        }
        
        for (let i = 0; i < particleCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 3 + 1;
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            explosion.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: size,
                color: color,
                life: 1.0,
                decay: Math.random() * 0.02 + 0.01
            });
        }
        
        this.effects.push(explosion);
    }
    
    // 创建受击特效
    createHitEffect(x, y) {
        const effect = {
            type: 'hit',
            x: x,
            y: y,
            life: 0.3,
            maxLife: 0.3
        };
        
        this.effects.push(effect);
        
        // 触发屏幕震动
        this.screenShake = 5;
    }
    
    // 创建道具获取特效
    createPowerUpEffect(x, y) {
        const effect = {
            type: 'powerup',
            x: x,
            y: y,
            particles: [],
            life: 1.0,
            maxLife: 1.0
        };
        
        // 粒子汇聚效果
        for (let i = 0; i < 20; i++) {
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * 50 + 10;
            
            effect.particles.push({
                x: x + Math.cos(angle) * distance,
                y: y + Math.sin(angle) * distance,
                vx: Math.cos(angle) * -2,
                vy: Math.sin(angle) * -2,
                size: 2,
                color: '#48dbfb',
                life: 1.0,
                decay: 0.02
            });
        }
        
        this.effects.push(effect);
    }
    
    // 创建BOSS击败特效
    createBossDefeatEffect(x, y) {
        const effect = {
            type: 'bossDefeat',
            x: x,
            y: y,
            particles: [],
            life: 3.0,
            maxLife: 3.0,
            shockwave: 0
        };
        
        // 生成大量粒子
        for (let i = 0; i < 200; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 5 + 2;
            const color = ['#ff3838', '#ff6b6b', '#ff9f43', '#ffd93d', '#48dbfb'][Math.floor(Math.random() * 5)];
            
            effect.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: Math.random() * 3 + 1,
                color: color,
                life: 2.0,
                decay: 0.01
            });
        }
        
        this.effects.push(effect);
        
        // 强烈的屏幕震动
        this.screenShake = 15;
    }
    
    // 更新所有特效
    update() {
        // 更新屏幕震动
        if (this.screenShake > 0) {
            this.screenShake *= 0.8;
            if (this.screenShake < 0.1) {
                this.screenShake = 0;
            }
        }
        
        // 更新特效
        for (let i = this.effects.length - 1; i >= 0; i--) {
            const effect = this.effects[i];
            
            effect.life -= 0.016;
            
            if (effect.particles) {
                for (let j = effect.particles.length - 1; j >= 0; j--) {
                    const particle = effect.particles[j];
                    particle.x += particle.vx;
                    particle.y += particle.vy;
                    particle.life -= particle.decay;
                    
                    if (particle.life <= 0) {
                        effect.particles.splice(j, 1);
                    }
                }
            }
            
            if (effect.type === 'bossDefeat') {
                effect.shockwave += 5;
            }
            
            if (effect.life <= 0) {
                this.effects.splice(i, 1);
            }
        }
    }
    
    // 绘制所有特效
    draw(ctx) {
        // 应用屏幕震动
        if (this.screenShake > 0) {
            const shakeX = (Math.random() - 0.5) * this.screenShake;
            const shakeY = (Math.random() - 0.5) * this.screenShake;
            ctx.save();
            ctx.translate(shakeX, shakeY);
        }
        
        // 绘制特效
        this.effects.forEach(effect => {
            switch(effect.type) {
                case 'explosion':
                    this.drawExplosion(ctx, effect);
                    break;
                case 'hit':
                    this.drawHitEffect(ctx, effect);
                    break;
                case 'powerup':
                    this.drawPowerUpEffect(ctx, effect);
                    break;
                case 'bossDefeat':
                    this.drawBossDefeatEffect(ctx, effect);
                    break;
            }
        });
        
        // 恢复屏幕震动
        if (this.screenShake > 0) {
            ctx.restore();
        }
    }
    
    // 绘制爆炸特效
    drawExplosion(ctx, effect) {
        effect.particles.forEach(particle => {
            ctx.fillStyle = particle.color;
            ctx.globalAlpha = particle.life;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.globalAlpha = 1;
    }
    
    // 绘制受击特效
    drawHitEffect(ctx, effect) {
        const alpha = effect.life / effect.maxLife;
        
        // 红色闪烁效果
        ctx.fillStyle = `rgba(255, 107, 107, ${alpha * 0.5})`;
        ctx.fillRect(effect.x - 20, effect.y - 20, 40, 40);
        
        // 损伤纹理
        ctx.strokeStyle = `rgba(255, 0, 0, ${alpha})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(effect.x - 15, effect.y - 15);
        ctx.lineTo(effect.x + 15, effect.y + 15);
        ctx.moveTo(effect.x + 15, effect.y - 15);
        ctx.lineTo(effect.x - 15, effect.y + 15);
        ctx.stroke();
    }
    
    // 绘制道具获取特效
    drawPowerUpEffect(ctx, effect) {
        // 粒子汇聚效果
        effect.particles.forEach(particle => {
            ctx.fillStyle = particle.color;
            ctx.globalAlpha = particle.life;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fill();
        });
        
        // 屏幕高亮效果
        const alpha = effect.life / effect.maxLife;
        ctx.fillStyle = `rgba(72, 219, 251, ${alpha * 0.2})`;
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        
        ctx.globalAlpha = 1;
    }
    
    // 绘制BOSS击败特效
    drawBossDefeatEffect(ctx, effect) {
        // 粒子效果
        effect.particles.forEach(particle => {
            ctx.fillStyle = particle.color;
            ctx.globalAlpha = particle.life / 2;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fill();
        });
        
        // 冲击波效果
        if (effect.shockwave < 800) {
            ctx.strokeStyle = `rgba(255, 107, 107, ${1 - effect.shockwave / 800})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(effect.x, effect.y, effect.shockwave, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        // 全屏光效
        const alpha = effect.life / effect.maxLife;
        ctx.fillStyle = `rgba(255, 217, 61, ${alpha * 0.3})`;
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        
        ctx.globalAlpha = 1;
    }
    
    // 清除所有特效
    clear() {
        this.effects = [];
        this.particles = [];
        this.screenShake = 0;
    }
}