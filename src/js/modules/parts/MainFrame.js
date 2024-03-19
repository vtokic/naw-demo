import("../../typedef.js");
import { assert, deg2rad, in2mm, mm2in, origin, rad2deg, xAxis, yAxis, zAxis } from "../../util";
import DistanceHelper from "../helpers/DistanceHelper.js";
import Tube from "../Tube";
import * as THREE from "three";
import Hinge from "../decorations/Hinge.js";
import MainFrameExtension from "../decorations/MainFrameExtension.js";
import Caster from "../decorations/Caster.js";
import SplineNode from "../SplineNode.js";
import { frameType, tubeType } from "../../enum.js";
import TubeClamp from "../decorations/TubeClamp.js";
import Brake from "../decorations/Brake.js";

class MainFrame extends Tube {
  /**
   * Builds the main frame part
   * @todo collect garbage
   * @todo document the `MainFrame` class
   * @todo `arcAngle` needs to be a compound angle such that the `frontAngle` applies on the Y,Z plane.
   * - at the moment this is true for `taperAngle=0`, but it needs to wotk with any `taperAngle`.
   * @todo `arcOrientation` needs to adjust so that the front of the frame stays square ("legs" must be parallel).
   * - at the moment this is true for `taperAngle=0`, but it needs to wotk with any `taperAngle`.
   * @param {App} app Application infrastructure.
   */
  constructor(app) {
    super("main_frame", app);

    // 'MainFrameExtension' decorator length (mm)
    const extensionLength = 242.7;

    // how much should the decorator extend beyond the rear edge of the seat
    const rearSeatOffset = in2mm(3);

    const [tubeOriginOffset, seatAngle] = this.setOrigin(extensionLength, rearSeatOffset, app);

    /**
     * Distance from origin to the first spline node in mm
     * @type {Number}
     */
    this.tubeOriginOffset = tubeOriginOffset;

    /**
     * Angle in radians. Back-to-front tilt of the seat derived from rear and front seat height.
     * @type {Number}
     */
    this.seatAngle = seatAngle;

    this.dimensionHelpers(app);

    // attach the tube extension and align it with the tube
    this.attach(new MainFrameExtension(app, this.nodes[this.nodes.length - 1]));

    // attach the backrest hinge at origin and tilt along the seat rise
    this.attach(new Hinge(app, seatAngle));

    // calculate the taper angle so that seatDepth and frontSeatWidth come out right
    const [taperAngle, tangentLength] = this.buildTaperArc(app);

    this.taperAngle = taperAngle;

    // adjust frame extension to be a projection on the Y,Z plane
    const frameDepthExtension = app.parameters.frameDepthExtension / Math.cos(taperAngle);
    const remainingFrameDepth = tangentLength + frameDepthExtension;

    // taper to front (10% of distance to front arc)
    this.extend("taper to sling", remainingFrameDepth * 0.1);

    /**
     * Coordinates where the seat sling should attach to.
     * @type {SplineNode}
     */
    this.slingNode = this.getNode();

    // extend to seat depth
    this.extend("seat depth", remainingFrameDepth * 0.9 - frameDepthExtension);

    // attach brake
    this.attach(new Brake(app, this.getNode(), this.getNode(-1), this.seatAngle));

    // extend to front arc
    if (frameDepthExtension > 0) {
      this.extend("frame depth extension", frameDepthExtension);
    }

    // FIX LEG ANGLE

    this.buildFrontArc(app);

    let ay = this.getNode().knot.y;
    let cy = app.parameters.rearSeatHeight - tubeType.THICK / 2 - 236.9;
    let a = Math.abs(ay + cy);
    let c = a / Math.sin(app.parameters.frontAngle);

    this.extend("leg", c);
    this.legNode = this.getNode();

    this.attach(new Caster(app, this.getNode()));

    this.extend("end", in2mm(3));
    this.legExtensionNode = this.getNode();

    if (+app.parameters.frameType === frameType.VTAPER) {
      // vtaper correction must be done after the entire leg is generated
      // take the last four nodes
      const arcnodes = this.nodes.slice(-5);

      // get their x coordinate normalized with the first node considered origin
      const x = arcnodes.map((node) => node.knot.x);
      const ax = arcnodes.map((node) => node.controlAfter.x);
      const bx = arcnodes.map((node) => node.controlBefore.x);
      const origin = x[0];
      x.forEach((n, i) => {
        x[i] = n - origin;
      });
      ax.forEach((n, i) => {
        ax[i] = n - origin;
      });
      bx.forEach((n, i) => {
        bx[i] = n - origin;
      });
      const max = x[4];
      x.forEach((n, i) => {
        x[i] = n / max;
      });
      ax.forEach((n, i) => {
        ax[i] = n / max;
      });
      bx.forEach((n, i) => {
        bx[i] = n / max;
      });

      const span = +app.parameters.frameTaper / 2;

      arcnodes.forEach((node, i) => {
        if (i > 0) {
          node.controlBefore.x = origin - bx[i] * span;
          node.knot.x = origin - x[i] * span;
          node.controlAfter.x = origin - ax[i] * span;
        }
      });
    }

    this.attach(new TubeClamp(app, this.getNode(), this.frameTaperAngle));

    this.runTests(app);
  }

