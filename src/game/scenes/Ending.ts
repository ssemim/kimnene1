// @ts-nocheck
import Phaser from 'phaser';

const PF = '"Press Start 2P"';
const W = 1024; 
const H = 768;

export class EndingScene extends Phaser.Scene {
  private returnSceneKey: string = 'MainScene';
  private finalScore: number = 0;
  private caughtItems: any;

  private bgm: Phaser.Sound.BaseSound;

  constructor() { 
    super({ key: 'EndingScene' }); 
  }

  init(data) {
    this.returnSceneKey = data?.returnSceneKey || 'MainScene';
    this.finalScore = data?.finalScore || 0;
    this.caughtItems = data?.caughtItems || {};
  }

  preload() {
    this.load.image('endBg', '../assets/5.png');
    this.load.audio('endBgm', '../assets/ending.mp3');
    
    // [추가된 부분] 날아들어올 6.png 이미지 미리 불러오기
    this.load.image('img6', '../assets/6.png'); 
  }

  create() {
    // 배경 이미지
    this.add.image(W / 2, H / 2, 'endBg').setDisplaySize(W, H);

    // 배경음악 재생 (반복 재생 설정)
    this.bgm = this.sound.add('endBgm', { loop: true, volume: 0.5 });
    this.bgm.play();

    // 최상단 문구
    this.add.text(W / 2, 120, '김네네 바보', {
      fontSize: '28px', color: '#6d3500', fontFamily: PF
    }).setOrigin(0.5).setDepth(10); // 텍스트가 다른 연출에 가려지지 않게 Depth(깊이) 상향


    const flyingImage = this.add.image(W / 2, -200, 'img6').setDepth(5).setScale(0.6);
    
    this.tweens.add({
      targets: flyingImage,
      x: W / 2 ,  
      y: H / 2 ,      
      angle: 360 * 3,        // 3바퀴(1080도) 회전
      duration: 2500,        // 1.5초 동안 진행
      ease: 'Back.easeOut'   // 도착할 때 살짝 튕기는 느낌을 주는 이징(Easing) 함수
    });

    // [추가된 부분] 폭죽(Confetti) 효과 3번 터뜨리기
    this.fireConfetti(); // 1번째 바로 터뜨림
    this.time.addEvent({
      delay: 1800, // 1.8초 간격으로
      repeat: 1,  // 1번 반복 (총 2번 더 터짐 = 전체 3번)
      callback: () => this.fireConfetti()
    });

    // 나가기 버튼 (우측 하단)
    const btnX = W - 130; 
    const btnY = H - 60;  

    this.createBtn(btnX, btnY, '다시하기ㅋㅋ', 0x442200, 0xff8822, () => {
      if (this.bgm) this.bgm.stop();
      
      this.scene.stop('EndingScene');
      this.scene.start('MainMenu');
    });
  }

  // [추가된 부분] 폭죽(Confetti) 효과를 만들어주는 함수
  fireConfetti() {
    const colors = [0xff4444, 0x44ff44, 0x4444ff, 0xffff44, 0xff44ff, 0x44ffff];
    
    // 80개의 작은 사각형 파티클을 생성해서 사방으로 퍼지게 함
    for (let i = 0; i < 80; i++) {
      const color = Phaser.Utils.Array.GetRandom(colors);
      // 폭죽이 터지는 시작 위치 (화면 중앙 상단쯤)
      const startX = W / 2 + Phaser.Math.Between(-50, 50);
      const startY = H / 2 - 100 + Phaser.Math.Between(-50, 50);
      
      const particle = this.add.rectangle(startX, startY, 12, 12, color).setDepth(4);
      
      // 사방으로 퍼져나갈 각도와 속도 계산
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const speed = Phaser.Math.FloatBetween(200, 600);
      const targetX = startX + Math.cos(angle) * speed;
      const targetY = startY + Math.sin(angle) * speed + 300; // 중력처럼 아래로 더 떨어지게 +300
      
      this.tweens.add({
        targets: particle,
        x: targetX,
        y: targetY,
        angle: Phaser.Math.FloatBetween(360, 720), // 회전하면서 떨어짐
        alpha: 0, // 점점 투명해짐
        duration: Phaser.Math.FloatBetween(1500, 2500),
        ease: 'Cubic.easeOut',
        onComplete: () => particle.destroy() // 연출 끝나면 삭제하여 메모리 관리
      });
    }
  }

  createBtn(x, y, label, bg, border, cb) {
    this.add.rectangle(x + 2, y + 2, 220, 50, 0x000000, 0.5);
    const btn = this.add.rectangle(x, y, 220, 50, bg).setInteractive().setStrokeStyle(3, border);
    this.add.text(x, y, label, { fontSize: '14px', color: '#ffffff', fontFamily: PF }).setOrigin(0.5);
    
    btn.on('pointerover', () => btn.setFillStyle(border));
    btn.on('pointerout', () => btn.setFillStyle(bg));
    btn.on('pointerdown', () => {
      this.cameras.main.flash(100, 255, 255, 255, false);
      this.time.delayedCall(100, cb);
    });
  }
}