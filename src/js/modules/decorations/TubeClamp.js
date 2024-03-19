import("../../typedef");
import { color } from "../../enum";
import { yAxis, zAxis } from "../../util";
import Decoration from "../Decoration";

class TubeClamp extends Decoration {
  /**
   * @todo collect garbage
   * @todo document the `Caster` class
   * @param {App} app Application infrastructure.
   * @param {SplineNode} node node at which the caster will be attached.
   */
  constructor(app, node, taperAngle) {
    super("tubeclamp", app);

    this.useModel();

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      if (object3D.name && object3D.name === "bolt") {
        object3D.material = app.assetLibrary.getMaterial("zincSteel");
      } else if (object3D.name && object3D.name === "clamp") {
        object3D.material = app.assetLibrary.getMaterial("powderCoat", color.POWDER_BLACK);
      }
    });

    this.attachAt(node.knot);

    const yOffset = yAxis(-1).angleTo(node.getLookAt());

    //this.lookAt(node.getLookAt());
    //this.model.rotateZ(yOffset);
    this.model.rotateX(app.parameters.frontAngle);
    if (taperAngle > 0.01) {
      this.model.rotateY(-taperAngle);
    }
  }
}
export default TubeClamp;
