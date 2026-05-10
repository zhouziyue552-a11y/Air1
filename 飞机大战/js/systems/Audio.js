class Audio {
    constructor() {
        this.sounds = {};
        this.music = null;
        this.volume = 0.7;
        this.muted = false;
        this.audioContext = null;
        this.initAudioContext();
    }

    // 初始化音频上下文
    initAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.error('Error creating audio context:', e);
        }
    }

    // 生成简单的音效
    generateTone(frequency, duration, type = 'sine') {
        if (!this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.value = frequency;
        oscillator.type = type;
        
        gainNode.gain.setValueAtTime(this.volume, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    // 加载音效
    loadSound(key, src) {
        return new Promise((resolve, reject) => {
            try {
                const audio = new window.Audio(src);
                audio.onloadeddata = () => {
                    this.sounds[key] = audio;
                    audio.volume = this.volume;
                    resolve(audio);
                };
                audio.onerror = () => {
                    console.warn(`Warning: Could not load sound ${key} from ${src}`);
                    // 创建一个使用Web Audio API的音效函数
                    this.sounds[key] = { 
                        play: () => {
                            this.playGeneratedSound(key);
                        },
                        volume: this.volume,
                        currentTime: 0 
                    };
                    resolve(this.sounds[key]);
                };
            } catch (e) {
                console.error('Error loading sound:', e);
                // 创建一个使用Web Audio API的音效函数
                this.sounds[key] = { 
                    play: () => {
                        this.playGeneratedSound(key);
                    },
                    volume: this.volume,
                    currentTime: 0 
                };
                resolve(this.sounds[key]);
            }
        });
    }

    // 播放生成的音效
    playGeneratedSound(key) {
        if (this.muted || !this.audioContext) return;
        
        switch (key) {
            case 'shoot':
                this.generateTone(800, 0.1, 'square');
                break;
            case 'explosion':
                this.generateTone(300, 0.3, 'sawtooth');
                setTimeout(() => this.generateTone(150, 0.2, 'sawtooth'), 100);
                break;
            case 'powerUp':
                this.generateTone(500, 0.2, 'sine');
                setTimeout(() => this.generateTone(700, 0.2, 'sine'), 100);
                break;
            case 'hit':
                this.generateTone(200, 0.2, 'triangle');
                break;
            case 'special':
                this.generateTone(400, 0.5, 'sine');
                setTimeout(() => this.generateTone(600, 0.4, 'sine'), 150);
                setTimeout(() => this.generateTone(800, 0.3, 'sine'), 300);
                break;
            default:
                this.generateTone(440, 0.1, 'sine');
        }
    }

    // 播放音效
    playSound(key) {
        if (this.muted) return;
        
        const sound = this.sounds[key];
        if (sound) {
            try {
                if (sound.currentTime !== undefined && sound.play) {
                    sound.currentTime = 0;
                    sound.play().catch(e => console.error('Error playing sound:', e));
                }
            } catch (e) {
                console.error('Error playing sound:', e);
            }
        }
    }

    // 加载音乐
    loadMusic(src) {
        return new Promise((resolve, reject) => {
            try {
                this.music = new window.Audio(src);
                this.music.loop = true;
                this.music.volume = this.volume * 0.5;
                
                this.music.onloadeddata = resolve;
                this.music.onerror = () => {
                    console.warn(`Warning: Could not load music from ${src}`);
                    // 创建一个空的音乐对象，避免后续播放时出错
                    this.music = { 
                        play: () => {
                            // 生成简单的背景音乐
                            this.playBackgroundMusic();
                        }, 
                        pause: () => {}, 
                        volume: this.volume * 0.5 
                    };
                    resolve();
                };
            } catch (e) {
                console.error('Error loading music:', e);
                // 创建一个空的音乐对象，避免后续播放时出错
                this.music = { 
                    play: () => {
                        // 生成简单的背景音乐
                        this.playBackgroundMusic();
                    }, 
                    pause: () => {}, 
                    volume: this.volume * 0.5 
                };
                resolve();
            }
        });
    }

    // 播放背景音乐
    playBackgroundMusic() {
        if (this.muted || !this.audioContext) return;
        
        // 生成简单的背景音乐
        const notes = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25];
        let noteIndex = 0;
        
        const playNextNote = () => {
            if (this.muted) return;
            
            const note = notes[noteIndex % notes.length];
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.value = note;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(this.volume * 0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 1);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 1);
            
            noteIndex++;
            setTimeout(playNextNote, 800);
        };
        
        playNextNote();
    }

    // 播放音乐
    playMusic() {
        if (this.muted || !this.music) return;
        
        try {
            this.music.play().catch(e => console.error('Error playing music:', e));
        } catch (e) {
            console.error('Error playing music:', e);
        }
    }

    // 暂停音乐
    pauseMusic() {
        if (this.music) {
            this.music.pause();
        }
    }

    // 设置音量
    setVolume(volume) {
        this.volume = volume;
        
        // 更新所有音效的音量
        for (const key in this.sounds) {
            this.sounds[key].volume = volume;
        }
        
        // 更新音乐音量
        if (this.music) {
            this.music.volume = volume * 0.5;
        }
    }

    // 静音
    setMuted(muted) {
        this.muted = muted;
        
        if (muted) {
            // 暂停所有音频
            if (this.music) {
                this.music.pause();
            }
        } else {
            // 恢复音乐
            this.playMusic();
        }
    }

    // 预加载音频
    preloadAudios(audioList) {
        const promises = [];
        
        for (const [key, src] of Object.entries(audioList)) {
            promises.push(this.loadSound(key, src));
        }
        
        return Promise.all(promises);
    }
}