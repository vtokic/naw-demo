import("../typedef.js");
import * as THREE from "three";
import MainFrame from "./parts/MainFrame";
import SeatSling from "./parts/SeatSling";

class WheelChair {
  /**
   *
   * @todo collect garbage
   * @todo document the `WheelChair` class
   * @param {App} app Application infrastructure.
   */
  constructor(app) {
    /**
     * Container for all genrated parts
     * @type {THREE.Group}
     */
    this.model = new THREE.Group();

    /**
     * Mainframe part (generates both the left and right models)
     * @type {MainFrame}
     */
    const mainFrame = new MainFrame(app);

    // generate left model
    const leftMainFrame = mainFrame.generate();
    this.model.add(leftMainFrame);
    // then clone and mirror
    const rightMainFrame = leftMainFrame.clone();
    rightMainFrame.scale.set(-1, 1, 1);
    this.model.add(rightMainFrame);

    /**
     * Seatsling part
     * @type {SeatSling}
     */
    this.seatSling = new SeatSling(app);
    this.model.add(this.seatSling.generate());
  }

  getModel() {
    return this.model;
  }
}
export default WheelChair;
