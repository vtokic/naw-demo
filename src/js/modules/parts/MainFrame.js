import("../../typedef.js");
import {deg2rad, in2mm, origin, xAxis, yAxis, zAxis} from "../../util";
import DistanceHelper from "../helpers/DistanceHelper.js";
import AngleHelper from "../helpers/AngleHelper.js";
import Tube from "../Tube";
import * as THREE from "three";
import Hinge from "../decorations/Hinge.js";
import MainFrameExtension from "../decorations/MainFrameExtension.js";
import Caster from "../decorations/Caster.js";
import SplineNode from "../SplineNode.js";
import {frameType, lapstacker, poweredAxle, tubeType} from "../../enum.js";
import TubeClamp from "../decorations/TubeClamp.js";
import Brake from "../decorations/Brake.js";
import Lapstacker from "../decorations/Lapstacker.js";
import PoweredAxle from "../decorations/PoweredAxle.js";
import Joystick from "../decorations/Joystick.js";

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
    this.extensionLength = 242.7;

    // how much should the decorator extend beyond the rear edge of the seat
    const rearSeatOffset = in2mm(3);

    const [tubeOriginOffset, seatAngle] = this.setOrigin(
      extensionLength,
      rearSeatOffset,
      app,
    );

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

    // attach the tube extension and align it with the tube
    this.attach(new MainFrameExtension(app, this.nodes[this.nodes.length - 1]));

    /*
    if (app.parameters.poweredAxle) {
      const paxle = new PoweredAxle(
        app,
        new THREE.Vector3(),
        seatAngle,
        this.tubeRadius,
      );
      this.attach(paxle);
    }
    */

    // attach the backrest hinge at origin and tilt along the seat rise
    this.attach(new Hinge(app, seatAngle));

    // calculate the taper angle so that seatDepth and frontSeatWidth come out right
    const [taperAngle, tangentLength] = this.buildTaperArc(app);

    this.taperAngle = taperAngle;

    // adjust frame extension to be a projection on the Y,Z plane
    const frameDepthExtension =
      app.parameters.frameDepthExtension / Math.cos(taperAngle);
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
    const brake = new Brake(
      app,
      this.getNode(),
      this.getNode(-1),
      this.seatAngle,
    );
    this.attach(brake);
    this.brake = brake;

    // attach brake
    if (app.parameters.poweredAxle === poweredAxle.YES) {
      const joystick = new Joystick(
        app,
        this.getNode(),
        this.getNode(),
        this.seatAngle,
      );
      this.attach(joystick);
      this.joystick = joystick;
    }

    // attach lapstacker
    if (+app.parameters.lapstacker === lapstacker.YES) {
      this.attach(
        new Lapstacker(
          app,
          this.getNode(),
          this.seatAngle,
          brake.attachmentPoint,
        ),
      );
    }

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

    this.extend("end", c + in2mm(3));

    this.legNode = this.getNode();
    this.legExtensionNode = this.getNode();

    const caster = new Caster(app, this.getNode());
    this.attach(caster);
    this.casterNode = caster.wingNode;

    if (
      +app.parameters.frameType === frameType.VTAPER &&
      +app.parameters.frameTaper > 0
    ) {
      // vtaper correction must be done after the entire leg is generated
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
        if (i > 0) {
          node.controlBefore.x = origin - bx[i] * span;
          node.knot.x = origin - x[i] * span;
          node.controlAfter.x = origin - ax[i] * span;
        }
      });
    }

    this.attach(new TubeClamp(app, this.getNode(), this.frameTaperAngle));

    this.dimensionHelpers(app);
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
        Math.cos(seatAngle) * tubeOriginOffset,
      ),
      new THREE.Vector3(
        offsetX,
        Math.sin(seatAngle) * app.parameters.seatDepth,
        Math.cos(seatAngle) * app.parameters.seatDepth,
      ),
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
    const arcCenter = arcStart
      .clone()
      .add(xAxis(-1).multiplyScalar(this.arcRadius));

    // tangent target
    const target = new THREE.Vector3(
      (app.parameters.frontSeatWidth + tubeType.THICK) / 2,
      Math.sin(this.seatAngle) *
        (app.parameters.seatDepth +
          app.parameters.frameDepthExtension +
          in2mm(4.5)),
      Math.cos(this.seatAngle) *
        (app.parameters.seatDepth +
          app.parameters.frameDepthExtension +
          in2mm(4.5)),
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
      Math.cos(this.seatAngle) * app.parameters.frameDepthExtension,
    ).length();

    // arc tangent passing through the target is the oposing leg
    const tangentLength =
      hypotenuse * Math.sin(adjacentAngle) - extentionLength - in2mm(4.5);

    // derive the direction of the tangent relative to the original node direction
    const arcAngle = Math.PI / 2 - adjacentAngle - directAngle;

    if (!+app.parameters.seatTaper) {
      this.extend("taper arc fillin", in2mm(1));
      return [
        0,
        arcStart.distanceTo(target) - extentionLength - in2mm(4.5 + 1),
      ];
    } else {
      this.arc("taper arc", arcAngle, xAxis(-1));
    }

    return [arcAngle, tangentLength];
  }

  /**
   * We heard you like compound angles so we put compound angles in your compound angles.
   * @param {App} app
   */
  buildFrontArc(app) {
    // project the taper angle on the X,Z plane
    const taperProjection = Math.atan(
      Math.tan(this.seatAngle) / Math.cos(this.taperAngle),
    );

    const frameCompoundAngle = Math.atan(
      Math.tan(app.parameters.frontAngle) * Math.cos(taperProjection),
    );
    const arcAngle = this.seatAngle + frameCompoundAngle;

    const arcOrientation = this.nodes[this.nodes.length - 1]
      .getOrientation()
      .applyAxisAngle(xAxis(1), arcAngle)
      .applyAxisAngle(zAxis(1), this.taperAngle);

    if (+app.parameters.frameType === frameType.YTAPER) {
      arcOrientation.applyAxisAngle(
        this.nodes[this.nodes.length - 1].getOrientation(),
        deg2rad(-15),
      );
    } else if (+app.parameters.frameType === frameType.VTAPER) {
      // arcstart node
      const arcStart = this.getNode(-2);

      const ySpan =
        arcStart.knot.y + app.parameters.rearSeatHeight - in2mm(6.5);
      const xSpan = app.parameters.frameTaper / 2;
      this.frameTaperAngle = Math.atan(xSpan / ySpan);

      arcOrientation.applyAxisAngle(
        this.nodes[this.nodes.length - 1].getOrientation(),
        -this.frameTaperAngle,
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
      node.setOrientation(
        zAxis().applyAxisAngle(xAxis(), app.parameters.frontAngle),
      );
    } else if (+app.parameters.frameType === frameType.VTAPER) {
      // vtaper correction must be done after the entire leg is generated
    } else {
      // bah, close enough, nudge it into position
      const node = this.getNode();
      node.setOrientation(
        zAxis().applyAxisAngle(xAxis(), app.parameters.frontAngle),
      );
    }
  }

  /**
   * visual debug
   * @param {App} app
   */
  dimensionHelpers(app) {
    // seat depth
    new DistanceHelper(
      true,
      [
        origin().add(
          yAxis().applyAxisAngle(xAxis(-1), this.seatAngle).multiplyScalar(500),
        ),
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(app.parameters.seatDepth)
          .add(
            yAxis()
              .applyAxisAngle(xAxis(-1), this.seatAngle)
              .multiplyScalar(500),
          ),
      ],
      0x000000,
      50,
      500,
      yAxis(-1).applyAxisAngle(xAxis(-1), this.seatAngle),
      app,
      "seatDepth",
      undefined,
      "side",
    );

    // seat depth
    new DistanceHelper(
      true,
      [
        origin().add(
          xAxis().multiplyScalar(
            app.parameters.rearSeatWidth / 2 + tubeType.THICK / 2 + 200,
          ),
        ),
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(app.parameters.seatDepth)
          .add(
            xAxis().multiplyScalar(
              app.parameters.rearSeatWidth / 2 + tubeType.THICK / 2 + 200,
            ),
          ),
      ],
      0x000000,
      50,
      200,
      xAxis(-1).applyAxisAngle(xAxis(-1), this.seatAngle),
      app,
      "seatDepth",
      undefined,
      "top",
    );

    // frame extension
    new DistanceHelper(
      true,
      [
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(app.parameters.seatDepth)
          .add(
            yAxis()
              .applyAxisAngle(xAxis(-1), this.seatAngle)
              .multiplyScalar(300),
          ),
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(
            app.parameters.seatDepth + app.parameters.frameDepthExtension,
          )
          .add(
            yAxis()
              .applyAxisAngle(xAxis(-1), this.seatAngle)
              .multiplyScalar(300),
          ),
      ],
      0x000000,
      50,
      300,
      yAxis(-1).applyAxisAngle(xAxis(-1), this.seatAngle),
      app,
      "frame ext",
      undefined,
      "side",
    );

    // frame extension
    new DistanceHelper(
      true,
      [
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(app.parameters.seatDepth)
          .add(
            xAxis().multiplyScalar(
              app.parameters.rearSeatWidth / 2 + tubeType.THICK / 2 + 100,
            ),
          ),
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(
            app.parameters.seatDepth + app.parameters.frameDepthExtension,
          )
          .add(
            xAxis().multiplyScalar(
              app.parameters.rearSeatWidth / 2 + tubeType.THICK / 2 + 100,
            ),
          ),
      ],
      0x000000,
      50,
      100,
      xAxis(-1).applyAxisAngle(xAxis(-1), this.seatAngle),
      app,
      "frame ext",
      undefined,
      "top",
    );

    // rear seat width
    new DistanceHelper(
      true,
      [
        yAxis(-1)
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(-500)
          .add(xAxis().multiplyScalar(app.parameters.rearSeatWidth / 2))
          .add(
            yAxis()
              .applyAxisAngle(xAxis(-1), this.seatAngle)
              .multiplyScalar(tubeType.THICK / 2),
          ),
        yAxis(-1)
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(-500)
          .add(xAxis(-1).multiplyScalar(app.parameters.rearSeatWidth / 2))
          .add(
            yAxis()
              .applyAxisAngle(xAxis(-1), this.seatAngle)
              .multiplyScalar(tubeType.THICK / 2),
          ),
      ],
      0x000000,
      50,
      app.parameters.seatDepth,
      yAxis(-1).applyAxisAngle(xAxis(-1), this.seatAngle),
      app,
      "rearSeatWidth",
      undefined,
      "front",
    );

    // rear wheel spacing
    new DistanceHelper(
      true,
      [
        yAxis(-1)
          .multiplyScalar(-400)
          .add(xAxis(-1).multiplyScalar(app.parameters.rearSeatWidth / 2)),
        yAxis(-1)
          .multiplyScalar(-400)
          .add(
            xAxis(-1).multiplyScalar(
              app.parameters.rearSeatWidth / 2 +
                app.parameters.rearWheelSpacing,
            ),
          ),
      ],
      0x000000,
      50,
      400,
      yAxis(-1),
      app,
      "rearWheelSpacing",
      undefined,
      "front",
    );

    const hubNode = yAxis(-1)
      .applyAxisAngle(xAxis(-1), this.seatAngle)
      .multiplyScalar(
        app.parameters.rearSeatHeight - app.parameters.rearWheelDiameter / 2,
      )
      .add(
        xAxis().multiplyScalar(
          app.parameters.rearSeatWidth / 2 + app.parameters.rearWheelSpacing,
        ),
      )
      .add(
        yAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(tubeType.THICK / 2),
      );

    // rear wheel camber
    new AngleHelper(
      true, // use
      hubNode.add(xAxis().multiplyScalar(85)), // vertex
      hubNode.clone().add(yAxis().multiplyScalar(85)), // point1
      hubNode
        .clone()
        .add(
          yAxis()
            .multiplyScalar(85)
            .applyAxisAngle(zAxis(1), app.parameters.rearWheelCamber),
        ), // point2
      0x000000, // color
      app.parameters.rearWheelDiameter / 2, // arc radius
      zAxis(1), // normal (for side view, angle is in Y-Z plane)
      app, // app
      "rear wheel camber", // testName
      undefined, // testValue (expected angle in degrees)
      "front", // groupName
      "°", // displayUnit
    );

    // rear seat height
    new DistanceHelper(
      true,
      [
        origin()
          // .add(xAxis().multiplyScalar((app.parameters.rearSeatWidth - tubeType.THICK) / 2 + 250))
          .add(zAxis(-1).multiplyScalar(350))
          .add(
            yAxis()
              .applyAxisAngle(xAxis(-1), this.seatAngle)
              .multiplyScalar(tubeType.THICK / 2),
          ),
        yAxis(-1)
          .multiplyScalar(app.parameters.rearSeatHeight)
          // .add(xAxis().multiplyScalar((app.parameters.rearSeatWidth - tubeType.THICK) / 2 + 250))
          .add(zAxis(-1).multiplyScalar(350))
          .add(
            yAxis()
              .applyAxisAngle(xAxis(-1), this.seatAngle)
              .multiplyScalar(tubeType.THICK / 2),
          ),
      ],
      0x000000,
      50,
      500,
      zAxis(),
      app,
      "Rear Seat Height",
      app.parameters.rearSeatHeight,
      "side",
    );

    // center of gravity
    new DistanceHelper(
      true,
      [
        origin().add(
          yAxis(-1).multiplyScalar(app.parameters.rearSeatHeight + 50),
        ),
        origin()
          .add(yAxis(-1).multiplyScalar(app.parameters.rearSeatHeight + 50))
          .add(zAxis().multiplyScalar(app.parameters.centerOfGravity)),
      ],
      0x000000,
      50,
      app.parameters.rearWheelDiameter / 2,
      yAxis(),
      app,
      "Center of Gravity",
      undefined,
      "side",
    );

    // rear wheel Diameter
    new DistanceHelper(
      true,
      [
        yAxis(-1)
          .multiplyScalar(
            app.parameters.rearSeatHeight - app.parameters.rearWheelDiameter,
          )
          .add(zAxis(-1).multiplyScalar(450))
          .add(
            yAxis()
              .applyAxisAngle(xAxis(-1), this.seatAngle)
              .multiplyScalar(tubeType.THICK / 2),
          ),
        yAxis(-1)
          .multiplyScalar(app.parameters.rearSeatHeight)
          .add(zAxis(-1).multiplyScalar(450))
          .add(
            yAxis()
              .applyAxisAngle(xAxis(-1), this.seatAngle)
              .multiplyScalar(tubeType.THICK / 2),
          ),
      ],
      0x000000,
      50,
      500,
      zAxis(),
      app,
      "Rear Wheel Diameter",
      app.parameters.rearWheelDiameter,
      "side",
    );
    // rear wheel Diameter
    new DistanceHelper(
      true,
      [
        zAxis(-1)
          .multiplyScalar(
            app.parameters.rearWheelDiameter / 2 -
              app.parameters.centerOfGravity,
          )
          .add(
            xAxis(-1).multiplyScalar(app.parameters.rearSeatWidth / 2 + 200),
          ),
        zAxis()
          .multiplyScalar(
            app.parameters.rearWheelDiameter / 2 +
              app.parameters.centerOfGravity,
          )
          .add(
            xAxis(-1).multiplyScalar(app.parameters.rearSeatWidth / 2 + 200),
          ),
      ],
      0x000000,
      50,
      150,
      xAxis(),
      app,
      "Rear Wheel Diameter",
      app.parameters.rearWheelDiameter,
      "top",
    );

    // backrest height
    new DistanceHelper(
      true,
      [
        origin()
          .add(zAxis(-1).multiplyScalar(150))
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .add(
            yAxis()
              .applyAxisAngle(xAxis(-1), this.seatAngle)
              .multiplyScalar(tubeType.THICK / 2),
          ),
        yAxis(1)
          .multiplyScalar(app.parameters.backrestHeight)
          .add(zAxis(-1).multiplyScalar(150))
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .add(
            yAxis()
              .applyAxisAngle(xAxis(-1), this.seatAngle)
              .multiplyScalar(tubeType.THICK / 2),
          ),
      ],
      0x000000,
      50,
      150,
      zAxis().applyAxisAngle(xAxis(-1), this.seatAngle),
      app,
      "Backrest Height",
      app.parameters.backrestHeight,
      "side",
    );

    // front seat height
    new DistanceHelper(
      true,
      [
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(app.parameters.seatDepth)
          .add(zAxis().multiplyScalar(app.parameters.seatDepth))
          .add(
            yAxis()
              .applyAxisAngle(xAxis(-1), this.seatAngle)
              .multiplyScalar(tubeType.THICK / 2),
          ),
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(app.parameters.seatDepth)
          .add(yAxis(-1).multiplyScalar(app.parameters.frontSeatHeight))
          .add(zAxis().multiplyScalar(app.parameters.seatDepth))
          .add(
            yAxis()
              .applyAxisAngle(xAxis(-1), this.seatAngle)
              .multiplyScalar(tubeType.THICK / 2),
          ),
      ],
      0x000000,
      50,
      300,
      zAxis(-1),
      app,
      "Front Seat Height",
      app.parameters.frontSeatHeight,
      "side",
    );

    // front seat width with frame taper
    new DistanceHelper(
      true,
      [
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(
            app.parameters.seatDepth +
              app.parameters.frameDepthExtension +
              in2mm(4.5),
          )
          .add(xAxis().multiplyScalar(app.parameters.frontSeatWidth / 2))
          .add(yAxis().applyAxisAngle(xAxis(-1), this.seatAngle)),
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(
            app.parameters.seatDepth +
              app.parameters.frameDepthExtension +
              in2mm(4.5),
          )
          .add(
            xAxis().multiplyScalar(
              (app.parameters.frontSeatWidth - app.parameters.frameTaper) / 2,
            ),
          )
          .add(yAxis().applyAxisAngle(xAxis(-1), this.seatAngle)),
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(
            app.parameters.seatDepth +
              app.parameters.frameDepthExtension +
              in2mm(4.5),
          )
          .add(
            xAxis(-1).multiplyScalar(
              (app.parameters.frontSeatWidth - app.parameters.frameTaper) / 2,
            ),
          )
          .add(yAxis().applyAxisAngle(xAxis(-1), this.seatAngle)),
        zAxis()
          .applyAxisAngle(xAxis(-1), this.seatAngle)
          .multiplyScalar(
            app.parameters.seatDepth +
              app.parameters.frameDepthExtension +
              in2mm(4.5),
          )
          .add(xAxis(-1).multiplyScalar(app.parameters.frontSeatWidth / 2))
          .add(yAxis().applyAxisAngle(xAxis(-1), this.seatAngle)),
      ],
      0x000000,
      50,
      app.parameters.seatDepth,
      zAxis(1).applyAxisAngle(xAxis(1), app.parameters.frontAngle),
      app,
    );

    // front seat width
    new DistanceHelper(
      true,
      [
        zAxis()
          .multiplyScalar(
            app.parameters.seatDepth +
              app.parameters.frameDepthExtension +
              in2mm(10),
          )
          .add(
            xAxis().multiplyScalar(
              (app.parameters.frontSeatWidth - app.parameters.frameTaper) / 2,
            ),
          )
          .add(
            yAxis(-1).multiplyScalar(app.parameters.rearSeatHeight - in2mm(7)),
          ),
        zAxis()
          .multiplyScalar(
            app.parameters.seatDepth +
              app.parameters.frameDepthExtension +
              in2mm(10),
          )
          .add(
            xAxis(-1).multiplyScalar(
              (app.parameters.frontSeatWidth - app.parameters.frameTaper) / 2,
            ),
          )
          .add(
            yAxis(-1).multiplyScalar(app.parameters.rearSeatHeight - in2mm(7)),
          ),
      ],
      0x000000,
      50,
      200,
      zAxis(-1),
      app,
      "Front Seat Width",
      undefined,
      "top",
    );

    // front Taper
    if (app.parameters.frameTaper > 0) {
      new DistanceHelper(
        true,
        [
          zAxis()
            .multiplyScalar(
              app.parameters.seatDepth +
                app.parameters.frameDepthExtension +
                in2mm(10),
            )
            .add(
              xAxis().multiplyScalar(
                (app.parameters.frontSeatWidth - app.parameters.frameTaper) / 2,
              ),
            )
            .add(
              yAxis(-1).multiplyScalar(
                app.parameters.rearSeatHeight - in2mm(7),
              ),
            ),
          zAxis()
            .multiplyScalar(
              app.parameters.seatDepth +
                app.parameters.frameDepthExtension +
                in2mm(10),
            )
            .add(xAxis(1).multiplyScalar(app.parameters.frontSeatWidth / 2))
            .add(
              yAxis(-1).multiplyScalar(
                app.parameters.rearSeatHeight - in2mm(7),
              ),
            ),
        ],
        0x000000,
        50,
        200,
        zAxis(-1),
        app,
        "front Taper",
        undefined,
        "top",
      );
    }

    // seatTaper
    if (
      app.parameters.rearSeatWidth / 2 -
        (app.parameters.frontSeatWidth / 2 + tubeType.THICK) >
      0
    ) {
      console.log(
        "taper",
        app.parameters.rearSeatWidth -
          (app.parameters.frontSeatWidth / 2 + tubeType.THICK),
      );
      new DistanceHelper(
        true,
        [
          zAxis()
            .multiplyScalar(
              app.parameters.seatDepth +
                app.parameters.frameDepthExtension +
                in2mm(10),
            )
            .add(
              xAxis(-1).multiplyScalar(
                app.parameters.frontSeatWidth / 2 + tubeType.THICK,
              ),
            )
            .add(
              yAxis(-1).multiplyScalar(
                app.parameters.rearSeatHeight - in2mm(7),
              ),
            ),
          zAxis()
            .multiplyScalar(
              app.parameters.seatDepth +
                app.parameters.frameDepthExtension +
                in2mm(10),
            )
            .add(xAxis(-1).multiplyScalar(app.parameters.rearSeatWidth / 2))
            .add(
              yAxis(-1).multiplyScalar(
                app.parameters.rearSeatHeight - in2mm(7),
              ),
            ),
        ],
        0x000000,
        50,
        app.parameters.seatDepth + app.parameters.frameDepthExtension,
        zAxis(-1),
        app,
        "FseatTaper",
        undefined,
        "top",
      );
    }

    // front seat width
    new DistanceHelper(
      true,
      [
        zAxis()
          .multiplyScalar(
            app.parameters.seatDepth +
              app.parameters.frameDepthExtension +
              in2mm(10),
          )
          .add(
            xAxis().multiplyScalar(
              (app.parameters.frontSeatWidth - app.parameters.frameTaper) / 2,
            ),
          )
          .add(
            yAxis(-1).multiplyScalar(app.parameters.rearSeatHeight - in2mm(7)),
          ),
        zAxis()
          .multiplyScalar(
            app.parameters.seatDepth +
              app.parameters.frameDepthExtension +
              in2mm(10),
          )
          .add(
            xAxis(-1).multiplyScalar(
              (app.parameters.frontSeatWidth - app.parameters.frameTaper) / 2,
            ),
          )
          .add(
            yAxis(-1).multiplyScalar(app.parameters.rearSeatHeight - in2mm(7)),
          ),
      ],
      0x000000,
      50,
      200,
      zAxis(-1),
      app,
      "Front Seat Width",
      undefined,
      "front",
    );

    // Front frame angle helper for side view
    // Calculate points for the angle measurement
    const legStartPoint = this.casterNode.knot.clone();
    const legEndPoint = this.legExtensionNode.knot.clone();

    // Vertical reference point at the same z as legStart but directly above legEnd
    const verticalRefPoint = legEndPoint
      .clone()
      .add(zAxis(-1).multiplyScalar(100));

    new AngleHelper(
      true,
      legEndPoint,
      verticalRefPoint,
      legStartPoint,
      0x000000,
      200,
      xAxis(1),
      app,
      "frontAngle",
      undefined,
      "side",
      "°",
    );
  }
}

export default MainFrame;
