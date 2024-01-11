import * as THREE from "three";
import { inputGroup, paintGroup } from "../enum";

class MaterialControls {
  constructor(wheelchair, app) {
    this.wheelchair = wheelchair;
    this.app = app;
    this.groups = {
      [inputGroup.SEAT]: {
        include: ["plate_seat_plate", "decoration_clothesguard"],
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
        include: ["tube_camber_riser", "tube_camber_tube", "decoration_brake"],
        exclude: ["decoration_clothesguard"],
      },
    };
    this.paintGroups = {
      [paintGroup.FRAMES]: [
        {
          groupname: "tube_main_frame",
          partname: "tube",
        },
        {
          groupname: "tube_seat_sling",
          partname: "tube",
        },
        {
          groupname: "tube_backrest_riser",
          partname: "tube",
        },
        {
          groupname: "tube_backrest_sling",
          partname: "tube",
        },
        {
          groupname: "tube_footrest_frame",
          partname: "tube",
        },
        {
          groupname: "tube_camber_riser",
          partname: "tube",
        },
        {
          groupname: "tube_camber_tube",
          partname: "tube",
        },
        {
          groupname: "tube_hinge_bar",
          partname: "tube",
        },
        {
          groupname: "decoration_footrest",
          partname: "loop",
        },
        {
          groupname: "decoration_riserclamp_guard",
          partname: "clamp",
        },
        {
          groupname: "decoration_riserclamp_clean",
          partname: "clamp",
        },
      ],
      [paintGroup.PLATES]: [],
      [paintGroup.RIMS]: [],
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

  paint(paintGroup, options) {
    const group = this.paintGroups[paintGroup];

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
          if (object3D.oldMaterial) {
            for (let o in options) {
              if (options.hasOwnProperty(o) && object3D.oldMaterial[o]) {
                object3D.oldMaterial[o] = options.hasOwnProperty(o);
              }
            }
          } else {
            object3D.material;
          }
        }
      }
    });
  }

  rainbow() {
    function r(n = 1) {
      return Math.random() * n;
    }

    this.wheelchair.traverse((object3D) => {
      if (object3D.isMesh) {
        const pos = new THREE.Vector3();
        object3D.getWorldPosition(pos);
        const col = new THREE.Color().setHSL(r(), 1, 0.1);
        object3D.material.color = col;
      }
    });
  }

  rainbow1() {
    let l = 0;
    this.wheelchair.traverse((object3D) => {
      if (object3D.isMesh) {
        l++;
      }
    });

    let n = 0;
    this.wheelchair.traverse((object3D) => {
      if (object3D.isMesh) {
        n += Math.round(l / 7);
        const pos = new THREE.Vector3();
        object3D.getWorldPosition(pos);
        const col = new THREE.Color().setHSL((n % l) / l, 1, 0.5);
        object3D.material.color = col;
      }
    });
    console.warn(n);
  }
}
export default MaterialControls;
