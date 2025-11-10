// State Management
const state = {
  screen: "landing", // landing, auth, home, create, view, manage, reminders
  user: null,
  tasks: [],
  priorityMode: "auto", // auto or custom
  selectedTaskId: null,
  selectedEditField: null,
  currentMonth: new Date(),
}

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  loadFromLocalStorage()
  render()
})

// LocalStorage
function loadFromLocalStorage() {
  const savedTasks = localStorage.getItem("synapse11_tasks")
  const savedUser = localStorage.getItem("synapse11_user")
  const savedMode = localStorage.getItem("synapse11_priority_mode")

  if (savedTasks) state.tasks = JSON.parse(savedTasks)
  if (savedUser) state.user = JSON.parse(savedUser)
  if (savedMode) state.priorityMode = savedMode
}

function saveToLocalStorage() {
  localStorage.setItem("synapse11_tasks", JSON.stringify(state.tasks))
  localStorage.setItem("synapse11_user", JSON.stringify(state.user))
  localStorage.setItem("synapse11_priority_mode", state.priorityMode)
}

// Navigation
function goToScreen(screen) {
  state.screen = screen
  state.selectedTaskId = null
  state.selectedEditField = null
  render()
}

function goBack() {
  if (state.screen === "auth") {
    state.screen = "landing"
  } else {
    state.screen = "home"
  }
  state.selectedTaskId = null
  state.selectedEditField = null
  render()
}

// Task Management
function addTask(taskData) {
  const task = {
    id: Date.now(),
    ...taskData,
    completed: false,
    order: state.tasks.length,
    createdAt: new Date().toISOString(),
  }
  state.tasks.push(task)
  saveToLocalStorage()
  triggerButterfly()
}

function updateTask(id, updates) {
  const task = state.tasks.find((t) => t.id === id)
  if (task) {
    Object.assign(task, updates)
    saveToLocalStorage()
    if (updates.completed) triggerButterfly()
  }
}

function deleteTask(id) {
  state.tasks = state.tasks.filter((t) => t.id !== id)
  saveToLocalStorage()
}

function reorderTasks(newOrder) {
  state.tasks = newOrder
  state.tasks.forEach((task, idx) => {
    task.order = idx
  })
  saveToLocalStorage()
}

function getSortedTasks() {
  if (state.priorityMode === "auto") {
    return [...state.tasks].sort((a, b) => {
      const aDeadline = new Date(a.deadline || "9999-12-31")
      const bDeadline = new Date(b.deadline || "9999-12-31")
      if (aDeadline !== bDeadline) return aDeadline - bDeadline
      return (Number.parseInt(b.duration) || 0) - (Number.parseInt(a.duration) || 0)
    })
  }
  return [...state.tasks].sort((a, b) => a.order - b.order)
}

// Butterfly Animation
function triggerButterfly() {
  const butterfly = document.createElement("div")
  butterfly.className = "butterfly"
  butterfly.textContent = "🦋"
  butterfly.style.left = Math.random() * window.innerWidth + "px"
  butterfly.style.top = window.innerHeight + "px"
  document.body.appendChild(butterfly)
  setTimeout(() => butterfly.remove(), 3000)
}

// Render
function render() {
  const app = document.getElementById("app")
  app.innerHTML = ""

  if (state.screen === "landing") {
    app.appendChild(renderLanding())
  } else if (state.screen === "auth") {
    app.appendChild(renderAuth())
  } else if (state.screen === "home") {
    app.appendChild(renderDashboard())
  } else if (state.screen === "create") {
    app.appendChild(renderCreate())
  } else if (state.screen === "view") {
    app.appendChild(renderView())
  } else if (state.screen === "manage") {
    app.appendChild(renderManage())
  } else if (state.screen === "reminders") {
    app.appendChild(renderReminders())
  }
}

