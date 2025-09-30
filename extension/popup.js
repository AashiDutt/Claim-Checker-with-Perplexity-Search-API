document.getElementById('check-btn').addEventListener('click', async () => {
    const button = document.getElementById('check-btn');
    const container = document.getElementById('claims-container');
    const status = document.getElementById('status');
    
    button.disabled = true;
    container.innerHTML = '<div class="loading">Extracting claims...</div>';
    status.textContent = '';
    
    try {
      // Get active tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      // Extract claims from the page
      const response = await chrome.tabs.sendMessage(tab.id, { action: 'extractClaims' });
      
      if (!response || !response.claims || response.claims.length === 0) {
        container.innerHTML = '<div class="error">No claims found on this page.</div>';
        button.disabled = false;
        return;
      }
      
      status.textContent = `Found ${response.claims.length} claims. Checking...`;
      container.innerHTML = '';
      
      // Check each claim
      for (let i = 0; i < response.claims.length; i++) {
        const claim = response.claims[i];
        status.textContent = `Checking claim ${i + 1} of ${response.claims.length}...`;
        
        // Create claim element
        const claimDiv = document.createElement('div');
        claimDiv.className = 'claim-item';
        claimDiv.innerHTML = `
          <div class="claim-text">${escapeHtml(claim)}</div>
          <div class="loading">Verifying...</div>
        `;
        container.appendChild(claimDiv);
        
        // Check claim via background script
        chrome.runtime.sendMessage(
          { action: 'checkClaim', claim },
          (checkResponse) => {
            if (checkResponse.success) {
              const result = checkResponse.result;
              const confidenceBar = result.confidence ? 
                `<div class="confidence-bar">
                  <div class="confidence-fill" style="width: ${result.confidence}%"></div>
                  <span class="confidence-text">${result.confidence}% confidence</span>
                </div>` : '';
              
              const explanation = result.explanation ? 
                `<div class="claim-explanation">${escapeHtml(result.explanation)}</div>` : '';
              
              const rebuttal = result.rebuttal ? 
                `<div class="claim-rebuttal">
                  <strong>Counter-argument:</strong> ${escapeHtml(result.rebuttal)}
                </div>` : '';
              
              const sourcesHtml = result.sources && result.sources.length > 0 ? 
                `<div class="claim-sources">
                  <strong>Sources (${result.sources.length}):</strong>
                  ${result.sources.map(s => `
                    <div class="source-item">
                      <a href="${s.url}" target="_blank" class="source-link">
                        ${s.domain || s.title}
                      </a>
                      ${s.snippet ? `<div class="source-snippet">${escapeHtml(s.snippet)}</div>` : ''}
                    </div>
                  `).join('')}
                </div>` : 
                '<div class="claim-sources">No sources found</div>';
              
              claimDiv.innerHTML = `
                <div class="claim-text">${escapeHtml(claim)}</div>
                <div class="claim-verdict verdict-${result.verdict.toLowerCase()}">
                  ${result.verdict}
                </div>
                ${confidenceBar}
                ${explanation}
                ${rebuttal}
                ${sourcesHtml}
              `;
            } else {
              claimDiv.innerHTML = `
                <div class="claim-text">${escapeHtml(claim)}</div>
                <div class="error">Error: ${checkResponse.error}</div>
              `;
            }
          }
        );
        
        // Rate limiting: wait a bit between requests
        if (i < response.claims.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
      
      status.textContent = 'All claims checked!';
      button.disabled = false;
      
    } catch (error) {
      container.innerHTML = `<div class="error">Error: ${error.message}</div>`;
      button.disabled = false;
      status.textContent = '';
    }
  });
  
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }