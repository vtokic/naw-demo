import("../../typedef.js");
import { deg2rad, in2mm, yAxis, zAxis } from "../../util";
import Tube from "../Tube";
import * as THREE from "three";
import Decoration from "../Decoration";
import Hinge from "../decorations/Hinge.js";
import MainFrameExtension from "../decorations/MainFrameExtension.js";
import Caster from "../decorations/Caster.js";

class MainFrame extends Tube {
  /**
   * Builds the main frame part
   * @todo collect garbage
   * @todo document the `MainFrame` class
   * @param {App} app Application infrastructure.
   */
  constructor(app) {
    super(app);

    this.attach(new Hinge(app));

    const tubeExtensionLength = 242.7;
    const tubeSegmentOffset = in2mm(-3);
    const offsetX = app.parameters.frontSeatWidth / 2;

    this.setOrigin(
      new THREE.Vector3(offsetX, 0, tubeExtensionLength + tubeSegmentOffset),
      new THREE.Vector3(offsetX, 0, tubeExtensionLength + tubeSegmentOffset + 1)
    );

    this.attach(new MainFrameExtension(app, this.nodes[this.nodes.length - 1]));

    this.extend(
      app.parameters.seatDepth + app.parameters.frameDepthExtension - tubeExtensionLength
    );

    this.arc(deg2rad(80), yAxis(-1).applyAxisAngle(zAxis(1), deg2rad(0)));

    this.extend(app.parameters.frontSeatHeight - 186.7 - in2mm(2.5));

    this.attach(new Caster(app, this.nodes[this.nodes.length - 1]));

    this.extend(in2mm(2.5));
  }
}

export default MainFrame;
