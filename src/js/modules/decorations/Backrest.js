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
      "plate90",
      "plate110",
      "plate130",
      "plate150",
      "pillow90",
      "pillow110",
      "pillow130",
      "pillow150",
      "lining90",
      "lining110",
      "lining130",
      "lining150",
    ];

    const plates = ["plate90", "plate110", "plate130", "plate150"];
    const pillows = ["pillow90", "pillow110", "pillow130", "pillow150"];
    const linings = ["lining90", "lining110", "lining130", "lining150"];

    const size90 = ["plate90", "pillow90", "lining90"];
    const size110 = ["plate110", "pillow110", "lining110"];
    const size130 = ["plate130", "pillow130", "lining130"];
    const size150 = ["plate150", "pillow150", "lining150"];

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
        if (app.parameters.rearSeatWidth <= in2mm(14)) {
          if (size90.indexOf(object3D.name) > -1) {
            object3D.visible = true;
            plateWidthOffset = -46;
          }
        } else if (app.parameters.rearSeatWidth <= in2mm(16)) {
          if (size110.indexOf(object3D.name) > -1) {
            object3D.visible = true;
            plateWidthOffset = -55;
          }
        } else if (app.parameters.rearSeatWidth <= in2mm(18)) {
          if (size130.indexOf(object3D.name) > -1) {
            object3D.visible = true;
            plateWidthOffset = -64;
          }
        } else if (app.parameters.rearSeatWidth > in2mm(18)) {
          if (size150.indexOf(object3D.name) > -1) {
            object3D.visible = true;
            plateWidthOffset = -73;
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
          ((+app.parameters.rearSeatWidth - min) / step) * stepOffset + plateWidthOffset + 11
        );

      if (object3D.name && object3D.name === "bolts") {
        object3D.material = app.assetLibrary.getMaterial("bolts");
        object3D.position.add(backrestWidthOffset);
      } else if (object3D.name && plates.indexOf(object3D.name) > -1) {
        object3D.material = app.assetLibrary.getMaterial("plastic");
        object3D.position.add(backrestWidthOffset);
      } else if (object3D.name && linings.indexOf(object3D.name) > -1) {
        object3D.material = app.assetLibrary.getMaterial("silicone");
        object3D.position.add(backrestWidthOffset);
      } else if (object3D.name && pillows.indexOf(object3D.name) > -1) {
        object3D.material = app.assetLibrary.getMaterial("fabric");
        object3D.position.add(backrestWidthOffset);
      }
    });

    // this.model.rotateX(deg2rad(90) - crossBarAngle);
    this.model.rotateX(deg2rad(90) - crossBarAngle - app.parameters.backrestAngle + deg2rad(90));
    // const backrestOffset = app.parameters.backrestHeight - (400 - app.parameters.backrestType * 400);
    const backrestHeightOffset = app.parameters.backrestHeight - 100;
    this.attachAt(
      // midpoint.clone().add(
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