// Landing Page
function renderLanding() {
  const container = document.createElement("div")
  container.className = "landing-hero"

  const content = document.createElement("div")
  content.className = "landing-content"

 const pill = document.createElement("div")
  //pill.className = "brand-pill"
  //pill.textContent = "STUDY PLANNER"

  const title = document.createElement("h1")
  title.textContent = "Synapse 11"

  
  

  const desc = document.createElement("p")
  desc.textContent = "Where Focus Meets Flow"
  
 // const descr = document.createElement("p")
  //descr.textContent = "A study planner that helps you create, view, manage tasks and set reminders"
  
  const btn = document.createElement("button")
  btn.className = "btn btn-primary"
  btn.textContent = "Continue"
  btn.onclick = () => goToScreen("auth")

  content.appendChild(pill)
  content.appendChild(title)
  content.appendChild(desc)
 // content.appendChild(descr)
  content.appendChild(btn)
  container.appendChild(content)

  return container
}

// Auth Page
function renderAuth() {
  const container = document.createElement("div")
  container.className = "auth-container"

  const card = document.createElement("div")
  card.className = "auth-card"

  const title = document.createElement("h2")
  title.textContent = "Welcome"

  const desc = document.createElement("p")
  desc.textContent = "Continue as guest to start planning your study sessions."

  const btn = document.createElement("button")
  btn.className = "btn btn-primary"
  btn.style.width = "100%"
  btn.textContent = "Continue as Guest"
  btn.onclick = () => {
    state.user = { name: "Guest", id: Date.now() }
    saveToLocalStorage()
    goToScreen("home")
  }

  card.appendChild(title)
  card.appendChild(desc)
  card.appendChild(btn)
  container.appendChild(card)

  return container
}

// Dashboard
function renderDashboard() {
  const container = document.createElement("div")
  container.className = "dashboard-container"

  const header = document.createElement("div")
  header.className = "dashboard-header"

  const title = document.createElement("h1")
  title.textContent = "Synapse 11"

  const subtitle = document.createElement("p")
  subtitle.textContent = `Welcome back, ${state.user?.name || "Guest"}!`

  header.appendChild(title)
  header.appendChild(subtitle)
  container.appendChild(header)

  const grid = document.createElement("div")
  grid.className = "preview-grid"

  const cards = [
    { title: "Create", desc: "Add new study tasks", icon: "✏️", screen: "create" },
    { title: "View", desc: "See all your tasks", icon: "👁️", screen: "view" },
    { title: "Manage", desc: "Edit and organize", icon: "⚙️", screen: "manage" },
    { title: "Reminders", desc: "Track deadlines", icon: "📅", screen: "reminders" },
  ]

  cards.forEach((card) => {
    const cardEl = document.createElement("div")
    cardEl.className = "tablet-card"
    cardEl.onclick = () => goToScreen(card.screen)

    const icon = document.createElement("div")
    icon.className = "tablet-card-icon"
    icon.textContent = card.icon

    const cardTitle = document.createElement("h3")
    cardTitle.textContent = card.title

    const cardDesc = document.createElement("p")
    cardDesc.textContent = card.desc

    cardEl.appendChild(icon)
    cardEl.appendChild(cardTitle)
    cardEl.appendChild(cardDesc)
    grid.appendChild(cardEl)
  })

  container.appendChild(grid)

  return container
}

