# Daily Task Reminder Extension

A powerful, un-bypassable Chrome Extension designed to keep you focused on your daily goals. This extension ensures you can't casually ignore your daily tasks by repeatedly overlaying an aggressive glassmorphic checklist over your active web pages until you explicitly confirm your progress.

## How to Install in Chrome

Because this is a custom, unpacked extension, you'll need to enable Developer Mode in Chrome to install it:

1. Open Google Chrome.
2. In the URL bar, type exactly `chrome://extensions/` and hit Enter.
3. In the top-right corner of the Extensions page, toggle the switch for **Developer mode** to the **ON** position.
4. Click the **Load unpacked** button that appears in the top-left menu.
5. Select the folder containing these files (`chrome-task-reminder`).
6. The extension is now installed! You can click the puzzle icon in Chrome's top right toolbar and "pin" the Daily Task Reminder so it's always accessible.

## Functional Workings & Features

This extension was heavily customized to bypass standard Chrome background limitations while providing a premium user experience.

### 1. High-Precision Cadence Polling
Chrome's Manifest V3 architecture aggressively throttles background timers (alarms) to a minimum of 1 minute to save battery. To support precise **second-level** cadences (e.g., reminding you every 15 seconds) without stacking or delaying popups, the core timer is hosted directly inside `content.js`. 
- **How it works**: The extension polls your settings in `chrome.storage.local` directly from your active, focused browser tab. If you haven't completed your tasks and the elapsed time passes your Cadence setting, it forcefully injects a full-screen, high z-index DOM overlay over the website you are trying to view. You must literally deal with the UI to get rid of it.

### 2. Daily Task Architecture & History
Tasks are not just one-off sticky notes. They are designed to map to days of the week:
- You configure tasks using the Extension Popup Menu.
- You can tie a task to specific days using the days-of-the-week picker, or select **Everyday**.
- When you mark a task as completed in the blocking overlay, its unique Date Signature is saved in a continuous array.

### 3. Data-Rich User Interface
Clicking the Extension Icon reveals a dashboard featuring dynamic colors and metrics:
- **7-Day Performance Graph**: Each task plots a miniature row mapping your past 7 days. It generates a green `✔` if you did it, a red `✘` if you missed it, and a `-` if the task wasn't scheduled for that day.
- **Dynamic Tile Colors**: 
  - **Light Green**: Tasks you have successfully completed for the day.
  - **Light Blue**: Brand new tasks that are pending their very first completion.
  - **Light Red**: Old tasks that you naturally need to repeat today, but haven't yet.
- **Three-Dot Safe Deletion**: Prevents accidental deletions by requiring a two-step `⋮` -> `Delete` interaction.

### 4. Global Pause Functionality
If you're jumping into a meeting or a gaming session, the un-bypassable popup can be disabled:
- Use the **Pause Settings** in the popup to set a numeric timeout in `Minutes` or `Hours`.
- When engaged, `content.js` will quietly yield to your pause window, replacing the configuration setup with a running countdown indicator until normal operations resume.


### 5. Demo Video on Youtube
https://youtu.be/OCh1wNYd1nY
