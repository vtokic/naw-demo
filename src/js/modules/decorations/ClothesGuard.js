import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";
import { deg2rad, in2mm, xAxis, zAxis } from "../../util";
import { tubeType } from "../../enum";

class ClothesGuard extends Decoration {
  /**
   * @todo camber riser and clothes guard need to be separate decorators (guard including mount)
   * @todo collect garbage
   * @todo document the `ClothesGuard` class
   * @todo rewrite to be guard only
   * @param {App} app Application infrastructure.
   * @param {Number} seatAngle Seat to ground angle in radians.
   * @param {Number} b distance from origin along frame
   */
  constructor(app, seatAngle, b) {
    super("clothesguard", app);

    this.useModel();

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      if (object3D.name && object3D.name === "bolts") {
        object3D.material = app.assetLibrary.getMaterial("zincSteel");
      } else if (object3D.name && object3D.name === "lining") {
        object3D.material = app.assetLibrary.getMaterial("rubberLining");
      } else if (object3D.name && object3D.name === "guard") {
        object3D.material = app.assetLibrary.getMaterial("shinyABS");
      } else if (object3D.name && object3D.name === "popsicle") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
      } else if (object3D.name && object3D.name === "riser") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
      } else if (object3D.name && object3D.name === "textured") {
        object3D.material = app.assetLibrary.getMaterial("roughABS");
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
export default ClothesGuard;
