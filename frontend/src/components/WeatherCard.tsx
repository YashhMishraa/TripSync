import { useEffect, useState } from "react";

import {
  MapPin,
  ThermometerSun,
  CloudRain,
  CloudSun,
  Sun,
  Cloud,
  CloudSnow,
  Droplets,
  Wind,
  Umbrella,
} from "lucide-react";

import Card from "./ui/Card";
import { fetchTrips } from "../services/trip.service";

interface WeatherData {
  location: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  maxTemperature: number;
  minTemperature: number;
  rainProbability: number;
  forecast: {
    date: string;
    temperature: number;
    weatherCode: number;
  }[];
}

function getWeatherCondition(code: number): string {
  if (code === 0) return "Clear Sky";
  if (code === 1) return "Mainly Clear";
  if (code === 2) return "Partly Cloudy";
  if (code === 3) return "Overcast";

  if ([45, 48].includes(code)) return "Fog";

  if ([51, 53, 55, 56, 57].includes(code)) {
    return "Drizzle";
  }

  if ([61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99].includes(code)) {
    return "Rain";
  }

  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return "Snow";
  }

  return "Cloudy";
}

function WeatherIcon({
  code,
  size = 21,
}: {
  code: number;
  size?: number;
}) {
  if (code === 0) {
    return <Sun size={size} className="text-orange-500" />;
  }

  if ([1, 2].includes(code)) {
    return <CloudSun size={size} className="text-sky-700" />;
  }

  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99].includes(code)) {
    return <CloudRain size={size} className="text-sky-700" />;
  }

  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return <CloudSnow size={size} className="text-sky-700" />;
  }

  return <Cloud size={size} className="text-sky-700" />;
}

