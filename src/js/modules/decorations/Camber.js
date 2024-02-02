import { deg2rad } from "../../util";
import Decoration from "../Decoration";
import SplineNode from "../SplineNode";

class Camber extends Decoration {
  /**
   * @todo Document the `Camber` class
   * @todo `Camber` class logic
   * @param {App} app
   * @param {SplineNode[]} nodes array containing the start and end nodes of the CamberTube part
   */
  constructor(app, point, lookAt) {
    super("camber", app);

    this.useModel();

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.visible = false;
        if (
          (+app.parameters.rearWheelCamber === 0 && object3D.name === "camber0") ||
          (+app.parameters.rearWheelCamber === deg2rad(2) && object3D.name === "camber2") ||
          (+app.parameters.rearWheelCamber === deg2rad(4) && object3D.name === "camber4")
        ) {
          object3D.visible = true;
          object3D.material = app.assetLibrary.getMaterial("zincSteel");
          object3D.castShadow = true;
          object3D.receiveShadow = true;
        }
      }
    });

    this.model.lookAt(lookAt);
    this.attachAt(point);
  }
}
export default Camber;
