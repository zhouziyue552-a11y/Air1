class Render {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.images = {};
        this.animations = {};
    }

    // 绘制矩形
    drawRect(x, y, width, height, color) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x, y, width, height);
    }

    // 绘制圆形
    drawCircle(x, y, radius, color) {
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        this.ctx.fill();
    }

    // 绘制文本
    drawText(text, x, y, color, fontSize = 16, font = 'Orbitron, sans-serif') {
        this.ctx.fillStyle = color;
        this.ctx.font = `${fontSize}px ${font}`;
        this.ctx.fillText(text, x, y);
    }

    // 绘制图像
    drawImage(image, x, y, width, height) {
        if (image) {
            this.ctx.drawImage(image, x, y, width, height);
        }
    }

    // 绘制旋转的图像
    drawRotatedImage(image, x, y, width, height, rotation) {
        if (image) {
            this.ctx.save();
            this.ctx.translate(x + width / 2, y + height / 2);
            this.ctx.rotate(rotation);
            this.ctx.drawImage(image, -width / 2, -height / 2, width, height);
            this.ctx.restore();
        }
    }

    // 绘制发光效果
    drawGlow(x, y, radius, color) {
        const gradient = this.ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        this.ctx.fill();
    }

    // 绘制粒子效果
    drawParticle(particle) {
        this.ctx.fillStyle = particle.color;
        this.ctx.beginPath();
        this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        this.ctx.fill();
    }

    // 绘制爆炸效果
    drawExplosion(explosion) {
        for (let i = 0; i < explosion.particles.length; i++) {
            const particle = explosion.particles[i];
            this.drawParticle(particle);
        }
    }

    // 加载图像
    loadImage(key, src) {
        return new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => {
                this.images[key] = image;
                resolve(image);
            };
            image.onerror = reject;
            image.src = src;
        });
    }

    // 获取图像
    getImage(key) {
        return this.images[key];
    }

    // 清空画布
    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    // 绘制背景
    drawBackground() {
        // 绘制星空背景
        this.ctx.fillStyle = '#0a0a1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制网格线
        this.ctx.strokeStyle = 'rgba(66, 153, 225, 0.1)';
        this.ctx.lineWidth = 1;
        
        for (let x = 0; x < this.canvas.width; x += 50) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        
        for (let y = 0; y < this.canvas.height; y += 50) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
    }

    // 绘制生命值条
    drawHealthBar(x, y, width, height, currentHealth, maxHealth) {
        // 背景
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        this.ctx.fillRect(x, y, width, height);
        
        // 生命值
        const healthPercentage = currentHealth / maxHealth;
        this.ctx.fillStyle = '#d32f2f';
        this.ctx.fillRect(x, y, width * healthPercentage, height);
        
        // 边框
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(x, y, width, height);
    }
}