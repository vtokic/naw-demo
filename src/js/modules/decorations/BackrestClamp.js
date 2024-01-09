import("../../typedef");
import { deg2rad, xAxis, yAxis } from "../../util";
import Decoration from "../Decoration";

class BackrestClamp extends Decoration {
  /**
   * @todo collect garbage
   * @todo document the `Caster` class
   * @param {App} app Application infrastructure.
   * @param {SplineNode} node node at which the caster will be attached.
   */
  constructor(app, node, seatAngle) {
    super("backrest_clamp", app);

    this.useModel();

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      if (object3D.name && object3D.name === "bolt") {
        object3D.material = app.assetLibrary.getMaterial("bolts");
      } else if (object3D.name && object3D.name === "clamp") {
        object3D.material = app.assetLibrary.getMaterial("blackmetal");
      } else if (object3D.name && object3D.name === "hinge") {
        object3D.material = app.assetLibrary.getMaterial("blackmetal");
      } else if (object3D.name && object3D.name === "bracket") {
        object3D.material = app.assetLibrary.getMaterial("blackmetal");
        object3D.rotateX(deg2rad(90) - app.parameters.backrestAngle);
      }
    });
    const backrestOffset = app.parameters.backrestHeight - 100; // - (400 + app.parameters.backrestType * 400);
    this.attachAt(
      xAxis()
        .set(node.knot.x, 0, 0)
        .add(yAxis().applyAxisAngle(xAxis(-1), seatAngle).multiplyScalar(backrestOffset))
    );
    this.model.rotateY(Math.PI);
    this.model.rotateX(-Math.PI / 2 + seatAngle);
  }
}
export default BackrestClamp;
