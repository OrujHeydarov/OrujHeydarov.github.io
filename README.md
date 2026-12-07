# Oruj Heydarov: Personal Portfolio

My personal portfolio website, built for **SITE 1101: Principles of Information Systems** at ADA University.
It presents who I am, my background and skills, and three team projects from the course.

The design theme is **"The Grand Line: A Developer's Journey"**: the site is a dark nautical chart that
visitors explore like a voyage, with islands for each chapter, a wanted-poster profile card and a crew
section for the team. All artwork (sea chart, compass, islands, ship, waves) is original CSS and SVG.

**Live site:** https://orujheydarov.github.io

## Pages

| Page | File | Contents |
|------|------|----------|
| Home | `index.html` | Introduction, wanted-poster profile card, voyage route map of the site, key achievements |
| About | `about.html` | "The Captain's Log": achievements timeline, Academic Distinctions, skills (locked until discovered in the game, including the Web Development technologies used to build this site), interests |
| Projects | `projects.html` | "Islands discovered": three team projects with videos, plus the Team 63 crew |
| Play | `play.html` | "Sea trial": the logo-catching game that unlocks my skills |

## Features

- Signature mouse spotlight: a soft cyan light follows the cursor with smooth easing and a faint trail,
  revealing a hidden sea-chart texture underneath. It never blocks clicks or text selection, is turned off
  on touch screens, and follows the cursor without animation when reduced motion is requested
- Animated voyage route on the Home page (a ship sails between the islands), scroll-reveal sections,
  a reading-progress line under the header, and smooth page transitions in supporting browsers
- Contact links on every page: email and [LinkedIn](https://www.linkedin.com/in/orujheydarov), plus LinkedIn and GitHub links next to my name on the Home page
- Responsive layout for desktop, tablet, and mobile, with a full-screen navigation menu on small screens
- Gamified skills on the Play page: 3 levels (10 programming-language logos each, 3 lives per level,
  retry a lost level). Each cleared level unlocks its skill group(s). Progress of an unfinished game is saved in the
  browser (localStorage) and the About page shows the skills unlocked so far; after a completed game, the next visit
  to the Play page starts a fresh game. Playable with the keyboard (↑ ↓ / W S) or by tapping a lane
- Accessibility basics: semantic HTML, skip link, keyboard-friendly menu, visible focus outlines,
  alt text on every image, WCAG AA color contrast, and support for reduced-motion settings
- Built with plain HTML, CSS, and JavaScript, so there are no frameworks and no build step

## Project structure

```
OrujHeydarov.github.io/
├── index.html              # Home page
├── about.html              # About page
├── projects.html           # Projects page
├── play.html               # Play page (skills game)
├── css/
│   ├── style.css           # Shared styles: theme colours, ocean background, spotlight, header, footer
│   ├── home.css            # Home page styles (hero, wanted poster, route map)
│   ├── about.css           # About page styles (incl. locked skill cards)
│   ├── play.css            # Play page styles (the Sea trial game)
│   └── projects.css        # Projects page styles
├── js/
│   ├── main.js             # Menu, header on scroll, progress line, scroll reveal, footer year
│   ├── spotlight.js        # Mouse spotlight and sea-chart reveal (every page)
│   ├── tech-logos.js       # Logo data for the game (Simple Icons, CC0)
│   ├── game.js             # Sea trial game: levels, saving progress, unlocking skills (Play page)
│   └── skills.js           # Opens the skill cards already unlocked in the game (About page)
├── assets/images/
│   ├── profile.jpg         # Profile photo
│   ├── sea-chart.svg       # Original sea-chart background texture
│   └── projects/           # Project images (frames from the project videos)
└── README.md
```

## Run locally

1. Clone the repository:
   ```bash
   git clone https://github.com/OrujHeydarov/OrujHeydarov.github.io.git
   cd OrujHeydarov.github.io
   ```
2. Open `index.html` in a web browser, either by double-clicking it or by running `open index.html` on macOS.

Optional: in VS Code, the **Live Server** extension reloads the page automatically while you edit.

## Deploy with GitHub Pages

1. Push the code to the `main` branch of the `OrujHeydarov.github.io` repository on GitHub.
2. On GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Source: Deploy from a branch**, then select **Branch: `main`** and the **`/ (root)`** folder, and click **Save**.
4. After a minute or two, the site is live at https://orujheydarov.github.io.

Every later `git push` to `main` updates the live site automatically.

## Projects featured

1. **How Does Hardware Work? Logic Gates from Transistors:** NOT, AND, OR and a bonus XOR gate built on a breadboard ([video](https://youtu.be/ESB4hRnfdks))
2. **Hour of Code (Hour of AI):** a coding session for 22 students at Lachin District Secondary School No. 7 ([video](https://youtu.be/H65T4z4CTLE))
3. **Beyond the Lines:** an autonomous line-following LEGO Mindstorms EV3 robot programmed in JavaScript ([video](https://youtu.be/jecqkfXiu6M))

The projects were completed with Team 63: Nadir Babazade, Aykhan Alakbarov, and Ahmad Abubakirov.

## Credits

- Fonts: [Fraunces](https://fonts.google.com/specimen/Fraunces), [Manrope](https://fonts.google.com/specimen/Manrope) and [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) via Google Fonts
- Theme inspired by the idea of a sea voyage; no official artwork, logos or characters from any anime are used
- GitHub icon: [GitHub Octicons](https://github.com/primer/octicons)
- LinkedIn icon: [Font Awesome Free](https://fontawesome.com) (CC BY 4.0)
- Technology logos in the game and the Web Development skill card: [Simple Icons](https://simpleicons.org) (CC0)

© 2026 Oruj Heydarov
