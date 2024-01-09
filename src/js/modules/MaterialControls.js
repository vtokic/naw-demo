import { config } from "../config";
import { inputGroup } from "../enum";

class MaterialControls {
  constructor(wheelchair, app) {
    this.wheelchair = wheelchair;
    this.app = app;
    this.groups = {
      [inputGroup.SEAT]: {
        include: ["plate_seat_plate"],
        exclude: [],
      },
      [inputGroup.FRAME]: {
        include: ["tube_main_frame", "tube_seat_sling"],
        exclude: ["tube_hinge_bar", "decoration_hinge"],
      },
      [inputGroup.BACKREST]: {
        include: [
          "tube_backrest_riser",
          "tube_backrest_sling",
          "tube_hinge_bar",
          "decoration_hinge",
        ],
        exclude: [],
      },
      [inputGroup.FOOTREST]: {
        include: ["tube_footrest_frame"],
        exclude: [],
      },
      [inputGroup.WHEELS]: {
        include: ["tube_camber_riser", "tube_camber_tube"],
        exclude: ["decoration_clothesguard"],
      },
    };
  }

  focus(names) {}

  silouette(app, groupId) {
    // return;
    const group = this.groups[groupId];
    this.wheelchair.traverse((object3D) => {
      if (object3D.isMesh) {
        let filter = true;
        let excluded = false;
        object3D.traverseAncestors((ancestor) => {
          if (ancestor.isGroup && group.exclude.indexOf(ancestor.name) > -1) {
            filter = true;
            excluded = true;
          } else if (ancestor.isGroup && !excluded && group.include.indexOf(ancestor.name) > -1) {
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

  restoreMaterial() {
    this.wheelchair.traverse((object3D) => {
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
