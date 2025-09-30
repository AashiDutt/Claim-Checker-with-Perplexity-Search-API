# 🔍 Claim Checker

> A Chrome extension that automatically extracts and verifies claims from web articles using AI-powered fact-checking with Perplexity's Search API.

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-blue?style=flat-square&logo=google-chrome)
![Node.js](https://img.shields.io/badge/Node.js-v18+-green?style=flat-square&logo=node.js)
![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)

## ✨ Features

- 🤖 **AI-Powered Verification** - Leverages Perplexity's Search API for real-time fact-checking
- 🔍 **Smart Claim Extraction** - Automatically identifies factual claims using intelligent heuristics
- 🎯 **Interactive Highlighting** - Click highlighted text on webpages to jump to verification details
- 📚 **Source Attribution** - View top credible sources with domain information and snippets
- 📱 **Side Panel Interface** - Clean, spacious UI that doesn't interrupt your browsing experience
- ⚡ **Real-Time Processing** - Get instant results as claims are detected and verified
- 🎨 **Beautiful UI** - Modern design with smooth animations and visual feedback

---

## 📸 Demo

![Claim Checker Demo](https://via.placeholder.com/800x450?text=Add+Your+Demo+Screenshot+Here)

*Replace with actual screenshots showing the extension in action*

---

## 🚀 Quick Start

### Prerequisites

Before you begin, ensure you have the following installed:

- **Chrome Browser** v114+ (for side panel support)
- **Node.js** v18 or higher
- **Perplexity API Key** ([Get one free here](https://docs.perplexity.ai/))

### Installation

#### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/claim-checker.git
cd claim-checker
```

#### 2. Set Up the Server

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Create .env file with your API key
echo "PERPLEXITY_API_KEY=your_api_key_here" > .env

# Start the server
npm start
```

> **📝 Note:** Get your Perplexity API key from [Perplexity API Settings](https://docs.perplexity.ai/). Free tier available!

#### 3. Load the Chrome Extension

1. Open Chrome and go to `chrome://extensions/`
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **Load unpacked**
4. Select the `extension` folder from the project directory
5. The Claim Checker extension icon should now appear in your toolbar 🎉

### Usage

1. **Navigate** to any webpage with articles or claims
2. **Click** the Claim Checker extension icon in your toolbar
3. The side panel opens automatically
4. Click **"Check Claims on This Page"**
5. Watch as claims are highlighted and verified in real-time
6. **Click highlighted text** on the page to view detailed verification results

---

## 🛠️ Tech Stack

### Extension
- **Manifest V3** - Latest Chrome extension architecture
- **Content Scripts** - DOM manipulation and text extraction
- **Side Panel API** - Chrome 114+ native side panel
- **Vanilla JavaScript** - No framework overhead for optimal performance

### Backend Server
- **Node.js** - Runtime environment
- **Express.js** - Web server framework
- **Perplexity Search API** - AI-powered search and verification
- **CORS** - Cross-origin resource sharing

---

## 🎯 How It Works

### 1. **Intelligent Claim Detection**

The extension scans articles for verifiable claims by identifying:

- 📊 **Statistical claims** - Percentages, numbers, data points
- 🔬 **Research findings** - "Study shows", "Research found"
- 👨‍🔬 **Expert statements** - "Experts say", "According to"
- 📈 **Predictive statements** - "Will increase", "Could affect"
- ⚖️ **Comparative data** - "More than", "Less than", "At least"

### 2. **AI-Powered Verification**

Each extracted claim is:

1. Sent to Perplexity's Search API
2. Cross-referenced with up-to-date web sources
3. Analyzed for credibility and relevance
4. Ranked by freshness and reliability

### 3. **Interactive Results**

- 🎨 Claims are highlighted in **gold** on the original webpage
- 📋 Verification results appear in the **side panel**
- 🔗 **Click any highlight** to jump to its detailed verification
- 📚 View **source links** with snippets for further reading

---

## ⚙️ Configuration

### Server Port

Default: `http://localhost:3000`

To change the port, edit `server/server.js`:

```javascript
const PORT = 3000; // Change to your preferred port
```

Then update the extension's `background.js`:

```javascript
const SERVER_URL = 'http://localhost:YOUR_PORT';
```

### Claim Detection Sensitivity

Customize claim detection patterns in `extension/content.js`:

```javascript
const claimKeywords = [
  /\d+%/,                              // Percentages
  /\d+\s+(million|billion|thousand)/i, // Large numbers
  /according to/i,                     // Attribution
  // Add your custom patterns here
];
```

### Styling

Modify the appearance:
- **Side panel** - `extension/sidepanel.html` (CSS in `<style>` tag)
- **Highlights** - `extension/content.js` (inline styles in `highlightTextOnPage()`)

---

## 🐛 Troubleshooting

<details>
<summary><b>❌ "No claims found on this page"</b></summary>

- The page may contain primarily opinion or subjective content
- Try refreshing and checking again
- Some sites load content dynamically - wait for full page load
</details>

<details>
<summary><b>❌ "Perplexity API key not configured"</b></summary>

- Ensure your `.env` file exists in the `server/` directory
- Verify the API key format: `PERPLEXITY_API_KEY=pplx-xxxxx`
- Restart the Node.js server after adding the key
</details>

<details>
<summary><b>❌ Server connection errors</b></summary>

- Verify the server is running: `http://localhost:3000/health` should return `{"status":"ok"}`
- Check no other service is using port 3000
- Ensure firewall isn't blocking local connections
</details>

<details>
<summary><b>❌ Side panel not opening</b></summary>

- Update to Chrome 114 or higher
- Reload the extension from `chrome://extensions/`
- Check that the `sidePanel` permission is granted
</details>

<details>
<summary><b>❌ Highlights not working</b></summary>

- Some websites block content script injection (CSP policies)
- Try on different websites to verify functionality
- Check browser console (F12) for errors
</details>

### Debug Mode

To view detailed logs:

1. Right-click the extension icon → **Inspect side panel**
2. Open **Console** tab in DevTools
3. Look for error messages or warnings

---

## 📁 Project Structure

```
claim-checker/
├── extension/
│   ├── background.js       # Service worker, handles API communication
│   ├── content.js          # Extracts claims, manages highlighting
│   ├── manifest.json       # Extension configuration
│   ├── popup.html          # Popup UI (fallback)
│   ├── popup.js            # Popup logic
│   ├── sidepanel.html      # Side panel UI
│   └── sidepanel.js        # Side panel logic
├── server/
│   ├── server.js           # Express server, Perplexity API integration
│   ├── package.json        # Node dependencies
│   └── .env                # API keys (create this)
└── README.md               # This file
```

---

## 🔒 Privacy & Security

- **No data collection** - Your browsing data stays local
- **Direct API calls** - Server only proxies to Perplexity API
- **Open source** - Full transparency, audit the code yourself
- **Local processing** - Claim extraction happens in your browser

---

## 🚧 Roadmap

- [ ] Support for more languages
- [ ] Offline claim caching
- [ ] User preferences/settings
- [ ] Claim history tracking
- [ ] Export verification reports
- [ ] Browser compatibility (Firefox, Edge)
- [ ] Confidence scoring visualization
- [ ] Custom source filtering

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/AmazingFeature`)
3. **Commit** your changes (`git commit -m 'Add some AmazingFeature'`)
4. **Push** to the branch (`git push origin feature/AmazingFeature`)
5. **Open** a Pull Request

### Development Guidelines

- Follow existing code style and formatting
- Test thoroughly on multiple websites
- Update documentation for new features
- Keep commits atomic and descriptive

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Perplexity AI** - For providing the Search API
- **Chrome Extensions Team** - For the Side Panel API
- **Contributors** - Thank you for your improvements!

---

## 📞 Support & Contact

- 🐛 **Bug Reports**: [Open an issue](https://github.com/yourusername/claim-checker/issues)
- 💡 **Feature Requests**: [Start a discussion](https://github.com/yourusername/claim-checker/discussions)
- 📧 **Email**: your.email@example.com
- 🐦 **Twitter**: [@yourhandle](https://twitter.com/yourhandle)

---

<div align="center">

**Built with ❤️ for a misinformation-free world**

*Claim Checker - Because truth shouldn't be hard to find.*

[⬆ Back to Top](#-claim-checker)

</div>