// Self-hosted fonts (fontsource) — no Google Fonts network dependency.
// Inter: body/UI; Newsreader: display headings; Caveat: handwritten accents; Space Mono: code & measured data.
// The two display faces are preloaded from index.html — keep those URLs in sync with these imports.
// No 700 anywhere: nothing on the site is set bold (the chat's bold is 600), so those faces are not declared.
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource-variable/newsreader/opsz.css";
import "@fontsource/caveat/latin-600.css";
import "@fontsource/space-mono/400.css";

import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
