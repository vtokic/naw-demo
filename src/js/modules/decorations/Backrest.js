import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";
import { deg2rad, in2mm, origin, xAxis, yAxis, zAxis } from "../../util";

class Backrest extends Decoration {
  /**
   * @todo collect garbage
   * @todo document the `Backrest` class
   * @param {App} app Application infrastructure.
   * @param {THREE.Vector3} midpoint Application infrastructure.
   */
  constructor(app, midpoint, crossBarAngle) {
    super("backrest", app);

    this.useModel();

    const all = [
      "inch",
      "inlay",
      "strap",
      "plate90",
      "plate110",
      "plate130",
      "plate150",
      "pillow90",
      "pillowfront90",
      "pillowback90",
      "pillowfront110",
      "pillowback110",
      "pillowfront130",
      "pillowback130",
      "pillowfront150",
      "pillowback150",
      "lining90",
      "lining110",
      "lining130",
      "lining150",
    ];

    const plates = ["inch", "plate90", "plate110", "plate130", "plate150"];
    const pillows = ["pillowfront90", "pillowfront110", "pillowfront130", "pillowfront150"];
    const linings = ["lining90", "lining110", "lining130", "lining150"];
    const pillowback = ["pillowback90", "pillowback110", "pillowback130", "pillowback150"];
    const straps = ["strap"];

    const size90 = [
      "inlay",
      "strap",
      "inch",
      "plate90",
      "pillowfront90",
      "pillowback90",
      "lining90",
    ];
    const size110 = [
      "inlay",
      "strap",
      "inch",
      "plate110",
      "pillowfront110",
      "pillowback110",
      "lining110",
    ];
    const size130 = [
      "inlay",
      "strap",
      "inch",
      "plate130",
      "pillowfront130",
      "pillowback130",
      ,
      "lining130",
    ];
    const size150 = [
      "inlay",
      "strap",
      "inch",
      "plate150",
      "pillowfront150",
      "pillowback150",
      "lining150",
    ];

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      if (all.indexOf(object3D.name) > -1) {
        object3D.visible = false;
      }

      let plateWidthOffset = 0;
      if (object3D.name) {
        if (app.parameters.rearSeatWidth <= in2mm(15.5)) {
          if (size90.indexOf(object3D.name) > -1) {
            object3D.visible = true;
            plateWidthOffset = -10;
          }
        } else if (app.parameters.rearSeatWidth <= in2mm(16.5)) {
          if (size110.indexOf(object3D.name) > -1) {
            object3D.visible = true;
            // plateWidthOffset = -8.5;
            plateWidthOffset = -19;
          }
        } else if (app.parameters.rearSeatWidth <= in2mm(17.5)) {
          if (size130.indexOf(object3D.name) > -1) {
            object3D.visible = true;
            plateWidthOffset = -29;
          }
        } else if (app.parameters.rearSeatWidth > in2mm(17.5)) {
          if (size150.indexOf(object3D.name) > -1) {
            object3D.visible = true;
            plateWidthOffset = -36;
          }
        }
      }

      const alpha = deg2rad(42.5);
      const k = Math.acos(alpha) / Math.asin(alpha);
      const step = in2mm(app.parameters.rearSeatWidth.step);
      const stepOffset = (k * step) / 2;
      const min = in2mm(app.parameters.rearSeatWidth.min);

      const backrestWidthOffset = zAxis(-1)
        .applyAxisAngle(xAxis(), deg2rad(90) - crossBarAngle)
        .multiplyScalar(
          ((+app.parameters.rearSeatWidth - min) / step) * stepOffset + plateWidthOffset - 19
        );

      if (object3D.name && object3D.name === "bolts") {
        object3D.material = app.assetLibrary.getMaterial("zincSteel");
        object3D.position.add(backrestWidthOffset);
      } else if (object3D.name && plates.indexOf(object3D.name) > -1) {
        object3D.material = app.assetLibrary.getMaterial("aluRough");
        object3D.position.add(backrestWidthOffset);
      } else if (object3D.name && linings.indexOf(object3D.name) > -1) {
        object3D.material = app.assetLibrary.getMaterial("rubberLining");
        object3D.position.add(backrestWidthOffset);
      } else if (object3D.name && pillowback.indexOf(object3D.name) > -1) {
        object3D.material = app.assetLibrary.getMaterial("fabricBumps");
        object3D.position.add(backrestWidthOffset);
      } else if (object3D.name && pillows.indexOf(object3D.name) > -1) {
        object3D.material = app.assetLibrary.getMaterial("fabricPerforated");
        object3D.position.add(backrestWidthOffset);
      } else if (object3D.name && straps.indexOf(object3D.name) > -1) {
        object3D.material = app.assetLibrary.getMaterial("fabricCloth", 0x000000);
        object3D.position.add(backrestWidthOffset);
      } else if (object3D.name && object3D.name === "inlay") {
        object3D.material = app.assetLibrary.getMaterial("fabricCloth", 0x555555);
        object3D.position.add(backrestWidthOffset);
      }
    });

    this.model.rotateX(deg2rad(90) - crossBarAngle - app.parameters.backrestAngle + deg2rad(90));
    const backrestHeightOffset = app.parameters.backrestHeight - 100;
    this.attachAt(
      origin()
        .clone()
        .add(
          yAxis()
            .applyAxisAngle(xAxis(), deg2rad(90) - crossBarAngle)
            .multiplyScalar(backrestHeightOffset)
        )
    );
  }
}
export default Backrest;
