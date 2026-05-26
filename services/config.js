/**
 * Copyright 2021-present, Facebook, Inc. All rights reserved.
 *
 * This source code is licensed under the BSD-style license found in the
 * LICENSE file in the root directory of this source tree.
 */

"use strict";

// Use dotenv to read .env vars into Node
require("dotenv").config();

// Required environment variables
const ENV_VARS = [
  "ACCESS_TOKEN",
  "APP_SECRET",
  "VERIFY_TOKEN",
  "REDIS_HOST",
  "REDIS_PORT"
];

module.exports = Object.freeze({
  // Application information
  appSecret: process.env.APP_SECRET,
  accessToken: process.env.ACCESS_TOKEN,
  verifyToken: process.env.VERIFY_TOKEN,

  // WhatsApp Media IDs (populated by running scripts/upload-media.js)
  groceriesImageMediaId: process.env.GROCERIES_IMAGE_MEDIA_ID,
  saladBowlImageMediaId: process.env.SALAD_BOWL_IMAGE_MEDIA_ID,
  sheetPanDinnerImageMediaId: process.env.SHEET_PAN_DINNER_IMAGE_MEDIA_ID,
  strawberriesImageMediaId: process.env.STRAWBERRIES_IMAGE_MEDIA_ID,

  // Server configuration
  port: process.env.PORT || 8080,
  redisHost: process.env.REDIS_HOST || "localhost",
  redisPort: process.env.REDIS_PORT || 6379,

  checkEnvVariables: function () {
    ENV_VARS.forEach(function (key) {
      if (!process.env[key]) {
        console.warn("WARNING: Missing the environment variable " + key);
      }
    });
  }
});
