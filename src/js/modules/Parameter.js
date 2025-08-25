import {in2mm, mm2in, roundToIncrement} from "../util.js";

import("../typedef.js");

class Parameter {
  value; // metric

  /**
   * @todo document the `Parameter` class
   */
  constructor(app) {
    this.fromImperial = in2mm;
    this.toImperial = mm2in;
    this.unit = '"';
    this.inputType = "range";
    this.min = 0; // imperial
    this.max = 100; // imperial
    this.step = 1; // imperial
    this.dependents = [];
    this.dependencies = [];
  }

  /**
   * Imperial value of the parameter;
   * setting it will trigger constrain.
   *
   * @type {Number}
   */
  get imperial() {
    return this.toImperial(this.value);
  }

  set imperial(value) {
    this.set(this.fromImperial(value));
  }

  /**
   * set's the initial value without checking constraints
   * @param value
   */
  init(value) {
    this.value = this.fromImperial(value);
  }

  test(value) {
    const nextValue = this.constrain(this.fromImperial(value), "test");
    if (value !== this.toImperial(nextValue)) {
      return false;
    } else {
      return true;
    }
  }

  /**
   * Set metric value of the parameter
   * @param {Number} value metric value
   * @param {String} name origin of the change
   */
  set(value, name = false) {
    const oldValue = this.value;

    this.value = this.constrain(value, name);

    if (this.input) {
      this.input.set(this.imperial);
    }

    if (typeof oldValue !== "undefined" && this.value !== oldValue && this.dependents) {
      for (let i in this.dependents) {
        const dependent = this.inputParameters[this.dependents[i]];
        if (dependent.touch) {
          dependent.touch(this.name);
        }
      }
    }
  }

  valueOf() {
    return +this.value;
  }

  constrain(value, name) {
    const lowerBound = this.fromImperial(this.min);
    const upperBound = this.fromImperial(this.max);
    const increment = this.fromImperial(this.step);

    if (value < lowerBound) {
      value = lowerBound;
    } else if (value > upperBound) {
      value = upperBound;
    }

    value = roundToIncrement(value, increment, lowerBound);
    return value;
  }

  touch(name) {
    if (typeof this.value !== "undefined") {
      this.set(this.value, name);
    }
  }

  bind(input) {
    this.input = input;
  }
}

export default Parameter;
