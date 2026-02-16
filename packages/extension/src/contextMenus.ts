// Context menu handlers for the Second Brain OS extension

// Create context menus when the extension is installed
export function createContextMenus() {
    // Clear existing context menus
    chrome.contextMenus.removeAll(() => {
        // Add a parent menu item
        chrome.contextMenus.create({
            id: 'second-brain-parent',
            title: 'Save to Second Brain OS',
            contexts: ['selection', 'page']
        });

        // Add submenu items
        chrome.contextMenus.create({
            id: 'save-selection',
            parentId: 'second-brain-parent',
            title: 'Save Selected Text',
            contexts: ['selection']
        });

        chrome.contextMenus.create({
            id: 'save-page',
            parentId: 'second-brain-parent',
            title: 'Save Full Page',
            contexts: ['page']
        });

        chrome.contextMenus.create({
            id: 'save-screenshot',
            parentId: 'second-brain-parent',
            title: 'Save Screenshot',
            contexts: ['page']
        });
    });
}

// Handle context menu clicks
export function handleContextMenuClick(info: chrome.contextMenus.OnClickData, tab: chrome.tabs.Tab) {
    switch (info.menuItemId) {
        case 'save-selection':
            // Send message to content script to get selected text
            chrome.tabs.sendMessage(tab.id as number, {
                action: 'getSelection',
                selectionText: info.selectionText,
                tabUrl: tab.url,
                tabTitle: tab.title
            });
            break;

        case 'save-page':
            // Send message to content script to get page content
            chrome.tabs.sendMessage(tab.id as number, {
                action: 'getPageContent',
                tabUrl: tab.url,
                tabTitle: tab.title
            });
            break;

        case 'save-screenshot':
            // Take screenshot and send to content script
            chrome.tabs.captureVisibleTab({ format: 'png' }, (screenshotUrl) => {
                if (screenshotUrl) {
                    chrome.tabs.sendMessage(tab.id as number, {
                        action: 'saveScreenshot',
                        screenshotUrl,
                        tabUrl: tab.url,
                        tabTitle: tab.title
                    });
                }
            });
            break;
    }
}