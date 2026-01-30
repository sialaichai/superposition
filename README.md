# ⚡ Physics Lode Runner

A classic Lode Runner-style game where you collect gold and solve physics challenges! Built with React, TypeScript, and Vite.

![Game Screenshot](./screenshot.png)

## 🎮 Play the Game

**[Play Online](https://yourusername.github.io/physics-lode-runner/)**

## 📋 Table of Contents

- [Features](#features)
- [Controls](#controls)
- [Physics Topics](#physics-topics)
- [Local Development](#local-development)
- [Deploy to GitHub Pages](#deploy-to-github-pages)
- [Project Structure](#project-structure)

## ✨ Features

- 🎯 **5 Levels** with increasing difficulty
- 📚 **25 Physics Questions** from real exam papers
- 👾 **Multiple Enemies** roaming each level
- 🔊 **Sound Effects** for all game actions
- 📱 **Responsive Design**
- ⚡ **Smooth 60fps Gameplay**

## 🎮 Controls

| Key | Action |
|-----|--------|
| `← →` Arrow Keys | Move left/right |
| `↑ ↓` Arrow Keys | Climb ladders |
| `W` | Jump |
| `Space` | Dig holes |

## 📚 Physics Topics Covered

- **Superposition Principle** - Wave interference, intensity calculations
- **Double Slit Interference** - Fringe separation, path difference
- **Single Slit Diffraction** - Angular resolution, central maximum
- **Diffraction Gratings** - Maxima orders, spectral resolution
- **Polarization** - Malus's Law, multiple polarizers
- **Standing Waves** - Harmonics in pipes and strings
- **Rayleigh Criterion** - Resolving power, telescope resolution

## 🛠️ Local Development

### Prerequisites

- [Node.js](https://nodejs.org/) 20+ 
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/physics-lode-runner.git
   cd physics-lode-runner
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## 🚀 Deploy to GitHub Pages

### Step 1: Create a GitHub Repository

1. Go to [GitHub](https://github.com) and create a new repository
2. Name it `physics-lode-runner`
3. Make it **Public**
4. Don't initialize with README (we already have one)

### Step 2: Push Your Code

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Physics Lode Runner game"

# Add remote repository
git remote add origin https://github.com/yourusername/physics-lode-runner.git

# Push to main branch
git branch -M main
git push -u origin main
```

### Step 3: Enable GitHub Pages

1. Go to your repository on GitHub
2. Click **Settings** tab
3. Scroll down to **Pages** section (left sidebar)
4. Under **Source**, select **GitHub Actions**
5. The workflow file (`.github/workflows/deploy.yml`) is already included

### Step 4: Trigger Deployment

The deployment happens automatically when you push to the `main` branch. 

To manually trigger:
1. Go to **Actions** tab in your repository
2. Click **Deploy to GitHub Pages** workflow
3. Click **Run workflow**

### Step 5: Access Your Game

After deployment completes (usually 1-2 minutes), your game will be available at:

```
https://yourusername.github.io/physics-lode-runner/
```

> Replace `yourusername` with your actual GitHub username!

## 📁 Project Structure

```
physics-lode-runner/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions deployment
├── public/                      # Static assets
├── src/
│   ├── components/
│   │   ├── GameCanvas.tsx      # Game rendering
│   │   └── QuestionModal.tsx   # Physics question UI
│   ├── data/
│   │   ├── levels.ts           # 5 game levels
│   │   └── questions.ts        # 25 physics questions
│   ├── hooks/
│   │   ├── useGame.ts          # Main game logic
│   │   └── useSound.ts         # Audio system
│   ├── types/
│   │   └── game.ts             # TypeScript types
│   ├── App.tsx                 # Main app component
│   └── main.tsx                # Entry point
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

## 📝 Customization

### Adding More Levels

Edit `src/data/levels.ts` and add new level objects:

```typescript
{
  id: 6,
  name: "Your Level Name",
  enemySpeed: 0.08,
  enemyCount: 7,
  goldCount: 5,
  map: [
    "####################",
    // ... your map design
  ],
  enemies: [
    { x: 10, y: 5 },
    // ... enemy positions
  ]
}
```

**Map Legend:**
- `#` = Brick wall
- `.` = Empty space
- `=` = Ladder
- `G` = Gold
- `S` = Player start position
- `E` = Enemy spawn point

### Adding More Questions

Edit `src/data/questions.ts` and add questions:

```typescript
{
  id: 26,
  question: "Your physics question here?",
  type: 'mcq', // or 'calculation'
  options: ["Option A", "Option B", "Option C", "Option D"],
  correctAnswer: "Option A",
  explanation: "Explanation of the answer",
  concepts: ["Topic 1", "Topic 2"]
}
```

## 📄 License

MIT License - feel free to use and modify!

## 🙏 Credits

- Physics questions from Singapore A-Level Physics examinations
- Built with [React](https://react.dev/), [Vite](https://vitejs.dev/), and [Tailwind CSS](https://tailwindcss.com/)

---

**Enjoy learning physics while gaming!** ⚡🎮
