import("../typedef.js");
import * as THREE from "three";
import MainFrame from "./parts/MainFrame";
import SeatSling from "./parts/SeatSling";
import {
  deg2rad,
  in2mm,
  mirror,
  mm2in,
  origin,
  rad2deg,
  xAxis,
  yAxis,
  zAxis,
} from "../util.js";
import BackrestRiser from "./parts/BackrestRiser.js";
import BackrestSling from "./parts/BackrestSling.js";
import CamberRiser from "./parts/CamberRiser.js";
import FootrestFrame from "./parts/FootrestFrame.js";
import CamberTube from "./parts/CamberTube.js";
import HingeBar from "./parts/HingeBar.js";
import SeatPlate from "./parts/SeatPlate.js";
import {backrestType, seatType, tubeType} from "../enum.js";
import InputDistanceHelper from "./helpers/InputDistanceHelper.js";
import InputAngleHelper from "./helpers/InputAngleHelper.js";
import Wheel from "./decorations/Wheel.js";
import SupportFrame from "./parts/SupportFrame.js";
import DistanceHelper from "./helpers/DistanceHelper.js";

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
    app.garbageCollector.rememberObject3D(this.model);

    this.debugModel = new THREE.Group();
    app.garbageCollector.rememberObject3D(this.debugModel);

    /**
     * Mainframe part (generates both the left and right models)
     * @type {MainFrame}
     */
    const mainFrame = new MainFrame(app);
    app.garbageCollector.rememberDisposable(mainFrame);

    // generate left model
    const [leftFrame, leftDebug] = mainFrame.generate();
    this.model.add(leftFrame);
    if (leftDebug) {
      this.debugModel.add(leftDebug);
    }

    // then clone and mirror
    const rightFrame = leftFrame.clone();
    rightFrame.scale.set(-1, 1, 1);
    this.model.add(rightFrame);
    if (leftDebug) {
      const rightDebug = leftDebug.clone();
      rightDebug.scale.set(-1, 1, 1);
      this.debugModel.add(rightDebug);
    }

    // lapstacker is rendered by mirroring but has some asymetrical
    // elements, so we need to hide some on the left and some on the
    // right

    rightFrame.traverse((object3D) => {
      if (object3D.name && object3D.name === "buckle_over") {
        object3D.visible = false;
      } else if (object3D.name && object3D.name === "buckle_under") {
        object3D.visible = true;
      } else if (object3D.name && object3D.name === "stitch_over") {
        object3D.visible = false;
      } else if (object3D.name && object3D.name === "stitch_under") {
        object3D.visible = true;
      }
    });

    // also, poweredaxle joystick mount is on the left, so we hide the right one

    leftFrame.traverse((object3D) => {
      if (object3D.name && object3D.name === "buckle_over") {
        object3D.visible = true;
      } else if (object3D.name && object3D.name === "buckle_under") {
        object3D.visible = false;
      } else if (object3D.name && object3D.name === "stitch_over") {
        object3D.visible = true;
      } else if (object3D.name && object3D.name === "stitch_under") {
        object3D.visible = false;
      } else if (object3D.name && object3D.name === "decoration_joystick") {
        console.log("joystick", object3D);
        object3D.visible = false;
      }
    });

    //if (app.parameters.seatType === seatType.HARD) {
    // create seat plate
    const seatPlate = new SeatPlate(mainFrame.nodes, mainFrame.seatAngle, app);
    app.garbageCollector.rememberDisposable(seatPlate);

    if (app.parameters.seatType === seatType.SOFT) {
      seatPlate.plateOptions = {
        steps: 1,
        depth: 1,
        bevelEnabled: true,
        bevelThickness: 1,
        bevelSize: 1,
        bevelOffset: 0,
        bevelSegments: 1,
      };
    }

    const [seatPlateModel, seatPlateDebug] = seatPlate.generate();

    seatPlateModel.position.add(
      yAxis()
        .applyAxisAngle(xAxis(-1), mainFrame.seatAngle)
        .multiplyScalar(tubeType.THICK / 2 + seatPlate.thickness - 1.5),
    );
    seatPlateModel.rotateX(-mainFrame.seatAngle);

    this.model.add(seatPlateModel);

    if (seatPlateDebug) {
      seatPlateDebug.position.add(
        yAxis()
          .applyAxisAngle(xAxis(-1), mainFrame.seatAngle)
          .multiplyScalar(tubeType.THICK / 2 + seatPlate.thickness - 1.5),
      );
      seatPlateDebug.rotateX(-mainFrame.seatAngle);

      this.debugModel.add(seatPlateDebug);
    }

    // create seat pillow
    if (false && app.pillow && app.parameters.seatType === seatType.HARD) {
      const seatPillow = new SeatPlate(
        mainFrame.nodes,
        mainFrame.seatAngle,
        app,
      );
      app.garbageCollector.rememberDisposable(seatPillow);

      seatPillow.plateMaterial =
        app.assetLibrary.getMaterial("fabricPerforated");

      seatPillow.plateMaterial.normalMap = app.assetLibrary.getTexture(
        "fabric_normals",
        -0.0075,
        -0.0075,
      );
      seatPillow.plateMaterial.map = app.assetLibrary.getTexture(
        "fabric_color",
        -0.0075,
        -0.0075,
      );

      seatPillow.thickness = in2mm(1.25);

      const bevel = 10;
      seatPillow.plateOptions = {
        steps: 1,
        depth: seatPillow.thickness - 1,
        bevelEnabled: true,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelOffset: 0,
        bevelSegments: 1,
      };

      const [seatPillowModel, seatPillowDebug] = seatPillow.generate(true, 1);

      seatPillowModel.position.add(
        yAxis()
          .applyAxisAngle(xAxis(-1), mainFrame.seatAngle)
          .multiplyScalar(
            tubeType.THICK / 2 +
              seatPlate.thickness +
              seatPillow.thickness +
              bevel -
              2,
          )
          .add(
            zAxis()
              .applyAxisAngle(xAxis(-1), mainFrame.seatAngle)
              .multiplyScalar(15),
          ),
      );
      seatPillowModel.rotateX(-mainFrame.seatAngle);
      seatPillowModel.scale.set(1, 1, 0.95);
      this.model.add(seatPillowModel);
    }

    /**
     * Seatsling part
     * @type {SeatSling}
     */
    const seatSling = new SeatSling(
      app,
      mainFrame.seatAngle,
      mainFrame.slingNode,
    );
    app.garbageCollector.rememberDisposable(seatSling);
    const [slingModel, slingDebug] = seatSling.generate();
    this.model.add(slingModel);
    if (slingDebug) {
      this.debugModel.add(slingDebug);
    }

    /**
     * SupportFrame part
     */
    const supportFrameLeft = new SupportFrame(
      app,
      seatSling.barNode,
      mainFrame.casterNode,
    );
    app.garbageCollector.rememberDisposable(supportFrameLeft);
    const [supportModelLeft, supportDebugLeft] = supportFrameLeft.generate();
    this.model.add(supportModelLeft);
    if (
      +app.parameters.rearSeatWidth.imperial >= app.config.supportThreshold ||
      +app.parameters.seatDepth.imperial +
        +app.parameters.frameDepthExtension.imperial >=
        app.config.supportThreshold ||
      !!app.parameters.supportFrame
    ) {
      supportModelLeft.visible = true;
      app.parameters.supportFramePresent = 1;
    } else {
      supportModelLeft.visible = false;
      app.parameters.supportFramePresent = 0;
    }

    if (supportDebugLeft) {
      this.debugModel.add(supportDebugLeft);
    }

    // then clone and mirror
    const supportModelRight = supportModelLeft.clone();
    supportModelRight.scale.set(-1, 1, 1);
    this.model.add(supportModelRight);
    supportModelRight.visible =
      +app.parameters.rearSeatWidth.imperial >= app.config.supportThreshold ||
      +app.parameters.seatDepth.imperial +
        +app.parameters.frameDepthExtension.imperial >=
        app.config.supportThreshold ||
      !!app.parameters.supportFrame;
    if (supportDebugLeft) {
      const supportDebugRight = supportDebugLeft.clone();
      supportDebugRight.scale.set(-1, 1, 1);
      this.debugModel.add(supportDebugRight);
    }

    /**
     * Backrest riser
     * @type {BackrestRiser}
     */
    const backrestRiser = new BackrestRiser(app, mainFrame.seatAngle);
    app.garbageCollector.rememberDisposable(backrestRiser);

    // generate left model
    const [leftBackrestRiser, leftRiserDebug] = backrestRiser.generate();
    this.model.add(leftBackrestRiser);

    // then clone and mirror
    const rightBackrestRiser = leftBackrestRiser.clone();
    rightBackrestRiser.scale.set(-1, 1, 1);
    this.model.add(rightBackrestRiser);

    if (leftRiserDebug) {
      this.debugModel.add(leftRiserDebug);
      const rightRiserDebug = leftRiserDebug.clone();
      rightRiserDebug.scale.set(-1, 1, 1);
      this.debugModel.add(rightRiserDebug);
    }

    /**
     * Backrest sling
     * @type {BackrestSling}
     */
    const backrestSling = new BackrestSling(
      app,
      backrestRiser.crossBarAngle,
      backrestRiser.nodes,
    );
    app.garbageCollector.rememberDisposable(backrestSling);
    const [backrestSlingModel, backrestSlingDebug] = backrestSling.generate();
    this.model.add(backrestSlingModel);
    if (backrestSlingDebug) {
      this.debugModel.add(backrestSlingDebug);
    }

    /**
     * rounstock bar connecting hinges
     * @type {HingeBar}
     */
    const hingeBar = new HingeBar(app, mainFrame.seatAngle);
    app.garbageCollector.rememberDisposable(hingeBar);
    const [hingeBarModel, hingeBarDebug] = hingeBar.generate();
    this.model.add(hingeBarModel);
    if (hingeBarDebug) {
      this.debugModel.add(hingeBarDebug);
    }

    /**
     * Camber riser
     * @type {CamberRiser}
     */
    const camberRiser = new CamberRiser(app, mainFrame.seatAngle);
    app.garbageCollector.rememberDisposable(camberRiser);

    // generate left model
    const [leftCamberRiser, lefCambertRiserDebug] = camberRiser.generate();
    this.model.add(leftCamberRiser);

    // then clone and mirror
    const rightCamberRiser = leftCamberRiser.clone();
    rightCamberRiser.scale.set(-1, 1, 1);
    this.model.add(rightCamberRiser);

    if (lefCambertRiserDebug) {
      this.debugModel.add(lefCambertRiserDebug);
      const rightCamberRiserDebug = lefCambertRiserDebug.clone();
      rightCamberRiserDebug.scale.set(-1, 1, 1);
      this.debugModel.add(rightCamberRiserDebug);
    }

    if (!app.parameters.poweredAxle) {
      const leftWheel = new Wheel(app, 1);
      this.model.add(leftWheel.model);
      const rightWheel = new Wheel(app, -1);
      this.model.add(rightWheel.model);
      rightWheel.model.position.x *= -1;
      rightWheel.model.rotateY(deg2rad(180));
    }

    /**
     * camber tube
     * @type {CamberTube}
     */
    const camberTube = new CamberTube(app, mainFrame.seatAngle);
    app.garbageCollector.rememberDisposable(camberTube);
    const [camberTubeModel, camberTubeDebug] = camberTube.generate();
    this.model.add(camberTubeModel);
    if (camberTubeDebug) {
      this.debugModel.add(camberTubeDebug);
    }

    /**
     * footrest
     * @type {FootrestFrame}
     */
    const footrestFrame = new FootrestFrame(
      app,
      mainFrame.legNode,
      mainFrame.legExtensionNode,
      mainFrame.seatAngle,
      mainFrame.frameTaperAngle,
    );

    app.garbageCollector.rememberDisposable(footrestFrame);
    const [footrestFrameModel, footrestFrameDebug] = footrestFrame.generate();
    this.model.add(footrestFrameModel);
    if (footrestFrameDebug) {
      this.debugModel.add(footrestFrameDebug);
    }

    const end = footrestFrame.midpoint
      .clone()
      .add(zAxis().multiplyScalar(tubeType.THIN - 5));
    end.y = 0;
    end.add(yAxis(-1).multiplyScalar(app.parameters.rearSeatHeight + 100));
    const start = origin().add(
      zAxis()
        .applyAxisAngle(xAxis(), mainFrame.seatAngle)
        .multiplyScalar(
          mainFrame.tubeOriginOffset - mainFrame.extensionLength - 5,
        ),
    );
    start.y = 0;
    start.add(yAxis(-1).multiplyScalar(app.parameters.rearSeatHeight + 100));

    mainFrame.extensionLength;
    mainFrame.tubeOriginOffset;

    new DistanceHelper(
      true,
      [start, end],
      0x000000,
      50,
      app.parameters.rearSeatHeight + 100,
      yAxis(),
      app,
      "frame length",
      undefined,
      "side",
    );

    // seat parameter helpers

    new InputDistanceHelper(
      "rearSeatWidth",
      origin().add(yAxis().multiplyScalar(tubeType.THICK / 2)),
      xAxis(),
      0.5,
      app,
      in2mm,
      false,
    )
      .addStartBracket(
        100,
        zAxis().applyAxisAngle(xAxis(-1), mainFrame.seatAngle),
      )
      .addEndBracket(
        100,
        zAxis().applyAxisAngle(xAxis(-1), mainFrame.seatAngle),
      )
      .set(mm2in(app.parameters.rearSeatWidth))
      .blur()
      .hide();

    new InputDistanceHelper(
      "seatTaper",
      zAxis()
        .multiplyScalar(app.parameters.seatDepth)
        .applyAxisAngle(xAxis(-1), mainFrame.seatAngle)
        .add(yAxis().multiplyScalar(tubeType.THICK / 2)),
      xAxis(),
      0.5,
      app,
      (n) =>
        app.parameters.rearSeatWidth - in2mm(n) - app.config.helperThickness,
      false,
    )
      .addStartBracket(
        50,
        zAxis(-1).applyAxisAngle(xAxis(-1), mainFrame.seatAngle),
      )
      .addEndBracket(
        50,
        zAxis(-1).applyAxisAngle(xAxis(-1), mainFrame.seatAngle),
      )
      .set(mm2in(app.parameters.seatTaper))
      .blur()
      .hide();

    new InputDistanceHelper(
      "seatDepth",
      origin()
        .add(zAxis().multiplyScalar(app.config.helperThickness / 2))
        .add(yAxis().multiplyScalar(tubeType.THICK / 2)),
      zAxis().applyAxisAngle(xAxis(-1), mainFrame.seatAngle),
      1,
      app,
      (n) => in2mm(n) - app.config.helperThickness,
      false,
    )
      .addStartBracket(50, xAxis())
      .addEndBracket(50, xAxis())
      .addStartBracket(50, xAxis(-1))
      .addEndBracket(50, xAxis(-1))
      .set(mm2in(app.parameters.seatDepth))
      .blur()
      .hide();

    // frame parameter helpers

    new InputDistanceHelper(
      "rearSeatHeight",
      origin()
        .add(
          yAxis(-1).multiplyScalar(
            app.parameters.rearSeatHeight - tubeType.THICK / 2,
          ),
        )
        .add(xAxis().multiplyScalar(-app.parameters.rearSeatWidth / 2)),
      yAxis(),
      1,
      app,
      in2mm,
      true,
    )
      .addStartBracket(100, xAxis())
      .addEndBracket(100, xAxis())
      .set(mm2in(app.parameters.rearSeatHeight))
      .blur()
      .hide();

    new InputDistanceHelper(
      "frontSeatHeight",
      zAxis()
        .multiplyScalar(app.parameters.seatDepth)
        .applyAxisAngle(xAxis(-1), mainFrame.seatAngle)
        .add(
          yAxis(-1).multiplyScalar(
            app.parameters.frontSeatHeight - tubeType.THICK / 2,
          ),
        )
        .add(xAxis().multiplyScalar(-app.parameters.rearSeatWidth / 2)),
      yAxis(),
      1,
      app,
      in2mm,
      true,
    )
      .addStartBracket(100, xAxis())
      .addEndBracket(100, xAxis())
      .set(mm2in(app.parameters.frontSeatHeight))
      .blur()
      .hide();

    new InputDistanceHelper(
      "frameDepthExtension",
      zAxis()
        .multiplyScalar(app.parameters.seatDepth)
        .applyAxisAngle(xAxis(-1), mainFrame.seatAngle)
        .add(yAxis().multiplyScalar(tubeType.THICK / 2))
        .add(xAxis().multiplyScalar(-app.parameters.frontSeatWidth / 2)),
      zAxis().applyAxisAngle(xAxis(-1), mainFrame.seatAngle),
      1,
      app,
      in2mm,
      true,
    )
      .addStartBracket(100, xAxis())
      .addEndBracket(100, xAxis())
      .set(mm2in(app.parameters.frameDepthExtension))
      .blur()
      .hide();

    new InputAngleHelper(
      "frontAngle",
      origin().set(
        mainFrame.legExtensionNode.knot.x,
        mainFrame.legExtensionNode.knot.y - 173.4,
        mainFrame.legExtensionNode.knot.z +
          173.4 / Math.tan(app.parameters.frontAngle),
      ),
      zAxis(-1),
      deg2rad(180),
      300,
      20,
      app,
      deg2rad,
      true,
    )
      .set(rad2deg(app.parameters.frontAngle))
      .blur()
      .hide();

    new InputDistanceHelper(
      "frontFrameWidth",
      origin()
        .add(
          zAxis()
            .applyAxisAngle(xAxis(-1), mainFrame.seatAngle)
            .multiplyScalar(
              app.parameters.seatDepth +
                app.parameters.frameDepthExtension +
                200,
            ),
        )
        .add(
          yAxis(-1)
            .applyAxisAngle(xAxis(1), app.parameters.frontAngle - deg2rad(90))
            .multiplyScalar(app.parameters.frontSeatHeight - in2mm(6)),
        ),
      xAxis(),
      0.5,
      app,
      in2mm,
      false,
    )
      .addStartBracket(
        100,
        zAxis(-1).applyAxisAngle(xAxis(-1), mainFrame.seatAngle),
      )
      .addEndBracket(
        100,
        zAxis(-1).applyAxisAngle(xAxis(-1), mainFrame.seatAngle),
      )
      .set(mm2in(app.parameters.frontFrameWidth))
      .blur()
      .hide();

    // backrest parameter helpers

    new InputDistanceHelper(
      "backrestType",
      origin()
        .add(yAxis().multiplyScalar(tubeType.THICK / 2))
        .add(
          xAxis().multiplyScalar(
            -app.parameters.rearSeatWidth / 2 + tubeType.THICK / 2,
          ),
        )
        .add(zAxis(-1).multiplyScalar(tubeType.THICK / 2)),
      yAxis().applyAxisAngle(xAxis(-1), mainFrame.seatAngle),
      1,
      app,
      (d) => [in2mm(11.5), in2mm(16.5), in2mm(20.5)][d],
      true,
    )
      .addStartBracket(
        20,
        zAxis(-1).applyAxisAngle(xAxis(-1), mainFrame.seatAngle),
      )
      .addEndBracket(
        20,
        zAxis(-1).applyAxisAngle(xAxis(-1), mainFrame.seatAngle),
      )
      .addStartBracket(
        20,
        zAxis().applyAxisAngle(xAxis(-1), mainFrame.seatAngle),
      )
      .addEndBracket(20, zAxis().applyAxisAngle(xAxis(-1), mainFrame.seatAngle))
      .set(+app.parameters.backrestType)
      .blur()
      .hide();

    new InputDistanceHelper(
      "backrestHeight",
      origin().add(yAxis().multiplyScalar(tubeType.THICK / 2)),
      yAxis().applyAxisAngle(xAxis(-1), mainFrame.seatAngle),
      1,
      app,
      in2mm,
      true,
    )
      .addStartBracket(50, xAxis())
      .addEndBracket(50, xAxis())
      .addStartBracket(50, xAxis(-1))
      .addEndBracket(50, xAxis(-1))
      .set(mm2in(app.parameters.backrestHeight))
      .blur()
      .hide();

    new InputAngleHelper(
      "backrestAngle",
      origin().set(
        backrestSling.midpoint.x,
        +app.parameters.backrestHeight - 100,
        backrestSling.midpoint.z,
      ),
      zAxis().applyAxisAngle(xAxis(-1), mainFrame.seatAngle),
      deg2rad(180),
      100,
      20,
      app,
      deg2rad,
    )
      .set(rad2deg(app.parameters.backrestAngle))
      .blur()
      .hide();

    // footrest parameter helpers

    new InputDistanceHelper(
      "seatToFootrest",
      zAxis()
        .multiplyScalar(
          app.parameters.seatDepth + app.parameters.frameDepthExtension + 100,
        )
        .applyAxisAngle(xAxis(-1), mainFrame.seatAngle)
        .add(yAxis().multiplyScalar(tubeType.THICK / 2)),
      yAxis().applyAxisAngle(xAxis(-1), mainFrame.seatAngle),
      0,
      app,
      in2mm,
      false,
    )
      .addStartBracket(
        100,
        zAxis(-1).applyAxisAngle(xAxis(-1), mainFrame.seatAngle),
      )
      .addStartBracket(
        10,
        zAxis().applyAxisAngle(xAxis(-1), mainFrame.seatAngle),
      )
      .addEndBracket(
        300,
        zAxis(-1).applyAxisAngle(xAxis(-1), mainFrame.seatAngle),
      )
      .addEndBracket(10, zAxis().applyAxisAngle(xAxis(-1), mainFrame.seatAngle))
      .set(mm2in(app.parameters.seatToFootrest))
      .blur()
      .hide();

    new InputAngleHelper(
      "footrestAngle",
      origin().set(
        footrestFrame.midpoint.x,
        footrestFrame.midpoint.y + 20,
        footrestFrame.midpoint.z,
      ),
      zAxis(-1),
      deg2rad(0),
      200,
      50,
      app,
      deg2rad,
    )
      .set(rad2deg(app.parameters.footrestAngle))
      .blur()
      .hide();

    // wheel parameter helpers

    let camberOffset;
    if (+app.parameters.rearWheelCamber === 0) {
      camberOffset = 5;
    } else if (+app.parameters.rearWheelCamber === deg2rad(2)) {
      camberOffset = 12;
    } else if (+app.parameters.rearWheelCamber === deg2rad(4)) {
      camberOffset = 12;
    }

    new InputDistanceHelper(
      "centerOfGravity",
      origin()
        .add(
          yAxis(-1).multiplyScalar(
            app.parameters.rearSeatHeight -
              tubeType.THICK / 2 -
              app.parameters.rearWheelDiameter / 2,
          ),
        )
        .add(xAxis().multiplyScalar(-app.parameters.frontSeatWidth / 2)),
      zAxis(),
      1,
      app,
      in2mm,
      false,
    )
      .addEndBracket(10, yAxis())
      .addEndBracket(10, yAxis(-1))
      .addEndBracket(10, zAxis(-1))
      .addEndBracket(10, zAxis(1))
      .set(mm2in(app.parameters.centerOfGravity))
      .blur()
      .hide();

    new InputAngleHelper(
      "rearWheelCamber",
      origin()
        .add(
          yAxis(-1).multiplyScalar(
            app.parameters.rearSeatHeight -
              tubeType.THICK / 2 -
              app.parameters.rearWheelDiameter / 2,
          ),
        )
        .add(
          xAxis().multiplyScalar(
            -(
              app.parameters.rearSeatWidth / 2 +
              app.parameters.rearWheelSpacing -
              camberOffset +
              in2mm(1)
            ),
          ),
        )
        .add(zAxis().multiplyScalar(+app.parameters.centerOfGravity)),
      xAxis(),
      deg2rad(180),
      200,
      20,
      app,
      (n) => deg2rad(90 - n),
      true,
    )
      .set(rad2deg(app.parameters.rearWheelCamber))
      .blur()
      .hide();

    new InputDistanceHelper(
      "rearWheelSpacing",
      origin()
        .add(
          yAxis(-1).multiplyScalar(
            +app.parameters.rearSeatHeight -
              tubeType.THICK / 2 -
              app.parameters.rearWheelDiameter / 2,
          ),
        )
        .add(xAxis().multiplyScalar(-(app.parameters.rearSeatWidth / 2)))
        .add(zAxis().multiplyScalar(+app.parameters.centerOfGravity)),
      xAxis(),
      0,
      app,
      in2mm,
      true,
    )
      .addStartBracket(app.parameters.rearWheelDiameter / 2 + 50, yAxis())
      .addEndBracket(app.parameters.rearWheelDiameter / 2 + 50, yAxis())
      .addStartBracket(50, yAxis(-1))
      .addEndBracket(50, yAxis(-1))
      .set(mm2in(app.parameters.rearWheelSpacing))
      .blur()
      .hide();

    new InputDistanceHelper(
      "rearWheelDiameter",
      origin()
        .add(
          yAxis(-1).multiplyScalar(
            app.parameters.rearSeatHeight -
              tubeType.THICK / 2 -
              app.parameters.rearWheelDiameter / 2,
          ),
        )
        .add(
          xAxis().multiplyScalar(
            -(
              app.parameters.rearSeatWidth / 2 +
              app.parameters.rearWheelSpacing -
              camberOffset +
              in2mm(1)
            ),
          ),
        )
        .add(zAxis().multiplyScalar(app.parameters.centerOfGravity)),
      zAxis(-1),
      0.5,
      app,
      in2mm,
      false,
    )
      .addStartBracket(50, yAxis())
      .addEndBracket(50, yAxis())
      .addStartBracket(50, yAxis(-1))
      .addEndBracket(50, yAxis(-1))
      .set(mm2in(app.parameters.rearWheelDiameter))
      .blur()
      .hide();

    app.garbageCollector.addListener({
      target: document.getElementById("toggleModel"),
      event: "click",
      listener: () => {
        this.model.traverse((object3D) => {
          if (object3D.isMesh) {
            if (object3D.realMaterial) {
              app.stage.plane.hidden = false;
              object3D.material = object3D.realMaterial;
              object3D.realMaterial = false;
            } else {
              // Switching to silhouette - store original material and add technical edges
              object3D.realMaterial = object3D.material;
              object3D.material = app.assetLibrary.getMaterial("silouette");
            }
          }
        });

        app.stage?.render();
      },
    });

    app.garbageCollector.addListener({
      target: document.getElementById("toggleTechnical"),
      event: "click",
      listener: () => {
        this.model.traverse((object3D) => {
          if (object3D.name == "technicalDrawing") {
            object3D.visible = !object3D.visible;
          }
          if (object3D.isMesh) {
            if (object3D.realMaterial) {
              // Reverting from silhouette - restore original material and remove technical edges
              app.stage.useOutlineRenderer = false;
              object3D.material = object3D.realMaterial;
              object3D.realMaterial = false;
            } else {
              // app.stage.useOrthographicCamera = true;
              app.stage.useOutlineRenderer = true;
              app.stage.plane.hidden = true;
              app.stage.plane.visible = false;

              // Switching to silhouette - store original material and add technical edges
              object3D.realMaterial = object3D.material;
              object3D.material = app.assetLibrary.getMaterial("silouette2");
            }
          }
        });

        app.stage?.render();
      },
    });

    /*
    app.garbageCollector.addListener({
      target: document.getElementById("togglePerspective"),
      event: "click",
      listener: () => {
        app.stage.useOrthographicCamera = 0;
        app.stage?.render();
      },
    });

    app.garbageCollector.addListener({
      target: document.getElementById("toggleFront"),
      event: "click",
      listener: () => {
        app.stage.useOrthographicCamera = 1;
        app.stage?.render();
      },
    });

    app.garbageCollector.addListener({
      target: document.getElementById("toggleSide"),
      event: "click",
      listener: () => {
        app.stage.useOrthographicCamera = 2;
        app.stage?.render();
      },
    });
    app.garbageCollector.addListener({
      target: document.getElementById("toggleTop"),
      event: "click",
      listener: () => {
        app.stage.useOrthographicCamera = 3;
        app.stage?.render();
      },
    });
    */
  }

  getModel() {
    return this.model;
  }
  getDebug() {
    return this.debugModel;
  }
}
export default WheelChair;
