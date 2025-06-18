import * as THREE from "three";
import Tube from "../Tube";
import {tubeType} from "../../enum.js";
import {xAxis} from "../../util.js";

class SupportFrame extends Tube {
  /**
   * Constructs a support frame spline following the sides AC and CB,
   * with an arc at corner C.
   *
   * @param {App} app Application infrastructure.
   * @param {SplineNode} barNode Represents point A.
   * @param {SplineNode} legNode Represents point B.
   */
  constructor(app, barNode, legNode) {
    super("support_frame", app, tubeType.MEDIUM);

    // **Step 1: Get positions A and B**
    const A = barNode.knot.clone().add(xAxis(-1).multiplyScalar(25.4));
    const B = legNode.knot.clone().add(new THREE.Vector3(53, -38.5, -57.8).multiplyScalar(0.6));

    // **Step 2: Compute point C using the provided function**
    function findDesiredThirdPoint(A, B) {
      const k = new THREE.Vector3(0, 1, 0); // Vertical direction

      // Compute vector u = (B - A) / L
      const AB = new THREE.Vector3().subVectors(B, A);
      const L = AB.length();

      if (L === 0) {
        console.error("Points A and B are the same");
        return null;
      }

      const u = AB.clone().divideScalar(L); // Unit vector from A to B

      // Compute the normal n to the plane tilted +75° from vertical (15° outward tilt)
      const angle = THREE.MathUtils.degToRad(75); // Positive angle for outward tilt
      const cosTheta = Math.cos(angle);
      const sinTheta = Math.sin(angle);

      // Rodrigues' rotation formula to rotate k around u by +75°
      const n = new THREE.Vector3()
        .copy(k)
        .multiplyScalar(cosTheta)
        .add(u.clone().cross(k).multiplyScalar(sinTheta))
        .add(u.clone().multiplyScalar(u.dot(k) * (1 - cosTheta)));

      n.normalize();

      // Compute vector v = n × u (lies in the plane, perpendicular to u)
      let v = new THREE.Vector3().crossVectors(n, u).normalize();

      // Ensure v points in the direction that maximizes x (outward)
      if (v.x < 0) {
        v.multiplyScalar(-1);
      }

      // Compute h = height of triangle for 135deg angle at C (angles A, B = 22.5deg)
      // h = (L/2) * tan(22.5) = (L/2) * (sqrt(2) - 1)
      const h = (L / 2) * (Math.sqrt(2) - 1);

      // Compute midpoint M
      const M = new THREE.Vector3().addVectors(A, B).multiplyScalar(0.5);

      // Compute point C = M + v * h
      const C = new THREE.Vector3().addVectors(M, v.multiplyScalar(h));

      return C;
    }

    const C = findDesiredThirdPoint(A, B);

    // **Step 3: Compute unit vectors AC and CB**
    const AC = new THREE.Vector3().subVectors(C, A).normalize(); // Direction from A to C
    const CB = new THREE.Vector3().subVectors(B, C).normalize(); // Direction from C to B

    // **Step 4: Compute the arc parameters**
    const theta = THREE.MathUtils.degToRad(45); // Arc angle (180 - 135 = 45 degrees in radians)
    const r = this.arcRadius; // Predefined arc radius from tube type

    // **Compute distance d along AC and CB to P1 and P2**
    const d = r * Math.tan(theta / 2);

    // **Step 5: Compute points P1 and P2**
    const P1 = new THREE.Vector3().addVectors(C, AC.clone().multiplyScalar(-d)); // Start of arc
    const P2 = new THREE.Vector3().addVectors(C, CB.clone().multiplyScalar(d)); // End of arc

    // **Step 6: Set the origin at A with orientation towards P1**
    this.setOrigin(A, P1);
    this.getNode().stubAfter(); // Remove curvature after the node to ensure straight extension

    // **Step 7: Extend from A to P1 along AC**
    const A_to_P1_length = new THREE.Vector3().subVectors(P1, A).length();
    this.extend("to_P1", A_to_P1_length);

    // **Step 8: Create arc from P1 to P2, bending towards CB**
    // The `arc` method will bend the tube from the current orientation towards the given orientation over the specified angle
    this.arc("arc_at_C", theta, CB);

    // **Step 9: Extend from P2 to B along CB**
    const P2_to_B_length = new THREE.Vector3().subVectors(B, P2).length();
    this.extend("to_B", P2_to_B_length);
  }
}

export default SupportFrame;
