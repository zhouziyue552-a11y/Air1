class Input {
    constructor() {
        this.keys = {};
        this.mouse = { x: 0, y: 0, clicked: false };
        this.controlMode = 'keyboard';
        this.initEventListeners();
    }

    initEventListeners() {
        // 键盘事件
        window.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });

        // 鼠标事件
        window.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            this.mouse.x = e.clientX - rect.left;
            this.mouse.y = e.clientY - rect.top;
        });

        window.addEventListener('mousedown', () => {
            this.mouse.clicked = true;
        });

        window.addEventListener('mouseup', () => {
            this.mouse.clicked = false;
        });
    }

    isKeyPressed(key) {
        return this.keys[key] || false;
    }

    isMouseClicked() {
        return this.mouse.clicked;
    }

    getMousePosition() {
        return { x: this.mouse.x, y: this.mouse.y };
    }

    setControlMode(mode) {
        this.controlMode = mode;
    }

    getControlMode() {
        return this.controlMode;
    }

    update() {
        // 可以在这里添加输入处理逻辑
    }
}