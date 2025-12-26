
const API_KEY = "6dfece27ee79becc94237671ae4a357e";

const el = {
    cityInput: document.getElementById('cityInput'),
    searchBtn: document.getElementById('searchBtn'),
    locationBtn: document.getElementById('locationBtn'),
    currentDisplay: document.getElementById('currentWeatherDisplay'),
    forecastSection: document.getElementById('forecastSection'),
    forecastCards: document.getElementById('forecastCards')
};

const convertTemp = (kelvin) => (kelvin - 273.15).toFixed(1);

const formatTime = (unix) => {
    const d = new Date(unix * 1000);
    const h = String(d.getHours()).padStart(2, '0');
    const m = String(d.getMinutes()).padStart(2, '0');
    return `${h}:${m}`;
};

const formatDate = (str) => {
    const d = new Date(str);
    return d.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
    });
};

const buildMainWeather = (city, weather, cityInfo) => {
    return `
                <div class="row">
                    <div class="col-md-7">
                        <h2 class="city-name">${city}</h2>
                        <p class="weather-date">${formatDate(weather.dt_txt)}</p>
                        
                        <div class="weather-stat">
                            <div class="stat-label">Temperature</div>
                            <div class="stat-value">${convertTemp(weather.main.temp)}°C</div>
                        </div>
                        <div class="weather-stat">
                            <div class="stat-label">Feels Like</div>
                            <div class="stat-value">${convertTemp(weather.main.feels_like)}°C</div>
                        </div>
                        <div class="weather-stat">
                            <div class="stat-label">Wind Speed</div>
                            <div class="stat-value">${weather.wind.speed} m/s</div>
                        </div>
                        <div class="weather-stat">
                            <div class="stat-label">Humidity</div>
                            <div class="stat-value">${weather.main.humidity}%</div>
                        </div>
                        <div class="weather-stat">
                            <div class="stat-label">Sunrise / Sunset</div>
                            <div class="stat-value">${formatTime(cityInfo.sunrise)} / ${formatTime(cityInfo.sunset)}</div>
                        </div>
                    </div>
                    <div class="col-md-5 text-center d-flex flex-column justify-content-center">
                        <img src="https://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png" 
                             alt="Weather" class="weather-icon-main mx-auto">
                        <p class="weather-description">${weather.weather[0].description}</p>
                    </div>
                </div>
            `;
};

const buildForecastCard = (weather) => {
    return `
                <div class="col-6 col-md-4 col-lg">
                    <div class="forecast-card">
                        <div class="forecast-date">${formatDate(weather.dt_txt)}</div>
                        <img src="https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png" 
                             alt="Weather" class="forecast-icon">
                        <div class="forecast-temp">${convertTemp(weather.main.temp)}°C</div>
                        <div class="forecast-details text-capitalize">${weather.weather[0].description}</div>
                        <div class="forecast-details">Feels: ${convertTemp(weather.main.feels_like)}°C</div>
                        <div class="forecast-details">Wind: ${weather.wind.speed} m/s</div>
                        <div class="forecast-details">Humidity: ${weather.main.humidity}%</div>
                    </div>
                </div>
            `;
};

const loadWeatherData = async (city, lat, lon) => {
    try {
        const res = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}`
        );
        const data = await res.json();

        const days = [];
        const forecast = data.list.filter(item => {
            const day = new Date(item.dt_txt).getDate();
            if (!days.includes(day)) {
                days.push(day);
                return true;
            }
            return false;
        });

        el.currentDisplay.innerHTML = buildMainWeather(city, forecast[0], data.city);
        el.forecastCards.innerHTML = forecast.slice(1, 6).map(buildForecastCard).join('');
        el.forecastSection.style.display = 'block';
        el.cityInput.value = '';

    } catch (err) {
        alert('Failed to fetch weather data');
        console.error(err);
    }
};

el.searchBtn.addEventListener('click', async () => {
    const city = el.cityInput.value.trim();
    if (!city) return alert('Please enter a city name');

    try {
        const res = await fetch(
            `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${API_KEY}`
        );
        const data = await res.json();

        if (!data.length) return alert(`City "${city}" not found`);

        loadWeatherData(data[0].name, data[0].lat, data[0].lon);
    } catch (err) {
        alert('Failed to search city');
        console.error(err);
    }
});

el.locationBtn.addEventListener('click', () => {
    if (!navigator.geolocation) return alert('Geolocation not supported');

    navigator.geolocation.getCurrentPosition(
        async (pos) => {
            const { latitude, longitude } = pos.coords;

            try {
                const res = await fetch(
                    `https://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=${API_KEY}`
                );
                const data = await res.json();
                loadWeatherData(data[0].name, latitude, longitude);
            } catch (err) {
                alert('Failed to get location data');
                console.error(err);
            }
        },
        (err) => {
            alert(err.code === 1 ? 'Location permission denied' : 'Failed to get location');
        }
    );
});

el.cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') el.searchBtn.click();
});