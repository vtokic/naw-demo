// WIP unfinished
import Cloth from "../Cloth.js";

class PrivacyGuard extends Cloth {
  constructor(app) {
    super("privacy_guard", app, app.parameters.rearSeatWidth, 200, 15);

    // generate a spline corresponding to the backrest curve
    const backrestNodes = this.backrestBottomSpline(app);

    // Pin top edge to backrest
    this.pinToBackrest(backrestNodes);

    this.addGravity();
  }

  backrestBottomSpline(app) {
    let backrestWidth = 0;
    if (app.parameters.rearSeatWidth <= in2mm(15.5)) {
      backrestWidth = 304;
    } else if (app.parameters.rearSeatWidth <= in2mm(16.5)) {
      backrestWidth = 324;
    } else if (app.parameters.rearSeatWidth <= in2mm(17.5)) {
      backrestWidth = 344;
    } else if (app.parameters.rearSeatWidth > in2mm(17.5)) {
      backrestWidth = 364;
    }

    const backrestHeight = +app.parameters.backrestHeight - 250;
  }
}
