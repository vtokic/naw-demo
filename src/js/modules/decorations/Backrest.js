import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";
import { deg2rad } from "../../util";

class Backrest extends Decoration {
  /**
   * @todo collect garbage
   * @todo document the `Backrest` class
   * @param {App} app Application infrastructure.
   * @param {THREE.Vector3} midpoint Application infrastructure.
   */
  constructor(app, midpoint, crossBarAngle) {
    super("backrest", app);

    this.useModel();

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      if (object3D.name && object3D.name === "bolts") {
        object3D.material = app.assetLibrary.getMaterial("bolts");
      } else if (object3D.name && object3D.name === "plate") {
        object3D.material = app.assetLibrary.getMaterial("plastic");
      } else if (object3D.name && object3D.name === "lining") {
        object3D.material = app.assetLibrary.getMaterial("silicone");
      } else if (object3D.name && object3D.name === "pillow") {
        object3D.material = app.assetLibrary.getMaterial("silicone");
      }
    });

    this.model.rotateX(deg2rad(90) - crossBarAngle);
    this.attachAt(midpoint);
  }
}
export default Backrest;