// Create Task
function renderCreate() {
  const container = document.createElement("div")
  container.className = "dashboard-container"

  const backBtn = document.createElement("button")
  backBtn.className = "back-btn"
  backBtn.textContent = "← Back"
  backBtn.onclick = goBack
  container.appendChild(backBtn)

  const title = document.createElement("h2")
  title.style.color = "var(--primary)"
  title.style.marginBottom = "1.5rem"
  title.textContent = "Create New Task"
  container.appendChild(title)

  const form = document.createElement("form")
  form.style.maxWidth = "600px"

  const fields = [
    { name: "title", label: "Task Title", type: "text", required: true },
    { name: "description", label: "Description", type: "textarea", required: false },
    { name: "deadline", label: "Deadline", type: "date", required: false },
    { name: "duration", label: "Duration (minutes)", type: "number", required: false },
    { name: "priority", label: "Priority", type: "select", options: ["Low", "Medium", "High"], required: false },
  ]

  fields.forEach((field) => {
    const group = document.createElement("div")
    group.className = "form-group"

    const label = document.createElement("label")
    label.textContent = field.label

    let input
    if (field.type === "textarea") {
      input = document.createElement("textarea")
      input.name = field.name
    } else if (field.type === "select") {
      input = document.createElement("select")
      input.name = field.name
      field.options.forEach((opt) => {
        const option = document.createElement("option")
        option.value = opt
        option.textContent = opt
        input.appendChild(option)
      })
    } else {
      input = document.createElement("input")
      input.type = field.type
      input.name = field.name
      if (field.required) input.required = true
    }

    group.appendChild(label)
    group.appendChild(input)
    form.appendChild(group)
  })

  const submitBtn = document.createElement("button")
  submitBtn.type = "submit"
  submitBtn.className = "btn btn-primary"
  submitBtn.textContent = "Add Task"

  form.appendChild(submitBtn)

  form.onsubmit = (e) => {
    e.preventDefault()
    const formData = new FormData(form)
    const taskData = Object.fromEntries(formData)
    addTask(taskData)
    form.reset()
  }

  container.appendChild(form)

  return container
}

// View Tasks
function renderView() {
  const container = document.createElement("div")
  container.className = "dashboard-container"

  const backBtn = document.createElement("button")
  backBtn.className = "back-btn"
  backBtn.textContent = "← Back"
  backBtn.onclick = goBack
  container.appendChild(backBtn)

  const header = document.createElement("div")
  header.style.display = "flex"
  header.style.justifyContent = "space-between"
  header.style.alignItems = "center"
  header.style.marginBottom = "1.5rem"

  const title = document.createElement("h2")
  title.style.color = "var(--primary)"
  title.style.margin = "0"
  title.textContent = "View Tasks"

  const modeToggle = document.createElement("button")
  modeToggle.className = "btn btn-secondary btn-sm"
  modeToggle.textContent = state.priorityMode === "auto" ? "Switch to Custom Order" : "Switch to Auto Priority"
  modeToggle.onclick = () => {
    state.priorityMode = state.priorityMode === "auto" ? "custom" : "auto"
    saveToLocalStorage()
    render()
  }

  header.appendChild(title)
  header.appendChild(modeToggle)
  container.appendChild(header)

  const tasks = getSortedTasks()

  if (tasks.length === 0) {
    const empty = document.createElement("div")
    empty.className = "text-center"
    empty.style.padding = "3rem 1rem"
    empty.innerHTML =
      '<p style="color: var(--neutral-600); font-size: 1.1rem;">No tasks yet. Create one to get started!</p>'
    container.appendChild(empty)
    return container
  }

  const taskList = document.createElement("div")
  taskList.style.display = "flex"
  taskList.style.flexDirection = "column"
  taskList.style.gap = "0.75rem"

  tasks.forEach((task, idx) => {
    const item = document.createElement("div")
    item.className = "draggable-item"
    item.draggable = state.priorityMode === "custom"

    const info = document.createElement("div")
    info.className = "task-info"

    const title = document.createElement("div")
    title.className = "task-title"
    title.textContent = task.title

    const meta = document.createElement("div")
    meta.className = "task-meta"
    let metaText = ""
    if (task.deadline) metaText += `Due: ${task.deadline} | `
    if (task.duration) metaText += `${task.duration} min | `
    metaText += `Priority: ${task.priority || "None"}`
    meta.textContent = metaText

    info.appendChild(title)
    info.appendChild(meta)
    item.appendChild(info)

    if (state.priorityMode === "custom") {
      item.ondragstart = (e) => {
        e.dataTransfer.effectAllowed = "move"
        e.dataTransfer.setData("taskId", task.id)
      }

      item.ondragover = (e) => {
        e.preventDefault()
        item.classList.add("drag-over")
      }

      item.ondragleave = () => {
        item.classList.remove("drag-over")
      }

      item.ondrop = (e) => {
        e.preventDefault()
        item.classList.remove("drag-over")
        const draggedId = Number.parseInt(e.dataTransfer.getData("taskId"))
        const draggedTask = state.tasks.find((t) => t.id === draggedId)
        const targetTask = task

        if (draggedTask && targetTask) {
          const draggedIdx = state.tasks.indexOf(draggedTask)
          const targetIdx = state.tasks.indexOf(targetTask)
          const newTasks = [...state.tasks]
          newTasks.splice(draggedIdx, 1)
          newTasks.splice(targetIdx, 0, draggedTask)
          reorderTasks(newTasks)
          render()
        }
      }
    }

    taskList.appendChild(item)
  })

  container.appendChild(taskList)

  return container
}

