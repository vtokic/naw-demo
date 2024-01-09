import("../typedef");
import { doDispose } from "../util";

class GarbageCollector {
  /**
   * Keep tract of all things that will require tracking to manually
   * release memory and GPU resources when rebuilding models.
   * Warning: this will keep references to everything put into it,
   * so if those objects are disposed of without taking care of this
   * the `GarbageCollector` will actually heep them alive.
   */
  constructor() {
    /**
     * Objects that implement a `dispose()` function.
     * @type {Set<Object>}
     */
    this.disposables = new Set();

    /**
     * @type {Set<THREE.Object3D>}
     */
    this.traversables = new Set();

    /**
     * @type {Set<EventRef>}
     */
    this.events = new Set();
  }

  /**
   * Keep track of three.js objects that inherit the `THREE.Object3D` class (such as scene).
   * These objects implement the `traverse()' method to run through all of it's subelements.
   *
   * @param {THREE.Object3D} object3D objects that inherit the `THREE.Object3D` class.
   * @returns {THREE.Object3D} passthrough
   */
  rememberObject3D(object3D) {
    this.traversables.add(object3D);
    return object3D;
  }

  /**
   * Not all disposable objects inherit `THREE.Object3D` class.
   * Here you can keep track of objects such as loaders and renderers,
   * that take up GPU resources but won't be disposed of by the
   * traverse -> dispose pattern.
   *
   * @param {Object} disposable any object that implements a `dispose()` function.
   * @returns {Object} passthrough
   */
  rememberDisposable(disposable) {
    this.disposables.add(disposable);
    return disposable;
  }

  /**
   * Bind event and keep track of event bindings.
   * @param {EventRef} eventRef object that references the event target, type and listener
   */
  addListener(eventRef) {
    const { target, event, listener } = eventRef;
    if (Array.isArray(target)) {
      for (let t in target) {
        if (Array.isArray(event)) {
          for (let i in event) {
            target[t]?.addEventListener(event[i], listener);
          }
        } else {
          target[t]?.addEventListener(event, listener);
        }
      }
    } else {
      if (Array.isArray(event)) {
        for (let i in event) {
          target?.addEventListener(event[i], listener);
        }
      } else {
        target?.addEventListener(event, listener);
      }
    }
    this.events.add(eventRef);
  }

  /**
   * Unbind all event listeners this `GarbageCollector` is keeping track of.
   */
  disposeEvents() {
    for (const eventRef of this.events) {
      const { target, event, listener } = eventRef;

      if (Array.isArray(target)) {
        for (let t in target) {
          if (Array.isArray(event)) {
            for (let i in event) {
              target[t]?.removeEventListener(event[i], listener);
            }
          } else {
            target[t]?.removeEventListener(event, listener);
          }
        }
      } else {
        if (Array.isArray(event)) {
          for (let i in event) {
            target?.removeEventListener(event[i], listener);
          }
        } else {
          target?.removeEventListener(event, listener);
        }
      }
      this.events.delete(eventRef);
    }
  }

  /**
   * Dispose of all tracked disposables.
   */
  disposeDisposable() {
    for (const disposable of this.disposables) {
      if (disposable.dispose) {
        // if it has itsown cleanup do that
        if (disposable?.forceContextLoss) disposable.forceContextLoss();
        disposable?.dispose();
      } else {
        // else, delete all elements in it
        for (let i in disposable) {
          delete disposable[i];
        }
      }
      this.disposables.delete(disposable);
    }
  }

  /**
   * Traverse and recursively dispose of all tracked objects.
   */
  disposeObject3D() {
    for (const object3D of this.traversables) {
      doDispose(object3D);
      this.traversables.delete(object3D);
    }
  }

  /**
   * dispose of everything this `GarbageCollector` is keeping track of
   */
  dispose() {
    this.disposeEvents();
    this.disposeObject3D();
    this.disposeDisposable();
  }
}

export default GarbageCollector;
