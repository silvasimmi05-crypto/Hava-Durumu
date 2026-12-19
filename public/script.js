//elementler//
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const cityName = document.getElementById("cityName");
const currentDateEl = document.getElementById("currentDate");
const icon = document.getElementById("icon");

const temperature = document.getElementById("temperature");
const description = document.getElementById("description");

const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const pressure = document.getElementById("pressure");
const visibility = document.getElementById("visibility");

const feelsLike = document.getElementById("feelsLike");
const sunrise = document.getElementById("sunrise");
const sunset = document.getElementById("sunset");
const rainchance = document.getElementById("rainchance");

const pm25El = document.getElementById("pm25");
const pm10El = document.getElementById("pm10");
const uvIndexEl = document.getElementById("uvindex");
const aqiEl = document.getElementById("aqi");

window.addEventListener("load", () => {
    updateDate();
    getWeather("Diyarbakır");
});

searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (city !== "") {
        getWeather(city);
    }
});
cityInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        searchBtn.click();
    }
});

async function getWeather(city) {
    try {
        showLoading();

        const response = await fetch(`/weather?city=${encodeURIComponent(city)}`);
        if (!response.ok) {
            const errBody = await response.json().catch(() => ({}));
            throw new Error(errBody.error || "Şehir bulunamadı");
        }
        const data = await response.json();

        cityName.textContent = data.name;
        temperature.textContent = `${Math.round(data.main.temp)}°`;
        description.textContent = data.weather[0].description;
        humidity.textContent = `${data.main.humidity}%`;
        wind.textContent = `${data.wind.speed} m/s`;
        pressure.textContent = `${data.main.pressure} hPa`;
        visibility.textContent = `${(data.visibility / 1000).toFixed(1)} km`;
        feelsLike.textContent = `${Math.round(data.main.feels_like)}°`;
        rainchance.textContent = `${data.clouds ? data.clouds.all : 0}%`;

        icon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;

        updateSunTimes(data.sys.sunrise, data.sys.sunset);
        changeTheme(data.weather[0].main);
        createHourlyForecast(data.weather[0].icon, Math.round(data.main.temp));
        createWeeklyForecast(data.weather[0].icon, Math.round(data.main.temp), data.weather[0].description);

        if (data.coord) {
            getAirQuality(data.coord.lat, data.coord.lon);
        }

        hideLoading();
    } catch (error) {
        hideLoading();
        alert(error.message);
    }
}

async function getAirQuality(lat, lon) {
    try {
        const response = await fetch(`/air?lat=${lat}&lon=${lon}`);
        if (!response.ok) return;
        const data = await response.json();
        const point = data.list && data.list[0];
        if (!point) return;

        pm25El.textContent = Math.round(point.components.pm2_5);
        pm10El.textContent = Math.round(point.components.pm10);
        aqiEl.textContent = point.main.aqi;
        uvIndexEl.textContent = "--"; // UV index requires a separate paid endpoint
    } catch (error) {
        console.error("Hava kalitesi alınamadı:", error.message);
    }
}

function updateSunTimes(sunriseTime, sunsetTime) {
    const rise = new Date(sunriseTime * 1000);
    const set = new Date(sunsetTime * 1000);
    sunrise.textContent = rise.toLocaleTimeString("tr-TR", {
        hour: "2-digit",
        minute: "2-digit"
    });
    sunset.textContent = set.toLocaleTimeString("tr-TR", {
        hour: "2-digit",
        minute: "2-digit"
    });
}

function changeTheme(weather) {
    document.body.classList.remove("day", "night");
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 18) {
        document.body.classList.add("day");
    } else {
        document.body.classList.add("night");
    }
    startWeatherAnimation(weather);
}

function startWeatherAnimation(weather) {
    document
        .querySelectorAll(".rain,.snow,.cloud,.lightning,.sun-animation")
        .forEach(item => item.remove());

    switch (weather) {
        case "Rain":
        case "Drizzle":
            createRain();
            break;

        case "Snow":
            createSnow();
            break;

        case "Clouds":
            createClouds();
            break;

        case "Thunderstorm":
            createRain();
            createLightning();
            break;

        case "Clear":
            createSun();
            break;
    }
}

function createSun() {
    const sun = document.createElement("div");
    sun.className = "sun-animation";
    document.body.appendChild(sun);
}

function createRain() {
    for (let i = 0; i < 60; i++) {
        const rain = document.createElement("div");
        rain.className = "rain";
        rain.style.left = Math.random() * 100 + "vw";
        rain.style.animationDelay = Math.random() * 1 + "s";
        rain.style.opacity = Math.random();
        document.body.appendChild(rain);
    }
}

function createSnow() {
    for (let i = 0; i < 80; i++) {
        const snow = document.createElement("div");
        snow.className = "snow";
        snow.style.left = Math.random() * 100 + "vw";
        snow.style.animationDelay = Math.random() * 5 + "s";
        snow.style.opacity = Math.random();
        snow.style.width = (Math.random() * 8 + 4) + "px";
        snow.style.height = snow.style.width;
        document.body.appendChild(snow);
    }
}

function createClouds() {
    for (let i = 0; i < 8; i++) {
        const cloud = document.createElement("div");
        cloud.className = "cloud";
        cloud.style.left = (-200 - (i * 120)) + "px";
        cloud.style.animationDuration = (35 + Math.random() * 25) + "s";
        cloud.style.fontSize = (Math.random() * 60 + 60) + "px";
        cloud.style.top = (Math.random() * 220) + "px";
        document.body.appendChild(cloud);
    }
}

function createLightning() {
    const flash = document.createElement("div");
    flash.className = "lightning";
    document.body.appendChild(flash);
}

function updateDate() {
    const today = new Date();
    const options = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    };
    if (currentDateEl) {
        currentDateEl.textContent = today.toLocaleDateString("tr-TR", options);
    }
}

function createHourlyForecast(iconCode, baseTemp) {
    const hourly = document.getElementById("hourlyForecast");
    if (!hourly) return;
    hourly.innerHTML = "";
    const startHour = new Date().getHours();
    for (let i = 0; i < 8; i++) {
        const hour = (startHour + i) % 24;
        hourly.innerHTML += `
            <div class="hour-card">
                <h3>${hour}:00</h3>
                <img src="https://openweathermap.org/img/wn/${iconCode}@2x.png" alt="">
                <h1>${baseTemp + Math.round(Math.sin(i) * 2)}°</h1>
            </div>
        `;
    }
}

function createWeeklyForecast(iconCode, baseTemp, desc) {
    const weekly = document.getElementById("weeklyForecast");
    if (!weekly) return;
    weekly.innerHTML = "";
    const days = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
    days.forEach((day, index) => {
        weekly.innerHTML += `
            <div class="day-card">
                <h3>${day}</h3>
                <img src="https://openweathermap.org/img/wn/${iconCode}@2x.png" alt="">
                <h2>${baseTemp - index}°</h2>
                <p>${desc}</p>
            </div>
        `;
    });
}

function showLoading() {
    document.getElementById("loading").classList.remove("hidden");
}
function hideLoading() {
    document.getElementById("loading").classList.add("hidden");
}