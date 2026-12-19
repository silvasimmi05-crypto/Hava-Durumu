require("dotenv").config();

const express = require("express");
const cors = require("cors");
const axios = require("axios");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/weather", async (req, res) => {
    try {
        const city = req.query.city;
        if (!city) {
            return res.status(400).json({
                error: "Şehir adı gerekli."
            });
        }

        const apiKey = process.env.API_KEY;
        if (!apiKey) {
            return res.status(500).json({
                error: "API anahtarı bulunamadı."
            });
        }

        const url =
            `https://api.openweathermap.org/data/2.5/weather` +
            `?q=${encodeURIComponent(city)}` +
            `&appid=${apiKey}` +
            `&units=metric` +
            `&lang=tr`;

        const response = await axios.get(url);
        res.json(response.data);
    } catch (error) {
        console.error("Hava durumu API hatası:", error.message);
        if (error.response) {
            return res.status(error.response.status).json({
                error:
                    error.response.data.message ||
                    "Hava durumu alınamadı."
            });
        }

        res.status(500).json({
            error: "Sunucu hatası oluştu."
        });
    }
});

app.get("/air", async (req, res) => {
    try {
        const { lat, lon } = req.query;
        if (!lat || !lon) {
            return res.status(400).json({
                error: "lat ve lon gerekli."
            });
        }

        const apiKey = "08a22df5deab027f6782de32bd834552";
        if (!apiKey) {
            return res.status(500).json({
                error: "API anahtarı bulunamadı."
            });
        }

        const url =
            `https://api.openweathermap.org/data/2.5/air_pollution` +
            `?lat=${lat}&lon=${lon}&appid=${apiKey}`;

        const response = await axios.get(url);
        res.json(response.data);
    } catch (error) {
        console.error("Hava kalitesi API hatası:", error.message);
        if (error.response) {
            return res.status(error.response.status).json({
                error:
                    error.response.data.message ||
                    "Hava kalitesi alınamadı."
            });
        }

        res.status(500).json({
            error: "Sunucu hatası oluştu."
        });
    }
});

app.listen(PORT, () => {
    console.log("====================");
    console.log("Weather Server Başlatıldı");
    console.log(`http://localhost:${PORT}`);
    console.log("====================");
});