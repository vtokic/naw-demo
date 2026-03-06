import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";
import {deg2rad, in2mm, xAxis, yAxis, zAxis} from "../../util";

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

      if (object3D.name && object3D.name === "pipe") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
      } else if (object3D.name && object3D.name === "endcap") {
        object3D.material = app.assetLibrary.getMaterial("plasticSatin");
        if (app.parameters.poweredAxle) {
          object3D.visible = false;
        }
      } else if (object3D.name && object3D.name === "plug") {
        object3D.material = app.assetLibrary.getMaterial("plasticRough");
        if (app.parameters.poweredAxle) {
          object3D.visible = false;
        }
      }
    });

    if (app.parameters.poweredAxle) {
    }

    this.attachAt(node.knot);
    this.lookAt(node.getLookAt());
  }
}
export default MainFrameExtension;
