import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";

class MainFrameExtension extends Decoration {
  /**
   * @todo collect garbage
   * @todo document the `MainFrameExtension` class
   * @param {App} app Application infrastructure.
   * @param {SplineNode} node Application infrastructure.
   */
  constructor(app, node) {
    super("mainframe", app);

    this.useModel();

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      if (object3D.name && object3D.name === "bolts") {
        object3D.material = app.assetLibrary.getMaterial("bolts");
      } else if (object3D.name && object3D.name === "pipe") {
        object3D.material = app.assetLibrary.getMaterial("tube");
      } else if (object3D.name && object3D.name === "endcap") {
        object3D.material = app.assetLibrary.getMaterial("plastic");
      }
    });

    this.attachAt(node.knot);
    this.lookAt(node.getLookAt());
  }
}
export default MainFrameExtension;
