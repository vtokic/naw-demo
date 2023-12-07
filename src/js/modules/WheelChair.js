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
    this.model.position.set(xOffset, 0, -254);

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
    this.seatSling = new SeatSling(app, mainFrame.frameAngle);
    this.model.add(this.seatSling.generate());

    // ground plane
    const geometry = new THREE.CircleGeometry(5000, 120);
    const material = new THREE.MeshPhysicalMaterial({
      color: 0x006699,
      side: 1,
      metalness: 0,
      roughness: 0.9,
    });
    const plane = new THREE.Mesh(geometry, material);
    plane.rotateX(deg2rad(90));
    plane.rotateZ(deg2rad(45));
    plane.receiveShadow = true;
    plane.position.set(0, -app.parameters.rearSeatHeight, 0);
    this.model.add(plane);
  }

  getModel() {
    return this.model;
  }
}
export default WheelChair;
