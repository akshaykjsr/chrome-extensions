function getTodayStr() {
  const d = new Date();
  return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
}

document.addEventListener('DOMContentLoaded', () => {
  const taskList = document.getElementById('taskList');
  const cadenceInput = document.getElementById('cadence');
  const addTaskBtn = document.getElementById('addTaskBtn');
  const taskTitleInput = document.getElementById('taskTitle');
  const dayCbs = document.querySelectorAll('.day-cb');
  const selectAllCb = document.getElementById('selectAllDays');

  const pauseBtn = document.getElementById('pauseBtn');
  const resumeBtn = document.getElementById('resumeBtn');

  if (selectAllCb) {
    selectAllCb.addEventListener('change', (e) => {
      dayCbs.forEach(cb => cb.checked = e.target.checked);
    });
  }

  dayCbs.forEach(cb => {
    cb.addEventListener('change', () => {
      if (!cb.checked) {
        if (selectAllCb) selectAllCb.checked = false;
      } else {
        const allChecked = Array.from(dayCbs).every(c => c.checked);
        if (selectAllCb && allChecked) selectAllCb.checked = true;
      }
    });
  });

  // Global click listener to close menus
  document.addEventListener('click', () => {
    document.querySelectorAll('.menu-dropdown').forEach(d => d.classList.remove('show'));
  });

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Load state
  chrome.storage.local.get(['tasks', 'globalCadence', 'pausedUntil'], (data) => {
    if (data.globalCadence) {
      cadenceInput.value = data.globalCadence;
    }
    updatePauseUI(data.pausedUntil);
    const tasks = data.tasks || [];
    renderTasks(tasks);
  });

  // Save cadence
  cadenceInput.addEventListener('change', (e) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val) && val > 0) {
      chrome.storage.local.set({ globalCadence: val });
    }
  });

  // Pause Logic
  pauseBtn.addEventListener('click', () => {
    const val = parseInt(document.getElementById('pauseValue').value, 10);
    const unit = document.getElementById('pauseUnit').value;
    if (isNaN(val) || val <= 0) return;

    let ms = val * 60 * 1000;
    if (unit === 'hours') ms *= 60;

    const pausedUntil = Date.now() + ms;
    chrome.storage.local.set({ pausedUntil: pausedUntil }, () => {
      updatePauseUI(pausedUntil);
    });
  });

  resumeBtn.addEventListener('click', () => {
    chrome.storage.local.set({ pausedUntil: null }, () => {
      updatePauseUI(null);
    });
  });

  function updatePauseUI(pausedUntil) {
    const pauseControls = document.getElementById('pauseControls');
    const pauseStatus = document.getElementById('pauseStatus');
    const timeSpan = document.getElementById('pausedUntilTime');

    if (pausedUntil && Date.now() < pausedUntil) {
      const d = new Date(pausedUntil);
      timeSpan.textContent = d.getHours().toString().padStart(2, '0') + ':' + d.getMinutes().toString().padStart(2, '0');
      pauseControls.classList.add('hidden');
      pauseStatus.classList.remove('hidden');
    } else {
      pauseControls.classList.remove('hidden');
      pauseStatus.classList.add('hidden');
    }
  }

  function renderTasks(tasks) {
    taskList.innerHTML = '';
    const todayStr = getTodayStr();
    const todayNum = new Date().getDay();

    tasks.forEach((task) => {
      const el = document.createElement('div');
      el.className = 'task-item';
      
      // Determine Tile Color State
      const completedDates = task.completedDates || [];
      const isCompletedToday = completedDates.includes(todayStr);
      const isDueToday = task.days.includes(todayNum);
      const neverCompleted = completedDates.length === 0;

      if (isDueToday) {
        if (isCompletedToday) {
           el.classList.add('task-completed-today');
        } else if (neverCompleted) {
           el.classList.add('task-new-pending');
        } else {
           el.classList.add('task-old-pending');
        }
      }
      
      const header = document.createElement('div');
      header.className = 'task-header';
      
      const title = document.createElement('div');
      title.className = 'task-title';
      title.textContent = task.title;

      // 3 Dot Menu
      const menuContainer = document.createElement('div');
      menuContainer.className = 'task-menu';
      
      const menuBtn = document.createElement('button');
      menuBtn.className = 'menu-btn';
      menuBtn.innerHTML = '&#8942;'; // 3 vertical dots
      
      const dropdown = document.createElement('div');
      dropdown.className = 'menu-dropdown';
      
      const delBtn = document.createElement('button');
      delBtn.className = 'delete-btn';
      delBtn.textContent = 'Delete';
      delBtn.onclick = () => deleteTask(task.id);
      
      dropdown.appendChild(delBtn);
      menuContainer.appendChild(menuBtn);
      menuContainer.appendChild(dropdown);
      
      menuBtn.onclick = (e) => {
        e.stopPropagation();
        const show = dropdown.classList.contains('show');
        document.querySelectorAll('.menu-dropdown').forEach(d => d.classList.remove('show'));
        if (!show) dropdown.classList.add('show');
      };

      header.appendChild(title);
      header.appendChild(menuContainer);

      const daysContainer = document.createElement('div');
      daysContainer.className = 'task-days';
      task.days.forEach(d => {
        const span = document.createElement('span');
        span.className = 'day-badge';
        span.textContent = dayNames[d];
        daysContainer.appendChild(span);
      });

      if (isCompletedToday) {
        const completedBadge = document.createElement('span');
        completedBadge.className = 'completed-badge';
        completedBadge.textContent = '✓ Done';
        daysContainer.appendChild(completedBadge);
      }

      // Build 7 Day History
      const historyContainer = document.createElement('div');
      historyContainer.className = 'task-history';
      
      const today = new Date();
      for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        
        const dateStr = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
        const dayNumIter = d.getDay();
        
        const dayDiv = document.createElement('div');
        dayDiv.className = 'history-day';
        
        const dayLabel = document.createElement('span');
        dayLabel.textContent = dayNames[dayNumIter].slice(0, 1);
        
        const iconLabel = document.createElement('div');
        iconLabel.className = 'history-icon';
        
        const isIterDue = task.days.includes(dayNumIter);
        const isIterCompleted = completedDates.includes(dateStr);
        
        if (!isIterDue) {
           iconLabel.innerHTML = '&#45;'; // dash
           iconLabel.classList.add('icon-dash');
        } else if (isIterCompleted) {
           iconLabel.innerHTML = '&#10004;'; // tick
           iconLabel.classList.add('icon-tick');
        } else {
           iconLabel.innerHTML = '&#10008;'; // cross
           iconLabel.classList.add('icon-cross');
        }
        
        dayDiv.appendChild(dayLabel);
        dayDiv.appendChild(iconLabel);
        historyContainer.appendChild(dayDiv);
      }

      el.appendChild(header);
      el.appendChild(daysContainer);
      el.appendChild(historyContainer);
      taskList.appendChild(el);
    });
  }

  addTaskBtn.addEventListener('click', () => {
    const title = taskTitleInput.value.trim();
    if (!title) return;

    const days = [];
    dayCbs.forEach(cb => {
      if (cb.checked) {
        days.push(parseInt(cb.value, 10));
      }
    });

    if (days.length === 0) {
      alert("Please select at least one day!");
      return;
    }

    const newTask = {
      id: Date.now().toString(),
      title: title,
      days: days,
      completedDates: [] // Use array schema
    };

    chrome.storage.local.get(['tasks'], (data) => {
      const tasks = data.tasks || [];
      tasks.push(newTask);
      chrome.storage.local.set({ tasks: tasks }, () => {
        renderTasks(tasks);
        taskTitleInput.value = '';
        dayCbs.forEach(cb => cb.checked = false);
        if (selectAllCb) selectAllCb.checked = false;
      });
    });
  });

  function deleteTask(id) {
    chrome.storage.local.get(['tasks'], (data) => {
      let tasks = data.tasks || [];
      tasks = tasks.filter(t => t.id !== id);
      chrome.storage.local.set({ tasks: tasks }, () => {
        renderTasks(tasks);
      });
    });
  }
});

