import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";
import {color} from "../../enum";
import {in2mm} from "../../util";

class Footrest extends Decoration {
  /**
   * @todo collect garbage
   * @todo document the `Footrest` class
   * @param {App} app Application infrastructure.
   * @param {THREE.Vector3} midpoint Application infrastructure.
   */
  constructor(app, midpoint) {
    super("footrest2", app);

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
        object3D.visible = !+app.parameters.footrestType && false;
      } else if (object3D.name && object3D.name === "plateS") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
        object3D.visible = !+app.parameters.footrestType && app.parameters.frontFrameWidth <= in2mm(10.5);
      } else if (object3D.name && object3D.name === "plateM") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
        object3D.visible = !+app.parameters.footrestType && app.parameters.frontFrameWidth > in2mm(10.5) && app.parameters.frontFrameWidth <= in2mm(13.5);
      } else if (object3D.name && object3D.name === "plateL") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
        object3D.visible = !+app.parameters.footrestType && app.parameters.frontFrameWidth > in2mm(13.5);
      } else if (object3D.name && object3D.name === "inlay") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
        object3D.visible = !+app.parameters.footrestType;
        object3D.castShadow = false;
      } else if (object3D.name && object3D.name === "loop") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
        object3D.visible = !!+app.parameters.footrestType && false;
      } else if (object3D.name && object3D.name === "loopS") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
        object3D.visible = !!+app.parameters.footrestType && app.parameters.frontFrameWidth <= in2mm(10.5);
      } else if (object3D.name && object3D.name === "loopM") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
        object3D.visible = !!+app.parameters.footrestType && app.parameters.frontFrameWidth > in2mm(10.5) && app.parameters.frontFrameWidth <= in2mm(13.5);
      } else if (object3D.name && object3D.name === "loopL") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
        object3D.visible = !!+app.parameters.footrestType && app.parameters.frontFrameWidth > in2mm(13.5);
      }
    });

    this.model.rotateX(-app.parameters.footrestAngle);
    this.attachAt(midpoint);
  }
}
export default Footrest;
