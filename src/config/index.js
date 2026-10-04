/**
 * 設定モジュールのエントリーポイント
 */

const constants = require("./constants");
const features = require("./features");
const { validateEnv, REQUIRED_VARS, OPTIONAL_VARS } = require("./env");

module.exports = {
  ...constants,
  ...features,
  validateEnv,
  REQUIRED_VARS,
  OPTIONAL_VARS,
};
