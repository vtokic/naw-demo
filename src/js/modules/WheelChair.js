import * as THREE from "three";
import MainFrame from "./parts/MainFrame";
import SeatSling from "./parts/SeatSling";

class WheelChair {
  constructor(parameters, assetLibrary, garbageCollector) {
    /**
     * Container for all genrated parts
     * @type {THREE.Group}
     */
    this.model = new THREE.Group();

    /**
     * Mainframe part (generates both the left and right models)
     * @type {MainFrame}
     */
    const mainFrame = new MainFrame(parameters, assetLibrary, garbageCollector);

    const leftMainFrame = mainFrame.generate();
    this.model.add(leftMainFrame);
    const rightMainFrame = mainFrame.generate();
    rightMainFrame.scale.set(-1, 1, 1);
    this.model.add(rightMainFrame);

    /**
     * Seatsling part
     * @type {SeatSling}
     */
    this.seatSling = new SeatSling(parameters, assetLibrary, garbageCollector);
    this.model.add(this.seatSling.generate());
  }

  getModel() {
    return this.model;
  }
}
export default WheelChair;
