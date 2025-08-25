// WIP unfinished
import Cloth from "../Cloth.js";

class SoftSeat extends Cloth {
  constructor(mainFrameNodes, app) {
    const width = app.parameters.rearSeatWidth;
    const depth = app.parameters.seatDepth;

    super("soft_seat", app, width, depth, 25);

    // Pin edges to mainframe tube positions
    this.pinToMainFrame(mainFrameNodes);

    this.addCollider(seatPlateGeometry, seatPlatePosition);
  }

  pinToMainFrame(frameNodes) {
    // Pin cloth edges to specific spline nodes on the mainframe
    // This creates the "stretched between tubes" effect
  }
}
