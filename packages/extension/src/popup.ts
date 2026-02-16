// Popup script for the Second Brain OS extension

document.addEventListener('DOMContentLoaded', () => {
    // Get the current active tab
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const currentTab = tabs[0];

        // Get elements
        const savePageBtn = document.getElementById('save-page');
        const saveSelectionBtn = document.getElementById('save-selection');
        const takeScreenshotBtn = document.getElementById('take-screenshot');

        // Add event listeners
        if (savePageBtn) {
            savePageBtn.addEventListener('click', () => {
                // Send message to background script to save the current page
                chrome.runtime.sendMessage({
                    action: 'savePage'
                });

                // Close the popup after clicking
                window.close();
            });
        }

        if (saveSelectionBtn) {
            saveSelectionBtn.addEventListener('click', () => {
                // Send message to content script to get selection
                chrome.tabs.sendMessage(currentTab.id as number, {
                    action: 'getSelection',
                    tabUrl: currentTab.url,
                    tabTitle: currentTab.title
                });

                // Close the popup after clicking
                window.close();
            });
        }

        if (takeScreenshotBtn) {
            takeScreenshotBtn.addEventListener('click', () => {
                // Send message to background script to take a screenshot
                chrome.runtime.sendMessage({
                    action: 'saveScreenshot'
                });

                // Close the popup after clicking
                window.close();
            });
        }
    });
});