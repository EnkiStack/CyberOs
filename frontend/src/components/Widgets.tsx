import { useEffect, useState, type FormEvent } from 'react'

type City = {
  name: string
  latitude: number
  longitude: number
}

type WeatherData = {
  temperature: number
  feelsLike: number
  humidity: number
  wind: number
  code: number
  min: number
  max: number
}

type CurrencyData = {
  rates: Record<string, number>
  updatedAt: string
}

type WeatherKind = 'sun' | 'cloud' | 'rain' | 'snow' | 'storm' | 'fog'

type WeatherCondition = {
  label: string
  kind: WeatherKind
}

type WeatherResponse = {
  current: {
    temperature_2m: number
    apparent_temperature: number
    relative_humidity_2m: number
    weather_code: number
    wind_speed_10m: number
  }
  daily: {
    temperature_2m_max: number[]
    temperature_2m_min: number[]
  }
}

type GeocodingResponse = {
  results?: Array<{ name: string; latitude: number; longitude: number }>
}

type CurrencyResponse = {
  result: string
  rates: Record<string, number>
  time_last_update_utc?: string
}

const CITY_KEY = 'cyberstart-widget-city-v1'
const WEATHER_KEY = 'cyberstart-widget-weather-v1'
const CURRENCY_KEY = 'cyberstart-widget-currency-v1'

const DEFAULT_CITY: City = {
  name: 'Москва',
  latitude: 55.75204,
  longitude: 37.61781,
}

const CURRENCY_PAIRS = [
  { code: 'EUR', label: 'Евро' },
  { code: 'RUB', label: 'Рубль' },
  { code: 'UAH', label: 'Гривна' },
  { code: 'KZT', label: 'Тенге' },
]

function readCache<T>(key: string): T | null {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const saved = window.localStorage.getItem(key)
    return saved ? (JSON.parse(saved) as T) : null
  } catch {
    return null
  }
}

function writeCache(key: string, value: unknown) {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    return
  }
}

function describeWeather(code: number): WeatherCondition {
  if (code === 0 || code === 1) {
    return { label: 'Ясно', kind: 'sun' }
  }
  if (code === 2 || code === 3) {
    return { label: code === 2 ? 'Переменные облака' : 'Пасмурно', kind: 'cloud' }
  }
  if (code === 45 || code === 48) {
    return { label: 'Туман', kind: 'fog' }
  }
  if (code >= 51 && code <= 67) {
    return { label: 'Дождь', kind: 'rain' }
  }
  if (code >= 71 && code <= 77) {
    return { label: 'Снег', kind: 'snow' }
  }
  if (code >= 80 && code <= 82) {
    return { label: 'Ливень', kind: 'rain' }
  }
  if (code === 85 || code === 86) {
    return { label: 'Снегопад', kind: 'snow' }
  }
  if (code >= 95) {
    return { label: 'Гроза', kind: 'storm' }
  }
  return { label: 'Облачно', kind: 'cloud' }
}

