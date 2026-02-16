// Background script for the Second Brain OS extension
import { createContextMenus, handleContextMenuClick } from './contextMenus';

// Initialize the extension
chrome.runtime.onInstalled.addListener(() => {
    console.log('Second Brain OS extension installed');

    // Create context menus
    createContextMenus();
});

// Listen for context menu clicks
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'saveSelection') {
        // Send the selected text and URL to the content script
        chrome.tabs.sendMessage(sender.tab?.id as number, {
            action: 'getSelection',
            tabUrl: sender.tab?.url,
            tabTitle: sender.tab?.title
        });
    }

    if (request.action === 'savePage') {
        // Save the current page
        chrome.tabs.sendMessage(sender.tab?.id as number, {
            action: 'getPageContent',
            tabUrl: sender.tab?.url,
            tabTitle: sender.tab?.title
        });
    }

    if (request.action === 'saveScreenshot') {
        // Take a screenshot of the current page
        chrome.tabs.captureVisibleTab({ format: 'png' }, (screenshotUrl) => {
            if (screenshotUrl) {
                chrome.tabs.sendMessage(sender.tab?.id as number, {
                    action: 'saveScreenshot',
                    screenshotUrl,
                    tabUrl: sender.tab?.url,
                    tabTitle: sender.tab?.title
                });
            }
        });
    }
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener(handleContextMenuClick);

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'saveToSecondBrain') {
        // Here we would send the data to the Second Brain OS API
        console.log('Saving to Second Brain OS:', request.data);

        // TODO: Implement API call to save data to Second Brain OS
        // This would typically involve sending the data to your backend API
        saveToSecondBrainAPI(request.data)
            .then(response => {
                console.log('Successfully saved to Second Brain OS', response);
                sendResponse({ success: true });
            })
            .catch(error => {
                console.error('Error saving to Second Brain OS', error);
                sendResponse({ success: false, error: error.message });
            });

        // Return true to indicate that we'll send a response asynchronously
        return true;
    }
});

// Function to save data to Second Brain OS API
async function saveToSecondBrainAPI(data: any) {
    // In a real implementation, this would make an API call to your backend
    // For now, we'll just simulate the API call

    // Example API call (uncomment when backend is ready):
    /*
    const response = await fetch('http://localhost:3000/api/captures', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${await getAuthToken()}`
      },
      body: JSON.stringify(data)
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    
    return response.json();
    */

    // Simulate API call delay
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({ id: 'mock-id', message: 'Saved successfully' });
        }, 500);
    });
}

// Function to get authentication token (would integrate with Supabase auth)
async function getAuthToken(): Promise<string> {
    // In a real implementation, this would retrieve the user's auth token
    // For now, we'll return a mock token
    return 'mock-auth-token';
}