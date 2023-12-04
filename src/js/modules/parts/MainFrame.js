import { deg2rad, in2mm, yAxis, zAxis } from "../../util";
import Tube from "../Tube";
import * as THREE from "three";
import InputParameters from "../InputParameters";

class MainFrame extends Tube {
  /**
   *
   * @param {InputParameters} parameters
   * @param {*} assetLibrary
   * @param {*} garbageCollector
   */
  constructor(parameters, assetLibrary, garbageCollector) {
    super(assetLibrary);

    this.assetLibrary = assetLibrary;
    this.material = assetLibrary.getMaterial("tube");

    const tubeSegmentLength = 238.5;
    const tubeSegmentOffset = in2mm(-1.33);

    this.setOrigin(
      new THREE.Vector3(0, 0, tubeSegmentLength + tubeSegmentOffset),
      new THREE.Vector3(0, 0, tubeSegmentLength + tubeSegmentOffset + 1)
    );
    this.extend(parameters.seatDepth + parameters.frameDepthExtension - tubeSegmentLength);
    this.arc(deg2rad(80), yAxis(-1).applyAxisAngle(zAxis(1), deg2rad(0)));
    this.extend(parameters.frontSeatHeight - 186.7 - 100 - in2mm(2.5));
    this.extend(in2mm(2.5));
  }

  generate() {
    return super.generate(this.material);
  }
}

export default MainFrame;
