import { GameObjects, Scene } from 'phaser';
import { EventBus } from '../EventBus';

export class MainMenu extends Scene
{
    background: GameObjects.Image;
    logo: GameObjects.Image;
    mainTitle: GameObjects.Text; // 새로 추가된 메인 제목
    logoTween: Phaser.Tweens.Tween | null;

    constructor ()
    {
        super('MainMenu');
    }

    preload()
    {
        this.load.image('background', '../assets/1.png');
        this.load.image('my_logo', '../assets/2/3.png');
    }

    create ()
    {
        this.background = this.add.image(512, 384, 'background').setDisplaySize(1024, 768);
        
        // 여기서도 'my_logo'로 불러옵니다.
        this.logo = this.add.image(512, 200, 'my_logo').setDisplaySize(400, 400);

        // [새로 추가된 메인 제목]
        this.mainTitle = this.add.text(512, 360, '김팅팅 ㅊㅕㅡ잡기', {
            fontFamily: 'Arial Black', fontSize: '48px', color: '#ffcc00',
            stroke: '#000000', strokeThickness: 8,
            align: 'center'
        }).setOrigin(0.5).setDepth(100);

        // --- Game 씬으로 가는 버튼 생성 시작 ---
        const startButton = this.add.text(512, 560, 'Game Start', {
            fontFamily: 'Arial Black', 
            fontSize: '28px', 
            color: '#ffffff',
            backgroundColor: '#ff8822', // 버튼 배경색
            padding: { x: 20, y: 10 }
        }).setOrigin(0.5).setDepth(100);

        // 버튼을 클릭 가능하게 설정 (마우스 커서도 손가락 모양으로 변경)
        startButton.setInteractive({ useHandCursor: true });

        // 마우스를 올렸을 때 (Hover)
        startButton.on('pointerover', () => {
            startButton.setStyle({ color: '#ffff00', backgroundColor: '#ff6600' });
        });

        // 마우스가 벗어났을 때
        startButton.on('pointerout', () => {
            startButton.setStyle({ color: '#ffffff', backgroundColor: '#ff8822' });
        });

        // 버튼을 클릭했을 때 Game 씬으로 이동
        startButton.on('pointerdown', () => {
            this.changeScene();
        });
        // --- 버튼 생성 끝 ---

        EventBus.emit('current-scene-ready', this);
    }
    
    changeScene ()
    {
        if (this.logoTween)
        {
            this.logoTween.stop();
            this.logoTween = null;
        }

        // Game 씬으로 전환 (game.ts에서 Scene 이름이 'Game'으로 설정되어 있어야 합니다)
        this.scene.start('Game');
    }

    moveLogo (vueCallback: ({ x, y }: { x: number, y: number }) => void)
    {
        if (this.logoTween)
        {
            if (this.logoTween.isPlaying())
            {
                this.logoTween.pause();
            }
            else
            {
                this.logoTween.play();
            }
        } 
        else
        {
            this.logoTween = this.tweens.add({
                targets: this.logo,
                x: { value: 750, duration: 3000, ease: 'Back.easeInOut' },
                y: { value: 80, duration: 1500, ease: 'Sine.easeOut' },
                yoyo: true,
                repeat: -1,
                onUpdate: () => {
                    if (vueCallback)
                    {
                        vueCallback({
                            x: Math.floor(this.logo.x),
                            y: Math.floor(this.logo.y)
                        });
                    }
                }
            });
        }
    }
}