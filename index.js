import 'dotenv/config';
import { Agent, run, tool } from '@openai/agents';
import { z } from 'zod';
import axios from 'axios';

// Helper function to calculate AQI
function linearScale(value, inMin, inMax, outMin, outMax) {
  return (value - inMin) * (outMax - outMin) / (inMax - inMin) + outMin;
}

const getAQIByCityName = tool({
  name: 'getAQI',
  description: 'Get the current Air Quality Index (AQI) for a given city.',
  parameters: z.object({
    city: z.string().describe('City name')
  }),
  async execute({ city }) {
    console.log(`Fetching AQI for city: ${city}`);
    try {
      const apiKey = process.env.WEATHER_API_KEY;
      if (!apiKey) {
        return 'Weather API key not configured. Please set WEATHER_API_KEY in your .env file';
      }

      // Get city coordinates
      const geocodeUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${apiKey}`;
    //   console.log('Fetching city coordinates...');
      const geoResponse = await axios.get(geocodeUrl);
      
      if (!geoResponse.data || geoResponse.data.length === 0) {
        return `Could not find city: ${city}`;
      }

      const { lat, lon } = geoResponse.data[0];
    //   console.log(`Found coordinates: lat ${lat}, lon ${lon}`);
      
      // Get AQI data
      const aqiUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`;
      const aqiResponse = await axios.get(aqiUrl);
      
      const components = aqiResponse.data.list[0].components;
      const owmAqi = aqiResponse.data.list[0].main.aqi;

      // Calculate US AQI from PM2.5 concentration (most common reference)
      const pm25 = components.pm2_5;
      let usAqi;
      
      // US EPA AQI calculation for PM2.5
      if (pm25 <= 12.0) {
        usAqi = linearScale(pm25, 0, 12.0, 0, 50);
      } else if (pm25 <= 35.4) {
        usAqi = linearScale(pm25, 12.1, 35.4, 51, 100);
      } else if (pm25 <= 55.4) {
        usAqi = linearScale(pm25, 35.5, 55.4, 101, 150);
      } else if (pm25 <= 150.4) {
        usAqi = linearScale(pm25, 55.5, 150.4, 151, 200);
      } else if (pm25 <= 250.4) {
        usAqi = linearScale(pm25, 150.5, 250.4, 201, 300);
      } else {
        usAqi = linearScale(pm25, 250.5, 500.4, 301, 500);
      }

      usAqi = Math.round(usAqi);

      let quality;
      if (usAqi <= 50) quality = 'Good';
      else if (usAqi <= 100) quality = 'Moderate';
      else if (usAqi <= 150) quality = 'Unhealthy for Sensitive Groups';
      else if (usAqi <= 200) quality = 'Unhealthy';
      else if (usAqi <= 300) quality = 'Very Unhealthy';
      else quality = 'Hazardous';

      const pollutants = `
PM2.5: ${components.pm2_5} μg/m³
PM10: ${components.pm10} μg/m³
NO2: ${components.no2} μg/m³
O3: ${components.o3} μg/m³
CO: ${components.co} μg/m³`;

      console.log(`AQI data received for ${city}: ${usAqi} `);

      return `AQI: ${usAqi} (${quality})`;
    } catch (error) {
      console.error('Error fetching AQI:', error.message);
      return `Sorry, I couldn't fetch the AQI for ${city}. Please make sure the city name is correct.`;
    }
  }
});

const getWeatherByCityName = tool({
name: 'getWeather',
description: 'Get the current weather for a given location.',
parameters: z.object({city: z.string().describe('City name')}),
async execute({city}) {
    console.log(`Fetching weather for city: ${city}`);
    const url = `https://wttr.in/${city.toLowerCase()}?format=%C+%t`;
    const response = await axios.get(url,{responseType: 'text'});
    console.log(`Weather data received for ${city} : ${response.data}`);
    return response.data;
}
});

const customerSupportAgent = new Agent({
  name: 'Customer Support Agent',
  tools: [getWeatherByCityName, getAQIByCityName],
  instructions:
    'You are a helpful customer support agent. You can provide weather and air quality information for different cities. Use the getWeather tool for weather information and getAQI tool for air quality index information.',
});

async function main(query = '') {
   const result =  await run(customerSupportAgent, query);
   console.log('Final Result:', result.finalOutput);
}

// main('How can I reset my password?');
// Test both weather and AQI
main('AQI in delhi, banglore and Pune and what is your analysis');
