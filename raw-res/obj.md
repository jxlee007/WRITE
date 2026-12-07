Solo Project Objectives

• Build from scratch!

Fill in your own information

Separate components for:

o Info (photo, name, buttons, etc)

o About

o Interests

o Footer (social icons)





\--------------------------------------------



we are going to do this with a whatapp preview card 

for our already set portfolio website



**Here is the structured Project Blueprint—covering your objective, the key architectural concepts you will master along the way, and the sequential executable milestones to ship it.**



**1. Project Objective**



**Replace the generic GitHub avatar preview on WhatsApp with a live, dynamically rendered 1200 × 630 portfolio card that reflects your website's actual UI aesthetic and current career objective—hosted via a hybrid GitHub Pages (Frontend) + Vercel Edge (OG Image API) setup inside a single repository.**



**2. Core Engineering Learnings**



**By completing these milestones, you will build practical experience in four areas:**

**• How Social Crawlers Actually Work: Understanding why bots (WhatsApp, facebookexternalhit) ignore client-side React JavaScript and only parse raw initial HTML <meta> tags.**

**• Hybrid Monorepo Deployment: Running two different hosting platforms from one Git repository—serving static Vite assets on GitHub Pages while isolating an api/ folder for Vercel Edge Functions.**

**• Programmatic Image Generation (JSX-to-PNG): Using @vercel/og (powered by Satori) to convert HTML/CSS Flexbox layouts into PNG images on the fly without spinning up a heavy headless browser.**

**• CDN \& Crawler Cache Invalidation: Managing og:image headers, query-string parameters, and Meta's graph scraper cache so link previews update reliably across mobile clients.**



**3. Executable Roadmap**





**Milestone 1: Local API Setup**



**• Install dependency: Run npm install @vercel/og in your repository root.**

**• Create API directory: Create an api/ folder at the root level (alongside src/ and index.html).**

**• Build card component: Create api/og.jsx using ImageResponse (runtime: 'edge') styled with your portfolio's exact hex colors, layout structure, and fallback text for your name, role, and objective.**

**• Ensure Satori compliance: Verify every container <div> with multiple children explicitly includes display: 'flex'.**



**Milestone 2: Hybrid Vercel Configuration**



**• Isolate Vercel build: Create vercel.json at the root with "buildCommand": "" and "outputDirectory": "public" so Vercel skips building your Vite app and only serves /api/og.**

**• Verify public/ folder: Ensure public/ exists (add a .gitkeep file if empty) so Vercel's output check passes cleanly.**

**• Push to GitHub: Commit and push api/og.jsx, vercel.json, and package.json.**



**Milestone 3: Edge Deployment \& Verification**



**• Connect repo to Vercel: Import your GitHub repository into Vercel and trigger deployment.**

**• Test live image endpoint: Open https://<your-project>.vercel.app/api/og in a browser and confirm it renders a sharp 1200 × 630 PNG card.**

**• Test dynamic params: Append ?objective=Your+Custom+Goal to the URL in your browser to confirm text updates dynamically.**



**Milestone 4: Frontend Wiring (GitHub Pages)**



**• Update index.html: Add og:title, og:description, og:url, og:image:width (1200), og:image:height (630), and og:image pointing to your live Vercel /api/og URL.**

**• Deploy GitHub Pages: Run your GitHub Pages build/deploy pipeline (npm run deploy or GitHub Actions).**

**• Verify raw HTML: Right-click -> View Page Source on your live GitHub Pages URL to confirm the <meta property="og:image"> tag appears in the initial HTML.**



**Milestone 5: Cache Busting \& Final Validation**



**• Force Meta re-scrape: Paste your GitHub Pages URL into the Meta Sharing Debugger and click Scrape Again until your custom card replaces the GitHub avatar.**

**• Live WhatsApp check: Paste your portfolio URL into a WhatsApp chat (append ?v=1 if your phone still caches the old preview) and verify the card renders cleanly on mobile.**

**Would you like to start with Milestone 1 by sharing your portfolio's hex colors and text, so I can tailor api/og.jsx directly to your site's design?**