// Manage Tasks
function renderManage() {
  const container = document.createElement("div")
  container.className = "dashboard-container"

  const backBtn = document.createElement("button")
  backBtn.className = "back-btn"
  backBtn.textContent = "← Back"
  backBtn.onclick = goBack
  container.appendChild(backBtn)

  const title = document.createElement("h2")
  title.style.color = "var(--primary)"
  title.style.marginBottom = "1.5rem"
  title.textContent = "Manage Tasks"
  container.appendChild(title)

  if (state.tasks.length === 0) {
    const empty = document.createElement("div")
    empty.className = "text-center"
    empty.style.padding = "3rem 1rem"
    empty.innerHTML = '<p style="color: var(--neutral-600); font-size: 1.1rem;">No tasks to manage yet.</p>'
    container.appendChild(empty)
    return container
  }

  const wrapper = document.createElement("div")
  wrapper.className = "table-wrapper"

  const table = document.createElement("table")

  const thead = document.createElement("thead")
  const headerRow = document.createElement("tr")
  ;["Task", "Deadline", "Duration", "Priority", "Status", "Actions"].forEach((col) => {
    const th = document.createElement("th")
    th.textContent = col
    headerRow.appendChild(th)
  })
  thead.appendChild(headerRow)
  table.appendChild(thead)

  const tbody = document.createElement("tbody")

  state.tasks.forEach((task) => {
    const row = document.createElement("tr")
    if (state.selectedTaskId === task.id) row.classList.add("selected")

    row.onclick = () => {
      state.selectedTaskId = task.id
      state.selectedEditField = null
      render()
    }

    const cells = [
      task.title,
      task.deadline || "—",
      task.duration ? `${task.duration} min` : "—",
      task.priority || "—",
      task.completed ? "✓ Done" : "Pending",
    ]

    cells.forEach((cell) => {
      const td = document.createElement("td")
      td.textContent = cell
      row.appendChild(td)
    })

    const actionsTd = document.createElement("td")
    actionsTd.style.display = "flex"
    actionsTd.style.gap = "0.5rem"

    const completeBtn = document.createElement("button")
    completeBtn.className = "btn btn-sm btn-secondary"
    completeBtn.textContent = task.completed ? "Undo" : "Complete"
    completeBtn.onclick = (e) => {
      e.stopPropagation()
      updateTask(task.id, { completed: !task.completed })
      render()
    }

    const deleteBtn = document.createElement("button")
    deleteBtn.className = "btn btn-sm btn-secondary"
    deleteBtn.textContent = "Delete"
    deleteBtn.style.background = "rgba(239, 68, 68, 0.1)"
    deleteBtn.style.color = "#dc2626"
    deleteBtn.onclick = (e) => {
      e.stopPropagation()
      deleteTask(task.id)
      render()
    }

    actionsTd.appendChild(completeBtn)
    actionsTd.appendChild(deleteBtn)
    row.appendChild(actionsTd)

    tbody.appendChild(row)
  })

  table.appendChild(tbody)
  wrapper.appendChild(table)
  container.appendChild(wrapper)

  // Edit Panel
  if (state.selectedTaskId) {
    const task = state.tasks.find((t) => t.id === state.selectedTaskId)
    if (task) {
      const editPanel = document.createElement("div")
      editPanel.style.marginTop = "2rem"
      editPanel.style.padding = "1.5rem"
      editPanel.style.background = "white"
      editPanel.style.border = "2px solid var(--border)"
      editPanel.style.borderRadius = "var(--radius)"

      const editTitle = document.createElement("h3")
      editTitle.style.color = "var(--primary)"
      editTitle.style.marginBottom = "1rem"
      editTitle.textContent = "Edit Task"

      editPanel.appendChild(editTitle)

      const fields = ["title", "description", "deadline", "duration", "priority"]

      fields.forEach((field) => {
        const fieldGroup = document.createElement("div")
        fieldGroup.style.marginBottom = "1rem"
        fieldGroup.style.display = "flex"
        fieldGroup.style.gap = "1rem"
        fieldGroup.style.alignItems = "center"

        const label = document.createElement("label")
        label.style.minWidth = "100px"
        label.style.fontWeight = "600"
        label.textContent = field.charAt(0).toUpperCase() + field.slice(1) + ":"

        const value = document.createElement("span")
        value.style.flex = "1"
        value.textContent = task[field] || "—"

        const editBtn = document.createElement("button")
        editBtn.className = "btn btn-sm btn-secondary"
        editBtn.textContent = "Edit"
        editBtn.onclick = () => {
          state.selectedEditField = field
          render()
        }

        fieldGroup.appendChild(label)
        fieldGroup.appendChild(value)
        fieldGroup.appendChild(editBtn)
        editPanel.appendChild(fieldGroup)
      })

      container.appendChild(editPanel)

      // Edit Modal
      if (state.selectedEditField) {
        const modal = document.createElement("div")
        modal.className = "modal"

        const modalContent = document.createElement("div")
        modalContent.className = "modal-content"

        const modalHeader = document.createElement("div")
        modalHeader.className = "modal-header"

        const modalTitle = document.createElement("h2")
        modalTitle.textContent = `Edit ${state.selectedEditField}`

        const closeBtn = document.createElement("button")
        closeBtn.className = "modal-close"
        closeBtn.textContent = "×"
        closeBtn.onclick = () => {
          state.selectedEditField = null
          render()
        }

        modalHeader.appendChild(modalTitle)
        modalHeader.appendChild(closeBtn)
        modalContent.appendChild(modalHeader)

        const form = document.createElement("form")

        const input = document.createElement("input")
        input.type =
          state.selectedEditField === "deadline" ? "date" : state.selectedEditField === "duration" ? "number" : "text"
        input.value = task[state.selectedEditField] || ""
        input.style.width = "100%"
        input.style.padding = "0.75rem"
        input.style.border = "2px solid var(--border)"
        input.style.borderRadius = "var(--radius)"
        input.style.marginBottom = "1rem"

        const saveBtn = document.createElement("button")
        saveBtn.type = "submit"
        saveBtn.className = "btn btn-primary"
        saveBtn.style.width = "100%"
        saveBtn.textContent = "Save"

        form.appendChild(input)
        form.appendChild(saveBtn)

        form.onsubmit = (e) => {
          e.preventDefault()
          updateTask(task.id, { [state.selectedEditField]: input.value })
          state.selectedEditField = null
          render()
        }

        modalContent.appendChild(form)
        modal.appendChild(modalContent)
        container.appendChild(modal)
      }
    }
  }

  return container
}

