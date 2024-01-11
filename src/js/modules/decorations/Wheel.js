import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";
import { tubeType } from "../../enum";
import { deg2rad, in2mm, xAxis, zAxis } from "../../util";

class Wheel extends Decoration {
  /**
   * @todo collect garbage
   * @todo document the `Wheel` class
   * @todo rewrite copypasta
   * @param {App} app Application infrastructure.
   */
  constructor(app) {
    super("wheel", app);

    this.useModel();

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      /*
      if (object3D.name && object3D.name === "wheel") {
        object3D.material = app.assetLibrary.getMaterial("blackmetal");
      } else if (object3D.name && object3D.name === "tire") {
        object3D.material = app.assetLibrary.getMaterial("silicone");
      } else if (object3D.name && object3D.name === "brackets") {
        object3D.material = app.assetLibrary.getMaterial("blackmetal");
      } else if (object3D.name && object3D.name === "handrim") {
        object3D.material = app.assetLibrary.getMaterial("tube");
      } else if (object3D.name && object3D.name === "bolts") {
        object3D.material = app.assetLibrary.getMaterial("bolts");
      }
      */

      if (object3D.name && object3D.name === "axle") {
        object3D.material = app.assetLibrary.getMaterial("bolts");
      } else if (object3D.name && object3D.name === "bearing") {
        object3D.material = app.assetLibrary.getMaterial("bolts");
      } else if (object3D.name && object3D.name === "bolts") {
        object3D.material = app.assetLibrary.getMaterial("bolts");
      } else if (object3D.name && object3D.name === "brackets") {
        object3D.material = app.assetLibrary.getMaterial("steel");
      } else if (object3D.name && object3D.name === "handrim_oblong") {
        object3D.material = app.assetLibrary.getMaterial("tube");
        object3D.visible = !!+app.parameters.handrimType;
      } else if (object3D.name && object3D.name === "handrim_round") {
        object3D.material = app.assetLibrary.getMaterial("tube");
        object3D.visible = !+app.parameters.handrimType;
      } else if (object3D.name && object3D.name === "hub") {
        object3D.material = app.assetLibrary.getMaterial("tube");
      } else if (object3D.name && object3D.name === "hubcap") {
        object3D.material = app.assetLibrary.getMaterial("sanded");
      } else if (object3D.name && object3D.name === "nipples") {
        object3D.material = app.assetLibrary.getMaterial("bolts");
      } else if (object3D.name && object3D.name === "rim") {
        object3D.material = app.assetLibrary.getMaterial("blackmetal");
      } else if (object3D.name && object3D.name === "spokes") {
        object3D.material = app.assetLibrary.getMaterial("blackmetal");
      } else if (object3D.name && object3D.name === "tire") {
        object3D.material = app.assetLibrary.getMaterial("silicone");
        object3D.visible = true;
      } else if (object3D.name && object3D.name === "tire2") {
        object3D.material = app.assetLibrary.getMaterial("silicone");
        object3D.visible = false;
      }
    });

    const wheelsize = (975 / in2mm(24)) * app.parameters.rearWheelDiameter;
    this.model.scale.set(975, wheelsize, wheelsize);

    this.model.rotateZ(app.parameters.rearWheelCamber + deg2rad(180));

    const hubWidth = in2mm(3);
    const axle = new THREE.Vector3(
      (+app.parameters.rearSeatWidth + hubWidth) / 2 + app.parameters.rearWheelSpacing - 20,
      -(app.parameters.rearSeatHeight - tubeType.THICK / 2) + app.parameters.rearWheelDiameter / 2,
      app.parameters.centerOfGravity
    );
    this.attachAt(axle);
  }
}
export default Wheel;
