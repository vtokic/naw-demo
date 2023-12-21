import("../typedef.js");
import * as THREE from "three";
import MainFrame from "./parts/MainFrame";
import SeatSling from "./parts/SeatSling";
import { deg2rad } from "../util.js";
import BackrestRiser from "./parts/BackrestRiser.js";
import BackrestSling from "./parts/BackrestSling.js";
import CamberRiser from "./parts/CamberRiser.js";
import FootrestFrame from "./parts/FootrestFrame.js";
import CamberTube from "./parts/CamberTube.js";
import HingeBar from "./parts/HingeBar.js";
import SeatPlate from "./parts/SeatPlate.js";
import { tubeType } from "../enum.js";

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
    leftFrame.name = "frame";
    this.model.add(leftFrame);
    this.debugModel.add(leftDebug);

    // then clone and mirror
    const rightFrame = leftFrame.clone();
    rightFrame.name = "frame";
    rightFrame.scale.set(-1, 1, 1);
    this.model.add(rightFrame);
    const rightDebug = leftDebug.clone();
    rightDebug.scale.set(-1, 1, 1);
    this.debugModel.add(rightDebug);

    // create seat plate
    const seatPlate = new SeatPlate(mainFrame.nodes, mainFrame.seatAngle, app);
    app.garbageCollector.rememberDisposable(seatPlate);

    const [seatPlateModel, seatPlateDebug] = seatPlate.generate();

    seatPlateModel.position.y =
      Math.cos(mainFrame.seatAngle) * (tubeType.THICK / 2 + seatPlate.thickenss - 0.5);
    seatPlateModel.position.z =
      -Math.sin(mainFrame.seatAngle) * (tubeType.THICK / 2 + seatPlate.thickenss - 0.5);
    seatPlateModel.rotateX(-mainFrame.seatAngle);

    seatPlateDebug.position.y =
      Math.cos(mainFrame.seatAngle) * (tubeType.THICK / 2 + seatPlate.thickenss - 0.5);
    seatPlateDebug.position.z =
      -Math.sin(mainFrame.seatAngle) * (tubeType.THICK / 2 + seatPlate.thickenss - 0.5);
    seatPlateDebug.rotateX(-mainFrame.seatAngle);

    seatPlateModel.name = "frame";
    this.model.add(seatPlateModel);
    this.debugModel.add(seatPlateDebug);

    /**
     * Seatsling part
     * @type {SeatSling}
     */
    const seatSling = new SeatSling(app, mainFrame.seatAngle, mainFrame.slingNode);
    app.garbageCollector.rememberDisposable(seatSling);
    const [slingModel, slingDebug] = seatSling.generate();
    slingModel.name = "frame";
    this.model.add(slingModel);
    this.debugModel.add(slingDebug);

    /**
     * Backrest riser
     * @type {BackrestRiser}
     */
    const backrestRiser = new BackrestRiser(app, mainFrame.seatAngle);
    app.garbageCollector.rememberDisposable(backrestRiser);

    // generate left model
    const [leftBackrestRiser, leftRiserDebug] = backrestRiser.generate();
    leftBackrestRiser.name = "backrest";
    this.model.add(leftBackrestRiser);
    this.debugModel.add(leftRiserDebug);

    // then clone and mirror
    const rightBackrestRiser = leftBackrestRiser.clone();
    rightBackrestRiser.name = "backrest";
    rightBackrestRiser.scale.set(-1, 1, 1);
    this.model.add(rightBackrestRiser);
    const rightRiserDebug = leftRiserDebug.clone();
    rightRiserDebug.scale.set(-1, 1, 1);
    this.debugModel.add(rightRiserDebug);

    /**
     * Backrest sling
     * @type {BackrestSling}
     */
    const backrestSling = new BackrestSling(
      app,
      backrestRiser.crossBarAngle,
      backrestRiser.crossBarNode
    );
    app.garbageCollector.rememberDisposable(backrestSling);
    const [backrestSlingModel, backrestSlingDebug] = backrestSling.generate();
    backrestSlingModel.name = "backrest";
    this.model.add(backrestSlingModel);
    this.debugModel.add(backrestSlingDebug);

    /**
     * rounstock bar connecting hinges
     * @type {HingeBar}
     */
    const hingeBar = new HingeBar(app, mainFrame.seatAngle);
    app.garbageCollector.rememberDisposable(hingeBar);
    const [hingeBarModel, hingeBarDebug] = hingeBar.generate();
    hingeBarModel.name = "backrest";
    this.model.add(hingeBarModel);
    this.debugModel.add(hingeBarDebug);

    /**
     * Camber riser
     * @type {CamberRiser}
     */
    const camberRiser = new CamberRiser(app, mainFrame.seatAngle);
    app.garbageCollector.rememberDisposable(camberRiser);

    // generate left model
    const [leftCamberRiser, lefCambertRiserDebug] = camberRiser.generate();
    this.model.add(leftCamberRiser);
    this.debugModel.add(lefCambertRiserDebug);

    // then clone and mirror
    const rightCamberRiser = leftCamberRiser.clone();
    rightCamberRiser.scale.set(-1, 1, 1);
    this.model.add(rightCamberRiser);
    const rightCamberRiserDebug = lefCambertRiserDebug.clone();
    rightCamberRiserDebug.scale.set(-1, 1, 1);
    this.debugModel.add(rightCamberRiserDebug);

    /**
     * camber tube
     * @type {CamberTube}
     */
    const camberTube = new CamberTube(app, mainFrame.seatAngle);
    app.garbageCollector.rememberDisposable(camberTube);
    const [camberTubeModel, camberTubeDebug] = camberTube.generate();
    this.model.add(camberTubeModel);
    this.debugModel.add(camberTubeDebug);

    /**
     * footrest
     * @type {FootrestFrame}
     */
    const footrestFrame = new FootrestFrame(
      app,
      mainFrame.legNode,
      mainFrame.legExtensionNode,
      mainFrame.seatAngle
    );

    // debug
    app.latestFootrest = footrestFrame;

    app.garbageCollector.rememberDisposable(footrestFrame);
    const [footrestFrameModel, footrestFrameDebug] = footrestFrame.generate();
    this.model.add(footrestFrameModel);
    this.debugModel.add(footrestFrameDebug);

    app.garbageCollector.addListener({
      target: document.getElementById("toggleModel"),
      event: "click",
      listener: () => {
        // this.model.visible = !this.model.visible;

        this.model.traverse((object3D) => {
          if (object3D.isMesh) {
            if (object3D.realMaterial) {
              object3D.material = object3D.realMaterial;
              object3D.realMaterial = false;
            } else {
              object3D.realMaterial = object3D.material;
              object3D.material = app.assetLibrary.getMaterial("silouette");
            }
          }
        });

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
