import { config } from "../config";
import { inputGroup } from "../enum";

class MaterialControls {
  constructor(wheelchair, app) {
    this.wheelchair = wheelchair;
    this.app = app;
  }

  focus(names) {}

  silouette(app, wheelChairModel, groupName) {
    wheelChairModel.traverse((object3D) => {
      if (object3D.isMesh) {
        let filter = true;
        object3D.traverseAncestors((ancestor) => {
          if (ancestor.isGroup && ancestor.name === groupName) {
            filter = false;
          }
        });
        if (filter) {
          object3D.oldMaterial = object3D.material;
          object3D.material = app.assetLibrary.getMaterial("silouette");
        }
      }
    });
  }

  restoreMaterial(wheelChairModel) {
    wheelChairModel.traverse((object3D) => {
      if (object3D.isMesh) {
        if (object3D.oldMaterial) {
          object3D.material = object3D.oldMaterial;
          object3D.oldMaterial = undefined;
        }
      }
    });
  }
}
export default MaterialControls;
