import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";
import { deg2rad } from "../../util";
import { color, tubeType } from "../../enum";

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

    this.useModel();

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      if (object3D.name && object3D.name === "bolts") {
        object3D.material = app.assetLibrary.getMaterial("zincSteel");
      } else if (object3D.name && object3D.name === "spacers") {
        object3D.material = app.assetLibrary.getMaterial("nylon");
      } else if (object3D.name && object3D.name === "frame") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
      } else if (object3D.name && object3D.name === "lock") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
      } else if (object3D.name && object3D.name === "post") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
      } else if (object3D.name && object3D.name === "pin") {
        object3D.material = app.assetLibrary.getMaterial("zincSteel");
      }
    });

    this.model.rotateX(-frameAngle);
    this.attachAt(new THREE.Vector3((app.parameters.rearSeatWidth - tubeType.THICK) / 2, 0, 0));
  }
}
export default Hinge;
