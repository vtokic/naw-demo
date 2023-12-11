import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";
import { tubeType } from "../../enum";

class Endcap extends Decoration {
  /**
   * @todo collect garbage
   * @todo document the `Endcap` class
   * @param {App} app Application infrastructure.
   * @param {SplineNode} node Application infrastructure.
   * @param {tubeType} tubeRadius
   */
  constructor(app, node, tubeRadius) {
    super("endcap", app);

    const radiusRatio = (tubeRadius * 2) / tubeType.THICK;
    console.log(tubeRadius * 2, tubeType.THICK, radiusRatio);

    this.useModel();

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      if (object3D.name && object3D.name === "endcap") {
        object3D.material = app.assetLibrary.getMaterial("plastic");
        //object3D.scale.set(radiusRatio, radiusRatio, 1);
      }
    });

    this.model.scale.set(radiusRatio, radiusRatio, 1);

    this.attachAt(node.knot);
    this.lookAt(node.getLookAt());
  }
}
export default Endcap;
