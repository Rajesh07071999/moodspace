# MoodSpace

A premium, local-first emotional journaling world. Record feelings, write privately, and watch a 3D island change with your mood.

## Run

```bash
npm install
npm run dev
```

## Stack

React, TypeScript, Vite, Tailwind CSS, Three.js, React Three Fiber, Drei, Framer Motion, GSAP, Zustand, React Router, Dexie, Lucide, Recharts.

Data stays on the device in IndexedDB. The production build registers a service worker so MoodSpace can be installed from the browser and opened offline after the first visit.

## Build and install

```bash
npm run build
npm run preview
```

Open the preview URL in Chrome or Safari. MoodSpace is a Progressive Web App: use **You → Install App**, or follow `/install`.

### Android Chrome

1. Open MoodSpace in Chrome.
2. Tap **Install App**, or open the Chrome menu and choose **Install app** / **Add to Home screen**.

### iPhone Safari

1. Open MoodSpace in Safari.
2. Tap Share, then **Add to Home Screen**.

Installed MoodSpace uses standalone display, so it opens without browser navigation controls.
# moodspace
