class Physics {
    constructor() {
        this.gravity = 0;
        this.friction = 0.98;
    }

    // AABB碰撞检测
    checkCollision(obj1, obj2) {
        return (
            obj1.x < obj2.x + obj2.width &&
            obj1.x + obj1.width > obj2.x &&
            obj1.y < obj2.y + obj2.height &&
            obj1.y + obj1.height > obj2.y
        );
    }

    // 圆形碰撞检测
    checkCircleCollision(circle1, circle2) {
        const dx = circle1.x - circle2.x;
        const dy = circle1.y - circle2.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < (circle1.radius + circle2.radius);
    }

    // 线段碰撞检测
    checkLineCollision(line1, line2) {
        // 实现线段碰撞检测算法
        const x1 = line1.x1, y1 = line1.y1;
        const x2 = line1.x2, y2 = line1.y2;
        const x3 = line2.x1, y3 = line2.y1;
        const x4 = line2.x2, y4 = line2.y2;

        const denominator = (y4 - y3) * (x2 - x1) - (x4 - x3) * (y2 - y1);
        if (denominator === 0) {
            return false;
        }

        const ua = ((x4 - x3) * (y1 - y3) - (y4 - y3) * (x1 - x3)) / denominator;
        const ub = ((x2 - x1) * (y1 - y3) - (y2 - y1) * (x1 - x3)) / denominator;

        return ua >= 0 && ua <= 1 && ub >= 0 && ub <= 1;
    }

    // 应用物理效果
    applyPhysics(obj) {
        if (obj.velocity) {
            // 应用重力
            obj.velocity.y += this.gravity;
            
            // 应用摩擦力
            obj.velocity.x *= this.friction;
            obj.velocity.y *= this.friction;
            
            // 更新位置
            obj.x += obj.velocity.x;
            obj.y += obj.velocity.y;
        }
    }

    // 边界检查
    checkBounds(obj, width, height) {
        let collided = false;
        
        if (obj.x < 0) {
            obj.x = 0;
            if (obj.velocity) obj.velocity.x *= -1;
            collided = true;
        }
        
        if (obj.x + obj.width > width) {
            obj.x = width - obj.width;
            if (obj.velocity) obj.velocity.x *= -1;
            collided = true;
        }
        
        if (obj.y < 0) {
            obj.y = 0;
            if (obj.velocity) obj.velocity.y *= -1;
            collided = true;
        }
        
        if (obj.y + obj.height > height) {
            obj.y = height - obj.height;
            if (obj.velocity) obj.velocity.y *= -1;
            collided = true;
        }
        
        return collided;
    }

    // 计算距离
    calculateDistance(point1, point2) {
        const dx = point2.x - point1.x;
        const dy = point2.y - point1.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    // 计算角度
    calculateAngle(point1, point2) {
        return Math.atan2(point2.y - point1.y, point2.x - point1.x);
    }

    // 归一化向量
    normalizeVector(vector) {
        const length = Math.sqrt(vector.x * vector.x + vector.y * vector.y);
        if (length === 0) return { x: 0, y: 0 };
        return { x: vector.x / length, y: vector.y / length };
    }
}