// Extract article text from the page
function extractArticleText() {
    // Try common article selectors
    const selectors = [
      'article',
      '[role="article"]',
      '.article-content',
      '.post-content',
      '.entry-content',
      'main'
    ];
  
    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element) {
        return element.innerText;
      }
    }
  
    // Fallback to body text
    return document.body.innerText;
  }
  
  // Extract claims from text using heuristics
  function extractClaims(text) {
    // Find complete sentences by looking for sentence boundaries
    const sentenceMatches = text.match(/[^.!?]*[.!?]+/g) || [];
    const sentences = sentenceMatches
      .map(s => s.trim())
      .filter(s => s.length > 20 && s.length < 1000);
  
    // Heuristics for "claimy" sentences
    const claimKeywords = [
      /\d+%/,  // percentages
      /\d+\s+(million|billion|thousand|trillion)/i,  // large numbers
      /according to/i,
      /study shows/i,
      /research found/i,
      /scientists/i,
      /experts/i,
      /will|would|could|should/i,
      /increase|decrease|rise|fall/i,
      /more than|less than|at least/i,
      /proven|showed|demonstrated/i,
      /investment|invest|create|generate/i,  // economic terms
      /jobs|employment|economy/i,  // economic terms
      /ripple effect|impact|effect/i  // economic impact terms
    ];
  
    const claims = [];
    
    for (const sentence of sentences) {
      // Check if sentence contains claim indicators
      const hasClaimKeyword = claimKeywords.some(regex => regex.test(sentence));
      
      // Avoid navigation, UI elements, etc.
      const isValidLength = sentence.length > 30 && sentence.length < 800;
      const notNavigation = !/(click here|read more|subscribe|sign up|menu|home|cookie|privacy)/i.test(sentence);
      const hasCompleteThought = /[.!?]$/.test(sentence) || sentence.length > 50;
      
      if (hasClaimKeyword && isValidLength && notNavigation && hasCompleteThought) {
        // Clean up the sentence
        let cleanSentence = sentence
          .replace(/\s+/g, ' ')  // normalize whitespace
          .replace(/^\s*[-•]\s*/, '')  // remove bullet points
          .trim();
        
        // Only add if it's a complete sentence or long enough
        if (cleanSentence.length > 30) {
          claims.push(cleanSentence);
        }
      }
    }
  
    // Limit to top 10 most "claimy" sentences
    return claims.slice(0, 10);
  }
  
// Store highlighted elements and their IDs
let highlightedElements = new Map();
let claimIdCounter = 0;

// Function to highlight text on the page
function highlightTextOnPage(claim, claimId) {
  const text = document.body.innerText;
  const claimWords = claim.toLowerCase().split(/\s+/).filter(word => word.length > 3);
  
  if (claimWords.length < 3) return null;
  
  // Find the best matching text on the page
  const sentences = text.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 20);
  let bestMatch = null;
  let bestScore = 0;
  
  for (const sentence of sentences) {
    const sentenceWords = sentence.toLowerCase().split(/\s+/);
    let score = 0;
    
    for (const word of claimWords) {
      if (sentenceWords.some(sw => sw.includes(word) || word.includes(sw))) {
        score++;
      }
    }
    
    if (score > bestScore && score >= Math.min(3, claimWords.length * 0.5)) {
      bestScore = score;
      bestMatch = sentence;
    }
  }
  
  if (!bestMatch) return null;
  
  // Find and highlight the matching text
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    null,
    false
  );
  
  let node;
  while (node = walker.nextNode()) {
    if (node.textContent.includes(bestMatch)) {
      const parent = node.parentElement;
      if (parent && !parent.classList.contains('claim-highlight')) {
        const highlight = document.createElement('span');
        highlight.className = 'claim-highlight';
        highlight.id = `claim-${claimId}`;
        highlight.style.cssText = `
          background: linear-gradient(120deg, #fbbf24 0%, #f59e0b 100%);
          padding: 2px 4px;
          border-radius: 3px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.2);
          cursor: pointer;
          transition: all 0.2s ease;
          position: relative;
        `;
        
        // Wrap the text
        const textContent = node.textContent;
        const index = textContent.indexOf(bestMatch);
        if (index !== -1) {
          const before = textContent.substring(0, index);
          const after = textContent.substring(index + bestMatch.length);
          
          const beforeNode = document.createTextNode(before);
          const afterNode = document.createTextNode(after);
          
          highlight.textContent = bestMatch;
          node.parentNode.insertBefore(beforeNode, node);
          node.parentNode.insertBefore(highlight, node);
          node.parentNode.insertBefore(afterNode, node);
          node.parentNode.removeChild(node);
          
          // Add hover effect
          highlight.addEventListener('mouseenter', () => {
            highlight.style.transform = 'scale(1.05)';
            highlight.style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)';
          });
          
          highlight.addEventListener('mouseleave', () => {
            highlight.style.transform = 'scale(1)';
            highlight.style.boxShadow = '0 1px 3px rgba(0,0,0,0.2)';
          });
          
          // Add click handler to scroll to corresponding claim in side panel
          highlight.addEventListener('click', () => {
            // Send message to side panel to highlight the corresponding claim
            chrome.runtime.sendMessage({
              action: 'highlightClaimInPanel',
              claimId: claimId
            });
            
            // Add visual feedback
            highlight.style.background = 'linear-gradient(120deg, #10b981 0%, #059669 100%)';
            setTimeout(() => {
              highlight.style.background = 'linear-gradient(120deg, #fbbf24 0%, #f59e0b 100%)';
            }, 1000);
          });
          
          // Store reference
          highlightedElements.set(claimId, highlight);
          return claimId;
        }
      }
      break;
    }
  }
  
  return null;
}

// Function to remove highlights
function removeHighlights() {
  highlightedElements.forEach((element, claimId) => {
    if (element && element.parentNode) {
      const parent = element.parentNode;
      const text = element.textContent;
      const textNode = document.createTextNode(text);
      parent.insertBefore(textNode, element);
      parent.removeChild(element);
    }
  });
  highlightedElements.clear();
}

// Listen for messages from side panel
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'extractClaims') {
    const text = extractArticleText();
    const claims = extractClaims(text);
    sendResponse({ claims, url: window.location.href });
  } else if (request.action === 'highlightClaim') {
    const { claim, claimId } = request;
    const highlightId = highlightTextOnPage(claim, claimId);
    sendResponse({ success: true, highlightId });
  } else if (request.action === 'removeHighlights') {
    removeHighlights();
    sendResponse({ success: true });
  }
  return true;
});