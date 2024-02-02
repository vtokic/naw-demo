import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";
import { deg2rad, in2mm, xAxis, zAxis } from "../../util";
import { tubeType } from "../../enum";

class CamberRiserClamp extends Decoration {
  /**
   * @todo collect garbage
   * @todo document the `Riser` class
   * @todo the "guard mount needs to be removed from the model"
   * @todo rewrite to be clamp only
   * @param {App} app Application infrastructure.
   * @param {Number} seatAngle Seat to ground angle in radians.
   * @param {Number} b distance from origin along frame
   */
  constructor(app, seatAngle, b) {
    const modelName = "riserclamp_guard";
    super(modelName, app);

    this.useModel();

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      if (object3D.name && object3D.name === "bolts") {
        object3D.material = app.assetLibrary.getMaterial("zincSteel");
      } else if (object3D.name && object3D.name === "clamp") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
      } else if (object3D.name && object3D.name === "mount") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
        object3D.visible = !!+app.parameters.camberRiserClampType;
      } else if (object3D.name && object3D.name === "mountbolts") {
        object3D.material = app.assetLibrary.getMaterial("zincSteel");
        object3D.visible = !!+app.parameters.camberRiserClampType;
      }
    });

    this.model.rotateX(-seatAngle);

    let point = zAxis()
      .applyAxisAngle(xAxis(), -seatAngle)
      .multiplyScalar(b)
      .add(xAxis().multiplyScalar((app.parameters.rearSeatWidth - tubeType.THICK) / 2));

    this.attachAt(point);
  }
}
export default CamberRiserClamp;
