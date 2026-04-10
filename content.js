function getTodayStr() {
  const d = new Date();
  return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
}

// Check every second without hitting Chrome background limits
setInterval(() => {
  if (document.visibilityState === 'visible' && document.hasFocus()) {
    checkIfReminderDue();
  }
}, 1000);

function checkIfReminderDue() {
  chrome.storage.local.get(['tasks', 'globalCadence', 'lastPopupTime', 'pausedUntil'], (data) => {
    const now = Date.now();
    
    // Check if we are currently paused
    if (data.pausedUntil && now < data.pausedUntil) {
      removeExistingReminderOverlay();
      return;
    }

    const cadenceMs = (data.globalCadence || 900) * 1000;
    const lastTime = data.lastPopupTime || 0;
    
    // It's time!
    if (now - lastTime >= cadenceMs) {
      const tasks = data.tasks || [];
      const todayNum = new Date().getDay();
      const todayStr = getTodayStr();

      // Only care about tasks that are scheduled for today and NOT completed today
      const dueTasks = tasks.filter(t => {
        const completedList = t.completedDates || [];
        return t.days.includes(todayNum) && !completedList.includes(todayStr);
      });
      
      if (dueTasks.length > 0) {
         showReminderLayout(dueTasks);
      } else {
         // Everyone's complete or no tasks today! Reset the timer so we don't spam checks
         chrome.storage.local.set({ lastPopupTime: now });
      }
    } else {
      // If time hasn't passed, ensure overlay is gone
      removeExistingReminderOverlay();
    }
  });
}

function removeExistingReminderOverlay() {
  const overlay = document.getElementById('daily-task-reminder-overlay');
  if (overlay) overlay.remove();
}

function showReminderLayout(tasks) {
  if (document.getElementById('daily-task-reminder-overlay')) {
    return;
  }

  const overlay = document.createElement('div');
  overlay.id = 'daily-task-reminder-overlay';

  const modal = document.createElement('div');
  modal.id = 'daily-task-reminder-modal';

  const header = document.createElement('div');
  header.id = 'dtr-header';
  header.innerHTML = `
    <h1>Task Check-in</h1>
    <p>Please confirm the status of your tasks.</p>
  `;

  const tasksContainer = document.createElement('div');
  tasksContainer.id = 'dtr-tasks-container';

  let completedIds = new Set();
  
  tasks.forEach(task => {
    const item = document.createElement('label');
    item.className = 'dtr-task-item';
    
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.value = task.id;
    cb.addEventListener('change', (e) => {
      if (e.target.checked) {
        completedIds.add(task.id);
      } else {
        completedIds.delete(task.id);
      }
    });

    const title = document.createElement('span');
    title.className = 'dtr-task-title';
    title.textContent = task.title;

    item.appendChild(cb);
    item.appendChild(title);
    tasksContainer.appendChild(item);
  });

  const submitBtn = document.createElement('button');
  submitBtn.id = 'dtr-submit-btn';
  submitBtn.textContent = 'Submit Status';

  submitBtn.addEventListener('click', () => {
    const todayStr = getTodayStr();
    const now = Date.now();

    chrome.storage.local.get(['tasks'], (data) => {
      let storedTasks = data.tasks || [];
      
      storedTasks = storedTasks.map(t => {
        if (!t.completedDates) t.completedDates = [];
        if (completedIds.has(t.id) && !t.completedDates.includes(todayStr)) {
           t.completedDates.push(todayStr);
        }
        return t;
      });

      chrome.storage.local.set({ 
        tasks: storedTasks, 
        lastPopupTime: now 
      }, () => {
         overlay.remove();
      });
    });
  });

  modal.appendChild(header);
  modal.appendChild(tasksContainer);
  modal.appendChild(submitBtn);
  overlay.appendChild(modal);

  document.body.appendChild(overlay);
}

