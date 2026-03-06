import * as THREE from "three";
import {color, inputGroup, paintGroup} from "../enum";

class MaterialControls {
  constructor(wheelchair, app) {
    this.wheelchair = wheelchair;
    this.app = app;
    this.groups = {
      [inputGroup.SEAT]: {
        include: [
          "plate_seat_plate",
          "decoration_clothesguard",
          "decoration_lapstacker",
        ],
        exclude: [],
      },
      [inputGroup.FRAME]: {
        singleInclude: [
          {groupname: "decoration_caster", partname: "wing"},
          {groupname: "decoration_caster", partname: "endcap"},
        ],
        include: ["tube_main_frame", "tube_seat_sling", "tube_support_frame"],
        exclude: [
          "tube_hinge_bar",
          "decoration_hinge",
          "decoration_brake",
          "decoration_lapstacker",
          "decoration_caster",
        ],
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
        include: [
          "tube_camber_riser",
          "tube_camber_tube",
          "decoration_brake",
          "decoration_wheel",
          "decoration_caster",
        ],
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
          groupname: "tube_support_frame",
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
          groupname: "decoration_caster",
          partname: "wing",
        },
        {
          groupname: "decoration_mainframe",
          partname: "pipe",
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
      [paintGroup.PLATES]: [
        {
          groupname: "decoration_antitipper",
          partname: "clamps",
        },
        {
          groupname: "decoration_hinge",
          partname: ["frame", "post"],
        },
        {
          groupname: "decoration_cambertubeclamp",
          partname: ["riser"],
        },
        {
          groupname: "decoration_clothesguard",
          partname: ["popsicle"],
        },
        {
          groupname: "decoration_riserclamp_guard",
          partname: ["mount"],
        },
        {
          groupname: "decoration_footrest2",
          // partname: ["tube", "clamp", "plate", "plateS", "plateM", "plateL", "loop", "loopS", "loopM", "loopL"],
          partname: [
            "clamp",
            "plate",
            "plateS",
            "plateM",
            "plateL",
            "loop",
            "loopS",
            "loopM",
            "loopL",
          ],
        },
        {
          groupname: "tube_footrest_frame",
          partname: ["tube"],
        },
      ],
      [paintGroup.RIMS]: [
        {
          groupname: "decoration_wheel",
          partname: ["handrim_oblong", "handrim_round"],
          partname2: ["handrim_oblong_strips", "handrim_round_strips"],
        },
      ],
    };

    this.color1powders = [
      "black",
      "pearl",
      "red",
      "orange",
      "green",
      "blue",
      "pink",
      "purple",
      "custom",
    ];

    this.groupOptions = {
      color1: {
        clear: {
          materialName: "aluSatinClear",
          color: new THREE.Color(color.ALUMINUM),
        },
        alublack: {
          materialName: "aluSatin",
          color: new THREE.Color(color.ANODIZED_BLACK),
        },
        alured: {
          materialName: "aluSatin",
          color: new THREE.Color(color.ANODIZED_BURGUNDY),
        },
        glitter: {
          materialName: "aluGlitter",
          color: new THREE.Color(color.ANODIZED_PURPLE),
        },
        powderClear: {
          materialName: "powderCoatClear",
        },
        black: {
          materialName: "powderCoatMatte",
          color: new THREE.Color(color.POWDER_BLACK),
        },
        pearl: {
          materialName: "powderCoatPearl",
          color: new THREE.Color(color.POWDER_PEARL),
        },
        red: {
          materialName: "powderCoat",
          color: new THREE.Color(color.POWDER_RED),
        },
        orange: {
          materialName: "powderCoatOrange",
          color: new THREE.Color(color.POWDER_ORANGE),
        },
        green: {
          materialName: "powderCoat",
          color: new THREE.Color(color.POWDER_GREEN),
        },
        blue: {
          materialName: "powderCoat",
          color: new THREE.Color(color.POWDER_BLUE),
        },
        pink: {
          materialName: "powderCoatPink",
          color: new THREE.Color(color.POWDER_PINK),
        },
        purple: {
          materialName: "powderCoat",
          color: new THREE.Color(color.POWDER_PURPLE),
        },
        custom: {
          materialName: "tomicBlack",
          color: new THREE.Color(color.TOMIC_BLACK),
        },
      },
      color2: {
        alublack: {
          materialName: "aluSatin",
          color: new THREE.Color(color.ANODIZED_BLACK),
        },
        black: {
          materialName: "powderCoatMatte",
          color: new THREE.Color(color.POWDER_BLACK),
        },
      },
      colorHandrim: {
        alublack: {
          materialName: "aluSatin",
          color: new THREE.Color(color.ANODIZED_BLACK),
        },
        natural: {
          materialName: "wood",
          color: new THREE.Color(color.WOOD_NATURAL),
          color2: new THREE.Color(color.WOOD_STRIP),
        },
        red: {
          materialName: "wood",
          color: new THREE.Color(color.WOOD_RED),
          color2: new THREE.Color(color.WOOD_RED_STRIP),
        },
        green: {
          materialName: "wood",
          color: new THREE.Color(color.WOOD_GREEN),
          color2: new THREE.Color(color.WOOD_GREEN_STRIP),
        },
        blue: {
          materialName: "wood",
          color: new THREE.Color(color.WOOD_BLUE),
          color2: new THREE.Color(color.WOOD_BLUE_STRIP),
        },
        black: {
          materialName: "wood",
          color: new THREE.Color(color.WOOD_BLACK),
          color2: new THREE.Color(color.WOOD_BLACK_STRIP),
        },
        none: {
          materialName: "silouette",
        },
      },
    };

    this.bind(this.app);
  }

  init() {
    // if there is a memorized material state, restore it
    for (let i in [paintGroup.FRAMES, paintGroup.PLATES, paintGroup.RIMS]) {
      // for (let i in this.app.materialMemo) {
      if (this.app.materialMemo.hasOwnProperty(i)) {
        this.paint(i, this.app.materialMemo[i]);
      } else {
        if (i == paintGroup.FRAMES) {
          this.paint(i, this.groupOptions.color1.black);
        }
        if (i == paintGroup.PLATES) {
          this.paint(i, this.groupOptions.color2.alublack);
        }
      }
    }
  }

  color2materialMatch(color) {
    if (this.color1powders.includes(color)) {
      this.paint(paintGroup.PLATES, this.groupOptions.color2.black);
      return "black";
    } else {
      this.paint(paintGroup.PLATES, this.groupOptions.color2.alublack);
      return "alublack";
    }
  }

  bind(app) {
    // const materialControls = this;

    app.garbageCollector.addListener({
      target: Array.from(document.querySelectorAll("[data-cfg-button]")),
      event: "click",
      listener: (e) => {
        e.preventDefault();
        const group = e.currentTarget.getAttribute("data-cfg-button");
        let value = e.currentTarget.getAttribute("data-cfg-value");

        let paintgroup;
        if (group === "color1") {
          paintgroup = paintGroup.FRAMES;
        } else if (group === "color2") {
          paintgroup = paintGroup.PLATES;
        } else if (group === "colorHandrim") {
          paintgroup = paintGroup.RIMS;
        }

        document.querySelector(`input[name="${group}"]`).value = value;

        if (this.groupOptions[group].hasOwnProperty(value)) {
          this.app.parameters[group] = value;
          if (group === "color1") {
            const color2Value = this.color2materialMatch(value);
            this.app.parameters.color2 = color2Value;
            document.querySelector(`input[name="color2"]`).value = color2Value;
          }

          const options = Object.create(this.groupOptions[group][value]);
          if (
            value !== "none" &&
            e.currentTarget.getAttribute("data-cfg-color")
          ) {
            options.color = new THREE.Color(
              e.currentTarget.getAttribute("data-cfg-color"),
            );
          }

          this.app.materialMemo[paintgroup] = options;
          this.paint(paintgroup, options);
          this.app.dispatchBuild();
        }
      },
    });
  }

  focus(names) {}

  silouette(app, groupId) {
    // return;
    const group = this.groups[groupId];
    if (group) {
      this.wheelchair.traverse((object3D) => {
        if (object3D.isMesh) {
          let filter = true;
          let excluded = false;
          object3D.traverseAncestors((ancestor) => {
            if (
              ancestor.isGroup &&
              group.singleInclude &&
              group.singleInclude.some(
                (include) => include.partname === object3D.name,
              ) &&
              group.singleInclude.some(
                (include) => include.groupname === ancestor.name,
              )
            ) {
              filter = true;
            } else if (
              ancestor.isGroup &&
              group.exclude.indexOf(ancestor.name) > -1
            ) {
              filter = true;
              excluded = true;
            } else if (
              ancestor.isGroup &&
              !excluded &&
              group.include.indexOf(ancestor.name) > -1
            ) {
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
    const partnames = {};
    const partnames2 = {};
    const groupnames = group.map((g) => {
      /*
      if (
        this.app.parameters.poweredAxle &&
        g.groupname === "tube_camber_tube"
      ) {
        // skip painting the camber tube if powered axle is selected, since it uses a different material in that case
      } else {
      */
      partnames[g.groupname] = g.partname;
      partnames2[g.groupname] = g.partname2;
      return g.groupname;
      // }
    });

    this.wheelchair.traverse((object3D) => {
      if (object3D.isMesh) {
        let skip = true;
        let alt = false;
        object3D.traverseAncestors((ancestor) => {
          if (
            ancestor.isGroup &&
            groupnames.indexOf(ancestor.name) > -1 &&
            (object3D.name === partnames[ancestor.name] ||
              partnames[ancestor.name]?.indexOf(object3D.name) > -1)
          ) {
            skip = false;
          } else if (
            ancestor.isGroup &&
            groupnames.indexOf(ancestor.name) > -1 &&
            (object3D.name === partnames2[ancestor.name] ||
              partnames2[ancestor.name]?.indexOf(object3D.name) > -1)
          ) {
            skip = false;
            if (options.color2 !== undefined) {
              alt = true;
            }
          }
        });

        if (!skip) {
          if (object3D.oldMaterial) {
            if (options.materialName) {
              object3D.oldMaterial = this.app.assetLibrary.getMaterial(
                options.materialName,
                alt ? options.color2 : options.color,
              );
              if (object3D.wrapT) {
                if (object3D.oldMaterial.roughnessMap) {
                  object3D.oldMaterial.roughnessMap.wrapT = object3D.wrapT;
                  object3D.oldMaterial.roughnessMap.wrapS = object3D.wrapS;
                  object3D.oldMaterial.roughnessMap.repeat = object3D.repeat;
                }
                if (object3D.oldMaterial.normalMap) {
                  object3D.oldMaterial.normalMap.wrapT = object3D.wrapT;
                  object3D.oldMaterial.normalMap.wrapS = object3D.wrapS;
                  object3D.oldMaterial.normalMap.repeat = object3D.repeat;
                }
              }
            }
          } else {
            if (options.materialName) {
              object3D.material = this.app.assetLibrary.getMaterial(
                options.materialName,
                alt ? options.color2 : options.color,
              );
              if (object3D.wrapT) {
                if (object3D.material.roughnessMap) {
                  object3D.material.roughnessMap.wrapT = object3D.wrapT;
                  object3D.material.roughnessMap.wrapS = object3D.wrapS;
                  object3D.material.roughnessMap.repeat = object3D.repeat;
                }
                if (object3D.material.normalMap) {
                  object3D.material.normalMap.wrapT = object3D.wrapT;
                  object3D.material.normalMap.wrapS = object3D.wrapS;
                  object3D.material.normalMap.repeat = object3D.repeat;
                }
              }
            }
          }
        }
      }
    });

    this.app.stage.render();
    // Also re-render sidebar cameras (especially perspective) when paint changes
    this.app.stage.renderOrthographicCameras();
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
  }
}
export default MaterialControls;
