import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";
import { deg2rad, xAxis, zAxis } from "../../util";

class CamberRiser extends Decoration {
  /**
   * @todo collect garbage
   * @todo document the `Riser` class
   * @param {App} app Application infrastructure.
   * @param {Number} frameAngle Seat to ground angle in radians.
   */
  constructor(app, frameAngle) {
    const modelName = app.config.defaultInput.guard ? "riser_guard" : "riser";
    super(modelName, app);

    this.material = app.assetLibrary.getMaterial("tube");
    // this.useGeometry(this.material);

    this.useModel();

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      if (object3D.name && object3D.name === "bolts") {
        object3D.material = app.assetLibrary.getMaterial("bolts");
      } else if (object3D.name && object3D.name === "lining") {
        object3D.material = app.assetLibrary.getMaterial("plastic");
      } else if (object3D.name && object3D.name === "guard") {
        object3D.material = app.assetLibrary.getMaterial("plate");
      } else if (object3D.name && object3D.name === "popsicle") {
        object3D.material = app.assetLibrary.getMaterial("plate");
      } else if (object3D.name && object3D.name === "riser") {
        object3D.material = app.assetLibrary.getMaterial("tube");
      }
    });

    this.model.rotateX(-frameAngle);
    this.attachAt(
      new THREE.Vector3(app.parameters.rearSeatWidth / 2, 0, 0).add(
        zAxis().applyAxisAngle(xAxis(-1), frameAngle).multiplyScalar(100)
      )
    );
  }
}
export default CamberRiser;