function WeatherCard() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [noUpcomingTrip, setNoUpcomingTrip] = useState(false);

  useEffect(() => {
    let isActive = true;

    async function loadWeather() {
      try {
        setIsLoading(true);
        setLoadError("");

        // Fetch the logged-in user's trips
        const trips = await fetchTrips();

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Find the next dated, non-completed trip
        const upcomingTrips = trips
          .filter(
            (trip) =>
              trip.startDate !== null &&
              trip.status !== "COMPLETED" &&
              new Date(trip.startDate).getTime() >= today.getTime()
          )
          .sort(
            (a, b) =>
              new Date(a.startDate!).getTime() -
              new Date(b.startDate!).getTime()
          );

        const nextTrip = upcomingTrips[0];

        if (!nextTrip) {
          if (isActive) {
            setNoUpcomingTrip(true);
          }
          return;
        }

        setNoUpcomingTrip(false);

        // Find destination coordinates
        const geocodeUrl = new URL(
          "https://geocoding-api.open-meteo.com/v1/search"
        );

        geocodeUrl.searchParams.set(
          "name",
          `${nextTrip.destination}, ${nextTrip.country}`
        );
        geocodeUrl.searchParams.set("count", "5");
        geocodeUrl.searchParams.set("language", "en");

        const geocodeResponse = await fetch(geocodeUrl);

        if (!geocodeResponse.ok) {
          throw new Error("Unable to find destination location.");
        }

        const geocodeData = await geocodeResponse.json();

        const location = geocodeData.results?.find(
          (item: { country: string }) =>
            item.country.toLowerCase() === nextTrip.country.toLowerCase()
        ) ?? geocodeData.results?.[0];

        if (!location) {
          throw new Error("Destination location could not be found.");
        }

        // Fetch weather forecast
        const weatherUrl = new URL(
          "https://api.open-meteo.com/v1/forecast"
        );

        weatherUrl.searchParams.set("latitude", String(location.latitude));
        weatherUrl.searchParams.set("longitude", String(location.longitude));

        weatherUrl.searchParams.set(
          "current",
          "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m"
        );

        weatherUrl.searchParams.set(
          "daily",
          "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max"
        );

        weatherUrl.searchParams.set("forecast_days", "5");
        weatherUrl.searchParams.set("timezone", "auto");

        const weatherResponse = await fetch(weatherUrl);

        if (!weatherResponse.ok) {
          throw new Error("Unable to retrieve weather information.");
        }

        const data = await weatherResponse.json();

        const result: WeatherData = {
          location: `${location.name}, ${location.country}`,
          temperature: Math.round(data.current.temperature_2m),
          feelsLike: Math.round(data.current.apparent_temperature),
          humidity: data.current.relative_humidity_2m,
          windSpeed: Math.round(data.current.wind_speed_10m),
          weatherCode: data.current.weather_code,
          maxTemperature: Math.round(data.daily.temperature_2m_max[0]),
          minTemperature: Math.round(data.daily.temperature_2m_min[0]),
          rainProbability:
            data.daily.precipitation_probability_max?.[0] ?? 0,
          forecast: data.daily.time.map(
            (date: string, index: number) => ({
              date,
              temperature: Math.round(
                data.daily.temperature_2m_max[index]
              ),
              weatherCode: data.daily.weather_code[index],
            })
          ),
        };

        if (isActive) {
          setWeather(result);
        }
      } catch (error) {
        console.error("Weather loading error:", error);

        if (isActive) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Unable to load weather information."
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadWeather();

    return () => {
      isActive = false;
    };
  }, []);

  const getForecastDay = (date: string, index: number) => {
    if (index === 0) return "Today";

    return new Date(`${date}T12:00:00`).toLocaleDateString(
      "en-IN",
      { weekday: "short" }
    );
  };

  return (
    <Card
      variant="glass"
      padding="none"
      className="rounded-[26px] bg-[#EAEBD6] p-5 text-[#263638] shadow-lg"
    >

      {/* Header */}

      <div className="flex items-center justify-between">

        <div className="flex items-center gap-3">

          <div className="rounded-full bg-orange-400 p-2 text-white">
            <MapPin size={19} />
          </div>

          <div>
            <h2 className="text-sm font-bold tracking-wider">
              {weather?.location.toUpperCase() ?? "DESTINATION WEATHER"}
            </h2>

            <p className="mt-0.5 text-[10px] text-gray-500">
              Weather at your next destination
            </p>
          </div>

        </div>

        <span className="rounded-full bg-white/60 px-3 py-1 text-[10px] font-medium">
          {weather ? "Live Forecast" : "TripSync"}
        </span>

      </div>

      {/* Loading */}

      {isLoading && (
        <div className="py-12 text-center text-sm text-gray-500">
          Loading destination weather...
        </div>
      )}

      {/* Error */}

      {!isLoading && loadError && (
        <div className="py-10 text-center text-sm text-red-600" role="alert">
          {loadError}
        </div>
      )}

      {/* No Upcoming Trip */}

      {!isLoading && !loadError && noUpcomingTrip && (
        <div className="py-10 text-center">

          <Sun size={35} className="mx-auto text-orange-500" />

          <p className="mt-3 text-sm font-semibold">
            No upcoming trip found
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Plan a trip to see its destination weather here.
          </p>

        </div>
      )}

      {/* Weather Details */}

      {!isLoading && weather && !loadError && (

        <>

          {/* Main Weather */}

          <div className="mt-5 flex items-center justify-between">

            <div className="flex items-center gap-3">

              <WeatherIcon code={weather.weatherCode} size={55} />

              <div>
                <p className="text-4xl font-semibold tracking-tight">
                  {weather.temperature}°
                </p>

                <p className="mt-1 text-xs font-medium text-gray-600">
                  {getWeatherCondition(weather.weatherCode)}
                </p>
              </div>

            </div>

            <div className="text-right">

              <p className="text-xs text-gray-500">
                High / Low
              </p>

              <p className="mt-1 text-lg font-semibold">
                {weather.maxTemperature}° / {weather.minTemperature}°C
              </p>

              <p className="mt-1 text-[10px] text-gray-500">
                Feels like {weather.feelsLike}°C
              </p>

            </div>

          </div>

          {/* Weather Statistics */}

          <div className="mt-5 grid grid-cols-3 gap-2 border-t border-black/10 pt-4">

            <div className="flex items-center gap-2">
              <Droplets size={17} className="text-sky-700" />

              <div>
                <p className="text-[10px] text-gray-500">
                  Humidity
                </p>

                <p className="text-xs font-semibold">
                  {weather.humidity}%
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Wind size={17} className="text-sky-700" />

              <div>
                <p className="text-[10px] text-gray-500">
                  Wind
                </p>

                <p className="text-xs font-semibold">
                  {weather.windSpeed} km/h
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Umbrella size={17} className="text-sky-700" />

              <div>
                <p className="text-[10px] text-gray-500">
                  Rain
                </p>

                <p className="text-xs font-semibold">
                  {weather.rainProbability}%
                </p>
              </div>
            </div>

          </div>

          {/* Five-Day Forecast */}

          <div className="mt-5 border-t border-black/10 pt-4">

            <div className="mb-4 flex items-center justify-between">

              <h3 className="text-xs font-bold tracking-wide">
                5-DAY FORECAST
              </h3>

              <ThermometerSun
                size={17}
                className="text-orange-500"
              />

            </div>

            <div className="grid grid-cols-5 gap-1">

              {weather.forecast.map((item, index) => (

                <div
                  key={item.date}
                  className="flex flex-col items-center gap-2 rounded-xl px-1 py-3 transition hover:bg-white/70"
                >

                  <span className="text-[10px] font-medium text-gray-500">
                    {getForecastDay(item.date, index)}
                  </span>

                  <WeatherIcon code={item.weatherCode} />

                  <span className="text-sm font-semibold">
                    {item.temperature}°
                  </span>

                </div>

              ))}

            </div>

          </div>

        </>

      )}

      <div className="mt-3 flex justify-end">
        <a
          href="https://open-meteo.com/"
          target="_blank"
          rel="noreferrer"
          className="text-[9px] text-gray-500 underline"
        >
          Weather data by Open-Meteo
        </a>
      </div>

    </Card>
  );
}

export default WeatherCard;