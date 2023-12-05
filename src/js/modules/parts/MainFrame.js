import { deg2rad, in2mm, yAxis, zAxis } from "../../util";
import Tube from "../Tube";
import * as THREE from "three";
import InputParameters from "../InputParameters";
import Decoration from "../Decoration";

class MainFrame extends Tube {
  /**
   *
   * @param {InputParameters} parameters
   * @param {*} assetLibrary
   * @param {*} garbageCollector
   */
  constructor(parameters, assetLibrary, garbageCollector) {
    super(assetLibrary);
    let node;

    this.assetLibrary = assetLibrary;
    this.material = assetLibrary.getMaterial("tube");

    const tubeSegmentLength = 238.5;
    const tubeSegmentOffset = in2mm(-1.33);

    const hinge = new Decoration("hinge", assetLibrary);
    //hinge.useModel();
    hinge.useGeometry(this.material);
    node = this.nodes[this.nodes.length - 1];
    hinge.attachAt(new THREE.Vector3(parameters.frontSeatWidth / 2, 0, 0));
    this.decorations.push(hinge);

    this.setOrigin(
      new THREE.Vector3(parameters.frontSeatWidth / 2, 0, tubeSegmentLength + tubeSegmentOffset),
      new THREE.Vector3(parameters.frontSeatWidth / 2, 0, tubeSegmentLength + tubeSegmentOffset + 1)
    );

    const tubeExtension = new Decoration("mainframe", assetLibrary);
    tubeExtension.useGeometry(this.material);
    node = this.nodes[this.nodes.length - 1];
    tubeExtension.attachAt(node.knot);
    tubeExtension.lookAt(node.getLookAt());
    this.decorations.push(tubeExtension);

    this.extend(parameters.seatDepth + parameters.frameDepthExtension - tubeSegmentLength);

    this.arc(deg2rad(80), yAxis(-1).applyAxisAngle(zAxis(1), deg2rad(0)));

    this.extend(parameters.frontSeatHeight - 186.7 - in2mm(2.5));

    const coaster = new Decoration("coaster", assetLibrary);
    coaster.useModel();
    // coaster.useGeometry(this.material);
    node = this.nodes[this.nodes.length - 1];
    coaster.attachAt(node.knot);
    this.decorations.push(coaster);

    this.extend(in2mm(2.5));
  }

  generate() {
    return super.generate(this.material);
  }
}

export default MainFrame;
