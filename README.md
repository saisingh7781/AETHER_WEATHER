<div align="center">

# 🌌 Aether Weather

### Read the sky in real time

A futuristic weather dashboard built with pure HTML, CSS and JavaScript.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![API](https://img.shields.io/badge/API-Open--Meteo-4DE8FF?style=for-the-badge)

**[🚀 Live Demo](https://saisingh7781.github.io/AETHER_WEATHER/)**

![Dashboard preview](screenshots/dashboard.png)

</div>

---

## 📑 Contents
- [About](#-about)
- [Features](#-features)
- [Screenshots](#-screenshots)
- [How it works](#-how-it-works)
- [Error handling](#️-error-handling)
- [Getting started](#-getting-started)
- [Project structure](#-project-structure)
- [What I learned](#-what-i-learned)
- [Future improvements](#-future-improvements)

## 📖 About
Aether Weather lets you search for a city and see its current conditions and five-day forecast. It uses no framework, no build step and no API key.

It was built as **Project 04** of the InternCircle Fullstack Web Development internship, to practise asynchronous JavaScript and dynamic page rendering.

## ✨ Features
| Feature | Description |
|---|---|
| 🔍 City search | Search by name or pick a popular city |
| 💡 Suggestions | Appear after you pause typing |
| 🌡️ Current weather | Temperature, feels-like, humidity and wind |
| 📅 Forecast | Five days with highs and lows |
| 🎨 Weather themes | Accent colours change with conditions |
| 💾 Memory | Reloads your last searched city |
| 📱 Responsive | Adapts to phones and desktops |
| ♿ Accessibility | Live status messages and reduced-motion support |

## 📸 Screenshots

| Desktop dashboard | City search |
|:---:|:---:|
| ![Desktop dashboard](screenshots/dashboard.png) | ![City search](screenshots/search.png) |

| Mobile view | Error state |
|:---:|:---:|
| <img src="screenshots/mobile.png" width="260" alt="Mobile view"> | <img src="screenshots/error.png" width="420" alt="City not found error"> |

## ⚙ How it works
```mermaid
flowchart LR
    A[User enters city] --> B{Valid input?}
    B -- No --> E[Show message]
    B -- Yes --> C[Geocoding API]
    C -- Not found --> E
    C -- Coordinates --> D[Forecast API]
    D --> F[Render dashboard]
```

1. **Validate:** the input is trimmed and must have at least 2 characters.
2. **Locate:** the Geocoding API turns the city name into latitude and longitude. A picked suggestion or saved city skips this step.
3. **Fetch:** the Forecast API returns current and daily data for those coordinates.
4. **Render:** JavaScript builds the cards and applies the weather theme.
5. **Remember:** the city is saved in `localStorage`.

### Debouncing
Suggestions are requested only after 400 ms without typing, and only for 3 or more characters. This avoids an API call on every key press. Outdated replies are ignored.

## 🛡️ Error handling
| Situation | What the app does |
|---|---|
| Empty or too short input | Asks for at least 2 letters |
| Unknown city | Says the city was not found |
| API error response | Checks `response.ok` and shows a service message |
| Offline, or no reply in 10 s | Shows a network message |
| Request in progress | Shows loading and disables the Search button |

## 🚀 Getting started
```bash
git clone https://github.com/saisingh7781/AETHER_WEATHER.git
cd AETHER_WEATHER
```
Open the folder in VS Code, right-click `index.html` and choose **Open with Live Server**.

## 📂 Project structure
```
AETHER_WEATHER/
├── index.html      # Page structure
├── style.css       # Theme, layout and animation
├── script.js       # API calls, rendering and states
├── screenshots/
│   ├── dashboard.png  # Main desktop preview
│   ├── mobile.png     # Responsive mobile view
│   ├── search.png     # City suggestions
│   └── error.png      # Error handling example
└── README.md
```

## 🧠 What I learned
- Calling APIs with `fetch` and `async/await`
- Parsing JSON and building elements in the DOM
- Designing loading, empty, success and error states
- Debouncing and validating user input

## 🔮 Future improvements
- [ ] °C / °F toggle
- [ ] Weather for the user's current location
- [ ] Hourly forecast chart

## 👨‍💻 Author
**Sairathnam J**

[GitHub](https://github.com/saisingh7781) · [LinkedIn](https://www.linkedin.com/in/sairathnam-j-101202372)

## 🙏 Acknowledgements
Weather and geocoding data by [Open-Meteo](https://open-meteo.com/).

<div align="center">

⭐ If you like this project, give it a star.

</div>

