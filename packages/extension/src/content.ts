// Content script for the Second Brain OS extension

// Listen for messages from the background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    switch (request.action) {
        case 'getSelection':
            // Get the currently selected text
            const selectedText = window.getSelection()?.toString().trim();

            if (selectedText) {
                // Send the selected text to the background script to save
                chrome.runtime.sendMessage({
                    action: 'saveToSecondBrain',
                    data: {
                        type: 'highlight',
                        content: selectedText,
                        metadata: {
                            url: request.tabUrl,
                            title: request.tabTitle,
                            source: 'chrome-extension',
                            selectedAt: new Date().toISOString()
                        }
                    }
                });
            } else {
                alert('Please select some text to save.');
            }
            break;

        case 'getPageContent':
            // Get the current page's content
            const pageTitle = document.title;
            const pageUrl = window.location.href;
            const pageContent = extractPageContent();

            // Send the page content to the background script to save
            chrome.runtime.sendMessage({
                action: 'saveToSecondBrain',
                data: {
                    type: 'bookmark',
                    content: pageContent,
                    metadata: {
                        url: pageUrl,
                        title: pageTitle,
                        source: 'chrome-extension',
                        savedAt: new Date().toISOString()
                    }
                }
            });
            break;

        case 'saveScreenshot':
            // The screenshot was captured by the background script and passed here
            // Save the screenshot to Second Brain OS
            chrome.runtime.sendMessage({
                action: 'saveToSecondBrain',
                data: {
                    type: 'screenshot',
                    content: 'Screenshot captured from ' + request.tabUrl,
                    metadata: {
                        url: request.tabUrl,
                        title: request.tabTitle,
                        source: 'chrome-extension',
                        screenshotUrl: request.screenshotUrl,
                        savedAt: new Date().toISOString()
                    }
                }
            });
            break;
    }
});

// Function to extract meaningful content from the page
function extractPageContent(): string {
    // Remove script and style elements
    const scripts = document.querySelectorAll('script, style, nav, footer, aside');
    const clonedDocument = document.cloneNode(true) as Document;

    scripts.forEach(script => {
        const elementInClone = clonedDocument.querySelector(script.tagName.toLowerCase());
        if (elementInClone) {
            elementInClone.remove();
        }
    });

    // Get the main content - try common selectors for main content
    const mainContentSelectors = [
        'main',
        'article',
        '[role="main"]',
        '#content',
        '.content',
        '.post',
        '.article',
        'body'
    ];

    let contentElement: HTMLElement | null = null;

    for (const selector of mainContentSelectors) {
        contentElement = clonedDocument.querySelector(selector);
        if (contentElement) {
            break;
        }
    }

    // If no main content found, use body
    if (!contentElement) {
        contentElement = clonedDocument.body;
    }

    // Extract text content
    let content = contentElement ? contentElement.textContent || '' : '';

    // Clean up the content
    content = content
        .replace(/\s+/g, ' ') // Replace multiple whitespace with single space
        .replace(/\n\s*\n/g, '\n') // Remove extra newlines
        .trim();

    // Limit content length to prevent overly large payloads
    if (content.length > 5000) {
        content = content.substring(0, 5000) + '... [truncated]';
    }

    return content;
}

// Add a toolbar button for saving the current page
function addToolbarButton() {
    // Check if button already exists
    if (document.getElementById('second-brain-toolbar-button')) {
        return;
    }

    const button = document.createElement('div');
    button.id = 'second-brain-toolbar-button';
    button.innerHTML = `
    <style>
      #second-brain-toolbar-button {
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10000;
        background: linear-gradient(135deg, #a78bfa, #22d3ee);
        color: white;
        border: none;
        border-radius: 50%;
        width: 50px;
        height: 50px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        font-size: 20px;
        opacity: 0.9;
      }
      
      #second-brain-toolbar-button:hover {
        opacity: 1;
        transform: scale(1.05);
      }
    </style>
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"></path>
    </svg>
  `;

    button.title = 'Save to Second Brain OS';

    button.addEventListener('click', () => {
        // Send message to save the current page
        chrome.runtime.sendMessage({
            action: 'savePage'
        });
    });

    document.body.appendChild(button);
}

// Add the toolbar button when the page loads
window.addEventListener('load', () => {
    // Add toolbar button after a delay to ensure page is fully loaded
    setTimeout(addToolbarButton, 1000);
});

// Also add the button when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        setTimeout(addToolbarButton, 1000);
    });
} else {
    setTimeout(addToolbarButton, 1000);
}