function WeatherGlyph({ kind }: { kind: WeatherKind }) {
  if (kind === 'sun') {
    return (
      <svg viewBox="0 0 48 48" aria-hidden="true" className="weather-glyph">
        <circle cx="24" cy="24" r="9" fill="#ffd54f" />
        <g stroke="#ffd54f" strokeWidth="2.6" strokeLinecap="round">
          <path d="M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4.2 4.2M33.8 33.8L38 38M38 10l-4.2 4.2M14.2 33.8L10 38" />
        </g>
      </svg>
    )
  }

  if (kind === 'cloud') {
    return (
      <svg viewBox="0 0 48 48" aria-hidden="true" className="weather-glyph">
        <circle cx="18" cy="18" r="7" fill="#ffd54f" opacity="0.85" />
        <path
          fill="#dce7ff"
          d="M14 36a9 9 0 0 1 .6-18 12 12 0 0 1 22.8 2.4A8 8 0 0 1 36 36H14Z"
        />
      </svg>
    )
  }

  if (kind === 'fog') {
    return (
      <svg viewBox="0 0 48 48" aria-hidden="true" className="weather-glyph">
        <path fill="#c9d6ee" d="M13 28a8 8 0 0 1 .7-16 11 11 0 0 1 20.6 2A7.5 7.5 0 0 1 34 28H13Z" />
        <g stroke="#9db4d8" strokeWidth="2.4" strokeLinecap="round">
          <path d="M10 34h28M14 39h20" />
        </g>
      </svg>
    )
  }

  if (kind === 'rain' || kind === 'storm') {
    return (
      <svg viewBox="0 0 48 48" aria-hidden="true" className="weather-glyph">
        <path fill="#b9cbea" d="M13 27a8 8 0 0 1 .7-16 11 11 0 0 1 20.6 2A7.5 7.5 0 0 1 34 27H13Z" />
        <g stroke="#4fc3ff" strokeWidth="2.6" strokeLinecap="round">
          <path d="M17 32l-2 7M25 32l-2 7M33 32l-2 7" />
        </g>
        {kind === 'storm' && <path fill="#ffd54f" d="M26 27l-7 10h5l-2 8 9-12h-5l2-6Z" />}
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="weather-glyph">
      <path fill="#dce7ff" d="M13 28a8 8 0 0 1 .7-16 11 11 0 0 1 20.6 2A7.5 7.5 0 0 1 34 28H13Z" />
      <g stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round">
        <path d="M18 33v6M25 33v6M32 33v6" />
      </g>
    </svg>
  )
}

export function Widgets() {
  const [city, setCity] = useState<City>(() => readCache<City>(CITY_KEY) ?? DEFAULT_CITY)
  const [cityInput, setCityInput] = useState('')
  const [cityStatus, setCityStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [weather, setWeather] = useState<WeatherData | null>(() => readCache<WeatherData>(WEATHER_KEY))
  const [weatherStatus, setWeatherStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [weatherTick, setWeatherTick] = useState(0)
  const [currency, setCurrency] = useState<CurrencyData | null>(() =>
    readCache<CurrencyData>(CURRENCY_KEY),
  )
  const [currencyStatus, setCurrencyStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [currencyTick, setCurrencyTick] = useState(0)

  useEffect(() => {
    let cancelled = false
    let currentController: AbortController | null = null

    const load = async () => {
      currentController?.abort()
      currentController = new AbortController()
      setWeatherStatus('loading')

      const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}` +
        '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m' +
        '&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1'

      try {
        const response = await fetch(url, { signal: currentController.signal })
        if (!response.ok) {
          throw new Error('Weather request failed')
        }

        const data = (await response.json()) as WeatherResponse
        if (cancelled) {
          return
        }

        const next: WeatherData = {
          temperature: Math.round(data.current.temperature_2m),
          feelsLike: Math.round(data.current.apparent_temperature),
          humidity: Math.round(data.current.relative_humidity_2m),
          wind: Math.round(data.current.wind_speed_10m),
          code: data.current.weather_code,
          max: Math.round(data.daily.temperature_2m_max[0] ?? 0),
          min: Math.round(data.daily.temperature_2m_min[0] ?? 0),
        }

        setWeather(next)
        writeCache(WEATHER_KEY, next)
        setWeatherStatus('idle')
      } catch {
        if (!cancelled) {
          setWeatherStatus('error')
        }
      }
    }

    void load()
    const timer = window.setInterval(() => void load(), 30 * 60 * 1000)

    return () => {
      cancelled = true
      currentController?.abort()
      window.clearInterval(timer)
    }
  }, [city, weatherTick])

  useEffect(() => {
    let cancelled = false
    let currentController: AbortController | null = null

    const load = async () => {
      currentController?.abort()
      currentController = new AbortController()
      setCurrencyStatus('loading')

      try {
        const response = await fetch('https://open.er-api.com/v6/latest/USD', {
          signal: currentController.signal,
        })
        if (!response.ok) {
          throw new Error('Currency request failed')
        }

        const data = (await response.json()) as CurrencyResponse
        if (data.result !== 'success' || cancelled) {
          throw new Error('Invalid currency data')
        }

        const next: CurrencyData = {
          rates: data.rates,
          updatedAt: data.time_last_update_utc ?? new Date().toISOString(),
        }

        setCurrency(next)
        writeCache(CURRENCY_KEY, next)
        setCurrencyStatus('idle')
      } catch {
        if (!cancelled) {
          setCurrencyStatus('error')
        }
      }
    }

    void load()
    const timer = window.setInterval(() => void load(), 60 * 60 * 1000)

    return () => {
      cancelled = true
      currentController?.abort()
      window.clearInterval(timer)
    }
  }, [currencyTick])

  const handleCitySubmit = async (event: FormEvent) => {
    event.preventDefault()
    const name = cityInput.trim()
    if (!name) {
      return
    }

    setCityStatus('loading')

    try {
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=ru&format=json`,
      )
      if (!response.ok) {
        throw new Error('City lookup failed')
      }

      const data = (await response.json()) as GeocodingResponse
      const found = data.results?.[0]
      if (!found) {
        setCityStatus('error')
        return
      }

      const next: City = {
        name: found.name,
        latitude: found.latitude,
        longitude: found.longitude,
      }

      setCity(next)
      writeCache(CITY_KEY, next)
      setCityInput('')
      setCityStatus('idle')
    } catch {
      setCityStatus('error')
    }
  }

  const condition = weather ? describeWeather(weather.code) : null
  const updatedLabel = currency
    ? new Date(currency.updatedAt).toLocaleDateString('ru-RU', { day: '2-digit', month: 'short' })
    : ''

  return (
    <div className="widgets-panel">
      <section className="widget-card weather-card">
        <div className="widget-header">
          <span className="widget-title">Погода</span>
          <button
            type="button"
            className="widget-refresh"
            onClick={() => setWeatherTick((value) => value + 1)}
            aria-label="Обновить погоду"
            title="Обновить"
          >
            ↻
          </button>
        </div>

        <form className="city-form" onSubmit={handleCitySubmit}>
          <input
            type="search"
            className="city-input"
            placeholder="Город..."
            aria-label="Название города"
            enterKeyHint="search"
            autoComplete="off"
            value={cityInput}
            onChange={(event) => {
              setCityInput(event.target.value)
              if (cityStatus !== 'idle') {
                setCityStatus('idle')
              }
            }}
          />
          <button type="submit" className="city-submit" disabled={cityStatus === 'loading'}>
            {cityStatus === 'loading' ? '...' : 'Найти'}
          </button>
        </form>

        {cityStatus === 'error' && <div className="widget-error">Город не найден</div>}

        <div className="weather-location">{city.name}</div>

        {weather && condition ? (
          <div className="weather-body">
            <WeatherGlyph kind={condition.kind} />
            <div className="weather-main">
              <span className="weather-temp">{weather.temperature}°</span>
              <span className="weather-condition">{condition.label}</span>
            </div>
            <div className="weather-details">
              <span>Ощущается {weather.feelsLike}°</span>
              <span>{weather.min}° / {weather.max}°</span>
              <span>Влажность {weather.humidity}%</span>
              <span>Ветер {weather.wind} км/ч</span>
            </div>
          </div>
        ) : (
          <div className="widget-placeholder">
            {weatherStatus === 'error' ? 'Нет данных о погоде' : 'Загрузка погоды...'}
          </div>
        )}
      </section>

      <section className="widget-card currency-card">
        <div className="widget-header">
          <span className="widget-title">Курс валют</span>
          <button
            type="button"
            className="widget-refresh"
            onClick={() => setCurrencyTick((value) => value + 1)}
            aria-label="Обновить курс валют"
            title="Обновить"
          >
            ↻
          </button>
        </div>

        {currency ? (
          <>
            <div className="currency-list">
              {CURRENCY_PAIRS.map(({ code, label }) => {
                const rate = currency.rates[code]
                return (
                  <div className="currency-row" key={code}>
                    <span className="currency-label">
                      USD / {code}
                      <small>{label}</small>
                    </span>
                    <span className="currency-value">
                      {rate ? rate.toFixed(rate < 10 ? 4 : 2) : '—'}
                    </span>
                  </div>
                )
              })}
            </div>
            <div className="widget-meta">
              {currencyStatus === 'error' ? 'Кэш · ' : ''}обновлено {updatedLabel}
            </div>
          </>
        ) : (
          <div className="widget-placeholder">
            {currencyStatus === 'error' ? 'Нет данных о курсах' : 'Загрузка курсов...'}
          </div>
        )}
      </section>
    </div>
  )
}
