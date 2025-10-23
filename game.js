const config = {
    type: Phaser.AUTO,
    width: 900,
    height: 600,
    physics: { default: 'arcade' },
    scene: { preload, create, update }
};

const game = new Phaser.Game(config);

let bear, cursors, arrows, enemies, scoreText, livesText;
let score = 0, lives = 3, gameStarted = false, gameOver = false;

function preload() {
    this.load.image('bear', 'https://labs.phaser.io/assets/sprites/phaser-dude.png');
    this.load.image('enemy', 'https://labs.phaser.io/assets/sprites/red_ball.png');
    this.load.image('arrow', 'https://labs.phaser.io/assets/sprites/bullet.png');
}

function create() {
    cursors = this.input.keyboard.createCursorKeys();
    showStartScreen.call(this);

    this.input.keyboard.on('keydown-ENTER', () => {
        if (!gameStarted) {
            this.children.removeAll();
            startGame.call(this);
        } else if (gameOver) {
            this.scene.restart();
            score = 0;
            lives = 3;
            gameOver = false;
        }
    });
}

function showStartScreen() {
    this.add.text(450, 200, '🐻 Bear Balloon Web 🎈', { fontSize: '48px', fill: '#fff' }).setOrigin(0.5);
    this.add.text(450, 300, 'Use ← → to move | SPACE to shoot', { fontSize: '24px', fill: '#fff' }).setOrigin(0.5);
    this.add.text(450, 360, 'Press ENTER to start', { fontSize: '24px', fill: '#ffff00' }).setOrigin(0.5);
}

function startGame() {
    gameStarted = true;

    bear = this.physics.add.sprite(450, 500, 'bear').setScale(1).setCollideWorldBounds(true);
    arrows = this.physics.add.group();
    enemies = this.physics.add.group();

    scoreText = this.add.text(10, 10, 'Score: 0', { fontSize: '20px', fill: '#fff' });
    livesText = this.add.text(10, 40, 'Lives: 3', { fontSize: '20px', fill: '#fff' });

    this.time.addEvent({ delay: 1500, callback: spawnEnemy, callbackScope: this, loop: true });
    this.physics.add.overlap(arrows, enemies, hitEnemy, null, this);
    this.physics.add.overlap(enemies, bear, loseLife, null, this);
}

function update() {
    if (!gameStarted || gameOver) return;

    if (cursors.left.isDown) {
        bear.setVelocityX(-300);
    } else if (cursors.right.isDown) {
        bear.setVelocityX(300);
    } else {
        bear.setVelocityX(0);
    }

    if (Phaser.Input.Keyboard.JustDown(cursors.space)) {
        let arrow = arrows.create(bear.x, bear.y - 20, 'arrow').setScale(0.5);
        arrow.setVelocityY(-400);
    }
}

function spawnEnemy() {
    if (gameOver) return;
    let x = Phaser.Math.Between(50, 850);
    let enemy = enemies.create(x, 0, 'enemy').setScale(0.5);
    enemy.setVelocityY(150);
}

function hitEnemy(arrow, enemy) {
    arrow.destroy();
    enemy.destroy();
    score += 10;
    scoreText.setText(`Score: ${score}`);
}

function loseLife(bear, enemy) {
    enemy.destroy();
    lives--;
    livesText.setText(`Lives: ${lives}`);
    if (lives <= 0) {
        showGameOver.call(this);
    }
}

function showGameOver() {
    gameOver = true;
    this.add.rectangle(450, 300, 900, 600, 0x000000, 0.8);
    this.add.text(450, 250, 'GAME OVER 💀', { fontSize: '48px', fill: '#fff' }).setOrigin(0.5);
    this.add.text(450, 320, `Score: ${score}`, { fontSize: '24px', fill: '#fff' }).setOrigin(0.5);
    this.add.text(450, 380, 'Press ENTER to restart', { fontSize: '24px', fill: '#ffff00' }).setOrigin(0.5);
}