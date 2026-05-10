// 碰撞检测工具函数

// AABB碰撞检测（轴对齐 bounding box）
function aabbCollision(rect1, rect2) {
    return (
        rect1.x < rect2.x + rect2.width &&
        rect1.x + rect1.width > rect2.x &&
        rect1.y < rect2.y + rect2.height &&
        rect1.y + rect1.height > rect2.y
    );
}

// 圆形碰撞检测
function circleCollision(circle1, circle2) {
    const dx = circle1.x - circle2.x;
    const dy = circle1.y - circle2.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < (circle1.radius + circle2.radius);
}

// 线段碰撞检测
function lineCollision(line1, line2) {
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

// 点到线段的碰撞检测
function pointToLineCollision(point, line) {
    const x = point.x, y = point.y;
    const x1 = line.x1, y1 = line.y1;
    const x2 = line.x2, y2 = line.y2;

    const A = y - y1;
    const B = x - x1;
    const C = y2 - y1;
    const D = x2 - x1;

    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let param = -1;

    if (lenSq !== 0) {
        param = dot / lenSq;
    }

    let xx, yy;

    if (param < 0) {
        xx = x1;
        yy = y1;
    } else if (param > 1) {
        xx = x2;
        yy = y2;
    } else {
        xx = x1 + param * D;
        yy = y1 + param * C;
    }

    const dx = x - xx;
    const dy = y - yy;
    return Math.sqrt(dx * dx + dy * dy) < point.radius;
}

// 矩形与圆形的碰撞检测
function rectCircleCollision(rect, circle) {
    // 找到矩形上离圆心最近的点
    const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
    const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));

    // 计算该点与圆心的距离
    const dx = circle.x - closestX;
    const dy = circle.y - closestY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    return distance < circle.radius;
}

// 多边形碰撞检测（使用SAT算法）
function polygonCollision(polygon1, polygon2) {
    // 获取所有边的法向量
    const normals = getPolygonNormals(polygon1).concat(getPolygonNormals(polygon2));

    // 对每个法向量进行投影
    for (let i = 0; i < normals.length; i++) {
        const normal = normals[i];

        // 投影两个多边形到法向量上
        const projection1 = projectPolygon(polygon1, normal);
        const projection2 = projectPolygon(polygon2, normal);

        // 检查投影是否重叠
        if (!projectionOverlap(projection1, projection2)) {
            return false;
        }
    }

    return true;
}

// 获取多边形的法向量
function getPolygonNormals(polygon) {
    const normals = [];

    for (let i = 0; i < polygon.length; i++) {
        const p1 = polygon[i];
        const p2 = polygon[(i + 1) % polygon.length];

        // 计算边的向量
        const edge = { x: p2.x - p1.x, y: p2.y - p1.y };

        // 计算法向量（垂直于边）
        const normal = { x: -edge.y, y: edge.x };

        // 归一化
        const length = Math.sqrt(normal.x * normal.x + normal.y * normal.y);
        if (length > 0) {
            normal.x /= length;
            normal.y /= length;
        }

        normals.push(normal);
    }

    return normals;
}

// 投影多边形到法向量上
function projectPolygon(polygon, normal) {
    let min = polygon[0].x * normal.x + polygon[0].y * normal.y;
    let max = min;

    for (let i = 1; i < polygon.length; i++) {
        const projection = polygon[i].x * normal.x + polygon[i].y * normal.y;
        if (projection < min) {
            min = projection;
        } else if (projection > max) {
            max = projection;
        }
    }

    return { min, max };
}

// 检查两个投影是否重叠
function projectionOverlap(proj1, proj2) {
    return proj1.max >= proj2.min && proj2.max >= proj1.min;
}

// 空间分区碰撞检测（使用网格）
class SpatialGrid {
    constructor(cellSize) {
        this.cellSize = cellSize;
        this.cells = {};
    }

    // 添加对象到网格
    addObject(obj) {
        const cellKey = this.getCellKey(obj.x, obj.y);
        if (!this.cells[cellKey]) {
            this.cells[cellKey] = [];
        }
        this.cells[cellKey].push(obj);
    }

    // 清除网格
    clear() {
        this.cells = {};
    }

    // 获取可能碰撞的对象
    getPotentialCollisions(obj) {
        const potentialCollisions = [];
        const cellKey = this.getCellKey(obj.x, obj.y);

        // 检查周围9个格子
        for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 1; dy++) {
                const key = this.getCellKey(obj.x + dx * this.cellSize, obj.y + dy * this.cellSize);
                if (this.cells[key]) {
                    potentialCollisions.push(...this.cells[key]);
                }
            }
        }

        return potentialCollisions;
    }

    // 获取单元格键
    getCellKey(x, y) {
        const cellX = Math.floor(x / this.cellSize);
        const cellY = Math.floor(y / this.cellSize);
        return `${cellX},${cellY}`;
    }
}

// 导出所有函数
const CollisionUtils = {
    aabbCollision,
    circleCollision,
    lineCollision,
    pointToLineCollision,
    rectCircleCollision,
    polygonCollision,
    SpatialGrid
};