  /**
   *
   * @param {Number} extensionLength `Number` 'MainFrameExtension' decorator length (mm).
   * @param {Number} rearSeatOffset `Number` How much should the decorator extend beyond the rear edge of the seat.
   * @param {App} app Application infrastructure.
   * @returns {Number[]} Structured array: `[tubeOriginOffset<Number>, seatAngle<Number>]`
   */
  setOrigin(extensionLength, rearSeatOffset, app) {
    // how far away from YZ origin we should start the spline
    const tubeOriginOffset = extensionLength - rearSeatOffset;

    // how far away from X origin we should start the spline
    const offsetX = (app.parameters.rearSeatWidth - tubeType.THICK) / 2;

    // get angle along the depth of the seat from height rise (as oposing) and depth (as hypotenuse)
    const rise = app.parameters.frontSeatHeight - app.parameters.rearSeatHeight;

    // make the derived value available to the `WheelChair` class
    const seatAngle = Math.asin(rise / app.parameters.seatDepth);

    // set the spline origin
    super.setOrigin(
      new THREE.Vector3(
        offsetX,
        Math.sin(seatAngle) * tubeOriginOffset,
        Math.cos(seatAngle) * tubeOriginOffset
      ),
      new THREE.Vector3(
        offsetX,
        Math.sin(seatAngle) * app.parameters.seatDepth,
        Math.cos(seatAngle) * app.parameters.seatDepth
      )
    );

    this.nodes[this.nodes.length - 1].stubAfter();

    return [tubeOriginOffset, seatAngle];
  }

  /**
   *
   * @param {App} app
   * @returns {Number[]}
   */
  buildTaperArc(app) {
    // calculate arc angle such that the outgoing line intersects frontSeatWidth-tubeThickness/2 at seatDepth

    // arc start = lastnode.knot
    const arcStart = this.getNode().knot;

    // arc center
    const arcCenter = arcStart.clone().add(xAxis(-1).multiplyScalar(this.arcRadius));

    // tangent target
    const target = new THREE.Vector3(
      (app.parameters.frontSeatWidth + tubeType.THICK) / 2,
      Math.sin(this.seatAngle) *
        (app.parameters.seatDepth + app.parameters.frameDepthExtension + in2mm(4.5)),
      Math.cos(this.seatAngle) *
        (app.parameters.seatDepth + app.parameters.frameDepthExtension + in2mm(4.5))
    );

    // angle from tilt to the direction from arc center to target
    const directAngle = arcCenter
      .clone()
      .negate()
      .add(target)
      .angleTo(zAxis().applyAxisAngle(xAxis(-1), this.seatAngle));

    // distance from arc center to target is the hypothenuse of the triangle
    const hypotenuse = arcCenter.distanceTo(target);

    // arc radius is the adjacent leg
    const adjacent = this.arcRadius;

    // derive adjacent angle
    const adjacentAngle = Math.acos(adjacent / hypotenuse);

    // extention projected length
    let extentionLength = new THREE.Vector2(
      Math.sin(this.seatAngle) * app.parameters.frameDepthExtension,
      Math.cos(this.seatAngle) * app.parameters.frameDepthExtension
    ).length();

    // arc tangent passing through the target is the oposing leg
    const tangentLength = hypotenuse * Math.sin(adjacentAngle) - extentionLength - in2mm(4.5);

    // derive the direction of the tangent relative to the original node direction
    const arcAngle = Math.PI / 2 - adjacentAngle - directAngle;

    // account for trig imprecision and skip arc if the angle is effectively 0
    if (arcAngle > 1e-10) {
      this.arc("taper arc", arcAngle, xAxis(-1));
    }

    if (!+app.parameters.seatTaper) {
      this.extend("taper arc fillin", in2mm(1));
      return [0, arcStart.distanceTo(target) - extentionLength - in2mm(4.5 + 1)];
    }

    return [arcAngle, tangentLength];
  }

