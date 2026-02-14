import Phaser from 'phaser';
import { SoundGenerator } from '../utils/SoundGenerator.js';

export default class PlayScene extends Phaser.Scene {
    constructor() {
        super('PlayScene');
        this.soundGen = new SoundGenerator();
    }

    preload() {
        // Load images
        this.load.image('hero', '/assets/images/hero.png');
        this.load.image('villain', '/assets/images/villain.png');
        this.load.image('house', '/assets/images/house.png');

        // Load or create simple shapes for platforms and fireball
        this.load.image('platform', this.createPlatformTexture());
        this.load.image('fireball', this.createFireballTexture());
        this.load.image('pizza', this.createPizzaTexture());
    }

    createPlatformTexture() {
        const graphics = this.add.graphics();
        graphics.fillStyle(0x8B4513, 1);
        graphics.fillRect(0, 0, 200, 40);
        graphics.generateTexture('platform', 200, 40);
        graphics.destroy();
        return 'platform';
    }

    createFireballTexture() {
        const graphics = this.add.graphics();
        graphics.fillStyle(0xFF4500, 1);
        graphics.fillCircle(10, 10, 10);
        graphics.generateTexture('fireball', 20, 20);
        graphics.destroy();
        return 'fireball';
    }

    createPizzaTexture() {
        const graphics = this.add.graphics();
        graphics.fillStyle(0xFFD700, 1);
        graphics.fillCircle(25, 25, 25);
        graphics.fillStyle(0xFF0000, 1);
        graphics.fillCircle(15, 15, 5);
        graphics.fillCircle(30, 20, 5);
        graphics.fillCircle(20, 30, 5);
        graphics.generateTexture('pizza', 50, 50);
        graphics.destroy();
        return 'pizza';
    }

