# Color Sort Puzzle Game

A relaxing and engaging color sorting puzzle game built with vanilla HTML, CSS, and JavaScript. Sort colored balls into tubes by matching colors to solve each level.

![Game Preview](https://img.shields.io/badge/Game-Color%20Sort%20Puzzle-blue)
![Technology](https://img.shields.io/badge/Tech-HTML%2FCSS%2FJS-green)
![License](https://img.shields.io/badge/License-MIT-yellow)

## 🎮 Game Features

- **40 Progressive Levels**: Difficulty increases with more tubes and colors
- **Intuitive Controls**: Click/tap or drag and drop to move balls between tubes
- **Undo/Redo System**: Take back moves and try different strategies
- **Hint System**: Get suggestions when you're stuck
- **Smooth Animations**: Beautiful particle effects and bounce animations
- **Sound & Haptics**: Audio feedback and vibration support
- **Responsive Design**: Works perfectly on desktop and mobile devices
- **Modern UI**: Clean, dark theme with gradient backgrounds

## 🎯 How to Play

1. **Objective**: Sort all colored balls so that each tube contains only one color
2. **Rules**:
   - Only move the top ball from any tube
   - You can only place a ball on an empty tube or on a ball of the same color
   - Each tube has a limited capacity (4-5 balls)
3. **Controls**:
   - **Click/Tap**: Select a tube, then click another tube to move the ball
   - **Drag**: Drag a ball directly to another tube
   - **Buttons**: Use Undo, Redo, and Hint buttons for assistance

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- No additional dependencies required!

### Installation

1. **Clone or Download** the project files:
   ```bash
   git clone <repository-url>
   # or download the ZIP file and extract it
   ```

2. **Open the Game**:
   - Navigate to the project folder
   - Open `index.html` in your web browser
   - Start playing immediately!

### Alternative: Live Server
If you want to serve the files locally:
```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (if you have http-server installed)
npx http-server

# Using PHP
php -S localhost:8000
```
Then visit `http://localhost:8000` in your browser.

```
## 🛠️ Technical Details

### Technologies Used
- **HTML5**: Semantic markup and accessibility
- **CSS3**: Modern styling with Tailwind CSS framework, custom animations, and responsive design
- **Vanilla JavaScript**: Complete game logic without external dependencies
- **Web APIs**: Pointer events, audio, vibration, and local storage

### Key Features Implementation
- **Procedural Level Generation**: Uses seeded random number generation for consistent levels
- **Drag & Drop**: Custom pointer event handling for smooth interactions
- **Game State Management**: Undo/redo stack with move validation
- **Responsive Layout**: Dynamic grid layout based on container width
- **Audio System**: Built-in sound effects using data URIs
- **Particle Effects**: CSS animations for visual feedback

### Browser Compatibility
- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 12+
- ✅ Edge 79+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 🎨 Customization

### Adding New Colors
Edit the `palette` array in `main.js`:
```javascript
const palette = [
    '#ef4444', '#f97316', '#f59e0b', // Add your colors here
    // ... existing colors
];
```

### Adjusting Difficulty
Modify these constants in `main.js`:
```javascript
const MAX_LEVELS = 40;        // Total number of levels
const tubeCapacity = 4;       // Balls per tube
const numColors = 3;          // Number of colors per level
```

### Styling Changes
The game uses Tailwind CSS classes. You can:
- Modify the color scheme in the CSS variables
- Change animations in the `<style>` section of `index.html`
- Adjust the responsive breakpoints in the layout function

## 🎵 Audio & Effects

The game includes:
- **Move Sound**: Subtle audio feedback for ball movements
- **Win Sound**: Celebration sound when completing a level
- **Particle Effects**: Colorful burst animation on level completion
- **Haptic Feedback**: Vibration on supported devices
- **Visual Animations**: Bounce effects and smooth transitions

## 📱 Mobile Support

The game is fully optimized for mobile devices:
- Touch-friendly interface
- Responsive layout that adapts to screen size
- Drag and drop works with touch gestures
- Haptic feedback on supported devices
- Optimized performance for mobile browsers

## 🔧 Development

### Running in Development Mode
1. Open `index.html` in your browser
2. Use browser developer tools for debugging
3. The game runs entirely client-side - no server required

### Code Structure
- **Game Logic**: All game mechanics in `main.js`
- **UI Components**: HTML structure with Tailwind CSS classes
- **State Management**: Simple object-based state with undo/redo
- **Event Handling**: Pointer events for cross-platform compatibility

## 🐛 Troubleshooting

### Common Issues
- **No Sound**: Check browser audio permissions and sound settings
- **Touch Not Working**: Ensure you're using a modern browser
- **Layout Issues**: Try refreshing the page or clearing browser cache

### Performance Tips
- Close other browser tabs for better performance
- Use a modern browser for optimal experience
- Disable browser extensions if experiencing issues

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs or issues
- Suggest new features
- Submit pull requests
- Improve documentation

## 🙏 Acknowledgments

- Built with [Tailwind CSS](https://tailwindcss.com/) for styling
- Uses [Inter font](https://fonts.google.com/specimen/Inter) for typography
- Inspired by popular color sort puzzle games

---

**Enjoy playing!** 🎮✨

For questions or support, please open an issue in the repository.
