import "../scss/styles.scss";
import Configurator from "./modules/Configurator";
import { Tab } from "bootstrap"; // controls the sidebar tabs in the dev environment
import {
  backrestType,
  seatType,
  camberRiserClampType,
  handrimType,
  footrestType,
  frameType,
} from "./enum.js";
import InputParameters from "./modules/InputParameters.js";

window.notaWCnf = new Configurator({
  defaultInput: {
    rearSeatWidth: 11,
    seatTaper: 1.5,
    frontSeatWidth: 13.5,
    seatDepth: 14,
    seatType: seatType.HARD,

    frameType: frameType.SQUARE,
    rearSeatHeight: 16,
    frontSeatHeight: 18.5,
    frameDepthExtension: 1,
    frontAngle: 85,
    //frameTaper: 1.5,

    backrestType: backrestType.MEDIUM,
    backrestHeight: 16, // 14,
    backrestAngle: 90,

    seatToFootrest: 15.5,
    footrestAngle: 5,
    footrestWidth: 0,
    footrestType: footrestType.PLATE,
  },
});

/*
window.notaWCnf.build(InputParameters);

window.notaWCnf.push("rearSeatWidth", 11);
*/
