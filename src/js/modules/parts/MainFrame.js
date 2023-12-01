import { deg2rad, in2mm } from "../../util";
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
    super();

    this.assetLibrary = assetLibrary;
    this.material = assetLibrary.getMaterial("tube");

    const tubeSegmentLength = 350;
    const tubeSegmentOffset = in2mm(-1.33);

    this.setOrigin(
      new THREE.Vector3(0, 0, tubeSegmentLength + tubeSegmentOffset),
      new THREE.Vector3(0, 0, tubeSegmentLength + tubeSegmentOffset + 100)
    );
    this.extend(parameters.seatDepth + parameters.frameDepthExtension - tubeSegmentLength);
    this.arc(parameters.frontAngle, deg2rad(180));
    this.extend(parameters.seatToFootrest - 200);
  }

  generate() {
    return super.generate(this.material, this.assetLibrary);
  }
}

export default MainFrame;
