import Phaser from 'phaser';
import PlayScene from './scenes/PlayScene.js';

const config = {
    type: Phaser.AUTO,
    width: 1024,
    height: 576,
    parent: 'game-container',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 800 },
            debug: false
        }
    },
    scene: [PlayScene]
};

const game = new Phaser.Game(config);
