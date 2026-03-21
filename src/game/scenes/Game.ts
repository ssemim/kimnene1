// @ts-nocheck
import { EventBus } from '../EventBus';
import { Scene } from 'phaser';

const PF = 'Arial Black'; 
const W = 1024; 
const H = 768;

const LEVELS = [
    { level: 1, targetScore: 1200, speedMult: 1.0, title: 'DIEHELL - 1학년' },
    { level: 2, targetScore: 2400, speedMult: 1.3, title: 'DIEHELL - 4학년' },
    { level: 3, targetScore: 3600, speedMult: 1.6, title: 'DIEHELL - 7학년' },
    { level: 4, targetScore: 4800, speedMult: 1.8, title: 'DIEHELL - 성인부' }
];


const INGREDIENTS = [
    { name: '버터', imgKey: 'img_b', score: 30 },
    { name: '김팅팅', score: 60 },
    { name: '루나', imgKey: 'img_l', score: 30 },
    { name: '죽먹', score: -80, bad: true } 
];


const TINGTING_PROBABILITY = 70;
const TINGTING_IMAGES_PER_LEVEL = 3; 

export class Game extends Scene {
    camera: Phaser.Cameras.Scene2D.Camera;
    pot: Phaser.GameObjects.Container;
    score: number = 0;
    currentLevel: number = 0; // 0 = Level 1
    gameOver: boolean = false;
    ingredients: any[] = [];
    caughtItems: any;
    cursors: Phaser.Types.Input.Keyboard.CursorKeys;
    
    scoreTxt: Phaser.GameObjects.Text;
    levelTxt: Phaser.GameObjects.Text;
    targetTxt: Phaser.GameObjects.Text;
    msgTxt: Phaser.GameObjects.Text;
    spawnEvent: Phaser.Time.TimerEvent;

    currentBgm: Phaser.Sound.BaseSound; 

    bgImage: Phaser.GameObjects.Image; 

    constructor() {
        super('Game');
    }

    preload() {
        this.load.audio('bgm1', '../assets/1.mp3');
        this.load.audio('bgm2', '../assets/2.mp3');
        this.load.audio('bgm3', '../assets/3.mp3');
        this.load.audio('bgm4', '../assets/4.mp3');

        this.load.image('bg1', '../assets/1.png');
        this.load.image('bg2', '../assets/2.png');
        this.load.image('bg3', '../assets/3.png');
        this.load.image('bg4', '../assets/4.png');

        this.load.image('img_b', '../assets/b.png');
        this.load.image('img_l', '../assets/l.png');
        this.load.image('pot_asset', '../assets/pot.png');

        // 김팅팅 이미지를 미리 불러옵니다.
        for (let level = 1; level <= 4; level++) {
            for (let imgNum = 1; imgNum <= TINGTING_IMAGES_PER_LEVEL; imgNum++) {
                this.load.image(`kim_${level}_${imgNum}`, `../assets/${level}/${imgNum}.png`);
            }
        }
    }

    create() {
        this.camera = this.cameras.main;

        this.bgImage = this.add.image(W / 2, H / 2, 'bg1').setDisplaySize(W, H);

        // 변수 초기화
        this.score = 0;
        this.currentLevel = 0;
        this.gameOver = false;
        this.ingredients = [];
        this.caughtItems = { '버터': 0, '김팅팅': 0, '루나': 0, '죽먹': 0,};

        this.add.rectangle(W / 2, 60, W, 120, 0x1a0a00, 0.85);
        this.add.rectangle(W / 2, 120, W, 3, 0xff8822); 
        this.levelTxt = this.add.text(W / 2, 55, LEVELS[0].title, {
            fontFamily: PF, fontSize: '24px', color: '#ffcc88'
        }).setOrigin(0.5);

        this.scoreTxt = this.add.text(30, 55, 'SCORE: 0', {
            fontFamily: PF, fontSize: '18px', color: '#ffffff'
        });

        this.targetTxt = this.add.text(W - 30, 55, `NEXT: ${LEVELS[0].targetScore}`, {
            fontFamily: PF, fontSize: '18px', color: '#44ff88'
        }).setOrigin(1, 0);
        this.pot = this.add.container(W / 2, H - 100);
        
        const potVisual = this.add.image(0, 0, 'pot_asset');
        potVisual.setDisplaySize(160, 80); 
        
        this.pot.add(potVisual); 

        this.cursors = this.input.keyboard.createCursorKeys();
        
        this.spawnEvent = this.time.addEvent({
            delay: 800, callback: this.spawnIngredient, callbackScope: this, loop: true
        });

        this.msgTxt = this.add.text(0, 0, '', {
            fontFamily: PF, fontSize: '24px', color: '#ffffff'
        }).setOrigin(0.5).setAlpha(0).setDepth(100);

        this.playBGM(this.currentLevel);

        EventBus.emit('current-scene-ready', this);
    }

