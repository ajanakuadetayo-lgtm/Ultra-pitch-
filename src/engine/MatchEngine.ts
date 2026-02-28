import { Vector2 } from './Vector2';
import { PlayerEntity } from './PlayerEntity';
import { BallEntity } from './BallEntity';
import { PlayerCard } from '../types';

export class MatchEngine {
  ball: BallEntity;
  homeTeam: PlayerEntity[];
  awayTeam: PlayerEntity[];
  pitchWidth: number = 105; // meters
  pitchHeight: number = 68; // meters
  time: number = 0; // minutes
  score: { home: number, away: number } = { home: 0, away: 0 };
  
  // Input state for user-controlled player
  controlledPlayerIndex: number = 0;
  inputDir: Vector2 = new Vector2(0, 0);
  isSprinting: boolean = false;
  isChargingPass: boolean = false;
  isChargingShoot: boolean = false;

  constructor(homeSquad: PlayerCard[], awaySquad: PlayerCard[]) {
    this.ball = new BallEntity(this.pitchWidth / 2, this.pitchHeight / 2);
    
    // Initialize players (Simplified formations)
    this.homeTeam = homeSquad.map((card, i) => {
      const x = 20 + (i % 3) * 10;
      const y = 10 + Math.floor(i / 3) * 20;
      return new PlayerEntity(x, y, card, 'home');
    });

    this.awayTeam = awaySquad.map((card, i) => {
      const x = this.pitchWidth - 20 - (i % 3) * 10;
      const y = 10 + Math.floor(i / 3) * 20;
      return new PlayerEntity(x, y, card, 'away');
    });
  }

  update(dt: number) {
    this.time += dt * 0.1; // Game time faster than real time

    // Update ball physics
    this.ball.update(dt);

    // Update players
    const allPlayers = [...this.homeTeam, ...this.awayTeam];
    
    // Find player closest to ball
    let closestPlayer: PlayerEntity | null = null;
    let minDistance = Infinity;

    for (const player of allPlayers) {
      const dist = player.pos.distance(this.ball.pos);
      if (dist < minDistance) {
        minDistance = dist;
        closestPlayer = player;
      }
    }

    // AI Logic (Tactical Neural Network simplified)
    for (let i = 0; i < this.homeTeam.length; i++) {
      const player = this.homeTeam[i];
      const isControlled = i === this.controlledPlayerIndex;
      const hasBall = closestPlayer === player && minDistance < 1.5;

      if (isControlled) {
        // User Input
        player.isSprinting = this.isSprinting;
        if (this.inputDir.mag() > 0) {
          player.vel = player.vel.add(this.inputDir.mul(player.card.attributes.acceleration / 10 * dt));
          // Cap speed
          const maxSpeed = (player.card.attributes.speed / 10) * (this.isSprinting ? 1.5 : 1);
          if (player.vel.mag() > maxSpeed) {
            player.vel = player.vel.normalize().mul(maxSpeed);
          }
        } else {
          player.vel = player.vel.mul(0.9); // Deceleration
        }

        // Active Touch Dribbling
        if (hasBall && this.inputDir.mag() > 0 && !this.isChargingPass && !this.isChargingShoot) {
          // Apply micro-impulses to ball
          player.dribble(this.ball, this.inputDir);
        }

        // Charging actions
        if (this.isChargingPass || this.isChargingShoot) {
          player.chargePower(dt);
        } else if (player.powerCharge > 0) {
          // Release action
          const action = player.powerCharge > 0 && this.isChargingShoot ? 'shoot' : 'pass';
          const targetDir = this.inputDir.mag() > 0 ? this.inputDir : new Vector2(1, 0); // Default forward
          player.executeAction(this.ball, targetDir, action);
          this.isChargingShoot = false;
          this.isChargingPass = false;
        }

        player.pos = player.pos.add(player.vel.mul(dt));

      } else {
        // AI Teammate Logic
        if (player.team === 'home') {
          // Support, Space, Cover Behavior Tree
          if (closestPlayer?.team === 'home') {
            // Attacking phase
            if (player.role === 'Support') {
              // Move towards ball carrier
              player.targetPos = closestPlayer.pos.sub(new Vector2(5, 0));
            } else if (player.role === 'Space') {
              // Overlapping run
              player.targetPos = new Vector2(this.pitchWidth - 10, player.pos.y);
            } else {
              // Hold position
              player.targetPos = new Vector2(player.pos.x, player.pos.y);
            }
          } else {
            // Defending phase (Zonal Marking)
            // Shift block towards ball
            const shiftX = (this.ball.pos.x - this.pitchWidth / 2) * 0.2;
            const shiftY = (this.ball.pos.y - this.pitchHeight / 2) * 0.2;
            player.targetPos = new Vector2(player.pos.x + shiftX, player.pos.y + shiftY);
          }
        }
        player.update(dt, this.ball.pos, hasBall);
      }
      
      // Keep in bounds
      player.pos.x = Math.max(0, Math.min(this.pitchWidth, player.pos.x));
      player.pos.y = Math.max(0, Math.min(this.pitchHeight, player.pos.y));
    }

    // Away team AI (Simple chase)
    for (const player of this.awayTeam) {
      player.targetPos = this.ball.pos;
      player.update(dt, this.ball.pos, closestPlayer === player && minDistance < 1.5);
      
      // Simple AI tackle/clear
      if (closestPlayer === player && minDistance < 1.5) {
        player.executeAction(this.ball, new Vector2(-1, 0), 'pass');
      }
    }

    // Ball bounds (Walls for now, ideally out of bounds logic)
    if (this.ball.pos.x < 0 || this.ball.pos.x > this.pitchWidth) {
      this.ball.vel.x *= -this.ball.restitution;
      this.ball.pos.x = Math.max(0, Math.min(this.pitchWidth, this.ball.pos.x));
    }
    if (this.ball.pos.y < 0 || this.ball.pos.y > this.pitchHeight) {
      this.ball.vel.y *= -this.ball.restitution;
      this.ball.pos.y = Math.max(0, Math.min(this.pitchHeight, this.ball.pos.y));
    }
  }
}
