import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";
import { deg2rad, in2mm, origin, xAxis, yAxis } from "../../util";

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

      if (object3D.name) {
        if (app.parameters.rearSeatWidth <= in2mm(12.5)) {
          if (size90.indexOf(object3D.name) > -1) {
            object3D.visible = true;
          }
        } else if (app.parameters.rearSeatWidth <= in2mm(15)) {
          if (size110.indexOf(object3D.name) > -1) {
            object3D.visible = true;
          }
        } else if (app.parameters.rearSeatWidth <= in2mm(17.5)) {
          if (size130.indexOf(object3D.name) > -1) {
            object3D.visible = true;
          }
        } else if (app.parameters.rearSeatWidth > in2mm(17.5)) {
          if (size150.indexOf(object3D.name) > -1) {
            object3D.visible = true;
          }
        }
      }

      if (object3D.name && object3D.name === "bolts") {
        object3D.material = app.assetLibrary.getMaterial("bolts");
      } else if (object3D.name && plates.indexOf(object3D.name) > -1) {
        object3D.material = app.assetLibrary.getMaterial("plastic");
      } else if (object3D.name && linings.indexOf(object3D.name) > -1) {
        object3D.material = app.assetLibrary.getMaterial("silicone");
      } else if (object3D.name && pillows.indexOf(object3D.name) > -1) {
        object3D.material = app.assetLibrary.getMaterial("silicone");
      }
    });

    // this.model.rotateX(deg2rad(90) - crossBarAngle);
    this.model.rotateX(deg2rad(90) - crossBarAngle - app.parameters.backrestAngle + deg2rad(90));
    // const backrestOffset = app.parameters.backrestHeight - (400 - app.parameters.backrestType * 400);
    const backrestOffset = app.parameters.backrestHeight - 100;
    this.attachAt(
      // midpoint.clone().add(
      origin()
        .clone()
        .add(
          yAxis()
            .applyAxisAngle(xAxis(-1), deg2rad(90) - crossBarAngle)
            .multiplyScalar(backrestOffset)
        )
    );
  }
}
export default Backrest;