  /**
   * We heard you like compound angles so we put compound angles in your compound angles.
   * @param {App} app
   */
  buildFrontArc(app) {
    // project the taper angle on the X,Z plane
    const taperProjection = Math.atan(Math.tan(this.seatAngle) / Math.cos(this.taperAngle));

    const frameCompoundAngle = Math.atan(
      Math.tan(app.parameters.frontAngle) * Math.cos(taperProjection)
    );
    const arcAngle = this.seatAngle + frameCompoundAngle;

    const arcOrientation = this.nodes[this.nodes.length - 1]
      .getOrientation()
      .applyAxisAngle(xAxis(1), arcAngle)
      .applyAxisAngle(zAxis(1), this.taperAngle);

    if (+app.parameters.frameType === frameType.YTAPER) {
      arcOrientation.applyAxisAngle(
        this.nodes[this.nodes.length - 1].getOrientation(),
        deg2rad(-15)
      );
    } else if (+app.parameters.frameType === frameType.VTAPER) {
      // arcstart node
      const arcStart = this.getNode(-2);

      const ySpan = arcStart.knot.y + app.parameters.rearSeatHeight - in2mm(6.5);
      const xSpan = app.parameters.frameTaper / 2;
      this.frameTaperAngle = Math.atan(xSpan / ySpan);

      arcOrientation.applyAxisAngle(
        this.nodes[this.nodes.length - 1].getOrientation(),
        -this.frameTaperAngle
      );
    }

    this.arc("front arc", arcAngle, arcOrientation);

    this.extend("y extension", in2mm(1));

    if (+app.parameters.frameType === frameType.YTAPER) {
      this.arc("y bend", deg2rad(15), xAxis());
      // bah, close enough, nudge it into position

      // take the last four nodes
      const arcnodes = this.nodes.slice(-4);

      // get their x coordinate normalized with the first node considered origin
      const x = arcnodes.map((node) => node.knot.x);
      const ax = arcnodes.map((node) => node.controlAfter.x);
      const bx = arcnodes.map((node) => node.controlBefore.x);
      const origin = x[0];
      x.forEach((n, i) => {
        x[i] = n - origin;
      });
      ax.forEach((n, i) => {
        ax[i] = n - origin;
      });
      bx.forEach((n, i) => {
        bx[i] = n - origin;
      });
      const max = x[3];
      x.forEach((n, i) => {
        x[i] = n / max;
      });
      ax.forEach((n, i) => {
        ax[i] = n / max;
      });
      bx.forEach((n, i) => {
        bx[i] = n / max;
      });

      const span = +app.parameters.frameTaper / 2;

      arcnodes.forEach((node, i) => {
        if (i === 3) {
          node.controlBefore.x = origin - span;
          node.knot.x = origin - span;
          node.controlAfter.x = origin - span;
        } else if (i > 0) {
          node.controlBefore.x = origin - bx[i] * span;
          node.knot.x = origin - x[i] * span;
          node.controlAfter.x = origin - ax[i] * span;
        }
      });
      // bah, close enough, nudge it into position
      const node = this.getNode();
      node.setOrientation(zAxis().applyAxisAngle(xAxis(), app.parameters.frontAngle));
    } else if (+app.parameters.frameType === frameType.VTAPER) {
      // vtaper correction must be done after the entire leg is generated
    } else {
      // bah, close enough, nudge it into position
      const node = this.getNode();
      node.setOrientation(zAxis().applyAxisAngle(xAxis(), app.parameters.frontAngle));
    }
  }

