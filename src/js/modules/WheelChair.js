import("../typedef.js");
import * as THREE from "three";
import MainFrame from "./parts/MainFrame";
import SeatSling from "./parts/SeatSling";
import { deg2rad } from "../util.js";

class WheelChair {
  /**
   *
   * @todo collect garbage
   * @todo document the `WheelChair` class
   * @param {App} app Application infrastructure.
   */
  constructor(app, xOffset = 0) {
    /**
     * Container for all genrated parts
     * @type {THREE.Group}
     */
    this.model = new THREE.Group();
    this.debugModel = new THREE.Group();

    /**
     * Mainframe part (generates both the left and right models)
     * @type {MainFrame}
     */
    const mainFrame = new MainFrame(app);

    // generate left model
    const [leftFrame, leftDebug] = mainFrame.generate();
    this.model.add(leftFrame);
    this.debugModel.add(leftDebug);

    // then clone and mirror
    const rightFrame = leftFrame.clone();
    rightFrame.scale.set(-1, 1, 1);
    this.model.add(rightFrame);
    const rightDebug = leftDebug.clone();
    rightDebug.scale.set(-1, 1, 1);
    this.debugModel.add(rightDebug);

    /**
     * Seatsling part
     * @type {SeatSling}
     */
    this.seatSling = new SeatSling(app, mainFrame.seatAngle, mainFrame.slingNode);
    const [slingModel, slingDebug] = this.seatSling.generate();
    this.model.add(slingModel);
    this.debugModel.add(slingDebug);

    app.garbageCollector.addListener({
      target: document.getElementById("toggleModel"),
      event: "click",
      listener: () => {
        this.model.visible = !this.model.visible;
        app.stage?.render();
      },
    });
  }

  getModel() {
    return this.model;
  }
  getDebug() {
    return this.debugModel;
  }
}
export default WheelChair;
