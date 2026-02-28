import { Vector2 } from './Vector2';

export class BallEntity {
  pos: Vector2;
  vel: Vector2;
  mass: number = 0.43; // kg
  radius: number = 0.11; // meters
  friction: number = 0.98; // Ground friction
  airDrag: number = 0.995;
  spin: number = 0; // Torque/Magnus effect
  z: number = 0; // Height
  zVel: number = 0;
  gravity: number = 9.81;
  restitution: number = 0.6; // Bounce

  constructor(x: number, y: number) {
    this.pos = new Vector2(x, y);
    this.vel = new Vector2(0, 0);
  }

  update(dt: number) {
    // Apply velocity
    this.pos = this.pos.add(this.vel.mul(dt));
    this.z += this.zVel * dt;

    // Gravity and Bounce
    if (this.z > 0) {
      this.zVel -= this.gravity * dt;
      this.vel = this.vel.mul(this.airDrag); // Less drag in air
      
      // Magnus Effect (Curve)
      if (Math.abs(this.spin) > 0.1) {
        const speed = this.vel.mag();
        if (speed > 0) {
          const dir = this.vel.normalize();
          // Perpendicular vector for curve
          const curveDir = new Vector2(-dir.y, dir.x);
          // Force proportional to spin and speed
          const magnusForce = curveDir.mul(this.spin * speed * 0.05);
          this.vel = this.vel.add(magnusForce.mul(dt));
        }
      }
    } else {
      this.z = 0;
      if (this.zVel < -1) {
        this.zVel = -this.zVel * this.restitution; // Bounce
      } else {
        this.zVel = 0;
      }
      
      // Ground friction
      this.vel = this.vel.mul(this.friction);
      this.spin *= 0.95; // Spin decays on ground
    }

    // Stop completely if very slow
    if (this.vel.mag() < 0.1 && this.z === 0) {
      this.vel = new Vector2(0, 0);
      this.spin = 0;
    }
  }

  applyImpulse(force: Vector2, spinAmt: number = 0, lift: number = 0) {
    this.vel = this.vel.add(force.div(this.mass));
    this.spin += spinAmt;
    this.zVel += lift;
  }
}
