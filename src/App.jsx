import { useState, useCallback } from 'react'
import './App.css'

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 }
}

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('')
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let h, s, l = (max + min) / 2

  if (max === min) {
    h = s = 0
  } else {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
      case g: h = ((b - r) / d + 2) / 6; break
      case b: h = ((r - g) / d + 4) / 6; break
    }
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) }
}

function hslToRgb(h, s, l) {
  h /= 360; s /= 100; l /= 100
  let r, g, b
  if (s === 0) {
    r = g = b = l
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1/6) return p + (q - p) * 6 * t
      if (t < 1/2) return q
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6
      return p
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q
    r = hue2rgb(p, q, h + 1/3)
    g = hue2rgb(p, q, h)
    b = hue2rgb(p, q, h - 1/3)
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) }
}

function App() {
  const [color, setColor] = useState({ r: 99, g: 102, b: 241 }) // Indigo
  const [copied, setCopied] = useState('')

  const hex = rgbToHex(color.r, color.g, color.b)
  const hsl = rgbToHsl(color.r, color.g, color.b)

  const handleHexChange = (e) => {
    const newHex = e.target.value
    if (/^#[0-9A-Fa-f]{6}$/.test(newHex)) {
      setColor(hexToRgb(newHex))
    }
  }

  const handleRgbChange = (channel, value) => {
    setColor(prev => ({ ...prev, [channel]: Math.min(255, Math.max(0, parseInt(value) || 0)) }))
  }

  const handleHslChange = (channel, value) => {
    const newHsl = { ...hsl, [channel]: parseInt(value) || 0 }
    setColor(hslToRgb(newHsl.h, newHsl.s, newHsl.l))
  }

  const copyToClipboard = useCallback((text, label) => {
    navigator.clipboard.writeText(text)
    setCopied(label)
    setTimeout(() => setCopied(''), 1500)
  }, [])

  const cssFormats = [
    { label: 'HEX', value: hex },
    { label: 'RGB', value: `rgb(${color.r}, ${color.g}, ${color.b})` },
    { label: 'HSL', value: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` },
  ]

  return (
    <div className="app">
      <h1>🎨 CSS Color Picker</h1>
      
      <div className="color-preview" style={{ backgroundColor: hex }}>
        <input
          type="color"
          value={hex}
          onChange={(e) => setColor(hexToRgb(e.target.value))}
          className="color-input"
        />
      </div>

      <div className="controls">
        <div className="slider-group">
          <h3>RGB</h3>
          {['r', 'g', 'b'].map((channel) => (
            <div key={channel} className="slider-row">
              <label>{channel.toUpperCase()}</label>
              <input
                type="range"
                min="0"
                max="255"
                value={color[channel]}
                onChange={(e) => handleRgbChange(channel, e.target.value)}
                className={`slider slider-${channel}`}
              />
              <input
                type="number"
                min="0"
                max="255"
                value={color[channel]}
                onChange={(e) => handleRgbChange(channel, e.target.value)}
                className="number-input"
              />
            </div>
          ))}
        </div>

        <div className="slider-group">
          <h3>HSL</h3>
          <div className="slider-row">
            <label>H</label>
            <input
              type="range"
              min="0"
              max="360"
              value={hsl.h}
              onChange={(e) => handleHslChange('h', e.target.value)}
              className="slider slider-h"
            />
            <input
              type="number"
              min="0"
              max="360"
              value={hsl.h}
              onChange={(e) => handleHslChange('h', e.target.value)}
              className="number-input"
            />
          </div>
          {['s', 'l'].map((channel) => (
            <div key={channel} className="slider-row">
              <label>{channel.toUpperCase()}</label>
              <input
                type="range"
                min="0"
                max="100"
                value={hsl[channel]}
                onChange={(e) => handleHslChange(channel, e.target.value)}
                className="slider"
              />
              <input
                type="number"
                min="0"
                max="100"
                value={hsl[channel]}
                onChange={(e) => handleHslChange(channel, e.target.value)}
                className="number-input"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="output">
        <h3>Copy CSS</h3>
        <div className="formats">
          {cssFormats.map(({ label, value }) => (
            <button
              key={label}
              onClick={() => copyToClipboard(value, label)}
              className={`format-btn ${copied === label ? 'copied' : ''}`}
            >
              <span className="format-label">{label}</span>
              <code>{value}</code>
              {copied === label && <span className="copied-badge">✓</span>}
            </button>
          ))}
        </div>
      </div>

      <footer>
        Built with React + Vite • Deployed on Cloudflare Pages
      </footer>
    </div>
  )
}

export default App
