// ===== CONFIG =====
const CONFIG = {
  OPENWEATHER_KEY: "YOUR_OPENWEATHER_KEY",
  AGMARKNET_KEY: "YOUR_AGMARKNET_KEY",
  HUGGINGFACE_TOKEN: "YOUR_HUGGINGFACE_TOKEN",
  HF_MODEL: "nateraw/plant-disease-classification",
};

// ===== PRELOADED DATA =====
const PRELOADED_PRICES = [
  { state: "Punjab", crop: "Wheat", price: 27 },
  { state: "Maharashtra", crop: "Cotton", price: 52 },
  { state: "Kerala", crop: "Rubber", price: 100 },
  { state: "Gujarat", crop: "Groundnut", price: 40 },
  { state: "Tamil Nadu", crop: "Sugarcane", price: 3.2 },
  { state: "Uttar Pradesh", crop: "Rice", price: 28 },
];
const OFFLINE_WEATHER = {
  delhi: { temp: 30, desc: "Clear skies", humidity: 45 },
  mumbai: { temp: 32, desc: "Humid", humidity: 80 },
  chennai: { temp: 34, desc: "Hot", humidity: 70 },
};

// ===== POPULATE STATES FOR MARKET PRICE =====
const indianStates = [
  "Punjab", "Haryana", "Uttar Pradesh", "Rajasthan", "Gujarat",
  "Maharashtra", "Madhya Pradesh", "Karnataka", "Tamil Nadu",
  "Kerala", "Telangana", "Andhra Pradesh", "Bihar", "West Bengal",
  "Odisha", "Assam", "Chhattisgarh", "Jharkhand", "Delhi"
];

const stateSelect = document.getElementById("stateSelect");

indianStates.forEach((s) => {
  const opt = document.createElement("option");
  opt.value = s;
  opt.textContent = s;
  stateSelect.appendChild(opt);
});


// ===== HELPER =====
function speak(text) {
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "en-IN";
  speechSynthesis.speak(utter);
}

// ===== CROP ADVICE (USING BACKEND) =====
document.getElementById("cropForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const soilType = document.getElementById("soilType").value.toLowerCase();

  // CALL BACKEND API
  fetch("http://localhost:5000/api/crop-advice", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ soilType }),   // sending user input to backend
  })
    .then((res) => res.json())
    .then((data) => {
      const crops = data.recommended;

      // show result on UI
      document.getElementById("cropResult").innerHTML =
        `<b>Recommended Crops:</b> ${crops}`;

      // Voice output
      speak(`Recommended crops are ${crops}`);
    })
    .catch(() => {
      document.getElementById("cropResult").innerHTML =
        "Error fetching crop advice from backend.";
      speak("Error fetching crop advice.");
    });
});


// ===== SOIL HEALTH (USING BACKEND) =====
document.getElementById("soilForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const ph = parseFloat(document.getElementById("phLevel").value);

  fetch("http://localhost:5000/api/soil-health", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ph }),
  })
    .then((res) => res.json())
    .then((data) => {
      document.getElementById("soilResult").textContent = data.message;
      speak(data.message);
    })
    .catch(() => {
      document.getElementById("soilResult").textContent = "Error fetching soil data.";
      speak("Error fetching soil data.");
    });
});


// ===== WEATHER (USING BACKEND) =====
document.getElementById("getWeatherBtn").addEventListener("click", getWeather);

async function getWeather() {
  const city = document.getElementById("cityInput").value.trim().toLowerCase();

  fetch(`http://localhost:5000/api/weather/${city}`)
    .then((res) => res.json())
    .then((data) => {
      if (data.error) {
        document.getElementById("weatherData").innerHTML = "No data available.";
        speak("No data available");
        return;
      }

      document.getElementById("weatherData").innerHTML =
        `${city}: ${data.temp}°C, ${data.description}`;
      speak(`Weather in ${city} is ${data.temp} degrees`);
    })
    .catch(() => {
      document.getElementById("weatherData").innerHTML = "Weather API error";
      speak("Weather API error");
    });
}


// ===== MARKET PRICES (USING BACKEND) =====
document.getElementById("fetchPrices").addEventListener("click", () => {
  const state = stateSelect.value;

  fetch(`http://localhost:5000/api/market/${state}`)
    .then((res) => res.json())
    .then((data) => {
      const tbody = document.querySelector("#priceTable tbody");
      tbody.innerHTML = "";

      data.forEach((r) => {
        tbody.innerHTML +=
          `<tr><td>${r.commodity}</td><td>${r.price}</td><td>${r.state}</td></tr>`;
      });

      speak(`Showing prices for ${state}`);
    })
    .catch(() => {
      document.querySelector("#priceTable tbody").innerHTML =
        "<tr><td colspan='3'>Error loading prices</td></tr>";
      speak("Error fetching market prices.");
    });
});


// ===== PEST DETECTION (ROBOFLOW BACKEND) =====
document.getElementById("analyzeBtn").addEventListener("click", analyzePest);

async function analyzePest() {
  const img = document.getElementById("pestImage").files[0];

  if (!img) {
    speak("Upload an image first.");
    return;
  }

  const formData = new FormData();
  formData.append("file", img);

  fetch("http://localhost:5000/api/pest-detection", {
    method: "POST",
    body: formData,
  })
    .then((res) => res.json())
    .then((result) => {
      console.log("Roboflow Pest Detection Response:", result);

      if (result.error) {
        document.getElementById("pestResult").innerHTML =
          "Error analyzing image.";
        speak("Error analyzing image.");
        return;
      }

      const pred = result.predictions?.[0];

      if (pred) {
        document.getElementById("pestResult").innerHTML =
          `🌿 ${pred.class} (${(pred.confidence * 100).toFixed(2)}% confidence)`;
        speak(`Detected ${pred.class}`);
      } else {
        document.getElementById("pestResult").innerHTML =
          "No disease detected.";
        speak("No disease detected.");
      }
    })
    .catch((err) => {
      console.error(err);
      document.getElementById("pestResult").innerHTML =
        "Error analyzing image.";
      speak("Error analyzing image.");
    });
}


// ===== VOICE =====
const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;
const sr = new SpeechRecognition();
sr.lang = "en-IN";
document.getElementById("voiceBtn").addEventListener("click", () => {
  sr.start();
  speak("Listening...");
});
sr.onresult = (e) => {
  const cmd = e.results[0][0].transcript.toLowerCase();
  if (cmd.includes("weather")) getWeather();
  else if (cmd.includes("price")) document.getElementById("fetchPrices").click();
  else speak("Command not recognized.");
};


