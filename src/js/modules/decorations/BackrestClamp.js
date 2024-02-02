import("../../typedef");
import { color } from "../../enum";
import { deg2rad, origin, xAxis, yAxis, zAxis } from "../../util";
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

      if (object3D.name && object3D.name === "bolts") {
        object3D.material = app.assetLibrary.getMaterial("zincSteel");
      } else if (object3D.name && object3D.name === "bracketbolts") {
        object3D.material = app.assetLibrary.getMaterial("zincSteel");
        object3D.rotateX(deg2rad(90) - app.parameters.backrestAngle);
      } else if (object3D.name && object3D.name === "clamp") {
        object3D.material = app.assetLibrary.getMaterial("aluRough");
      } else if (object3D.name && object3D.name === "bearing") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
      } else if (object3D.name && object3D.name === "tab") {
        object3D.material = app.assetLibrary.getMaterial("aluRough", color.ANODIZED_RED);
      } else if (object3D.name && object3D.name === "clip") {
        object3D.material = app.assetLibrary.getMaterial("aluRough");
      } else if (object3D.name && object3D.name === "connectors") {
        object3D.material = app.assetLibrary.getMaterial("plasticSatin");
      } else if (object3D.name && object3D.name === "bracket") {
        object3D.material = app.assetLibrary.getMaterial("aluRough");
        object3D.rotateX(deg2rad(90) - app.parameters.backrestAngle);
      }
    });
    const backrestOffset = app.parameters.backrestHeight - 100; // - (400 + app.parameters.backrestType * 400);
    /*
    this.attachAt(
      xAxis()
        .set(node.knot.x, 0, 0)
        .add(yAxis().applyAxisAngle(xAxis(-1), seatAngle).multiplyScalar(backrestOffset))
        .add(zAxis(-1).applyAxisAngle(xAxis(-1), seatAngle).multiplyScalar(11))
        );
        */
    const backrestHeightOffset = app.parameters.backrestHeight - 100;
    this.attachAt(
      origin()
        .clone()
        .add(xAxis().multiplyScalar(node.knot.x))
        .add(yAxis().applyAxisAngle(xAxis(-1), seatAngle).multiplyScalar(backrestHeightOffset))
        .add(zAxis(-1).applyAxisAngle(xAxis(-1), seatAngle).multiplyScalar(11))
    );
    this.model.rotateY(Math.PI);
    this.model.rotateX(-Math.PI / 2 + seatAngle);
  }
}
export default BackrestClamp;
