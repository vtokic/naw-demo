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

window.notaWCnf = new Configurator();

/*
window.notaWCnf.build(InputParameters);

window.notaWCnf.push("rearSeatWidth", 11);
*/
