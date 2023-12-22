import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";
import { deg2rad } from "../../util";
import { tubeType } from "../../enum";

export const pinOrigin = new THREE.Vector3(0, 76.252, -12.539);

class Hinge extends Decoration {
  /**
   * @todo collect garbage
   * @todo document the `Hinge` class
   * @param {App} app Application infrastructure.
   * @param {Number} frameAngle Seat to ground angle in radians.
   */
  constructor(app, frameAngle) {
    super("hinge", app);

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
      } else if (object3D.name && object3D.name === "spacers") {
        object3D.material = app.assetLibrary.getMaterial("plastic");
      } else if (object3D.name && object3D.name === "frame") {
        object3D.material = app.assetLibrary.getMaterial("plate");
      } else if (object3D.name && object3D.name === "post") {
        object3D.material = app.assetLibrary.getMaterial("steel");
        // object3D.rotateX(-1 * app.parameters.backrestAngle + deg2rad(90));
      } else if (object3D.name && object3D.name === "pin") {
        object3D.material = app.assetLibrary.getMaterial("bolts");
        // object3D.rotateX(-1 * app.parameters.backrestAngle + deg2rad(90));
      }
    });

    this.model.rotateX(-frameAngle);
    this.model.name = "backrest";
    this.attachAt(new THREE.Vector3((app.parameters.rearSeatWidth - tubeType.THICK) / 2, 0, 0));
  }
}
export default Hinge;
