// =========================
// LOAD ENV VARIABLES
// =========================
require("dotenv").config();

const express = require("express");
const axios = require("axios");
const cors = require("cors");
const multer = require("multer");
const upload = multer();

const app = express();
app.use(cors());
app.use(express.json());

// =========================
// LOAD KEYS FROM .env
// =========================
const OPENWEATHER_KEY = process.env.OPENWEATHER_KEY;
const AGMARKNET_KEY = process.env.AGMARKNET_KEY;
const HUGGINGFACE_TOKEN = process.env.HUGGINGFACE_TOKEN;
const HF_MODEL = process.env.HF_MODEL || "nateraw/plant-disease-classification";

// =========================
// CROP ADVICE API
// =========================
app.post("/api/crop-advice", (req, res) => {
  const { soilType } = req.body;

  let crops = "Wheat, Rice";

  if (soilType.includes("sandy")) crops = "Groundnut, Cotton";
  else if (soilType.includes("clay")) crops = "Paddy, Sugarcane";
  else if (soilType.includes("loam")) crops = "Wheat, Maize, Pulses";

  res.json({ recommended: crops });
});

// =========================
// SOIL HEALTH API
// =========================
app.post("/api/soil-health", (req, res) => {
  const { ph } = req.body;

  let msg = "Soil is balanced.";
  if (ph < 6) msg = "Soil is acidic. Add lime.";
  else if (ph > 8) msg = "Soil is alkaline. Add compost.";

  res.json({ message: msg });
});

// =========================
// WEATHER API
// =========================
app.get("/api/weather/:city", async (req, res) => {
  try {
    const city = req.params.city;

    if (!OPENWEATHER_KEY) {
      return res.json({ error: "Missing OPENWEATHER_KEY in .env" });
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${OPENWEATHER_KEY}&units=metric`;
    const response = await axios.get(url);
    const data = response.data;

    res.json({
      temp: data.main.temp,
      description: data.weather[0].description,
      humidity: data.main.humidity,
    });
  } catch (err) {
    console.log("Weather API Error:", err.response?.data || err.message);
    res.json({ error: "Weather API failed" });
  }
});

// =========================
// MARKET PRICE API 
// =========================
app.get("/api/market/:state", async (req, res) => {
  try {
    const state = req.params.state;

    const RESOURCE = process.env.AGMARKNET_RESOURCE;
    const API_KEY = process.env.AGMARKNET_KEY;

    if (!RESOURCE || !API_KEY) {
      return res.json({ error: "Missing AGMARKNET_RESOURCE or AGMARKNET_KEY in .env" });
    }

    const url =
      `https://api.data.gov.in/resource/${RESOURCE}?api-key=${API_KEY}&format=json&filters[state]=${state}`;

    const response = await axios.get(url);

    const records = response.data.records || [];

    const prices = records.map((r) => ({
      commodity: r.commodity,
      price: r.modal_price,
      market: r.market,
      state: r.state,
    }));

    res.json(prices);

  } catch (err) {
    console.log("Market API Error:", err.response?.data || err.message);
    res.json({ error: "Market API failed" });
  }
});

// =========================
// PEST DETECTION (ROBOFLOW INFERENCE API)
// =========================
app.post("/api/pest-detection", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.json({ error: "No image uploaded" });

    const imageBase64 = req.file.buffer.toString("base64");

    const url = `https://detect.roboflow.com/${process.env.ROBOFLOW_MODEL}?api_key=${process.env.ROBOFLOW_KEY}`;

    const response = await axios({
      method: "POST",
      url: url,
      data: imageBase64,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      }
    });

    res.json(response.data);

  } catch (err) {
    console.log("Roboflow Error:", err.response?.data || err.message);
    res.json({ error: "Pest detection failed" });
  }
});



// =========================
// START SERVER
// =========================
app.listen(5000, () => {
  console.log("🚀 Backend running at http://localhost:5000");
});
