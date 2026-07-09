import axios from 'axios';

interface WeatherForecast {
  averageTemp: string;
  conditions: string;
  rainProbability: string;
  tips: string;
}

export const fetchWeatherForecast = async (
  destination: string,
  days: number
): Promise<WeatherForecast> => {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey || apiKey === 'mock_key' || apiKey === '') {
    // Return a mocked weather condition based on the destination name
    return mockWeatherByDestination(destination);
  }

  try {
    // OpenWeather Geocoding API to resolve coordinates
    const geoUrl = `http://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(
      destination
    )}&limit=1&appid=${apiKey}`;
    const geoResponse = await axios.get(geoUrl);

    if (geoResponse.data && geoResponse.data.length > 0) {
      const { lat, lon } = geoResponse.data[0];
      
      // Fetch 5-day / 3-hour forecast data
      const weatherUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
      const weatherResponse = await axios.get(weatherUrl);

      const list = weatherResponse.data.list;
      let totalTemp = 0;
      const conditionsMap: Record<string, number> = {};

      // Average the temperature and accumulate weather descriptions
      const count = Math.min(list.length, days * 8); // 8 intervals of 3 hours per day
      for (let i = 0; i < count; i++) {
        totalTemp += list[i].main.temp;
        const mainCond = list[i].weather[0].main;
        conditionsMap[mainCond] = (conditionsMap[mainCond] || 0) + 1;
      }

      const avgTempStr = `${Math.round(totalTemp / count)}°C`;
      
      // Find the most frequent condition
      let dominantCondition = 'Clear';
      let maxCount = 0;
      for (const [cond, cnt] of Object.entries(conditionsMap)) {
        if (cnt > maxCount) {
          dominantCondition = cond;
          maxCount = cnt;
        }
      }

      let rainProb = '10%';
      if (dominantCondition.toLowerCase().includes('rain')) {
        rainProb = '75%';
      } else if (dominantCondition.toLowerCase().includes('cloud')) {
        rainProb = '30%';
      }

      let tips = 'Wear comfortable light garments and use sunglasses.';
      if (dominantCondition.toLowerCase().includes('rain')) {
        tips = 'Carry an umbrella or rain poncho. Avoid outdoor hiking in the late afternoon.';
      } else if (totalTemp / count < 15) {
        tips = 'Wear warm layers, a cozy scarf, and insulated walking shoes.';
      }

      return {
        averageTemp: avgTempStr,
        conditions: dominantCondition,
        rainProbability: rainProb,
        tips,
      };
    }
    
    return mockWeatherByDestination(destination);
  } catch (error) {
    console.error('[Weather Service Error]:', (error as Error).message);
    return mockWeatherByDestination(destination);
  }
};

const mockWeatherByDestination = (destination: string): WeatherForecast => {
  const destLower = destination.toLowerCase();
  
  if (destLower.includes('goa') || destLower.includes('kerala') || destLower.includes('phuket') || destLower.includes('beach')) {
    return {
      averageTemp: '29°C / 84°F',
      conditions: 'Sunny with Coastal Breezes',
      rainProbability: '20%',
      tips: 'Sunscreen, polarized sunglasses, and breathable linen outfits are essential.'
    };
  }
  
  if (destLower.includes('manali') || destLower.includes('leh') || destLower.includes('ladakh') || destLower.includes('himalaya') || destLower.includes('switzerland')) {
    return {
      averageTemp: '12°C / 53°F',
      conditions: 'Chilly / Misty Mornings',
      rainProbability: '10%',
      tips: 'Pack thermal base-layers, fleece jackets, and windcheaters. Moisturizer is recommended.'
    };
  }

  if (destLower.includes('london') || destLower.includes('seattle') || destLower.includes('rainy')) {
    return {
      averageTemp: '16°C / 60°F',
      conditions: 'Overcast & Occasional Showers',
      rainProbability: '80%',
      tips: 'Always carry a compact umbrella or waterproof windbreaker. Ideal for museum hops.'
    };
  }

  // Default pleasant weather
  return {
    averageTemp: '24°C / 75°F',
    conditions: 'Mild & Sunny',
    rainProbability: '15%',
    tips: 'Perfect walking weather. Wear casual sneakers and carry light cardigans for the evenings.'
  };
};
