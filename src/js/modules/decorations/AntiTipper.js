import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";
import { deg2rad, in2mm, origin, rad2deg, xAxis, yAxis, zAxis } from "../../util";
import { tubeType, color } from "../../enum";
import VectorHelper from "../helpers/VectorHelper";

/**
 * Compute the difference between the initial length of BC and the length required
 * after rotating triangle ABC around A about the X-axis by angle fi,
 * preserving y-coordinate of B. Angle at C is fixed at 110°.
 *
 * @param {Vector3} A - Coordinates of A
 * @param {Vector3} C - Coordinates of C
 * @param {Vector3} B0 - Initial coordinates of B (before rotation)
 * @param {number} fi  - Rotation angle about the X-axis (in radians)
 * @returns {number}  - initialBC - requiredBC
 */
function computeBCDelta(A, C, B0, fi) {
  // Hardcode angle at C
  const gammaRad = THREE.MathUtils.degToRad(110);

  // Localize points relative to A
  const cLocal = new THREE.Vector3().subVectors(C, A);
  const bLocal = new THREE.Vector3().subVectors(B0, A);

  // Initial BC length
  const initialBC = Math.abs(C.distanceTo(B0));

  // a = length AC
  const a = cLocal.length();

  // y-coordinate of B relative to A
  const yB0 = bLocal.y;

  // Precompute sines & cosines
  const cosfi = Math.cos(fi),
    sinfi = Math.sin(fi);
  const cosgamma = Math.cos(gammaRad),
    singamma = Math.sin(gammaRad);

  const cy = cLocal.y,
    cz = cLocal.z;

  // Final BC length via closed-form
  const numerator = a * (yB0 - (cy * cosfi - cz * sinfi));
  const denominator =
    -cosfi * (cy * cosgamma + cz * singamma) + sinfi * (cz * cosgamma - cy * singamma);

  const finalBC = Math.abs(numerator / denominator);

  // Return difference initial - final
  return (initialBC - finalBC + in2mm(2)) / 2;
}

class AntiTipper extends Decoration {
  /**
   * @todo collect garbage
   * @todo document the `AntiTipper` class
   * @param {App} app Application infrastructure.
   * @param {Number} seatAngle Seat to ground angle in radians.
   */
  constructor(app, seatAngle) {
    super("antitipper", app);

    this.useModel();

    const axle = new THREE.Vector3(
      (app.parameters.rearSeatWidth - tubeType.THICK) / 2 - 22.5,
      -(app.parameters.rearSeatHeight - tubeType.THICK / 2) + app.parameters.rearWheelDiameter / 2,
      app.parameters.centerOfGravity
    );

    // rear wheel angle causes some offset
    const hubWidth = in2mm(3);
    const wheelOffset = hubWidth / 2 + app.parameters.rearWheelSpacing;
    const clampHeightOffset = wheelOffset * Math.tan(app.parameters.rearWheelCamber);
    axle.add(yAxis(-1).multiplyScalar(clampHeightOffset));

    const floorY = -(app.parameters.rearSeatHeight - tubeType.THICK / 2) + in2mm(2);

    const wheelV3 = new THREE.Vector3(0, -252, -328);
    wheelV3.applyAxisAngle(xAxis(-1), seatAngle);

    const knee = new THREE.Vector3(0, 22, -192);
    knee.applyAxisAngle(xAxis(-1), seatAngle);

    new VectorHelper(wheelV3, axle, 0xff00ff, app);
    new VectorHelper(knee, axle, 0x00ff00, app);

    const offsetDistance = computeBCDelta(axle, knee, wheelV3, seatAngle);
    const offset = yAxis(-1).applyAxisAngle(xAxis(), deg2rad(27)).multiplyScalar(offsetDistance);

    const wheelOrigin = new THREE.Vector3().copy(axle).add(wheelV3);
    const worldOffset = new THREE.Vector3().copy(offset).applyAxisAngle(xAxis(-1), seatAngle);
    new VectorHelper(worldOffset, wheelOrigin, 0xff0000, app);

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      if (object3D.name && object3D.name === "bolts") {
        object3D.material = app.assetLibrary.getMaterial("zincSteel");
      } else if (object3D.name && object3D.name === "extensionBolts") {
        object3D.material = app.assetLibrary.getMaterial("zincSteel");
        object3D.position.add(offset);
      } else if (object3D.name && object3D.name === "clamps") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin", color.ANODIZED_BLACK);
      } else if (object3D.name && object3D.name === "tubeClamp") {
        object3D.material = app.assetLibrary.getMaterial("powderCoat", color.POWDER_BLACK);
      } else if (object3D.name && object3D.name === "extensionClamp") {
        object3D.position.add(offset);
        object3D.material = app.assetLibrary.getMaterial("aluRough");
      } else if (object3D.name && object3D.name === "tipperTube") {
        object3D.material = app.assetLibrary.getMaterial("powderCoatMatte", color.POWDER_BLACK);
      } else if (object3D.name && object3D.name === "extensionTube") {
        object3D.position.add(offset);
        object3D.material = app.assetLibrary.getMaterial("powderCoatMatte", color.POWDER_BLACK);
      } else if (object3D.name && object3D.name === "wheel") {
        object3D.position.add(offset);
        object3D.material = app.assetLibrary.getMaterial("rubberGloss");
      }
    });

    this.model.rotateX(-seatAngle);

    this.attachAt(axle);
  }
}
export default AntiTipper;
