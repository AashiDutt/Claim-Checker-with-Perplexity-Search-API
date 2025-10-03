# Building a Claim Verification Browser Extension: A Complete Guide

In this comprehensive tutorial, we'll walk through the process of creating **ClaimChecker**—a powerful browser extension that verifies factual claims in real-time using AI-powered search. This project combines a Node.js backend with a Chrome extension to provide seamless fact-checking capabilities directly in your browser.

## What You'll Build

By the end of this tutorial, you'll have created:

- A **Node.js server** that processes claims using the Perplexity Search API
- A **Chrome browser extension** with a side panel interface
- A **content script** that enables text selection and claim verification
- A complete **full-stack application** for real-time fact-checking

## Prerequisites

Before we begin, ensure you have the following installed:

- **Node.js** (v16 or higher): [Download from nodejs.org](https://nodejs.org/)
- **npm**: Comes bundled with Node.js
- **Chrome browser**: For testing the extension
- **Perplexity API key**: [Get your free API key](https://www.perplexity.ai/settings/api)

## Project Structure Overview

Let's start by examining the project structure:

```
ClaimChecker/
├── server/                 # Node.js backend
│   ├── server.js          # Main server file
│   ├── package.json       # Dependencies
│   └── .env              # Environment variables
├── extension/             # Chrome extension
│   ├── manifest.json     # Extension configuration
│   ├── background.js     # Service worker
│   ├── content.js        # Content script
│   ├── sidepanel.html    # Extension UI
│   ├── sidepanel.js      # Panel logic
│   ├── popup.html        # Popup interface
│   └── popup.js          # Popup logic
└── README.md
```

## Step 1: Setting Up the Backend Server

### Initialize the Server

First, let's examine the server configuration:

```javascript
// server/server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
```

### Key Features of the Server

The server implements several important features:

1. **CORS Support**: Allows cross-origin requests from the browser extension
2. **Environment Variables**: Secure API key management
3. **Error Handling**: Comprehensive error handling for API failures
4. **Result Processing**: Intelligent sorting and filtering of search results

### The Core Claim Verification Logic

```javascript
app.post('/check-claim', async (req, res) => {
  try {
    const { claim } = req.body;
    
    if (!claim) {
      return res.status(400).json({ error: 'Claim is required' });
    }

    // Call Perplexity Search API
    const response = await fetch('https://api.perplexity.ai/search', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.PERPLEXITY_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        query: claim,
        max_results: 20,
        max_tokens_per_page: 1024
      })
    });

    // Process and return results
    const data = await response.json();
    // ... result processing logic
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

### Installing Dependencies

Navigate to the server directory and install the required packages:

```bash
cd server
npm install express cors dotenv tldts
```

### Environment Configuration

Create a `.env` file in the server directory:

```env
PERPLEXITY_API_KEY=your_actual_api_key_here
```

## Step 2: Understanding the Browser Extension

### Manifest V3 Configuration

The extension uses Manifest V3, the latest Chrome extension standard:

```json
{
  "manifest_version": 3,
  "name": "Claim Checker",
  "version": "1.0.0",
  "description": "Verify claims in articles using Perplexity Search API",
  "permissions": [
    "activeTab",
    "scripting",
    "storage",
    "sidePanel"
  ],
  "host_permissions": [
    "http://localhost:3000/*"
  ],
  "side_panel": {
    "default_path": "sidepanel.html"
  }
}
```

### Key Extension Components

1. **Background Script** (`background.js`): Manages extension lifecycle
2. **Content Script** (`content.js`): Injects functionality into web pages
3. **Side Panel** (`sidepanel.html/js`): Main user interface
4. **Popup** (`popup.html/js`): Quick access interface

## Step 3: Content Script Implementation

The content script enables text selection and claim verification:

```javascript
// extension/content.js
document.addEventListener('mouseup', function() {
  const selectedText = window.getSelection().toString().trim();
  
  if (selectedText.length > 10) {
    // Show verification option
    showVerificationButton(selectedText);
  }
});

function showVerificationButton(text) {
  // Create and display verification button
  const button = document.createElement('div');
  button.innerHTML = '🔍 Verify Claim';
  button.style.cssText = `
    position: absolute;
    background: #007bff;
    color: white;
    padding: 8px 12px;
    border-radius: 4px;
    cursor: pointer;
    z-index: 10000;
  `;
  
  document.body.appendChild(button);
}
```

## Step 4: Side Panel Interface

The side panel provides the main user interface:

```html
<!-- extension/sidepanel.html -->
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Claim Checker</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 20px; }
    .claim-input { width: 100%; padding: 10px; margin: 10px 0; }
    .verify-btn { background: #007bff; color: white; padding: 10px 20px; border: none; border-radius: 4px; }
    .result { margin-top: 20px; padding: 15px; background: #f8f9fa; border-radius: 4px; }
  </style>
</head>
<body>
  <h2>🔍 Claim Checker</h2>
  <textarea id="claimInput" class="claim-input" placeholder="Enter or paste the claim you want to verify..."></textarea>
  <button id="verifyBtn" class="verify-btn">Verify Claim</button>
  <div id="results" class="result"></div>
  
  <script src="sidepanel.js"></script>
</body>
</html>
```

## Step 5: Running the Application

### Start the Server

```bash
cd server
npm start
```

You should see:
```
Server running on http://localhost:3000
Make sure PERPLEXITY_API_KEY is set in .env file
```

### Load the Extension

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top-right)
3. Click "Load unpacked"
4. Select the `extension` folder
5. The ClaimChecker icon should appear in your toolbar

## Step 6: Testing the Application

### Basic Testing Workflow

1. **Visit any webpage** with text content
2. **Select text** you want to verify (minimum 10 characters)
3. **Click the extension icon** to open the side panel
4. **Click "Verify Claim"** to process the selected text
5. **Review the results** showing sources and verification status

### Example Usage Scenarios

- **News Articles**: Verify claims in news stories
- **Social Media**: Check posts for accuracy
- **Academic Papers**: Verify research claims
- **Blog Posts**: Fact-check blog content

## Advanced Features

### Result Processing

The application includes sophisticated result processing:

```javascript
// Sort results by freshness and relevance
const sortedResults = searchResults.sort((a, b) => {
  const dateA = new Date(a.last_updated || a.date || 0);
  const dateB = new Date(b.last_updated || b.date || 0);
  return dateB - dateA;
});

// Process top 3 sources
const sources = sortedResults.slice(0, 3).map((result) => ({
  url: result.url,
  title: result.title,
  snippet: result.snippet || '',
  domain: extractDomain(result.url),
  date: result.date || null
}));
```

### Error Handling

Comprehensive error handling ensures a smooth user experience:

```javascript
try {
  const response = await fetch('http://localhost:3000/check-claim', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ claim: selectedText })
  });
  
  if (!response.ok) {
    throw new Error(`Server error: ${response.status}`);
  }
  
  const data = await response.json();
  displayResults(data);
} catch (error) {
  showError(`Verification failed: ${error.message}`);
}
```

## Troubleshooting Common Issues

### Server Issues

- **Port 3000 in use**: Change the PORT in `server.js`
- **API key not working**: Verify your Perplexity API key
- **CORS errors**: Ensure the server is running and accessible

### Extension Issues

- **Extension not loading**: Check manifest.json syntax
- **Content script not working**: Verify permissions in manifest
- **Side panel not opening**: Check Chrome extension permissions

## Next Steps and Enhancements

### Potential Improvements

1. **Multiple API Sources**: Integrate additional fact-checking APIs
2. **User Authentication**: Add user accounts and claim history
3. **Batch Processing**: Verify multiple claims simultaneously
4. **Mobile Support**: Create mobile app versions
5. **Analytics**: Track verification patterns and accuracy

### Deployment Options

- **Heroku**: Deploy the server to Heroku
- **Chrome Web Store**: Publish the extension
- **Firebase**: Use Firebase for hosting and database
- **AWS**: Scale with AWS services

## Conclusion

Congratulations! You've successfully built a complete claim verification system that combines:

- **Backend API** for processing claims
- **Browser extension** for seamless user experience
- **Real-time verification** using AI-powered search
- **Professional UI/UX** with modern design principles

This project demonstrates the power of combining web technologies to solve real-world problems. The ClaimChecker can be extended in numerous ways to provide even more sophisticated fact-checking capabilities.

### Key Takeaways

- **Full-stack development** with Node.js and browser extensions
- **API integration** with external services
- **User experience design** for browser extensions
- **Error handling** and robust application architecture
- **Real-world application** of web development skills

### Further Learning

- Explore [Chrome Extension APIs](https://developer.chrome.com/docs/extensions/)
- Learn about [Perplexity API documentation](https://docs.perplexity.ai/)
- Study [Node.js best practices](https://nodejs.org/en/docs/guides/)
- Practice [JavaScript ES6+ features](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

Happy coding, and may your claims always be verified! 🚀
