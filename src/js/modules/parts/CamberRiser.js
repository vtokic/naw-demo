import("../../typedef.js");
import {deg2rad, in2mm, origin, rad2deg, xAxis, yAxis, zAxis} from "../../util";
import Tube from "../Tube";
import * as THREE from "three";
import {antitippers, camberRiserType, tubeType} from "../../enum.js";
import Endcap from "../decorations/Endcap.js";
import CamberTubeClamp from "../decorations/CamberTubeClamp.js";
import AntiTipper from "../decorations/AntiTipper.js";
import VectorHelper from "../helpers/VectorHelper.js";
import CamberRiserClamp from "../decorations/CamberRiserClamp.js";
import ClothesGuard from "../decorations/ClothesGuard.js";

class CamberRiser extends Tube {
  /**
   * @todo rewrite copypasta
   * @todo document `CamberRiser` class
   * @param {App} app
   * @param {Number} seatAngle
   */
  constructor(app, seatAngle) {
    super("camber_riser", app, tubeType.MEDIUM);

    const rizerExcentricity = -in2mm(0.25);

    const axle = new THREE.Vector3((app.parameters.rearSeatWidth - tubeType.THICK) / 2 + rizerExcentricity, -(app.parameters.rearSeatHeight - tubeType.THICK / 2) + app.parameters.rearWheelDiameter / 2, app.parameters.centerOfGravity);

    // from camber tube center to rizer tube center
    axle.add(
      zAxis()
        .applyAxisAngle(xAxis(-1), seatAngle - deg2rad(7))
        .multiplyScalar(in2mm(1.325))
    );

    // solve in 2d
    let B = new THREE.Vector2(axle.z, axle.y);
    let alpha = B.angleTo(new THREE.Vector2(1, 0)) + seatAngle;
    let gamma = deg2rad(90) - deg2rad(7);
    let beta = deg2rad(180) - (alpha + gamma);
    let c = B.length();
    let a = Math.sin(alpha) * (c / Math.sin(gamma));
    let b = Math.sin(beta) * (c / Math.sin(gamma));

    function f(v) {
      return v.clone().add(xAxis().multiplyScalar((app.parameters.rearSeatWidth - tubeType.THICK) / 2));
    }

    let v0 = origin();
    let v1 = zAxis()
      .applyAxisAngle(xAxis(), alpha - seatAngle)
      .multiplyScalar(c + tubeType.THICK / 2);

    new VectorHelper(v1, f(v0), 0xff0000, app);

    let v2 = v1.clone().negate().applyAxisAngle(xAxis(), beta).normalize().multiplyScalar(a);
    new VectorHelper(v2, f(v1), 0xff00ff, app);

    let v3 = v2.clone().negate().applyAxisAngle(xAxis(), gamma).normalize().multiplyScalar(b);
    new VectorHelper(v3, f(v1.add(v2)), 0x00ff00, app);

    axle.add(
      yAxis()
        .applyAxisAngle(xAxis(-1), seatAngle - deg2rad(7))
        .multiplyScalar(a - 7) // the 7mm adjustment is so that the tube doesn't protrude into the clamp bolt-holes
    );

    this.attach(new CamberRiserClamp(app, seatAngle, b));
    if (+app.parameters.camberRiserClampType) {
      this.attach(new ClothesGuard(app, seatAngle, b));
    }

    const horizontalOffset = app.parameters.centerOfGravity + in2mm(1.2);
    const clampNullOrigin = new THREE.Vector3(
      (app.parameters.rearSeatWidth - tubeType.THICK) / 2 + rizerExcentricity,
      -7 + horizontalOffset * Math.tan(seatAngle), // line up with inner side of the clamp without protruding into the pipe too much
      horizontalOffset // camber clamp distance between horizontal and vertical holes
    );

    this.setOrigin(axle, axle.clone().add(yAxis(-1).applyAxisAngle(xAxis(-1), seatAngle - deg2rad(7))));

    if (app.parameters.rearSeatHeight - app.parameters.rearWheelDiameter / 2 >= in2mm(5.626)) {
      this.length = camberRiserType.LONG;
    } else {
      this.length = camberRiserType.SHORT;
    }

    this.extend("end", this.length);

    this.attach(new CamberTubeClamp(app, seatAngle));
    // this.attach(new Wheel(app, seatAngle));
    if (app.parameters.antitippers == antitippers.YES) {
      this.attach(new AntiTipper(app, seatAngle));
    }
    this.attach(new Endcap(app, this.getNode(), this.tubeRadius));
  }
}
export default CamberRiser;
