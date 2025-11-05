# Weather and Air Quality Assistant

This project demonstrates the use of OpenAI's Agent framework along with public weather APIs to create an interactive assistant that can provide weather and air quality information for any city.

## Features

- 🌤️ **Weather Information**: Get current weather conditions including temperature for any city
- 🌬️ **Air Quality Index**: Get detailed AQI information with:
  - US EPA AQI calculation (0-500 scale)
  - Individual pollutant measurements (PM2.5, PM10, NO2, O3, CO)
  - Air quality categorization (Good to Hazardous)
- 🤖 **AI-Powered Responses**: Uses OpenAI's Agent framework to provide natural language interactions

## Getting Started

### Prerequisites

- Node.js installed on your system
- PNPM package manager (`npm install -g pnpm`)
- OpenAI API key
- OpenWeatherMap API key

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd agent-openai
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Create a `.env` file in the root directory:
   ```env
   OPENAI_API_KEY=your_openai_api_key
   WEATHER_API_KEY=your_openweathermap_api_key
   ```

### Usage

Run the application:
```bash
node index.js
```

Example queries:
- "What is the weather in London?"
- "How is the air quality in Delhi?"
- "What's the weather and air quality in Tokyo?"

## Understanding the Code

### Project Structure

- `index.js`: Main application file containing:
  - Weather tool implementation
  - AQI tool implementation
  - OpenAI Agent configuration

### Key Components

#### Weather Tool
```javascript
const getWeatherByCityName = tool({
  name: 'getWeather',
  description: 'Get current weather for a location',
  // ... implementation
});
```
Uses the wttr.in API to fetch current weather conditions.

#### AQI Tool
```javascript
const getAQIByCityName = tool({
  name: 'getAQI',
  description: 'Get current AQI for a city',
  // ... implementation
});
```
Uses OpenWeatherMap API to fetch and calculate:
- US EPA AQI value
- Pollutant concentrations
- Air quality categories

### AQI Calculation

The project uses the US EPA standard for AQI calculation:

| AQI Range | Category | Health Implications |
|-----------|----------|-------------------|
| 0-50 | Good | Minimal impact |
| 51-100 | Moderate | Acceptable |
| 101-150 | Unhealthy for Sensitive Groups | Possible effects for sensitive people |
| 151-200 | Unhealthy | Everyone may experience effects |
| 201-300 | Very Unhealthy | Health warnings |
| 301-500 | Hazardous | Emergency conditions |

## Learning Points

1. **API Integration**
   - Working with multiple APIs (OpenAI, OpenWeatherMap, wttr.in)
   - Handling API responses and error cases

2. **Environmental Variables**
   - Secure storage of API keys
   - Using dotenv for configuration

3. **OpenAI Agents Framework**
   - Creating custom tools
   - Natural language processing
   - Structured response handling

4. **Air Quality Calculations**
   - Converting raw measurements to AQI
   - Understanding air quality standards
   - Linear scaling calculations

5. **JavaScript/Node.js Concepts**
   - Async/await operations
   - Error handling
   - API requests with axios
   - Environmental variables
   - JSON processing

## Contributing

Feel free to fork this project and expand upon it. Some ideas for enhancement:
- Add historical weather data
- Implement weather forecasting
- Add more detailed pollution analysis
- Create a web interface

## License

This project is open source and available under the MIT License.

## Acknowledgments

- OpenAI for the Agents framework
- OpenWeatherMap for weather and AQI data
- wttr.in for the weather service