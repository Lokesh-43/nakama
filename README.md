# 仲間 Nakama — Find Your Team

> **Find your teammates. Never miss an event.** — 仲間と出会おう

Nakama (仲間, meaning "comrade" or "teammate") is a Japanese-themed web app that helps college students find teammates for events like hackathons, cultural fests, sports, tech workshops, and more. Post an event, create a team, and connect with like-minded students — all in one place.

![Theme](https://img.shields.io/badge/theme-Japanese%20%2F%20Sakura-ffb7c5)
![Stack](https://img.shields.io/badge/stack-Firebase%20%2B%20Vanilla%20JS-FFCA28)
![Status](https://img.shields.io/badge/status-active-brightgreen)

---

## ✨ Features

- **🔐 College Email Authentication** — Sign up / log in using your `@gprec.ac.in` college email (Firebase Auth).
- **📧 Email Verification** — New accounts must verify their email before using the app; a banner with a "resend" option appears until verified.
- **📅 Event Board** — Post and browse events with categories (Hackathon, Cultural Fest, Sports, Tech Workshop, Quiz, Debate, Dance, Music, Other) and deadlines.
- **🏷️ Category Filters** — Quickly filter events by All, Hackathon, Cultural Fest, or Sports.
- **👥 Team Creation** — Create a team for any event and specify how many members you need.
- **🤝 Join Requests** — Request to join teams; team owners can accept or reject requests with a live badge counter.
- **💬 Real-time Chat** — Chat with your teammates in real time (Firestore `onSnapshot`).
- **👤 User Profiles** — Set up a public profile card with name, branch, year, skills, and bio.
- **🌸 Sakura Petals** — Animated falling cherry-blossom petals for a serene Japanese aesthetic.
- **📱 Responsive Design** — Works on mobile and desktop.

---

## 🛠️ Tech Stack

| Layer      | Technology                                   |
| ---------- | -------------------------------------------- |
| Frontend   | HTML5, CSS3, Vanilla JavaScript (ES6+)       |
| Backend    | Firebase (Auth, Firestore, Hosting)          |
| Fonts      | Google Fonts (Inter, Lexend, Shippori Mincho, Zen Maru Gothic, Noto Sans JP) |
| Icons      | Font Awesome 6.5.2                           |

---

## 🚀 Getting Started

### Prerequisites

- A [Firebase](https://firebase.google.com/) project
- [Firebase CLI](https://firebase.google.com/docs/cli) (for local dev & deployment)
- Node.js (for Firebase CLI)

### 1. Clone the repository

```bash
git clone https://github.com/Lokesh-43/nakama.git
cd nakama
```

### 2. Configure Firebase

1. Create a Firebase project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** → **Email/Password** sign-in method.
3. Create a **Cloud Firestore** database.
4. Copy your web app config and replace the `firebaseConfig` object in `app.js`:

```js
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

5. (Optional) Update the `ALLOWED_DOMAIN` constant in `app.js` to restrict sign-ups to your college email domain:

```js
const ALLOWED_DOMAIN = "gprec.ac.in";
```

### 3. Run locally

Since this is a static site, you can simply open `index.html` in a browser, or serve it with any static server:

```bash
# Using Firebase CLI
firebase serve

# Or using Python
python -m http.server 8080
```

### 4. Deploy to Firebase Hosting

```bash
firebase login
firebase init hosting   # select your project, public dir = "."
firebase deploy
```

---

## 📁 Project Structure

```
teamup-app/
├── index.html      # Main app UI (auth, events, teams, requests, chat, profile)
├── app.js          # All application logic (Firebase, events, teams, chat, etc.)
├── style.css       # Styling & Japanese-themed design
├── 404.html        # Custom 404 page
├── firebase.json   # Firebase Hosting configuration
├── .firebaserc     # Firebase project alias
└── .gitignore      # Git ignore rules
```

---

## 🔥 Firestore Data Model

| Collection      | Document Fields                                                                 |
| --------------- | ------------------------------------------------------------------------------- |
| `users`         | `name`, `branch`, `year`, `skills[]`, `bio`, `email`                            |
| `events`        | `name`, `category`, `deadline`, `description`, `postedBy`, `postedByEmail`, `createdAt` |
| `teams`         | `eventId`, `eventName`, `teamSize`, `createdBy`, `createdByEmail`, `members[]`, `createdAt` |
| `joinRequests`  | `teamId`, `eventId`, `eventName`, `teamOwnerUid`, `fromUid`, `fromEmail`, `status`, `createdAt` |
| `chats/{id}/messages` | `text`, `senderUid`, `senderEmail`, `createdAt`                          |

---

## 🧑‍💻 Usage

1. **Sign up** with your college email (`@gprec.ac.in`).
2. **Verify your email** — check your inbox and click the verification link (a banner appears until you do).
3. **Set up your profile** — add your name, branch, year, skills, and bio.
4. **Post an event** or **browse** existing events.
5. **Create a team** for an event and specify the team size.
6. **Request to join** other teams, or **accept/reject** incoming requests.
7. **Chat** with your teammates in real time.

---

## 🗺️ Roadmap

- [x] Email verification on sign-up
- [ ] Event search by keyword
- [ ] Dark mode
- [ ] Team leader assignment & roles
- [ ] File/image uploads for event posters
- [ ] In-app notifications
- [ ] "My Teams" / "My Events" dashboard
- [ ] Skill-based teammate suggestions
- [ ] AI-powered team matching (Gemini)
- [ ] Event completion status

---

## 🤝 Contributing

Contributions are welcome! Feel free to open an issue or submit a pull request.

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is for educational purposes. Feel free to use and modify it for your own college events.

---

## 🙏 Acknowledgements

- **Firebase** for the backend infrastructure
- **Google Fonts** for the beautiful Japanese typography
- **Font Awesome** for icons
- The Japanese aesthetic — 一期一会 (*ichigo ichie*): *"Every meeting is a once-in-a-lifetime encounter."*

---

<p align="center">
  <span style="font-size:1.2em;">🌸 仲間と共に、最高の瞬間を。🌸</span><br>
  <em>With your nakama, create the best moments.</em>
</p>