import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";
import { deg2rad, in2mm, xAxis, yAxis, zAxis } from "../../util";
import { tubeType } from "../../enum";

class CamberTubeClamp extends Decoration {
  /**
   * @todo collect garbage
   * @todo document the `CamberTubeClamp` class
   * @param {App} app Application infrastructure.
   * @param {Number} frameAngle Seat to ground angle in radians.
   */
  constructor(app, frameAngle) {
    super("cambertubeclamp", app);

    this.useModel();

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      if (object3D.name && object3D.name === "bolts") {
        object3D.material = app.assetLibrary.getMaterial("zincSteel");
      } else if (object3D.name && object3D.name === "riser") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
      } else if (object3D.name && object3D.name === "clamp") {
        object3D.material = app.assetLibrary.getMaterial("bolt");
      }
    });

    this.model.rotateX(-frameAngle);

    const axle = new THREE.Vector3(
      (app.parameters.rearSeatWidth - tubeType.THICK) / 2,
      -(app.parameters.rearSeatHeight - tubeType.THICK / 2) + app.parameters.rearWheelDiameter / 2,
      app.parameters.centerOfGravity
    );

    // rear wheel angle causes some offset
    const hubWidth = in2mm(3);
    const wheelOffset = hubWidth / 2 + app.parameters.rearWheelSpacing;
    const clampHeightOffset = wheelOffset * Math.tan(app.parameters.rearWheelCamber);
    axle.add(yAxis(-1).multiplyScalar(clampHeightOffset));

    this.attachAt(axle);
  }
}
export default CamberTubeClamp;
