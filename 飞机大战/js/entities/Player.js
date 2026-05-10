class Player {
    constructor(characterId = 1) {
        this.x = canvas.width / 2 - 30;
        this.y = canvas.height - 100;
        this.width = 60;
        this.height = 60;
        
        // 根据选择的角色设置属性
        const selectedChar = characters.find(char => char.id === characterId) || characters[0];
        this.speed = selectedChar.speed;
        this.baseSpeed = selectedChar.speed; // 保存基础速度用于重置
        this.lives = 3;
        this.score = 0;
        this.level = 1;
        this.weaponLevel = selectedChar.weaponLevel;
        this.shield = selectedChar.shield;
        this.energy = 100;
        this.invulnerable = false;
        this.invulnerableTime = 0;
        this.shootCooldown = 0;
        this.maxShootCooldown = 5;
        this.baseMaxShootCooldown = 5; // 保存基础冷却时间用于重置
        
        // 技能状态
        this.skillShield = false;
        this.skillShieldTime = 0;
        this.skillRapidFire = false;
        this.skillRapidFireTime = 0;
        
        // 角色信息
        this.characterId = characterId;
        this.characterName = selectedChar.name;
    }

    update() {
        // 键盘控制 - 只在单人模式下执行
        if (controlMode === 'keyboard' && gameMode !== 'twoPlayer') {
            if (keys['ArrowLeft'] && this.x > 0) {
                this.x -= this.speed;
            }
            if (keys['ArrowRight'] && this.x < canvas.width - this.width) {
                this.x += this.speed;
            }
            if (keys['ArrowUp'] && this.y > 0) {
                this.y -= this.speed;
            }
            if (keys['ArrowDown'] && this.y < canvas.height - this.height) {
                this.y += this.speed;
            }
        } else if (controlMode === 'mouse' && gameMode !== 'twoPlayer') {
            // 鼠标控制 - 只在单人模式下执行
            this.x = mouse.x - this.width / 2;
            this.y = mouse.y - this.height / 2;
            
            // 边界检查
            if (this.x < 0) this.x = 0;
            if (this.x > canvas.width - this.width) this.x = canvas.width - this.width;
            if (this.y < 0) this.y = 0;
            if (this.y > canvas.height - this.height) this.y = canvas.height - this.height;
        }

        // 冷却时间
        if (this.shootCooldown > 0) {
            this.shootCooldown--;
        }

        // 无敌时间
        if (this.invulnerable) {
            this.invulnerableTime--;
            if (this.invulnerableTime <= 0) {
                this.invulnerable = false;
            }
        }
        
        // 技能护盾时间
        if (this.skillShield) {
            this.skillShieldTime--;
            if (this.skillShieldTime <= 0) {
                this.skillShield = false;
            }
        }
        
        // 火力全开时间
        if (this.skillRapidFire) {
            this.skillRapidFireTime--;
            if (this.skillRapidFireTime <= 0) {
                this.skillRapidFire = false;
                this.maxShootCooldown = 5; // 恢复正常射击速度
            }
        }

        // 能量恢复
        if (this.energy < 100) {
            this.energy += 0.1;
            if (this.energy > 100) this.energy = 100;
            updateUI();
        }
    }

    draw() {
        // 绘制护盾
        if (this.shield > 0) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2 + 10, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(66, 153, 225, 0.5)';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.restore();
        }

        // 无敌状态闪烁效果
        if (this.invulnerable && Math.floor(Date.now() / 50) % 2 === 0) {
            return;
        }

        // 绘制玩家飞机
        ctx.save();
        
        // 检查是否有选中的皮肤
        const currentSkin = skins.find(s => s.id === selectedSkin && s.equipped);
        if (currentSkin && currentSkin.image) {
            // 使用全局预加载的皮肤图片
            if (window.skinImages && window.skinImages[currentSkin.image] && window.skinImages[currentSkin.image].complete) {
                const skinImage = window.skinImages[currentSkin.image];
                // 计算裁剪区域
                const totalSkins = 12;
                const skinWidth = skinImage.width / totalSkins;
                const skinHeight = skinImage.height;
                const clipX = currentSkin.position * skinWidth;
                
                // 绘制裁剪后的皮肤
                ctx.drawImage(
                    skinImage,
                    clipX, 0, skinWidth, skinHeight,
                    this.x, this.y, this.width, this.height
                );
            } else {
                // 图片未加载完成，绘制默认飞机
                this.drawDefaultPlane();
            }
        } else {
            // 没有选中皮肤，绘制默认飞机
            this.drawDefaultPlane();
        }
        
        // 技能护盾效果
        if (this.skillShield) {
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2 + 15, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(100, 255, 100, 0.6)';
            ctx.lineWidth = 3;
            ctx.stroke();
        }
        
        // 技能火力全开效果
        if (this.skillRapidFire) {
            ctx.shadowColor = '#ff9800';
            ctx.shadowBlur = 30;
        }
        
        ctx.restore();
    }
    
    // 绘制默认飞机
    drawDefaultPlane() {
        // 主体
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y);
        ctx.lineTo(this.x, this.y + this.height * 0.7);
        ctx.lineTo(this.x + this.width / 4, this.y + this.height);
        ctx.lineTo(this.x + this.width * 3 / 4, this.y + this.height);
        ctx.lineTo(this.x + this.width, this.y + this.height * 0.7);
        ctx.closePath();
        ctx.fillStyle = '#4299e1';
        ctx.fill();
        
        // 发光效果
        ctx.shadowColor = '#4299e1';
        ctx.shadowBlur = 20;
        
        // 机翼
        ctx.beginPath();
        ctx.moveTo(this.x, this.y + this.height * 0.3);
        ctx.lineTo(this.x - this.width * 0.3, this.y + this.height * 0.5);
        ctx.lineTo(this.x, this.y + this.height * 0.7);
        ctx.closePath();
        ctx.fillStyle = '#63b3ed';
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(this.x + this.width, this.y + this.height * 0.3);
        ctx.lineTo(this.x + this.width * 1.3, this.y + this.height * 0.5);
        ctx.lineTo(this.x + this.width, this.y + this.height * 0.7);
        ctx.closePath();
        ctx.fillStyle = '#63b3ed';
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
    }

    shoot(player) {
        if (this.shootCooldown === 0) {
            // 根据武器等级发射不同数量的子弹
            if (this.weaponLevel === 1) {
                const bullet = new Bullet(this.x + this.width / 2 - 2, this.y, 'player');
                bullet.player = player;
                bullets.push(bullet);
            } else if (this.weaponLevel === 2) {
                const bullet1 = new Bullet(this.x + this.width / 2 - 15, this.y, 'player');
                bullet1.player = player;
                bullets.push(bullet1);
                const bullet2 = new Bullet(this.x + this.width / 2 + 11, this.y, 'player');
                bullet2.player = player;
                bullets.push(bullet2);
            } else if (this.weaponLevel >= 3) {
                const bullet1 = new Bullet(this.x + this.width / 2 - 2, this.y, 'player');
                bullet1.player = player;
                bullets.push(bullet1);
                const bullet2 = new Bullet(this.x + this.width / 2 - 20, this.y - 10, 'player');
                bullet2.player = player;
                bullets.push(bullet2);
                const bullet3 = new Bullet(this.x + this.width / 2 + 16, this.y - 10, 'player');
                bullet3.player = player;
                bullets.push(bullet3);
            }
            
            // 播放射击音效
            if (audioSystem) {
                audioSystem.playSound('shoot');
            }
            
            this.shootCooldown = this.maxShootCooldown;
        }
    }

    useSpecial() {
        // 特殊技能：全屏清怪
        for (let i = enemies.length - 1; i >= 0; i--) {
            enemies[i].health = 0;
            enemies[i].die();
        }
        
        if (boss) {
            boss.health -= 50;
            if (boss.health <= 0) {
                // 根据玩家类型更新得分
                if (this.color === '#42a5f5') {
                    score += 1000;
                } else if (this.color === '#ff7043') {
                    score2 += 1000;
                } else {
                    score += 1000;
                }
                boss.die();
                updateUI();
            }
        }
        
        // 播放特殊技能音效
        if (audioSystem) {
            audioSystem.playSound('special');
        }
        
        // 特殊技能视觉效果
        this.createSpecialEffect();
        
        // 更新成就进度
        if (typeof achievementProgress !== 'undefined') {
            achievementProgress.skillsUsed = (achievementProgress.skillsUsed || 0) + 1;
            // 检查成就
            if (typeof checkAchievements === 'function') {
                checkAchievements();
            }
        }
    }

    createSpecialEffect() {
        // 创建特殊技能的视觉效果
        for (let i = 0; i < 36; i++) {
            const angle = (i / 36) * Math.PI * 2;
            const speed = 10;
            const x = this.x + this.width / 2;
            const y = this.y + this.height / 2;
            
            // 可以在这里添加粒子效果
        }
    }
    
    // 护盾技能 - 5秒无敌
    useShieldSkill() {
        this.skillShield = true;
        this.skillShieldTime = 300; // 5秒 (60fps)
        
        // 播放音效
        if (audioSystem) {
            audioSystem.playSound('powerUp');
        }
        
        // 视觉效果
        this.createShieldEffect();
        
        // 更新成就进度
        if (typeof achievementProgress !== 'undefined') {
            achievementProgress.skillsUsed = (achievementProgress.skillsUsed || 0) + 1;
            // 检查成就
            if (typeof checkAchievements === 'function') {
                checkAchievements();
            }
        }
    }
    
    createShieldEffect() {
        // 护盾视觉效果
        ctx.save();
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2 + 15, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 215, 0, 0.8)';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 215, 0, 0.2)';
        ctx.fill();
        ctx.restore();
    }
    
    // 时间减缓技能 - 敌人减速3秒
    useTimeSlowSkill() {
        // 减缓所有敌人速度
        enemies.forEach(enemy => {
            enemy.originalSpeed = enemy.speed;
            enemy.speed *= 0.3;
        });
        
        // 3秒后恢复
        setTimeout(() => {
            enemies.forEach(enemy => {
                if (enemy.originalSpeed) {
                    enemy.speed = enemy.originalSpeed;
                }
            });
        }, 3000);
        
        // 播放音效
        if (audioSystem) {
            audioSystem.playSound('special');
        }
        
        // 更新成就进度
        if (typeof achievementProgress !== 'undefined') {
            achievementProgress.skillsUsed = (achievementProgress.skillsUsed || 0) + 1;
            // 检查成就
            if (typeof checkAchievements === 'function') {
                checkAchievements();
            }
        }
    }
    
    // 火力全开技能 - 3秒双倍射击
    useRapidFireSkill() {
        this.skillRapidFire = true;
        this.skillRapidFireTime = 180; // 3秒
        this.maxShootCooldown = 2; // 快速射击
        
        // 播放音效
        if (audioSystem) {
            audioSystem.playSound('shoot');
        }
        
        // 更新成就进度
        if (typeof achievementProgress !== 'undefined') {
            achievementProgress.skillsUsed = (achievementProgress.skillsUsed || 0) + 1;
            // 检查成就
            if (typeof checkAchievements === 'function') {
                checkAchievements();
            }
        }
    }
    
    // 生命恢复技能 - 恢复2点生命
    useHealSkill() {
        lives = Math.min(lives + 2, 5);
        
        // 播放音效
        if (audioSystem) {
            audioSystem.playSound('powerUp');
        }
        
        updateUI();
        
        // 更新成就进度
        if (typeof achievementProgress !== 'undefined') {
            achievementProgress.skillsUsed = (achievementProgress.skillsUsed || 0) + 1;
            // 检查成就
            if (typeof checkAchievements === 'function') {
                checkAchievements();
            }
        }
    }

    takeDamage() {
        // 如果处于技能护盾状态，不受伤害
        if (this.skillShield) {
            return;
        }
        
        if (!this.invulnerable) {
            if (this.shield > 0) {
                this.shield--;
            } else {
                // 减少全局生命值
                if (lives > 0) {
                    lives--;
                }
                this.invulnerable = true;
                this.invulnerableTime = 120;
            }
            
            // 创建被击中特效
            if (effectSystem) {
                effectSystem.createHitEffect(this.x + this.width / 2, this.y + this.height / 2);
            }
            
            // 播放被击中音效
            if (audioSystem) {
                audioSystem.playSound('hit');
            }
            
            updateUI();
            
            // 检查游戏是否结束
            if (lives <= 0) {
                this.die();
            }
        }
    }

    die() {
        // 玩家死亡
        endGame();
    }

    levelUp() {
        // 升级时提升属性
        this.level++;
        // 速度增长基于关卡，确保同一关卡速度一致
        const speedIncrease = Math.min(this.level * 0.15, 2.0);
        this.speed = this.baseSpeed + speedIncrease;
        // 射击冷却时间减少
        const cooldownDecrease = Math.min(this.level * 0.3, 3.0);
        this.maxShootCooldown = Math.max(3, this.baseMaxShootCooldown - cooldownDecrease);
        
        // 重置射击冷却，确保升级后可以立即射击
        this.shootCooldown = 0;
        
        if (this.level % 3 === 0) {
            this.weaponLevel++;
        }
        
        if (this.level % 5 === 0) {
            this.lives++;
        }
        
        updateUI();
    }

    collectPowerUp(type) {
        switch (type) {
            case 'health':
                this.lives = Math.min(5, this.lives + 1);
                break;
            case 'shield':
                this.shield = Math.min(3, this.shield + 1);
                break;
            case 'weapon':
                this.weaponLevel = Math.min(5, this.weaponLevel + 1);
                break;
            case 'speed':
                this.speed = Math.min(10, this.speed + 0.5);
                break;
            case 'energy':
                this.energy = Math.min(100, this.energy + 50);
                break;
        }
        
        updateUI();
    }
}