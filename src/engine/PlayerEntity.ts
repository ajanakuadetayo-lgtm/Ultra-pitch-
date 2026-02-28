import { Vector2 } from './Vector2';
import { PlayerCard } from '../types';

export class PlayerEntity {
  pos: Vector2;
  vel: Vector2;
  mass: number = 75; // kg
  card: PlayerCard;
  team: 'home' | 'away';
  
  // Physics & State
  currentStamina: number;
  isSprinting: boolean = false;
  powerCharge: number = 0; // 0 to 100
  state: 'idle' | 'running' | 'tackling' | 'shooting' | 'passing' = 'idle';
  
  // Tactical AI
  targetPos: Vector2 | null = null;
  role: 'Support' | 'Space' | 'Cover' = 'Cover';

  constructor(x: number, y: number, card: PlayerCard, team: 'home' | 'away') {
    this.pos = new Vector2(x, y);
    this.vel = new Vector2(0, 0);
    this.card = card;
    this.team = team;
    this.currentStamina = card.attributes.stamina;
  }

  update(dt: number, ballPos: Vector2, hasBall: boolean) {
    // 1. Attribute Bridge: Stamina affects physics
    const staminaFactor = Math.max(0.3, this.currentStamina / 100);
    
    // Base stats scaled by stamina
    const maxSpeed = (this.card.attributes.speed / 10) * (this.isSprinting ? 1.5 : 1) * staminaFactor;
    const accel = (this.card.attributes.acceleration / 10) * staminaFactor;
    
    // Turning Radius increases as speed increases and stamina decreases
    const currentSpeed = this.vel.mag();
    const turnRadius = (currentSpeed * 0.5) / staminaFactor;

    // 2. AI Movement Logic (Behavior Tree simplified)
    if (!hasBall && this.targetPos) {
      const dirToTarget = this.targetPos.sub(this.pos).normalize();
      
      // Apply acceleration towards target
      this.vel = this.vel.add(dirToTarget.mul(accel * dt));
      
      // Cap speed
      if (this.vel.mag() > maxSpeed) {
        this.vel = this.vel.normalize().mul(maxSpeed);
      }
      
      this.state = 'running';
    } else if (hasBall) {
      // Dribbling logic handled externally (Active Touch)
      this.state = 'running';
    } else {
      // Deceleration (Inertia)
      this.vel = this.vel.mul(0.9); // Friction
      if (this.vel.mag() < 0.1) {
        this.vel = new Vector2(0, 0);
        this.state = 'idle';
      }
    }

    // Apply velocity to position
    this.pos = this.pos.add(this.vel.mul(dt));

    // Stamina drain
    if (this.isSprinting && currentSpeed > 1) {
      this.currentStamina -= 0.05 * dt;
    } else if (this.currentStamina < this.card.attributes.stamina) {
      this.currentStamina += 0.01 * dt; // Slow recovery
    }
  }

  // Active Touch System
  dribble(ball: any, inputDir: Vector2) {
    const touchForce = this.isSprinting ? 8 : 3;
    const dribbleStat = this.card.attributes.dribbling / 100;
    
    // Higher dribbling = tighter control (less random offset)
    const errorX = (Math.random() - 0.5) * (1 - dribbleStat);
    const errorY = (Math.random() - 0.5) * (1 - dribbleStat);
    
    const finalDir = new Vector2(inputDir.x + errorX, inputDir.y + errorY).normalize();
    
    ball.applyImpulse(finalDir.mul(touchForce));
  }

  chargePower(dt: number) {
    this.powerCharge = Math.min(100, this.powerCharge + 100 * dt); // 1 second to full charge
  }

  executeAction(ball: any, targetDir: Vector2, actionType: 'pass' | 'shoot') {
    const powerStat = this.card.attributes.power / 100;
    const baseForce = actionType === 'shoot' ? 25 : 15;
    
    // Contextual Error Formula
    let errorMultiplier = 1;
    if (this.powerCharge > 90) {
      errorMultiplier += 0.5; // Overhit penalty
    }
    if (this.vel.mag() > 5) {
      errorMultiplier += 0.3; // Off-balance penalty
    }

    const statFactor = actionType === 'shoot' ? this.card.attributes.finishing / 100 : this.card.attributes.passing / 100;
    const errorAngle = (Math.random() - 0.5) * (1 - statFactor) * errorMultiplier * Math.PI / 4; // Up to 45 deg error for bad players
    
    // Rotate target dir by error angle
    const cosA = Math.cos(errorAngle);
    const sinA = Math.sin(errorAngle);
    const finalDir = new Vector2(
      targetDir.x * cosA - targetDir.y * sinA,
      targetDir.x * sinA + targetDir.y * cosA
    ).normalize();

    // Calculate final force
    const finalForce = finalDir.mul(baseForce * (this.powerCharge / 100) * powerStat);
    
    // Magnus effect (Spin) based on power and stat
    const spin = (Math.random() - 0.5) * 5 * powerStat;
    
    // Lift (Z velocity)
    const lift = actionType === 'shoot' ? (this.powerCharge / 100) * 5 : 0;

    ball.applyImpulse(finalForce, spin, lift);
    this.powerCharge = 0;
    this.state = actionType === 'shoot' ? 'shooting' : 'passing';
  }
}
