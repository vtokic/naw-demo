import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";
import { color } from "../../enum";

class Footrest extends Decoration {
  /**
   * @todo collect garbage
   * @todo document the `Footrest` class
   * @param {App} app Application infrastructure.
   * @param {THREE.Vector3} midpoint Application infrastructure.
   */
  constructor(app, midpoint) {
    super("footrest", app);

    this.useModel();

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      if (object3D.name && object3D.name === "bolts") {
        object3D.material = app.assetLibrary.getMaterial("zincSteel");
        object3D.visible = !+app.parameters.footrestType;
      } else if (object3D.name && object3D.name === "tube") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
        object3D.visible = !+app.parameters.footrestType;
      } else if (object3D.name && object3D.name === "clamp") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
        object3D.visible = !+app.parameters.footrestType;
      } else if (object3D.name && object3D.name === "plate") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
        object3D.visible = !+app.parameters.footrestType;
      } else if (object3D.name && object3D.name === "inlay") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
        object3D.visible = !+app.parameters.footrestType;
      } else if (object3D.name && object3D.name === "loop") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
        object3D.visible = !!+app.parameters.footrestType;
      }
    });

    this.model.rotateX(-app.parameters.footrestAngle);
    this.attachAt(midpoint);
  }
}
export default Footrest;
