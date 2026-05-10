class Bullet {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.width = 5;
        this.height = 15;
        this.speed = type === 'player' ? 8 : 4;
        this.type = type;
        this.speedX = 0;
        this.speedY = type === 'player' ? -this.speed : this.speed;
        this.isMissile = false;
        this.damage = type === 'player' ? 1 : 1;
    }

    update() {
        // 移动
        if (this.isMissile && player) {
            // 追踪导弹
            const angle = Math.atan2(player.y - this.y, player.x - this.x);
            const speed = 3;
            this.speedX = Math.cos(angle) * speed;
            this.speedY = Math.sin(angle) * speed;
            this.x += this.speedX;
            this.y += this.speedY;
        } else if (this.speedX !== 0 || this.speedY !== 0) {
            // 有角度的子弹
            this.x += this.speedX;
            this.y += this.speedY;
        } else {
            // 普通直线子弹
            this.y += this.speedY;
        }
    }

    draw() {
        ctx.save();
        
        if (this.isMissile) {
            // 绘制导弹
            ctx.fillStyle = '#f6ad55';
            ctx.fillRect(this.x - 3, this.y - 3, 6, 12);
            
            // 导弹尾迹
            ctx.beginPath();
            ctx.moveTo(this.x, this.y + 12);
            ctx.lineTo(this.x - 2, this.y + 20);
            ctx.lineTo(this.x + 2, this.y + 20);
            ctx.closePath();
            ctx.fillStyle = '#fc8181';
            ctx.fill();
        } else if (this.type === 'player') {
            // 绘制玩家子弹
            ctx.fillStyle = '#4299e1';
            ctx.fillRect(this.x, this.y, this.width, this.height);
            
            // 发光效果
            ctx.shadowColor = '#4299e1';
            ctx.shadowBlur = 10;
            
            // 子弹头部
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2, this.y, this.width / 2, 0, Math.PI * 2);
            ctx.fillStyle = '#63b3ed';
            ctx.fill();
        } else {
            // 绘制敌人子弹
            ctx.fillStyle = '#ec407a';
            ctx.fillRect(this.x, this.y, this.width, this.height);
            
            // 发光效果
            ctx.shadowColor = '#ec407a';
            ctx.shadowBlur = 10;
            
            // 子弹头部
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2, this.y + this.height, this.width / 2, 0, Math.PI * 2);
            ctx.fillStyle = '#f48fb1';
            ctx.fill();
        }
        
        ctx.restore();
    }
}