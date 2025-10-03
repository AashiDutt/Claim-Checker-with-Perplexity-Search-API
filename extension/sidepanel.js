let claimCounter = 0;
let currentHighlights = new Map();

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'highlightClaimInPanel') {
    const claimId = request.claimId;
    const claimElement = document.getElementById(`sidepanel-${claimId}`);
    
    if (claimElement) {
      claimElement.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'center' 
      });
      
      claimElement.classList.add('highlighted');
      
      claimElement.style.animation = 'pulse 1s ease-in-out';
      
      setTimeout(() => {
        claimElement.classList.remove('highlighted');
        claimElement.style.animation = '';
      }, 3000);
    }
  }
});

document.getElementById('check-btn').addEventListener('click', async () => {
    const button = document.getElementById('check-btn');
    const container = document.getElementById('claims-container');
    const status = document.getElementById('status');
    
    button.disabled = true;
    container.innerHTML = '<div class="loading">Extracting claims...</div>';
    status.textContent = '';
    
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      await chrome.tabs.sendMessage(tab.id, { action: 'removeHighlights' });
    } catch (error) {
    }
    
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
      const response = await chrome.tabs.sendMessage(tab.id, { action: 'extractClaims' });
      
      if (!response || !response.claims || response.claims.length === 0) {
        container.innerHTML = '<div class="no-claims">No claims found on this page.</div>';
        button.disabled = false;
        return;
      }
      
      status.textContent = `Found ${response.claims.length} claims. Checking...`;
      container.innerHTML = '';
      
      for (let i = 0; i < response.claims.length; i++) {
        const claim = response.claims[i];
        const claimId = `claim-${++claimCounter}`;
        status.textContent = `Checking claim ${i + 1} of ${response.claims.length}...`;
        
        try {
          await chrome.tabs.sendMessage(tab.id, { 
            action: 'highlightClaim', 
            claim, 
            claimId 
          });
        } catch (error) {

        }
        
        const claimDiv = document.createElement('div');
        claimDiv.className = 'claim-item';
        claimDiv.id = `sidepanel-${claimId}`;
        claimDiv.innerHTML = `
          <div class="claim-text">${escapeHtml(claim)}</div>
          <div class="loading">Verifying...</div>
        `;
        container.appendChild(claimDiv);

        chrome.runtime.sendMessage(
          { action: 'checkClaim', claim },
          (checkResponse) => {
            if (checkResponse.success) {
              const result = checkResponse.result;
              
              const sourcesHtml = result.sources && result.sources.length > 0 ? 
                `<div class="claim-sources">
                  ${result.sources.map(s => `
                    <div class="source-item">
                      <a href="${s.url}" target="_blank" class="source-link">
                        ${s.title || s.domain}
                      </a>
                      <div class="source-domain">
                        ${s.domain}
                        ${s.lastUpdated || s.date ? ` • ${new Date(s.lastUpdated || s.date).toLocaleDateString()}` : ''}
                      </div>
                      ${s.snippet ? `<div class="source-snippet">${escapeHtml(s.snippet.substring(0, 150))}${s.snippet.length > 150 ? '...' : ''}</div>` : ''}
                    </div>
                  `).join('')}
                </div>` : 
                '<div class="claim-sources">No sources found</div>';
              
              claimDiv.innerHTML = `
                <div class="claim-text">${escapeHtml(claim)}</div>
                ${sourcesHtml}
              `;
              
              currentHighlights.set(claimId, claimDiv);
            } else {
              claimDiv.innerHTML = `
                <div class="claim-text">${escapeHtml(claim)}</div>
                <div class="error">Error: ${checkResponse.error}</div>
              `;
            }
          }
        );
        
        if (i < response.claims.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
      
      status.textContent = 'All claims checked! Click highlighted text on the page to jump to the corresponding claim details.';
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
