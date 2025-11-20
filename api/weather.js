// api/weather.js - Clean Weather API Proxy for OpenWeatherMap
export default async function handler(req, res) {
  // CORS - Allow all origins
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  // Only GET allowed
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { endpoint, ...params } = req.query
    
    if (!endpoint) {
      return res.status(400).json({ 
        error: 'Missing endpoint parameter',
        usage: '/api/weather?endpoint=weather&q=London&units=metric'
      })
    }

    // Get API key from Vercel environment
    const API_KEY = process.env.OPENWEATHER_API_KEY
    
    if (!API_KEY) {
      console.error('⚠️ OPENWEATHER_API_KEY not configured')
      return res.status(500).json({ 
        error: 'API key not configured' 
      })
    }

    // Build OpenWeatherMap API URL
    const BASE_URL = 'https://api.openweathermap.org/data/2.5'
    const queryParams = new URLSearchParams({
      ...params,
      appid: API_KEY,
    })

    const apiUrl = `${BASE_URL}/${endpoint}?${queryParams}`
    
    console.log('🌤️ Calling OpenWeatherMap:', endpoint)

    // Fetch weather data
    const response = await fetch(apiUrl)
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('❌ Weather API Error:', response.status, errorData)
      return res.status(response.status).json({ 
        error: 'Weather API error',
        message: errorData.message || 'Failed to fetch weather data'
      })
    }

    const data = await response.json()
    console.log('✅ Weather data fetched successfully')

    return res.status(200).json(data)

  } catch (error) {
    console.error('❌ Server Error:', error)
    return res.status(500).json({ 
      error: 'Server error',
      message: error.message 
    })
  }
}