    create() {
        // World bounds
        this.physics.world.setBounds(0, 0, 3000, 576);

        // Background color
        this.cameras.main.setBackgroundColor('#87CEEB');

        // Camera setup
        this.cameras.main.setBounds(0, 0, 3000, 576);

        // Add house at the start (left side)
        this.house = this.add.image(150, 400, 'house');
        this.house.setScale(0.3);

        // Create ground
        this.ground = this.physics.add.staticGroup();
        for (let i = 0; i < 15; i++) {
            this.ground.create(i * 200 + 100, 556, 'platform');
        }

        // Create platforms (obstacles to jump on)
        this.platforms = this.physics.add.staticGroup();

        // First set of platforms
        const platform1 = this.platforms.create(400, 450, 'platform');
        const platform2 = this.platforms.create(650, 380, 'platform');
        const platform3 = this.platforms.create(900, 320, 'platform');

        // Middle section platforms
        const platform4 = this.platforms.create(1200, 400, 'platform');
        const platform5 = this.platforms.create(1450, 350, 'platform');
        const platform6 = this.platforms.create(1700, 300, 'platform');

        // Later platforms
        const platform7 = this.platforms.create(2000, 420, 'platform');
        const platform8 = this.platforms.create(2250, 360, 'platform');
        const platform9 = this.platforms.create(2500, 400, 'platform');

        // Make platforms only collide from the top (can walk past them)
        this.platforms.children.entries.forEach(platform => {
            platform.body.checkCollision.down = false;
            platform.body.checkCollision.left = false;
            platform.body.checkCollision.right = false;
        });

        // Add pizza at the end (right side) - on the ground, well visible
        this.pizza = this.physics.add.sprite(2850, 500, 'pizza');
        this.pizza.setScale(1.5);
        this.pizza.body.setAllowGravity(false);
        this.pizza.body.setSize(60, 60); // Hitbox
        this.pizza.setDepth(100); // Make sure it's visible on top of everything

        // Create hero
        this.hero = this.physics.add.sprite(200, 450, 'hero');
        this.hero.setScale(0.15);
        this.hero.setBounce(0.1);
        this.hero.setCollideWorldBounds(true);

        // Hero properties
        this.heroSpeed = 200;
        this.heroJumpVelocity = -550;
        this.isHeroDucking = false;

        // Camera follows hero
        this.cameras.main.startFollow(this.hero, true, 0.1, 0.1);

        // Fireballs group
        this.fireballs = this.physics.add.group();

        // Villains group - they come from RIGHT and move LEFT
        this.villains = this.physics.add.group();

        // Spawn villains periodically
        this.time.addEvent({
            delay: 3000,
            callback: this.spawnVillain,
            callbackScope: this,
            loop: true
        });

        // Setup controls
        this.cursors = this.input.keyboard.createCursorKeys();
        this.shootKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F);
        this.pauseKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P);

        // Shoot cooldown
        this.canShoot = true;

        // Pause state
        this.isPaused = false;
        this.pauseText = null;

        // Collisions
        this.physics.add.collider(this.hero, this.ground);
        this.physics.add.collider(this.hero, this.platforms);
        this.physics.add.collider(this.villains, this.fireballs, this.hitVillain, null, this);
        this.physics.add.overlap(this.hero, this.villains, this.heroHitByVillain, null, this);

        // Pizza collision handled in update() via distance check

        // Game state
        this.gameOver = false;
        this.gameWon = false;

        // UI Text
        this.add.text(16, 16, 'Brug piletaster til at bevæge dig, F til at skyde, P til pause!', {
            fontSize: '18px',
            fill: '#ffffff',
            backgroundColor: '#000000',
            padding: { x: 10, y: 5 }
        }).setScrollFactor(0);

        // Setup pause functionality
        this.pauseKey.on('down', () => {
            this.togglePause();
        });
    }

    spawnVillain() {
        if (this.gameOver || this.gameWon) return;

        // Spawn villain from RIGHT side, moving LEFT
        const spawnX = this.cameras.main.scrollX + 1024 + 100; // Spawn off-screen to the right
        const spawnY = Phaser.Math.Between(150, 400);

        const villain = this.villains.create(spawnX, spawnY, 'villain');
        villain.setScale(0.15);
        villain.body.setAllowGravity(false);
        villain.setVelocityX(-150); // Move LEFT (negative velocity)

        // Remove villain when it goes off screen to the left
        this.time.addEvent({
            delay: 100,
            callback: () => {
                if (villain.x < this.cameras.main.scrollX - 200) {
                    villain.destroy();
                }
            },
            loop: true
        });
    }

    togglePause() {
        if (this.gameOver || this.gameWon) return;

        this.isPaused = !this.isPaused;

        if (this.isPaused) {
            // Pause the scene
            this.physics.pause();

            // Show pause text
            this.pauseText = this.add.text(
                this.cameras.main.scrollX + 512,
                288,
                'PAUSE\nTryk P for at fortsætte',
                {
                    fontSize: '48px',
                    fill: '#ffffff',
                    backgroundColor: '#000000',
                    padding: { x: 20, y: 10 },
                    align: 'center'
                }
            );
            this.pauseText.setOrigin(0.5);
            this.pauseText.setScrollFactor(0);
        } else {
            // Resume the scene
            this.physics.resume();

            // Remove pause text
            if (this.pauseText) {
                this.pauseText.destroy();
                this.pauseText = null;
            }
        }
    }

    update() {
        if (this.gameOver || this.gameWon || this.isPaused) {
            return;
        }

        // Hero horizontal movement
        if (this.cursors.left.isDown) {
            this.hero.setVelocityX(-this.heroSpeed);
            this.hero.flipX = true;
        } else if (this.cursors.right.isDown) {
            this.hero.setVelocityX(this.heroSpeed);
            this.hero.flipX = false;
        } else {
            this.hero.setVelocityX(0);
        }

        // Hero jump
        if (this.cursors.up.isDown && this.hero.body.touching.down) {
            this.hero.setVelocityY(this.heroJumpVelocity);
            this.soundGen.playJump();
        }

        // Hero duck
        if (this.cursors.down.isDown && this.hero.body.touching.down) {
            if (!this.isHeroDucking) {
                this.isHeroDucking = true;
                this.hero.setScale(0.15, 0.1); // Squash vertically
            }
        } else {
            if (this.isHeroDucking) {
                this.isHeroDucking = false;
                this.hero.setScale(0.15); // Normal size
            }
        }

        // Hero shoot
        if (Phaser.Input.Keyboard.JustDown(this.shootKey) && this.canShoot) {
            this.shootFireball();
        }

        // Check pizza proximity
        if (this.pizza && this.pizza.active) {
            const dist = Phaser.Math.Distance.Between(this.hero.x, this.hero.y, this.pizza.x, this.pizza.y);
            if (dist < 80) {
                this.winGame();
            }
        }
    }

    shootFireball() {
        this.canShoot = false;
        this.soundGen.playShoot();

        const fireball = this.fireballs.create(this.hero.x, this.hero.y, 'fireball');
        fireball.setVelocityX(this.hero.flipX ? -400 : 400); // Shoot in direction hero is facing
        fireball.body.setAllowGravity(false);

        // Destroy fireball after 2 seconds
        this.time.delayedCall(2000, () => {
            if (fireball.active) {
                fireball.destroy();
            }
        });

        // Reset shoot cooldown
        this.time.delayedCall(500, () => {
            this.canShoot = true;
        });
    }

    hitVillain(villain, fireball) {
        // Play "bloob" sound
        this.soundGen.playBloob();

        // Destroy both
        villain.destroy();
        fireball.destroy();

        // Visual feedback - simple flash
        this.cameras.main.flash(100, 255, 200, 0);
    }

    heroHitByVillain(hero, villain) {
        if (this.gameOver) return;

        this.gameOver = true;
        this.soundGen.playDeath();

        // Stop hero
        this.hero.setVelocity(0, 0);
        this.hero.setTint(0xff0000);

        // Show game over text
        const gameOverText = this.add.text(
            this.cameras.main.scrollX + 512,
            288,
            'Du blev ramt! Tryk SPACE for at prøve igen',
            {
                fontSize: '32px',
                fill: '#ffffff',
                backgroundColor: '#000000',
                padding: { x: 20, y: 10 }
            }
        );
        gameOverText.setOrigin(0.5);
        gameOverText.setScrollFactor(0);

        // Restart on space
        this.input.keyboard.once('keydown-SPACE', () => {
            this.scene.restart();
        });
    }

    winGame() {
        if (this.gameWon) return;

        this.gameWon = true;
        this.soundGen.playVictory();

        // Stop hero
        this.hero.setVelocity(0, 0);
        this.physics.pause();

        // Show victory text - same style as pause text
        const winText = this.add.text(
            this.cameras.main.scrollX + 512,
            288,
            'BANEN GENNEMFØRT!\nDer er pizza på vej til din postkasse! 🍕\n\nTryk SPACE for at spille igen',
            {
                fontSize: '48px',
                fill: '#ffffff',
                backgroundColor: '#000000',
                padding: { x: 20, y: 10 },
                align: 'center'
            }
        );
        winText.setOrigin(0.5);
        winText.setScrollFactor(0);

        // Restart on space
        this.input.keyboard.once('keydown-SPACE', () => {
            this.scene.restart();
        });
    }
}
