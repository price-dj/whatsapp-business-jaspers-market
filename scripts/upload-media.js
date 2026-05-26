#!/usr/bin/env node
"use strict";

require("dotenv").config({ path: require("path").join(__dirname, "../.env") });

const fs = require("fs");
const path = require("path");
const https = require("https");

const ACCESS_TOKEN = process.env.ACCESS_TOKEN;
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;

if (!ACCESS_TOKEN) {
  console.error("Missing ACCESS_TOKEN in .env");
  process.exit(1);
}
if (!PHONE_NUMBER_ID) {
  console.error("Missing PHONE_NUMBER_ID in .env — add PHONE_NUMBER_ID=1063579303513965 (or your actual phone number ID)");
  process.exit(1);
}

const IMAGES = {
  GROCERIES_IMAGE_MEDIA_ID: path.join(__dirname, "../assets/images/groceries.jpg"),
  SALAD_BOWL_IMAGE_MEDIA_ID: path.join(__dirname, "../assets/images/saladbowl.jpg"),
  SHEET_PAN_DINNER_IMAGE_MEDIA_ID: path.join(__dirname, "../assets/images/sheetpandinner.jpg"),
  STRAWBERRIES_IMAGE_MEDIA_ID: path.join(__dirname, "../assets/images/strawberries.jpg"),
};

function uploadMedia(filePath) {
  return new Promise((resolve, reject) => {
    const fileContent = fs.readFileSync(filePath);
    const fileName = path.basename(filePath);
    const boundary = `----FormBoundary${Date.now()}`;

    const headerParts = [
      `--${boundary}`,
      `Content-Disposition: form-data; name="messaging_product"`,
      "",
      "whatsapp",
      `--${boundary}`,
      `Content-Disposition: form-data; name="type"`,
      "",
      "image/jpeg",
      `--${boundary}`,
      `Content-Disposition: form-data; name="file"; filename="${fileName}"`,
      `Content-Type: image/jpeg`,
      "",
      "",
    ].join("\r\n");

    const footer = `\r\n--${boundary}--\r\n`;

    const body = Buffer.concat([
      Buffer.from(headerParts),
      fileContent,
      Buffer.from(footer),
    ]);

    const options = {
      hostname: "graph.facebook.com",
      path: `/v23.0/${PHONE_NUMBER_ID}/media?access_token=${ACCESS_TOKEN}`,
      method: "POST",
      headers: {
        "Content-Type": `multipart/form-data; boundary=${boundary}`,
        "Content-Length": body.length,
      },
    };

    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          const result = JSON.parse(data);
          if (result.id) {
            resolve(result.id);
          } else {
            reject(new Error(`Upload failed: ${JSON.stringify(result)}`));
          }
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

async function main() {
  console.log("Uploading images to WhatsApp Media API...\n");
  const results = {};

  for (const [constName, filePath] of Object.entries(IMAGES)) {
    process.stdout.write(`Uploading ${path.basename(filePath)}... `);
    try {
      const id = await uploadMedia(filePath);
      results[constName] = id;
      console.log(`✓ ${id}`);
    } catch (err) {
      console.error(`✗ ${err.message}`);
      process.exit(1);
    }
  }

  console.log("\n--- Add these to your .env file ---");
  for (const [name, id] of Object.entries(results)) {
    console.log(`${name}=${id}`);
  }
}

main();