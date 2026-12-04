# LEVEL UP – Routine-App

Gamifizierte Tagesroutine für Jugendliche. Vite + React + TypeScript, läuft komplett im Browser, Daten in localStorage.

## Starten
    npm install
    npm run dev        # Entwicklung, http://localhost:5173
    npm run build      # Produktionsbuild nach dist/ (statisch hostbar, z. B. GitHub Pages, Netlify)
    SINGLE=1 npx vite build   # eine einzige HTML-Datei nach dist-single/

## Aufbau
- src/domain/   Regeln ohne UI: Datumslogik, Wiederholungen, Level-Kurve, Statistiken, Erfolge
- src/data/     Startaufgaben und Speicherung (localStorage, Export/Import)
- src/state/    Store: verbindet Regeln, Speicherung, Sounds und Feiern
- src/audio/    Soundeffekte, per Web Audio API erzeugt (keine Dateien, keine Dienste)
- src/ui/       Wiederverwendbare Bausteine (Ring, Balken, Aufgabenkarte, Icons, Sheet …)
- src/screens/  Home, Stats, Erfolge, Level, Einstellungen, Aufgabenverwaltung
- src/styles/   Design-Tokens und Animationen (CSS)
