import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";

class Bolt extends Decoration {
  /**
   * @todo collect garbage
   * @todo document the `Footrest` class
   * @param {App} app Application infrastructure.
   * @param {THREE.Vector3} point Application infrastructure.
   */
  constructor(app, point) {
    super("bolthead", app);

    this.useModel();

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      if (object3D.name && object3D.name === "bolt") {
        object3D.material = app.assetLibrary.getMaterial("zincSteel");
      }
    });

    this.model.scale.set(1000, 1000, 1000);

    this.attachAt(point);
  }
}
export default Bolt;
