/**
 * Unsanitized inputs in inches and degrees.
 * @typedef {Object} ImperialInputOptions
 *
 * @property {Number} rearSeatWidth `Number` rear seat width in inches.
 * @property {Boolean} seatTaper `Boolean` flag indicating whether the seat has back to front taper
 * @property {Number} frontSeatWidth `Number` front seat width in inches.
 * @property {Number} seatDepth `Number` length of the seat plate in inches.
 * @property {Number} frameDepthExtension `Number` length of the seat plate in inches.
 * @property {Number} rearSeatHeight `Number` distance from ground to rear edge of the seat in inches.
 * @property {Number} frontSeatHeight `Number` distance from ground to front edge of the seat in inches.
 * @property {Number} frontAngle `Number` angle between frame legs and ground in degrees.
 * @property {Number} seatToFootrest `Number` distance from te seat plane to the footrest tube in inches.
 * @property {Number} footrestAngle `Number` angle of the footrest plate around the footrest tube in degrees.
 * @property {Number} footrestWidth `Number` width of the footrest in inches.
 * @property {backrestType} backrestType `backrestType` height of the posts that carry the backrest in inches.
 * @property {Number} backrestHeight `Number` height at which the backrest is attached in inches.
 * @property {Number} backrestAngle `Number` tilt of the backrest in degrees.
 * @property {Number} centerOfGravity `Number` horizontal distance from back edge of the seat to the wheel axle in inches.
 * @property {Number} rearWheelSpacing `Number`distance between rear wheels in inches.
 * @property {Number} rearWheelCamber `Number` tilt of the wheels in degrees.
 * @property {Number} rearWheelDiameter `Number` wheel diameter in inches.
 */

/**
 * Data about an event binding so that it can be safely disposed of.
 * @typedef {Object} EventRef
 *
 * @property {Object} target `Object` that the listener is bound to.
 * @property {String} event `String` event type
 * @property {Function} listener `Function`
 */

/**
 * Config object for loadable assets.
 * @typedef {Object} assetConfig
 *
 * @property {String} name `String` name under which the asset will be available
 * @property {String} url `String` url of the asset
 * @property {assetType} type `asset` type of the asset, defines what loader to use
 * @property {Object} [options] `Object` options that the library will apply to the asset once it loads
 */