  /**
   * visual debug
   * @param {App} app
   */
  dimensionHelpers(app) {
    // seat depth
    new DistanceHelper(
      [
        xAxis()
          .multiplyScalar((app.parameters.rearSeatWidth - tubeType.THICK) / 2 + 100)
          .add(yAxis().multiplyScalar(tubeType.THICK / 2)),
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(app.parameters.seatDepth)
          .add(xAxis().multiplyScalar((app.parameters.rearSeatWidth - tubeType.THICK) / 2 + 100))
          .add(yAxis().multiplyScalar(tubeType.THICK / 2)),
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(app.parameters.seatDepth + app.parameters.frameDepthExtension)
          .add(xAxis().multiplyScalar((app.parameters.rearSeatWidth - tubeType.THICK) / 2 + 100))
          .add(yAxis().multiplyScalar(tubeType.THICK / 2)),
      ],
      0x000000,
      50,
      100,
      xAxis(-1),
      app
    );

    // seat depth lowered
    new DistanceHelper(
      [
        xAxis().multiplyScalar((app.parameters.rearSeatWidth - tubeType.THICK) / 2 + 100),
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(app.parameters.seatDepth)
          .add(xAxis().multiplyScalar((app.parameters.rearSeatWidth - tubeType.THICK) / 2 + 100)),
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(app.parameters.seatDepth + app.parameters.frameDepthExtension)
          .add(xAxis().multiplyScalar((app.parameters.rearSeatWidth - tubeType.THICK) / 2 + 100)),
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(
            app.parameters.seatDepth + app.parameters.frameDepthExtension + in2mm(4.5)
          )
          .add(xAxis().multiplyScalar((app.parameters.rearSeatWidth - tubeType.THICK) / 2 + 100)),
      ],
      0x000000,
      50,
      100,
      xAxis(-1),
      app
    );

    // rear seat width
    new DistanceHelper(
      [
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(-150)
          .add(xAxis().multiplyScalar(app.parameters.rearSeatWidth / 2))
          .add(
            yAxis()
              .applyAxisAngle(xAxis(-1), this.seatAngle)
              .multiplyScalar(tubeType.THICK / 2)
          ),
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(-150)
          .add(xAxis(-1).multiplyScalar(app.parameters.rearSeatWidth / 2))
          .add(
            yAxis()
              .applyAxisAngle(xAxis(-1), this.seatAngle)
              .multiplyScalar(tubeType.THICK / 2)
          ),
      ],
      0x000000,
      50,
      app.parameters.seatDepth,
      zAxis().applyAxisAngle(xAxis(-1), this.seatAngle),
      app
    );

    // front frame end limit

    new DistanceHelper(
      [
        zAxis()
          .multiplyScalar(app.parameters.seatDepth + app.parameters.frameDepthExtension + in2mm(10))
          .add(xAxis().multiplyScalar((app.parameters.frontSeatWidth - tubeType.THICK) / 2))
          .add(
            yAxis(-1)
              //.applyAxisAngle(xAxis(-1), this.seatAngle)
              .multiplyScalar(app.parameters.rearSeatHeight - in2mm(7))
          ),
        zAxis()
          .multiplyScalar(app.parameters.seatDepth + app.parameters.frameDepthExtension + in2mm(10))
          .add(xAxis(-1).multiplyScalar((app.parameters.frontSeatWidth - tubeType.THICK) / 2))
          .add(
            yAxis(-1)
              //.applyAxisAngle(xAxis(-1), this.seatAngle)
              .multiplyScalar(app.parameters.rearSeatHeight - in2mm(7))
          ),
      ],
      0x000000,
      50,
      app.parameters.seatDepth,
      zAxis(-1),
      app
    );

    // front seat width lowered
    new DistanceHelper(
      [
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(
            app.parameters.seatDepth + app.parameters.frameDepthExtension + in2mm(4.5)
          )
          .add(xAxis().multiplyScalar((app.parameters.rearSeatWidth - tubeType.THICK) / 2))
          .add(yAxis().applyAxisAngle(xAxis(-1), this.seatAngle)),
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(
            app.parameters.seatDepth + app.parameters.frameDepthExtension + in2mm(4.5)
          )
          .add(
            xAxis().multiplyScalar(
              (app.parameters.rearSeatWidth - tubeType.THICK - app.parameters.frameTaper) / 2
            )
          )
          .add(yAxis().applyAxisAngle(xAxis(-1), this.seatAngle)),
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(
            app.parameters.seatDepth + app.parameters.frameDepthExtension + in2mm(4.5)
          )
          .add(
            xAxis(-1).multiplyScalar(
              (app.parameters.rearSeatWidth - tubeType.THICK - app.parameters.frameTaper) / 2
            )
          )
          .add(yAxis().applyAxisAngle(xAxis(-1), this.seatAngle)),
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(
            app.parameters.seatDepth + app.parameters.frameDepthExtension + in2mm(4.5)
          )
          .add(xAxis(-1).multiplyScalar((app.parameters.rearSeatWidth - tubeType.THICK) / 2))
          .add(yAxis().applyAxisAngle(xAxis(-1), this.seatAngle)),
      ],
      0x000000,
      50,
      app.parameters.seatDepth,
      zAxis(-1).applyAxisAngle(xAxis(-1), this.seatAngle),
      app
    );

    // front seat width lowered
    new DistanceHelper(
      [
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(
            app.parameters.seatDepth + app.parameters.frameDepthExtension + in2mm(4.5)
          )
          .add(xAxis().multiplyScalar((app.parameters.rearSeatWidth - tubeType.THICK) / 2))
          .add(yAxis().applyAxisAngle(xAxis(-1), this.seatAngle)),
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(
            app.parameters.seatDepth + app.parameters.frameDepthExtension + in2mm(4.5)
          )
          .add(
            xAxis().multiplyScalar(
              (app.parameters.rearSeatWidth - tubeType.THICK - app.parameters.frameTaper) / 2
            )
          )
          .add(yAxis().applyAxisAngle(xAxis(-1), this.seatAngle)),
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(
            app.parameters.seatDepth + app.parameters.frameDepthExtension + in2mm(4.5)
          )
          .add(
            xAxis(-1).multiplyScalar(
              (app.parameters.rearSeatWidth - tubeType.THICK - app.parameters.frameTaper) / 2
            )
          )
          .add(yAxis().applyAxisAngle(xAxis(-1), this.seatAngle)),
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(
            app.parameters.seatDepth + app.parameters.frameDepthExtension + in2mm(4.5)
          )
          .add(xAxis(-1).multiplyScalar((app.parameters.rearSeatWidth - tubeType.THICK) / 2))
          .add(yAxis().applyAxisAngle(xAxis(-1), this.seatAngle)),
      ],
      0x000000,
      50,
      app.parameters.seatDepth,
      zAxis(1).applyAxisAngle(xAxis(1), app.parameters.frontAngle),
      app
    );

    // rear seat height
    new DistanceHelper(
      [
        origin()
          .add(
            xAxis().multiplyScalar(
              (app.parameters.rearSeatWidth - tubeType.THICK) / 2 +
                app.parameters.rearWheelSpacing +
                100
            )
          )
          .add(
            yAxis()
              .applyAxisAngle(xAxis(-1), this.seatAngle)
              .multiplyScalar(tubeType.THICK / 2)
          ),
        yAxis(-1)
          .multiplyScalar(app.parameters.rearSeatHeight)
          .add(
            xAxis().multiplyScalar(
              (app.parameters.rearSeatWidth - tubeType.THICK) / 2 +
                app.parameters.rearWheelSpacing +
                100
            )
          )
          .add(
            yAxis()
              .applyAxisAngle(xAxis(-1), this.seatAngle)
              .multiplyScalar(tubeType.THICK / 2)
          ),
      ],
      0x000000,
      50,
      300,
      xAxis(-1),
      app,
      "Rear Seat Height",
      app.parameters.rearSeatHeight
    );

    // front seat height
    new DistanceHelper(
      [
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(app.parameters.seatDepth)
          .add(xAxis().multiplyScalar((app.parameters.rearSeatWidth - tubeType.THICK) / 2 + 100))
          .add(
            yAxis()
              .applyAxisAngle(xAxis(-1), this.seatAngle)
              .multiplyScalar(tubeType.THICK / 2)
          ),
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(app.parameters.seatDepth)
          .add(yAxis(-1).multiplyScalar(app.parameters.frontSeatHeight))
          .add(xAxis().multiplyScalar((app.parameters.rearSeatWidth - tubeType.THICK) / 2 + 100))
          .add(
            yAxis()
              .applyAxisAngle(xAxis(-1), this.seatAngle)
              .multiplyScalar(tubeType.THICK / 2)
          ),
      ],
      0x000000,
      50,
      300,
      xAxis(-1),
      app,
      "Front Seat Height",
      app.parameters.frontSeatHeight
    );
  }

  /**
   *
   */
  runTests(app) {
    if (+app.parameters.frameType !== frameType.VTAPER) {
      // check if legs are parallel
      assert(
        "Parallelism of Legs",
        () => {
          return (this.getNode(-2).knot.x - this.getNode(-1).knot.x) * 2;
        },
        0,
        0,
        "mm"
      );

      // check if front angle came out ok on the Y,Z projection
      assert(
        "Projected Front Angle",
        () => {
          const b = Math.abs(this.getNode(-1).knot.z - this.getNode(-2).knot.z);
          const a = Math.abs(this.getNode(-1).knot.y - this.getNode(-2).knot.y);
          return Math.atan(a / b);
        },
        app.parameters.frontAngle,
        0.0001,
        "°",
        rad2deg
      );
    }
  }
}

export default MainFrame;