// Reminders Calendar
function renderReminders() {
  const container = document.createElement("div")
  container.className = "dashboard-container"

  const backBtn = document.createElement("button")
  backBtn.className = "back-btn"
  backBtn.textContent = "← Back"
  backBtn.onclick = goBack
  container.appendChild(backBtn)

  const calendarContainer = document.createElement("div")
  calendarContainer.className = "calendar-container"

  const header = document.createElement("div")
  header.className = "calendar-header"

  const monthYear = document.createElement("h2")
  monthYear.textContent = state.currentMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })

  const nav = document.createElement("div")
  nav.className = "calendar-nav"

  const prevBtn = document.createElement("button")
  prevBtn.textContent = "← Previous"
  prevBtn.onclick = () => {
    state.currentMonth.setMonth(state.currentMonth.getMonth() - 1)
    render()
  }

  const nextBtn = document.createElement("button")
  nextBtn.textContent = "Next →"
  nextBtn.onclick = () => {
    state.currentMonth.setMonth(state.currentMonth.getMonth() + 1)
    render()
  }

  nav.appendChild(prevBtn)
  nav.appendChild(nextBtn)

  header.appendChild(monthYear)
  header.appendChild(nav)
  calendarContainer.appendChild(header)

  // Month Quote
  const quotes = {
    0: "📚 January: New year, new goals. Start strong!",
    1: "💪 February: Love your learning journey.",
    2: "🌱 March: Spring into productivity!",
    3: "🌸 April: Bloom where you study.",
    4: "☀️ May: Shine bright with focus.",
    5: "🌞 June: Summer vibes, study grind.",
    6: "🎆 July: Celebrate your progress!",
    7: "📖 August: Back to basics, back to books.",
    8: "🍂 September: Fresh start, fresh mindset.",
    9: "🎃 October: Spooky good study sessions.",
    10: "🦃 November: Grateful for growth.",
    11: "❄️ December: Finish strong, celebrate wins!",
  }

  const quoteEl = document.createElement("div")
  quoteEl.className = "month-quote"
  quoteEl.textContent = quotes[state.currentMonth.getMonth()]
  calendarContainer.appendChild(quoteEl)

  // Calendar Grid
  const grid = document.createElement("div")
  grid.className = "calendar-grid"

  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  daysOfWeek.forEach((day) => {
    const dayHeader = document.createElement("div")
    dayHeader.style.fontWeight = "700"
    dayHeader.style.textAlign = "center"
    dayHeader.style.padding = "0.5rem"
    dayHeader.textContent = day
    grid.appendChild(dayHeader)
  })

  const firstDay = new Date(state.currentMonth.getFullYear(), state.currentMonth.getMonth(), 1).getDay()
  const daysInMonth = new Date(state.currentMonth.getFullYear(), state.currentMonth.getMonth() + 1, 0).getDate()
  const daysInPrevMonth = new Date(state.currentMonth.getFullYear(), state.currentMonth.getMonth(), 0).getDate()

  // Previous month days
  for (let i = firstDay - 1; i >= 0; i--) {
    const day = document.createElement("div")
    day.className = "calendar-day other-month"
    day.textContent = daysInPrevMonth - i
    grid.appendChild(day)
  }

  // Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    const day = document.createElement("div")
    day.className = "calendar-day"

    const dateStr = `${state.currentMonth.getFullYear()}-${String(state.currentMonth.getMonth() + 1).padStart(2, "0")}-${String(i).padStart(2, "0")}`
    const tasksOnDay = state.tasks.filter((t) => t.deadline === dateStr)
    const completedOnDay = tasksOnDay.filter((t) => t.completed)

    if (new Date(dateStr).toDateString() === new Date().toDateString()) {
      day.classList.add("today")
    }

    if (completedOnDay.length > 0) {
      day.classList.add("has-tasks")
    }

    day.textContent = i

    // Add flowers for completed tasks
    if (completedOnDay.length > 0) {
      const flowers = ["🌸", "🌺", "🌻", "🌷", "🌹"]
      for (let j = 0; j < Math.min(completedOnDay.length, 3); j++) {
        const flower = document.createElement("span")
        flower.className = "flower-decoration"
        flower.textContent = flowers[j % flowers.length]
        flower.style.left = 10 + j * 15 + "%"
        flower.style.top = 10 + j * 10 + "%"
        day.appendChild(flower)
      }
    }

    grid.appendChild(day)
  }

  // Next month days
  const totalCells = grid.children.length - 7 // Subtract header row
  const remainingCells = 42 - totalCells
  for (let i = 1; i <= remainingCells; i++) {
    const day = document.createElement("div")
    day.className = "calendar-day other-month"
    day.textContent = i
    grid.appendChild(day)
  }

  calendarContainer.appendChild(grid)
  container.appendChild(calendarContainer)

  return container
}
