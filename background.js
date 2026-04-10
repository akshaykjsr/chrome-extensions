// background.js

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(['globalCadence', 'tasks', 'lastPopupTime'], (result) => {
    if (!result.tasks) {
      chrome.storage.local.set({ tasks: [] });
    }
    if (!result.globalCadence) {
      chrome.storage.local.set({ globalCadence: 900 });
    }
    if (!result.lastPopupTime) {
      chrome.storage.local.set({ lastPopupTime: Date.now() });
    }
  });

  // Clean up any old alarms we used to use
  chrome.alarms.clearAll();
});

