import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";
import {tubeType} from "../../enum";

class Endcap extends Decoration {
  /**
   * @todo collect garbage
   * @todo document the `Endcap` class
   * @param {App} app Application infrastructure.
   * @param {SplineNode} node Application infrastructure.
   * @param {tubeType} tubeRadius
   * @param {Number} orientation -1 to orient the endcap in the opposite direction
   */
  constructor(app, node, tubeRadius, orientation = 1) {
    super("endcap", app);

    const radiusRatio = (tubeRadius * 2) / tubeType.THICK;

    this.useModel();

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      if (object3D.name && object3D.name === "endcap") {
        object3D.material = app.assetLibrary.getMaterial("plasticSatin");
      } else if (object3D.name && object3D.name === "plug") {
        object3D.material = app.assetLibrary.getMaterial("plasticRough");
      }
    });

    this.model.scale.set(radiusRatio, radiusRatio, 1);

    this.attachAt(node.knot);
    this.lookAt(node.getLookAt());
    if (orientation === -1) {
      this.model.rotateY(Math.PI);
    }
  }
}
export default Endcap;