    playBGM(levelIndex) {
        if (this.currentBgm) {
            this.currentBgm.stop();
        }
        const bgmKey = `bgm${levelIndex + 1}`;
        this.currentBgm = this.sound.add(bgmKey, { loop: true, volume: 0.3 });
        this.currentBgm.play();
    }

    spawnIngredient() {
        if (this.gameOver) return;

        let data;
        const rand = Phaser.Math.Between(1, 100);
        
        if (rand <= TINGTING_PROBABILITY) {
            data = INGREDIENTS.find(item => item.name === '김팅팅');
        } else {
            const others = INGREDIENTS.filter(item => item.name !== '김팅팅');
            data = Phaser.Utils.Array.GetRandom(others);
        }

        const x = Phaser.Math.Between(100, W - 100);
        const obj = this.add.container(x, -40);
        let visualObj;

        if (data.name === '김팅팅') {
            const currentRealLevel = this.currentLevel + 1;
            const randomImgIndex = Phaser.Math.Between(1, TINGTING_IMAGES_PER_LEVEL);
            
            const textureKey = `kim_${currentRealLevel}_${randomImgIndex}`;
            visualObj = this.add.image(0, 0, textureKey);
            visualObj.setDisplaySize(85, 80); 
        } else if (data.name === '죽먹') {
            visualObj = this.add.text(0, 0, '💀', { fontSize: '30px' }).setOrigin(0.5);
        } else {
            visualObj = this.add.image(0, 0, data.imgKey);
            visualObj.setDisplaySize(80, 80); 
        }
        
        obj.add(visualObj);
        
        const baseSpeed = Phaser.Math.FloatBetween(3, 6);
        const finalSpeed = baseSpeed * LEVELS[this.currentLevel].speedMult;
        obj.setData('speed', finalSpeed);

        this.ingredients.push({ obj, data });
    }

    update() {
        if (this.gameOver) return;

        const speed = 12;
        if (this.cursors.left.isDown) this.pot.x -= speed;
        else if (this.cursors.right.isDown) this.pot.x += speed;
        this.pot.x = Phaser.Math.Clamp(this.pot.x, 80, W - 80);

        for (let i = this.ingredients.length - 1; i >= 0; i--) {
            const ing = this.ingredients[i];
            ing.obj.y += ing.obj.getData('speed');

            const dx = Math.abs(ing.obj.x - this.pot.x);
            const dy = ing.obj.y - this.pot.y;

            if (dx < 50 && dy > -30 && dy < 30) {
                this.catchIngredient(ing);
                this.ingredients.splice(i, 1);
            } else if (ing.obj.y > H + 50) {
                ing.obj.destroy();
                this.ingredients.splice(i, 1);
            }
        }
    }

    catchIngredient(ing) {
        this.score += ing.data.score;
        if (this.score < 0) this.score = 0;
        this.scoreTxt.setText(`SCORE: ${this.score}`);
        this.caughtItems[ing.data.name]++;

        this.showMsg(ing.data.score > 0 ? `+${ing.data.score}` : `${ing.data.score}`, 
                     ing.data.bad ? '#ff0000' : '#ffff00');

        if (ing.data.bad) {
            this.camera.shake(200, 0.01);
        }

        this.checkLevelUp();

        ing.obj.destroy();
    }

    checkLevelUp() {
        if (this.gameOver) return;

        const currentTarget = LEVELS[this.currentLevel].targetScore;
        
        if (this.score >= currentTarget) {
            if (this.currentLevel < LEVELS.length - 1) {
                this.currentLevel++;
                
                this.showLevelUpEffect();
                this.levelTxt.setText(LEVELS[this.currentLevel].title);
                this.targetTxt.setText(`NEXT: ${LEVELS[this.currentLevel].targetScore}`);
                
                this.playBGM(this.currentLevel);

                const newBgKey = `bg${this.currentLevel + 1}`;
                this.bgImage.setTexture(newBgKey);

                this.checkLevelUp();
            } else {
                this.endGame();
            }
        }
    }

    showLevelUpEffect() {
        const lvUpTxt = this.add.text(W / 2, H / 2, 'NEXT GRADE', {
            fontFamily: PF, fontSize: '64px', color: '#ffff00', stroke: '#000', strokeThickness: 8
        }).setOrigin(0.5).setDepth(150);

        this.tweens.add({
            targets: lvUpTxt,
            y: H / 2 - 100,
            alpha: 0,
            duration: 1500,
            onComplete: () => lvUpTxt.destroy()
        });
        
        this.camera.flash(500, 255, 255, 255);
    }

    showMsg(txt, color) {
        this.msgTxt.setText(txt).setColor(color).setAlpha(1).setPosition(this.pot.x, this.pot.y - 50);
        this.tweens.add({
            targets: this.msgTxt, alpha: 0, y: this.pot.y - 100, duration: 600
        });
    }

    endGame() {
        this.gameOver = true;
        if (this.spawnEvent) {
            this.spawnEvent.remove();
        }
        
        if (this.currentBgm) {
            this.currentBgm.stop();
        }

        this.scene.start('EndingScene', { finalScore: this.score });
    }
}