import("../../typedef.js");
import { tubeType } from "../../enum.js";
import { deg2rad, xAxis, zAxis, origin, in2mm } from "../../util.js";
import Tube from "../Tube";
import * as THREE from "three";
import { pinOrigin } from "../decorations/Hinge.js";
import VectorHelper from "../../helpers/VectorHelper.js";

class HingeBar extends Tube {
  /**
   * @todo collect garbage
   * @todo document the `HingeBar` class
   * @param {App} app Application infrastructure.
   * @param {Number} seatAngle
   */
  constructor(app, seatAngle) {
    super("hinge_bar", app, tubeType.BAR);

    this.tubeMaterial = app.assetLibrary.getMaterial("bolts");

    const localPinOrigin = pinOrigin.clone().applyAxisAngle(xAxis(-1), seatAngle);
    const barOffset = new THREE.Vector3(0, -in2mm(0.79), -in2mm(2.35)).applyAxisAngle(
      xAxis(-1),
      seatAngle
    );
    const barPosition = localPinOrigin.clone().add(barOffset);

    const localOrigin = origin().add(
      new THREE.Vector3((app.parameters.rearSeatWidth - tubeType.THICK) / 2, 0, 0)
    );

    const splineOrigin = barPosition
      .add(localOrigin)
      .add(localPinOrigin.clone().negate())
      // .applyAxisAngle(xAxis(), deg2rad(90) - app.parameters.backrestAngle)
      .add(localPinOrigin);

    this.setOrigin(splineOrigin, splineOrigin.clone().add(xAxis(-1)));

    this.extend("end", splineOrigin.x * 2);
  }
}

export default HingeBar;
