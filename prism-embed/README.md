# Prism Embed — Framer Integration

A standalone Vite React app that renders the Prism 3D WebGL component,
designed to be embedded in Framer via an `<iframe>` code component.

---

## 1. Deploy to Vercel (5 minutes)

### Option A — Vercel CLI
```bash
npm install -g vercel
npm install
vercel --prod
```

### Option B — GitHub + Vercel Dashboard
1. Push this folder to a GitHub repo
2. Go to vercel.com → New Project → Import your repo
3. Framework: **Vite** (auto-detected)
4. Click Deploy

Your URL will be something like: `https://prism-embed.vercel.app`

---

## 2. Add to Framer as a Code Component

In Framer, go to **Assets → Code → New Code File**, name it `PrismEmbed`, and paste:

```tsx
import { addPropertyControls, ControlType } from "framer"

const BASE_URL = "https://YOUR-VERCEL-URL.vercel.app" // ← replace this

export default function PrismEmbed(props) {
    const {
        height, baseWidth, glow, noise, hueShift,
        colorFrequency, hoverStrength, inertia,
        bloom, timeScale, scale, animationType,
    } = props

    const params = new URLSearchParams({
        height, baseWidth, glow, noise, hueShift,
        colorFrequency, hoverStrength, inertia,
        bloom, timeScale, scale, animationType,
    }).toString()

    return (
        <div style={{ width: "100%", height: "100%", overflow: "hidden" }}>
            <iframe
                src={`${BASE_URL}?${params}`}
                style={{
                    width: "100%",
                    height: "100%",
                    border: "none",
                    display: "block",
                }}
                allow="accelerometer"
            />
        </div>
    )
}

PrismEmbed.defaultProps = {
    height: 3.5,
    baseWidth: 5.5,
    glow: 0.8,
    noise: 0.5,
    hueShift: 0,
    colorFrequency: 1,
    hoverStrength: 2,
    inertia: 0.09,
    bloom: 1,
    timeScale: 0.5,
    scale: 3.6,
    animationType: "hover",
}

addPropertyControls(PrismEmbed, {
    height:         { type: ControlType.Number, title: "Height",          min: 0.5, max: 10,  step: 0.1, defaultValue: 3.5 },
    baseWidth:      { type: ControlType.Number, title: "Base Width",      min: 0.5, max: 15,  step: 0.1, defaultValue: 5.5 },
    scale:          { type: ControlType.Number, title: "Scale",           min: 0.5, max: 10,  step: 0.1, defaultValue: 3.6 },
    glow:           { type: ControlType.Number, title: "Glow",            min: 0,   max: 3,   step: 0.1, defaultValue: 0.8 },
    bloom:          { type: ControlType.Number, title: "Bloom",           min: 0,   max: 3,   step: 0.1, defaultValue: 1   },
    noise:          { type: ControlType.Number, title: "Noise",           min: 0,   max: 2,   step: 0.1, defaultValue: 0.5 },
    hueShift:       { type: ControlType.Number, title: "Hue Shift",       min: 0,   max: 360, step: 1,   defaultValue: 0   },
    colorFrequency: { type: ControlType.Number, title: "Color Frequency", min: 0.1, max: 5,   step: 0.1, defaultValue: 1   },
    hoverStrength:  { type: ControlType.Number, title: "Hover Strength",  min: 0,   max: 5,   step: 0.1, defaultValue: 2   },
    inertia:        { type: ControlType.Number, title: "Inertia",         min: 0.01,max: 1,   step: 0.01,defaultValue: 0.09},
    timeScale:      { type: ControlType.Number, title: "Time Scale",      min: 0,   max: 3,   step: 0.1, defaultValue: 0.5 },
    animationType:  {
        type: ControlType.Enum,
        title: "Animation",
        options: ["hover", "auto", "scroll"],
        defaultValue: "hover",
    },
})
```

---

## 3. Use it on the Canvas

Drag the `PrismEmbed` component onto your Framer canvas.
All props (glow, noise, scale, etc.) are editable in the right panel — 
they get passed to the iframe as URL params automatically.

---

## Customizing your default props

The URL your iframe loads looks like:
```
https://your-app.vercel.app?height=3.5&glow=0.8&scale=3.6&animationType=hover
```

You can also hardcode a URL with specific params for a fixed look.
