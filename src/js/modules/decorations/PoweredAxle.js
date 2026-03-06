import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";
import {deg2rad, in2mm, mm2in, rad2deg, xAxis, yAxis, zAxis} from "../../util";
import {tubeType} from "../../enum";

class PoweredAxle extends Decoration {
  /**
   * @todo collect garbage
   * @todo document the `PoweredAxle` class
   * @param {App} app Application infrastructure.
   * @param {Number} frameAngle Seat to ground angle in radians.
   */
  constructor(app, node, frameAngle, tuberadius) {
    super("poweredaxlefull", app);

    console.log("theta", rad2deg(frameAngle));

    this.useModel();

    const clampOffset = 21; // distance from riser origin to clamp center
    const hypotenuse = in2mm(3); // distance from world origin to riser origin
    const adjacent = Math.cos(frameAngle) * hypotenuse;
    // const opposite = Math.sin(frameAngle) * hypotenuse;

    // calculate rotation offsets
    const a = app.parameters.centerOfGravity + hypotenuse;
    const b = -node.y; // + 1.25;
    const y = b - (hypotenuse - clampOffset) * Math.tan(frameAngle);
    const z = y * Math.tan(frameAngle);

    const zoffset = a - z - clampOffset; // distance from world origin to clamp center along z axis

    // const riserOffset = axle.y - 1.25;
    const riserOffset = -y;
    const wheelOffset = app.parameters.rearSeatHeight - in2mm(24 / 2); // distance from world origin to wheel center
    // const riserY = -wheelOffset - riserOffset;
    const riserY = y / Math.cos(frameAngle) - 100;

    const axle = new THREE.Vector3().copy(node);
    axle.add(zAxis(-1).multiplyScalar(zoffset));

    // compensate for 25" plain rear wheels
    const wheelModelOffset = (app.parameters.rearWheelDiameter - in2mm(24)) / 2;
    axle.add(yAxis(-1).multiplyScalar(wheelModelOffset));

    console.log(axle);

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      if (
        object3D.name &&
        (object3D.name === "axle" ||
          object3D.name === "hub" ||
          object3D.name === "rimR" ||
          object3D.name === "pin" ||
          object3D.name === "mount" ||
          object3D.name === "bracket" ||
          object3D.name === "bracketR")
      ) {
        object3D.material = app.assetLibrary.getMaterial("aluSatin", 0);
      } else if (
        object3D.name &&
        (object3D.name === "darkplastic" ||
          object3D.name === "core" ||
          object3D.name === "axleL" ||
          object3D.name === "axleR" ||
          object3D.name === "cord")
      ) {
        object3D.material = app.assetLibrary.getMaterial("plasticMatte");
      } else if (
        object3D.name &&
        (object3D.name === "bearing" ||
          object3D.name === "bolts" ||
          object3D.name === "quickrelease")
      ) {
        object3D.material = app.assetLibrary.getMaterial("zincSteel");
      } else if (
        object3D.name &&
        (object3D.name === "tire" || object3D.name === "tireR")
      ) {
        object3D.material = app.assetLibrary.getMaterial("rubberMatte");
      }

      // riser position
      if (
        object3D.name &&
        (object3D.name === "pin" ||
          object3D.name === "pinR" ||
          object3D.name === "mount" ||
          object3D.name === "quickrelease" ||
          object3D.name === "cord" ||
          object3D.name === "mountR")
      ) {
        object3D.position.y = riserY;
      }

      // width adjustment
      if (
        object3D.name &&
        (object3D.name === "pin" ||
          object3D.name === "mount" ||
          object3D.name === "axle" ||
          object3D.name === "hub" ||
          object3D.name === "tire" ||
          object3D.name === "quickrelease" ||
          object3D.name === "cord" ||
          object3D.name === "bracket")
      ) {
        const xoffset = (app.parameters.rearSeatWidth - in2mm(16)) / 2;
        object3D.position.x -= xoffset;

        const clone = object3D.clone();
        clone.name = object3D.name + "R";
        clone.position.x = object3D.position.x + 2 * xoffset;
        clone.scale.x *= -1;
        object3D.parent.add(clone);
      }
    });

    this.model.rotateX(-frameAngle);

    this.attachAt(axle);
  }
}
export default PoweredAxle;
