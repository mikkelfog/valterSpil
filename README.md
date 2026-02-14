# Valter Spil - Sidescroller Adventure

Et sidescroller platformer-spil inspireret af Super Mario World 3, bygget med Phaser.js.

## 🎮 Gameplay

- Helten starter i sit hus på venstre side af banen
- Løb fra venstre mod højre gennem banen
- Undgå eller skyd fjender der kommer flyvende fra højre
- Hop over platforme og obstacles
- Nå pizzaen ved banens slutning for at vinde!

## 🕹️ Kontroller

- **← →** Piletaster: Bevæg helten til venstre/højre
- **↑** Pil op: Hop
- **↓** Pil ned: Duk
- **F**: Skyd ildkugler
- **SPACE**: Restart (efter game over/victory)

## 🚀 Kør spillet lokalt

1. **Installer dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

3. **Åbn i browser:**
   - Spillet åbner automatisk på http://localhost:3000/
   - Eller åbn manuelt i din browser

## 🏗️ Build til produktion

```bash
npm run build
```

Dette genererer en optimeret version i `dist/` mappen, klar til deployment.

## 📁 Projekt struktur

```
valterSpil/
├── index.html              # HTML entry point
├── src/
│   ├── main.js             # Phaser game initialization
│   ├── scenes/
│   │   └── PlayScene.js    # Main game scene
│   └── utils/
│       └── SoundGenerator.js  # Web Audio API sounds
├── assets/
│   └── images/
│       ├── hero.png        # Helten
│       ├── villain.png     # Fjenden
│       └── house.png       # Huset
├── package.json
└── vite.config.js
```

## 🎯 Features

- ✅ Platformer physics med hopping og tyngdekraft
- ✅ Fjender der flyver fra højre mod venstre
- ✅ Skyde-mekanik med ildkugler
- ✅ Kollisionssystem (fjende vs helt, ildkugle vs fjende)
- ✅ Platforme og obstacles
- ✅ Lydeffekter (bloob, hop, skyd, victory, død)
- ✅ Game over og restart funktionalitet
- ✅ Victory screen med pizza

## 🔧 Teknologier

- **Phaser 3** - 2D game framework
- **Vite** - Build tool og dev server
- **Web Audio API** - Lydeffekter

## 📝 Næste skridt

For at deploye til fogholmnielsen.dk, skal du:
1. Bygge projektet med `npm run build`
2. Se på GitHub Actions setup i `../fogholmnielsen` mappen
3. Tilpasse workflow til dette projekt
