# Oruj Heydarov: Personal Portfolio

My personal portfolio website, built for **SITE 1101: Principles of Information Systems** at ADA University.
It presents who I am, my background and skills, and three team projects from the course.

**Live site:** https://orujheydarov.github.io

## Pages

| Page | File | Contents |
|------|------|----------|
| Home | `index.html` | Profile photo, personal introduction, quick facts |
| About | `about.html` | Education, achievements, skills (unlocked by a logo-catching game), interests |
| Projects | `projects.html` | Logic Gates, Hour of Code (Hour of AI), and LEGO EV3 Robotics projects with videos |

## Features

- Responsive layout for desktop, tablet, and mobile, with a collapsible navigation menu
- Gamified skills section on the About page: 3 levels (10 programming-language logos each, 3 lives per level,
  retry a lost level). Each cleared level unlocks one skill group, and progress is saved in the browser
  (localStorage), so unlocked skills stay visible after a refresh. Playable with the keyboard (↑ ↓ / W S) or by tapping a lane
- Accessibility basics: semantic HTML, skip link, keyboard-friendly menu, visible focus outlines,
  alt text on every image, WCAG AA color contrast, and support for reduced-motion settings
- Built with plain HTML, CSS, and JavaScript, so there are no frameworks and no build step

## Project structure

```
OrujHeydarov.github.io/
├── index.html              # Home page
├── about.html              # About page
├── projects.html           # Projects page
├── css/
│   ├── style.css           # Shared styles: variables, header, footer, buttons, cards
│   ├── about.css           # About page styles
│   └── projects.css        # Projects page styles
├── js/
│   ├── main.js             # Mobile menu and footer year (every page)
│   ├── tech-logos.js       # Logo data for the game (Simple Icons, CC0)
│   └── about.js            # Logo-catching game and skills reveal (About page)
├── assets/images/
│   ├── profile.jpg         # Profile photo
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

- Fonts: [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) and [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) via Google Fonts
- GitHub icon: [GitHub Octicons](https://github.com/primer/octicons)
- Technology logos in the game: [Simple Icons](https://simpleicons.org) (CC0)

© 2026 Oruj Heydarov
