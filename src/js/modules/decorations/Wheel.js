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
  constructor(app, frameAngle) {
    super("wheel", app);

    this.useModel();

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      if (object3D.name && object3D.name === "wheel") {
        object3D.material = app.assetLibrary.getMaterial("blackmetal");
        /*
        object3D.material.side = 1;
        object3D.material.transparent = true;
        object3D.material.opacity = 0.5;
        */
      } else if (object3D.name && object3D.name === "tire") {
        object3D.material = app.assetLibrary.getMaterial("silicone");
      }
    });

    const wheelsize = (975 / in2mm(24)) * app.parameters.rearWheelDiameter;
    this.model.scale.set(975, wheelsize, wheelsize);

    this.model.rotateZ(app.parameters.rearWheelCamber + deg2rad(180));

    const hubWidth = in2mm(3);
    const axle = new THREE.Vector3(
      (app.parameters.rearSeatWidth + hubWidth) / 2 + app.parameters.rearWheelSpacing,
      -(app.parameters.rearSeatHeight - tubeType.THICK / 2) + app.parameters.rearWheelDiameter / 2,
      app.parameters.centerOfGravity
    );
    this.attachAt(axle);
  }
}
export default Wheel;
