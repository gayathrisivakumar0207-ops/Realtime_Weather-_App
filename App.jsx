
import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, TextField,
  Button, Card, CardContent, Stack,
  CircularProgress
} from '@mui/material';

import SearchIcon from '@mui/icons-material/Search';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import AirIcon from '@mui/icons-material/Air';

function getWeather(code) {
  if (code === 0) return 'Clear Sky';
  if ([1, 2, 3].includes(code)) return 'Partly Cloudy';
  if ([45, 48].includes(code)) return 'Foggy';
  if ([51, 53, 55, 56, 57].includes(code)) return 'Drizzle';
  if ([61, 63, 65, 66, 67].includes(code)) return 'Rainy';
  if ([71, 73, 75, 77].includes(code)) return 'Snowy';
  if ([80, 81, 82].includes(code)) return 'Rain Showers';
  if ([85, 86].includes(code)) return 'Snow Showers';
  if ([95, 96, 99].includes(code)) return 'Thunderstorm';
  return 'Cloudy';
}

function App() {
  const [city, setCity] = useState('Chennai');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function searchWeather(cityName) {
    if (!cityName.trim()) {
      setError('Please enter a city name');
      return;
    }

    setLoading(true);
    setError('');
    setWeather(null);
    setForecast([]);

    try {
      // Find city coordinates
      const locationResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`
      );

      if (!locationResponse.ok) {
        throw new Error('Unable to search city');
      }

      const locationData = await locationResponse.json();

      if (!locationData.results || locationData.results.length === 0) {
        throw new Error('City not found. Try another city.');
      }

      const place = locationData.results[0];

      // Get weather using city coordinates
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`
      );

      if (!weatherResponse.ok) {
        throw new Error('Unable to get weather information');
      }

      const data = await weatherResponse.json();

      setWeather({
        city: place.name,
        country: place.country,
        temperature: data.current.temperature_2m,
        humidity: data.current.relative_humidity_2m,
        wind: data.current.wind_speed_10m,
        feelsLike: data.current.apparent_temperature,
        condition: getWeather(data.current.weather_code)
      });

      const days = data.daily.time.map((date, index) => ({
        date,
        condition: getWeather(data.daily.weather_code[index]),
        max: data.daily.temperature_2m_max[index],
        min: data.daily.temperature_2m_min[index]
      }));

      setForecast(days);

    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    searchWeather('Chennai');
  }, []);

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #dbeafe, #e0e7ff)',
      py: 5
    }}>
      <Container maxWidth="md">

        <Typography variant="h3" fontWeight="bold"
          textAlign="center" color="#1e3a8a">
          Weather App
        </Typography>

        <Typography textAlign="center" sx={{ mt: 1, mb: 4 }}>
          Live weather information around the world
        </Typography>

        <Stack direction="row" spacing={1} sx={{ mb: 4 }}>
          <TextField
            fullWidth
            label="Enter city name"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') searchWeather(city);
            }}
          />

          <Button
            variant="contained"
            startIcon={<SearchIcon />}
            onClick={() => searchWeather(city)}
          >
            Search
          </Button>
        </Stack>

        {loading && (
          <Box textAlign="center" sx={{ my: 5 }}>
            <CircularProgress />
            <Typography sx={{ mt: 2 }}>
              Getting weather information...
            </Typography>
          </Box>
        )}

        {error && (
          <Typography color="error" textAlign="center" sx={{ mb: 3 }}>
            {error}
          </Typography>
        )}

        {weather && !loading && (
          <>
            <Card sx={{ borderRadius: 4, mb: 3 }}>
              <CardContent sx={{ textAlign: 'center', py: 5 }}>
                <Typography variant="h5" fontWeight="bold">
                  {weather.city}, {weather.country}
                </Typography>

                <WbSunnyIcon sx={{
                  fontSize: 85,
                  color: '#f59e0b',
                  my: 2
                }} />

                <Typography variant="h2" fontWeight="bold">
                  {Math.round(weather.temperature)}°C
                </Typography>

                <Typography variant="h6">
                  {weather.condition}
                </Typography>

                <Typography color="text.secondary">
                  Feels like {Math.round(weather.feelsLike)}°C
                </Typography>
              </CardContent>
            </Card>

            <Box sx={{
              display: 'flex',
              gap: 2,
              flexWrap: 'wrap',
              mb: 4
            }}>
              <Card sx={{ flex: '1 1 180px', borderRadius: 3 }}>
                <CardContent sx={{ textAlign: 'center' }}>
                  <WaterDropIcon color="primary" fontSize="large" />
                  <Typography variant="h6">Humidity</Typography>
                  <Typography variant="h5" fontWeight="bold">
                    {weather.humidity}%
                  </Typography>
                </CardContent>
              </Card>

              <Card sx={{ flex: '1 1 180px', borderRadius: 3 }}>
                <CardContent sx={{ textAlign: 'center' }}>
                  <AirIcon color="primary" fontSize="large" />
                  <Typography variant="h6">Wind Speed</Typography>
                  <Typography variant="h5" fontWeight="bold">
                    {weather.wind} km/h
                  </Typography>
                </CardContent>
              </Card>
            </Box>

            <Typography variant="h5" fontWeight="bold" sx={{ mb: 2 }}>
              5-Day Weather Forecast
            </Typography>

            <Box sx={{
              display: 'flex',
              gap: 2,
              flexWrap: 'wrap'
            }}>
              {forecast.map((day) => (
                <Card key={day.date}
                  sx={{ flex: '1 1 130px', borderRadius: 3 }}>
                  <CardContent sx={{ textAlign: 'center' }}>
                    <Typography fontWeight="bold">
                      {new Date(day.date + 'T00:00:00')
                        .toLocaleDateString('en-US', {
                          weekday: 'short'
                        })}
                    </Typography>

                    <WbSunnyIcon sx={{
                      color: '#f59e0b',
                      fontSize: 35,
                      my: 1
                    }} />

                    <Typography variant="body2">
                      {day.condition}
                    </Typography>

                    <Typography fontWeight="bold" sx={{ mt: 1 }}>
                      {Math.round(day.max)}° / {Math.round(day.min)}°C
                    </Typography>
                  </CardContent>
                </Card>
              ))}
            </Box>
          </>
        )}

        <Typography textAlign="center" color="text.secondary"
          sx={{ mt: 4, fontSize: 12 }}>
          Weather data by Open-Meteo.com
        </Typography>

      </Container>
    </Box>
  );
}

export default App;
