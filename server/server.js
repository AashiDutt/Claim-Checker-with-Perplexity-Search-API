const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Extract domain from URL
function extractDomain(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace('www.', '');
  } catch {
    return url;
  }
}


// Main endpoint
app.post('/check-claim', async (req, res) => {
  try {
    const { claim } = req.body;

    if (!claim) {
      return res.status(400).json({ error: 'Claim is required' });
    }

    if (!process.env.PERPLEXITY_API_KEY) {
      return res.status(500).json({ 
        error: 'Perplexity API key not configured',
        sources: []
      });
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

    if (!response.ok) {
      throw new Error(`Perplexity API error: ${response.status}`);
    }

    const data = await response.json();
    const searchResults = data.results || [];
    
    if (searchResults.length === 0) {
      return res.json({
        claim,
        sources: [],
        totalSources: 0,
        explanation: 'No relevant sources found to verify this claim.',
        summary: 'No sources found for fact-checking.'
      });
    }

    // Sort results by freshness (most recent first) as secondary criteria
    // Perplexity already ranked by relevance, so we respect their order but prioritize recent content
    const sortedResults = searchResults.sort((a, b) => {
      // Parse dates (use last_updated if available, otherwise date)
      const dateA = new Date(a.last_updated || a.date || 0);
      const dateB = new Date(b.last_updated || b.date || 0);
      
      // Sort by date descending (most recent first)
      return dateB - dateA;
    });
    
    // Process top 3 sources from sorted results
    // Only include fields that Perplexity actually provides
    const sources = sortedResults.slice(0, 3).map((result) => ({
      url: result.url,
      title: result.title,
      snippet: result.snippet || '',
      domain: extractDomain(result.url),
      date: result.date || null,
      lastUpdated: result.last_updated || null
    }));

    const result = {
      claim,
      sources,
      totalSources: searchResults.length,
      explanation: `${searchResults.length} sources found, showing top 3.`,
      summary: `Found ${searchResults.length} relevant sources for fact-checking.`
    };

    res.json(result);

  } catch (error) {
    res.status(500).json({ 
      error: error.message,
      sources: []
    });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Make sure PERPLEXITY_API_KEY is set in .env file');
});