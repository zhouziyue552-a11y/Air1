// 数学工具函数

// 生成随机数
function random(min, max) {
    return Math.random() * (max - min) + min;
}

// 生成随机整数
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 限制数值范围
function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

// 线性插值
function lerp(start, end, t) {
    return start + (end - start) * t;
}

// 映射数值范围
function map(value, inMin, inMax, outMin, outMax) {
    return (value - inMin) * (outMax - outMin) / (inMax - inMin) + outMin;
}

// 角度转弧度
function degToRad(degrees) {
    return degrees * Math.PI / 180;
}

// 弧度转角度
function radToDeg(radians) {
    return radians * 180 / Math.PI;
}

// 计算两点之间的距离
function distance(x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
}

// 计算两点之间的角度
function angle(x1, y1, x2, y2) {
    return Math.atan2(y2 - y1, x2 - x1);
}

// 归一化向量
function normalizeVector(x, y) {
    const length = Math.sqrt(x * x + y * y);
    if (length === 0) return { x: 0, y: 0 };
    return { x: x / length, y: y / length };
}

// 计算向量长度
function vectorLength(x, y) {
    return Math.sqrt(x * x + y * y);
}

// 旋转向量
function rotateVector(x, y, angle) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return { x: x * cos - y * sin, y: x * sin + y * cos };
}

// 计算点到直线的距离
function pointToLineDistance(x, y, x1, y1, x2, y2) {
    const A = y2 - y1;
    const B = x1 - x2;
    const C = x2 * y1 - x1 * y2;
    return Math.abs(A * x + B * y + C) / Math.sqrt(A * A + B * B);
}

// 计算矩形中心点
function getRectCenter(x, y, width, height) {
    return { x: x + width / 2, y: y + height / 2 };
}

// 检查点是否在矩形内
function pointInRect(x, y, rectX, rectY, rectWidth, rectHeight) {
    return x >= rectX && x <= rectX + rectWidth && y >= rectY && y <= rectY + rectHeight;
}

// 检查点是否在圆内
function pointInCircle(x, y, circleX, circleY, radius) {
    const dx = x - circleX;
    const dy = y - circleY;
    return dx * dx + dy * dy <= radius * radius;
}

// 计算矩形边界
function getRectBounds(rects) {
    if (rects.length === 0) return { x: 0, y: 0, width: 0, height: 0 };
    
    let minX = rects[0].x;
    let minY = rects[0].y;
    let maxX = rects[0].x + rects[0].width;
    let maxY = rects[0].y + rects[0].height;
    
    for (let i = 1; i < rects.length; i++) {
        const rect = rects[i];
        minX = Math.min(minX, rect.x);
        minY = Math.min(minY, rect.y);
        maxX = Math.max(maxX, rect.x + rect.width);
        maxY = Math.max(maxY, rect.y + rect.height);
    }
    
    return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

// 导出所有函数
const MathUtils = {
    random,
    randomInt,
    clamp,
    lerp,
    map,
    degToRad,
    radToDeg,
    distance,
    angle,
    normalizeVector,
    vectorLength,
    rotateVector,
    pointToLineDistance,
    getRectCenter,
    pointInRect,
    pointInCircle,
    getRectBounds
};