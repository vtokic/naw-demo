import * as THREE from "three";
import { inputGroup } from "../enum";

class Marker {
  /**
   *
   * @param {*} name
   * @param {*} position3D
   */
  constructor(DOMid, position3D, app, garbageCollector, groupId) {
    this.app = app;
    this.garbageCollector = garbageCollector;
    this.stage = app.stage;
    this.DOMid = DOMid;
    this.DOMElements = document.querySelectorAll(`[data-cfg-marker="${this.DOMid}"]`);
    this.DOMElement = document.querySelector(
      `[data-cfg-marker="${this.DOMid}"][data-cfg-projected-marker]`
    );
    this.position3D = position3D;
    this.bind();

    this.DOMElements.forEach((DOMElement) => {
      garbageCollector.addListener({
        target: DOMElement,
        event: "click",
        listener: (e) => {
          e.preventDefault();
          app.activeMarker = this;
          if (!this.suppressed) {
            app.controls.focus(groupId);
          }
          app.materialControls.restoreMaterial();
          app.materialControls.silouette(app, groupId);
          document.querySelectorAll(`[data-cfg-marker]`).forEach((DOMElement) => {
            DOMElement.classList.remove("active");
          });
          this.DOMElements.forEach((DOMElement) => {
            DOMElement.classList.add("active");
          });
          document
            .querySelectorAll(`[data-cfg-marker][data-cfg-projected-marker]`)
            .forEach((DOMElement) => {
              DOMElement.classList.add("hidden");
            });
          document.querySelectorAll(`[data-cfg-input-group]`).forEach((DOMElement) => {
            DOMElement.classList.remove("active");
          });
          document
            .querySelectorAll(`[data-cfg-input-group="${this.DOMid}"]`)
            .forEach((DOMElement) => {
              DOMElement.classList.add("active");
            });
        },
      });

      garbageCollector.addListener({
        target: DOMElement,
        event: ["mouseover", "focus"],
        listener: () => {
          document.querySelectorAll(`[data-cfg-marker]`).forEach((DOMElement) => {
            DOMElement.classList.remove("focus");
          });
          this.DOMElements.forEach((DOMElement) => {
            DOMElement.classList.add("focus");
          });
          if (app.controls.target !== inputGroup.ALL) {
            /*
            app.controls.tempFocus(inputGroup.ALL);
            document
              .querySelectorAll(`[data-cfg-marker][data-cfg-projected-marker]`)
              .forEach((DOMElement) => {
                DOMElement.classList.remove("hidden");
              });
            app.materialControls.restoreMaterial();
            */
          }
        },
      });
      garbageCollector.addListener({
        target: DOMElement,
        event: "mouseout",
        listener: () => {
          document.querySelectorAll(`[data-cfg-marker]`).forEach((DOMElement) => {
            DOMElement.classList.remove("focus");
          });
          if (app.controls.target !== inputGroup.ALL) {
            app.controls.delay = setTimeout(() => {
              app.controls.restoreFocus();
              document
                .querySelectorAll(`[data-cfg-marker][data-cfg-projected-marker]`)
                .forEach((DOMElement) => {
                  DOMElement.classList.add("hidden");
                });
              app.materialControls.restoreMaterial();
              app.materialControls.silouette(app, app.controls.target);
            }, 600);
          }
        },
      });
    });
  }

  setPosition(position3D) {
    this.position3D = position3D;
  }

  bind() {
    this.garbageCollector.addListener({
      target: this.stage,
      event: "move",
      listener: () => {
        if (this.DOMElement) {
          const screenPosition = new THREE.Vector2();
          const position3D = this.position3D.clone();
          const domContainer = this.stage.container;
          const width = domContainer.offsetWidth;
          const height = domContainer.offsetHeight;
          const pixelRatio = window.devicePixelRatio;
          const camera = this.stage.camera;
          camera.updateMatrixWorld();
          position3D.project(camera);
          position3D.z = this.position3D.distanceToSquared(camera.position);

          const frustum = new THREE.Frustum();
          frustum.setFromProjectionMatrix(
            new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
          );

          screenPosition.x = Math.round((0.5 + position3D.x / 2) * (width / pixelRatio));
          screenPosition.y = Math.round((0.5 - position3D.y / 2) * (height / pixelRatio));
          this.DOMElement.style.top = `${screenPosition.y}px`;
          this.DOMElement.style.left = `${screenPosition.x}px`;
          if (frustum.containsPoint(this.position3D) && this.app.state === "measurements") {
            this.DOMElement.style.display = "";
            this.DOMElement.style.zIndex = `-${Math.round(position3D.z / 1000 + 10000)}`;
          } else {
            this.DOMElement.style.display = "none";
          }
        }
      },
    });
  }

  update() {}
}
export default Marker;
