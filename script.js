/* ==================================================
   LEARNIFY 2026 — COMPLETE JAVASCRIPT
================================================== */

const $ = id => document.getElementById(id);

const defaultData = {
  name: "Student",
  theme: "dark",
  xp: 0,
  courses: [
    {name:"Mathematics",description:"Numbers, algebra and problem solving.",progress:35},
    {name:"Science",description:"Discover the world around you.",progress:60},
    {name:"English",description:"Reading, writing and grammar.",progress:20},
    {name:"Computer Science",description:"Explore technology and coding.",progress:45}
  ],
  notes: [],
  tasks: [],
  timetable: [],
  attendance: [],
  marks: [],
  reminders: [],
  flashcards: [
    {q:"What is the chemical formula of water?",a:"H₂O"},
    {q:"What is the largest planet?",a:"Jupiter"},
    {q:"What is 12 × 12?",a:"144"},
    {q:"Which gas do plants absorb?",a:"Carbon dioxide"},
    {q:"What is the capital of India?",a:"New Delhi"}
  ]
};

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem("learnify2026"));
    return saved ? {...structuredClone(defaultData),...saved} : structuredClone(defaultData);
  } catch {
    return structuredClone(defaultData);
  }
}

let data = loadData();

function saveData() {
  localStorage.setItem("learnify2026", JSON.stringify(data));
}

function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 2300);
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  })[char]);
}

function emptyMessage(message) {
  return `<div class="panel"><p style="color:var(--muted);font-size:12px">${message}</p></div>`;
}

/* NAVIGATION */

const pageNames = {
  dashboard:["Dashboard","Your personal study workspace."],
  courses:["My Courses","Track your learning progress."],
  quiz:["Quiz Centre","Test your knowledge."],
  flashcards:["Flashcards","Revise important concepts."],
  notes:["My Notes","Your saved study notes."],
  assignments:["Assignments","Manage your homework."],
  timetable:["Timetable","Plan your study sessions."],
  attendance:["Attendance","Track your classes."],
  marks:["Marks Calculator","Calculate your results."],
  calendar:["Calendar","Your study reminders."],
  coding:["Coding Lab","Experiment with HTML."],
  games:["Learning Games","Learn through fun challenges."],
  settings:["Settings","Customise your workspace."]
};

function showPage(name) {
  if (!pageNames[name]) return;

  document.querySelectorAll(".page").forEach(page => {
    page.classList.toggle("active", page.id === "page-" + name);
  });

  document.querySelectorAll(".nav-btn[data-page]").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.page === name);
  });

  $("pageTitle").textContent = pageNames[name][0];
  $("pageSubtitle").textContent = pageNames[name][1];
  $("globalSearch").value = "";

  renderPage(name);
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.page));
});

document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.go));
});

/* PROFILE AND THEME */

function applyTheme() {
  document.body.classList.toggle("light", data.theme === "light");
}

function updateProfile() {
  $("welcomeName").textContent = data.name;
  $("sidebarName").textContent = data.name;
  $("profileName").value = data.name;
}

function toggleTheme() {
  data.theme = data.theme === "dark" ? "light" : "dark";
  saveData();
  applyTheme();
  toast("Theme changed!");
}

$("themeButton").addEventListener("click", toggleTheme);
$("settingsTheme").addEventListener("click", toggleTheme);

$("saveProfile").addEventListener("click", () => {
  const name = $("profileName").value.trim();
  if (!name) return toast("Enter your name first.");
  data.name = name;
  saveData();
  updateProfile();
  toast("Profile saved!");
});

/* DASHBOARD */

function renderDashboard() {
  $("xpStat").textContent = data.xp;
  $("lessonStat").textContent = data.courses.reduce((sum,c) => sum + Math.floor(c.progress / 10), 0);
  $("noteStat").textContent = data.notes.length;
  $("taskStat").textContent = data.tasks.filter(t => t.done).length;

  $("dashboardCourses").innerHTML = data.courses.slice(0,4).map((course,index) => `
    <div class="course-card">
      <h3>${escapeHTML(course.name)}</h3>
      <p>${escapeHTML(course.description)}</p>
      <div class="progress"><div style="width:${course.progress}%"></div></div>
      <div class="course-meta"><span>${course.progress}% complete</span><span>${course.progress >= 100 ? "Completed" : "In progress"}</span></div>
      <button class="btn" data-course-done="${index}">Complete lesson +10 XP</button>
    </div>
  `).join("") || emptyMessage("Add a course to get started.");
}

/* COURSES */

function renderCourses() {
  $("courseList").innerHTML = data.courses.map((course,index) => `
    <div class="course-card">
      <h3>${escapeHTML(course.name)}</h3>
      <p>${escapeHTML(course.description)}</p>
      <div class="progress"><div style="width:${course.progress}%"></div></div>
      <div class="course-meta"><span>${course.progress}% complete</span><span>${course.progress >= 100 ? "Completed" : "In progress"}</span></div>
      <button class="btn" data-course-done="${index}" ${course.progress >= 100 ? "disabled" : ""}>Complete lesson +10 XP</button>
      <button class="small-btn" data-course-delete="${index}">Remove course</button>
    </div>
  `).join("") || emptyMessage("No courses yet. Add your first course.");
}

$("addCourse").addEventListener("click", () => {
  const name = prompt("Enter the course name:");
  if (!name || !name.trim()) return;
  const description = prompt("Enter a short description:") || "My learning course";
  data.courses.push({name:name.trim(),description:description.trim(),progress:0});
  saveData();
  renderAll();
  toast("Course added!");
});

/* QUIZ */

const questions = [
  {q:"Which planet is known as the Red Planet?",options:["Earth","Mars","Venus","Jupiter"],answer:1},
  {q:"What is 15 × 4?",options:["45","50","60","65"],answer:2},
  {q:"Which gas do plants absorb?",options:["Oxygen","Nitrogen","Carbon dioxide","Hydrogen"],answer:2},
  {q:"What is the capital of India?",options:["Mumbai","New Delhi","Pune","Kolkata"],answer:1},
  {q:"How many sides does a hexagon have?",options:["Five","Six","Seven","Eight"],answer:1},
  {q:"Which is the largest ocean?",options:["Atlantic","Indian","Arctic","Pacific"],answer:3},
  {q:"What is the boiling point of water at sea level?",options:["50°C","75°C","100°C","150°C"],answer:2},
  {q:"Which part of a plant absorbs water?",options:["Flower","Roots","Leaves","Stem"],answer:1},
  {q:"What is 144 divided by 12?",options:["10","11","12","14"],answer:2},
  {q:"Which language is used to structure web pages?",options:["HTML","CSS","SQL","Python"],answer:0}
];

let quizIndex = 0;
let quizScore = 0;
let quizSelected = null;
let quizFinished = false;

function renderQuiz() {
  const q = questions[quizIndex];
  $("quizProgress").textContent = `Question ${quizIndex+1} of ${questions.length}`;
  $("quizBar").style.width = `${(quizIndex+1)/questions.length*100}%`;
  $("questionText").textContent = quizFinished ? `Quiz completed! Your score: ${quizScore}/${questions.length}` : q.q;
  $("quizOptions").innerHTML = quizFinished ? "" : q.options.map((option,i) => `
    <button class="option ${quizSelected === i ? "selected" : ""}" data-answer="${i}">${String.fromCharCode(65+i)}. ${option}</button>
  `).join("");
  $("quizFeedback").textContent = quizFinished ? "Great job! Try again to improve your score." : "Choose your answer.";
  $("nextQuestion").textContent = quizFinished ? "Restart quiz ↻" : quizIndex === questions.length-1 ? "Finish quiz" : "Next question →";
}

$("quizOptions").addEventListener("click", event => {
  const button = event.target.closest("[data-answer]");
  if (!button || quizSelected !== null || quizFinished) return;
  quizSelected = Number(button.dataset.answer);
  const correct = questions[quizIndex].answer;

  document.querySelectorAll(".option").forEach((option,i) => {
    if (i === correct) option.classList.add("correct");
    else if (i === quizSelected) option.classList.add("wrong");
  });

  if (quizSelected === correct) {
    quizScore++;
    $("quizFeedback").textContent = "Correct! Well done.";
  } else {
    $("quizFeedback").textContent = "Not quite. The correct answer is " + questions[quizIndex].options[correct] + ".";
  }
});

$("nextQuestion").addEventListener("click", () => {
  if (quizFinished) {
    quizIndex = 0; quizScore = 0; quizSelected = null; quizFinished = false;
  } else {
    if (quizSelected === null) return toast("Choose an answer first.");
    if (quizIndex < questions.length-1) {
      quizIndex++;
      quizSelected = null;
    } else {
      quizFinished = true;
      data.xp += quizScore * 5;
      saveData();
      toast("Quiz completed! XP earned: " + quizScore * 5);
    }
  }
  renderQuiz();
  renderDashboard();
});

/* FLASHCARDS */

let flashIndex = 0;
let flashFlipped = false;

function renderFlashcard() {
  if (!data.flashcards.length) {
    $("flashText").textContent = "Add your first flashcard!";
    $("flashCount").textContent = "NO CARDS";
    return;
  }

  const card = data.flashcards[flashIndex];
  $("flashCount").textContent = `CARD ${flashIndex+1} OF ${data.flashcards.length}`;
  $("flashText").textContent = flashFlipped ? card.a : card.q;
}

function flipFlashcard() {
  if (!data.flashcards.length) return;
  flashFlipped = !flashFlipped;
  renderFlashcard();
}

$("flashcard").addEventListener("click", flipFlashcard);
$("flipFlash").addEventListener("click", flipFlashcard);

$("nextFlash").addEventListener("click", () => {
  if (!data.flashcards.length) return;
  flashIndex = (flashIndex+1) % data.flashcards.length;
  flashFlipped = false;
  renderFlashcard();
});

$("prevFlash").addEventListener("click", () => {
  if (!data.flashcards.length) return;
  flashIndex = (flashIndex-1+data.flashcards.length) % data.flashcards.length;
  flashFlipped = false;
  renderFlashcard();
});

$("addFlashcard").addEventListener("click", () => {
  const q = prompt("Enter the question:");
  if (!q || !q.trim()) return;
  const a = prompt("Enter the answer:");
  if (!a || !a.trim()) return;
  data.flashcards.push({q:q.trim(),a:a.trim()});
  saveData();
  flashIndex = data.flashcards.length-1;
  flashFlipped = false;
  renderFlashcard();
  toast("Flashcard added!");
});

/* NOTES */

function renderNotes() {
  $("notesList").innerHTML = data.notes.map((note,index) => `
    <div class="course-card">
      <h3>${escapeHTML(note.title)}</h3>
      <p>${escapeHTML(note.body)}</p>
      <div class="course-meta"><span>${escapeHTML(note.date)}</span></div>
      <button class="small-btn" data-note-delete="${index}">Delete note</button>
    </div>
  `).join("") || emptyMessage("No notes saved yet.");
}

$("saveNote").addEventListener("click", () => {
  const title = $("noteTitle").value.trim();
  const body = $("noteBody").value.trim();
  if (!title || !body) return toast("Enter a title and note.");
  data.notes.unshift({title,body,date:new Date().toLocaleDateString()});
  saveData();
  $("noteTitle").value = "";
  $("noteBody").value = "";
  renderAll();
  toast("Note saved!");
});

/* ASSIGNMENTS */

function renderTasks() {
  $("taskList").innerHTML = data.tasks.map((task,index) => `
    <div class="list-item ${task.done ? "completed" : ""}">
      <div><strong>${escapeHTML(task.name)}</strong><p>Due: ${escapeHTML(task.date || "No due date")}</p></div>
      <div class="list-actions">
        <button class="small-btn" data-task-toggle="${index}">${task.done ? "Undo" : "Complete"}</button>
        <button class="small-btn" data-task-delete="${index}">Delete</button>
      </div>
    </div>
  `).join("") || emptyMessage("No assignments yet.");
}

$("addTask").addEventListener("click", () => {
  const name = $("taskName").value.trim();
  if (!name) return toast("Enter an assignment name.");
  data.tasks.push({name,date:$("taskDate").value,done:false});
  $("taskName").value = "";
  $("taskDate").value = "";
  saveData();
  renderAll();
  toast("Assignment added!");
});

/* TIMETABLE */

function renderTimetable() {
  const days = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
  $("timeList").innerHTML = data.timetable
    .map((item,index) => ({...item,index}))
    .sort((a,b) => days.indexOf(a.day)-days.indexOf(b.day) || a.time.localeCompare(b.time))
    .map(item => `
      <div class="list-item">
        <div><strong>${escapeHTML(item.subject)}</strong><p>${escapeHTML(item.day)} · ${escapeHTML(item.time)}</p></div>
        <button class="small-btn" data-time-delete="${item.index}">Remove</button>
      </div>
    `).join("") || emptyMessage("Your timetable is empty.");
}

$("addTime").addEventListener("click", () => {
  const subject = $("timeSubject").value.trim();
  const time = $("timeSlot").value;
  const day = $("timeDay").value;
  if (!subject || !time) return toast("Enter a subject and time.");
  data.timetable.push({subject,time,day});
  $("timeSubject").value = "";
  $("timeSlot").value = "";
  saveData();
  renderTimetable();
  toast("Study session added!");
});

/* ATTENDANCE */

function renderAttendance() {
  const present = data.attendance.filter(item => item.present).length;
  const total = data.attendance.length;
  $("attendanceTotal").textContent = total;
  $("attendancePresent").textContent = present;
  $("attendancePercent").textContent = total ? Math.round(present/total*100)+"%" : "0%";

  $("attendanceList").innerHTML = data.attendance.map((item,index) => `
    <div class="list-item">
      <div><strong>${escapeHTML(item.subject)}</strong><p>${escapeHTML(item.date)}</p></div>
      <div class="list-actions"><span class="pill">${item.present ? "Present" : "Absent"}</span><button class="small-btn" data-attendance-delete="${index}">Delete</button></div>
    </div>
  `).join("") || emptyMessage("No attendance records yet.");
}

function markAttendance(present) {
  const subject = $("attendanceSubject").value.trim();
  if (!subject) return toast("Enter a subject first.");
  data.attendance.unshift({subject,present,date:new Date().toLocaleDateString()});
  $("attendanceSubject").value = "";
  saveData();
  renderAttendance();
  toast(present ? "Marked present!" : "Marked absent.");
}

$("markPresent").addEventListener("click", () => markAttendance(true));
$("markAbsent").addEventListener("click", () => markAttendance(false));

/* MARKS */

function renderMarks() {
  $("marksList").innerHTML = data.marks.map((mark,index) => `
    <div class="list-item">
      <div><strong>${escapeHTML(mark.subject)}</strong><p>${mark.obtained} / ${mark.total} marks</p></div>
      <div class="list-actions"><span class="pill">${mark.percent}%</span><button class="small-btn" data-mark-delete="${index}">Delete</button></div>
    </div>
  `).join("") || emptyMessage("No saved results yet.");
}

$("calculateMarks").addEventListener("click", () => {
  const subject = $("markSubject").value.trim();
  const obtained = Number($("marksObtained").value);
  const total = Number($("marksTotal").value);

  if (!subject || $("marksObtained").value === "" || $("marksTotal").value === "" ||
      !Number.isFinite(obtained) || !Number.isFinite(total) ||
      total <= 0 || obtained < 0 || obtained > total) {
    return toast("Enter valid marks. Obtained marks cannot exceed total marks.");
  }

  const percent = Math.round(obtained/total*10000)/100;
  data.marks.unshift({subject,obtained,total,percent});
  $("marksResult").textContent = `${subject}: ${percent}%`;
  saveData();
  renderMarks();
  toast("Result calculated and saved!");
});

/* CALENDAR */

function renderCalendar() {
  $("todayDate").textContent = new Date().toLocaleDateString(undefined,{
    weekday:"long",year:"numeric",month:"long",day:"numeric"
  });

  $("reminderList").innerHTML = data.reminders.map((item,index) => `
    <div class="list-item">
      <div><strong>${escapeHTML(item.text)}</strong><p>${escapeHTML(item.date || "No date")}</p></div>
      <button class="small-btn" data-reminder-delete="${index}">Delete</button>
    </div>
  `).join("") || emptyMessage("No reminders yet.");
}

$("addReminder").addEventListener("click", () => {
  const text = $("reminderText").value.trim();
  if (!text) return toast("Enter a reminder.");
  data.reminders.push({text,date:$("reminderDate").value});
  $("reminderText").value = "";
  $("reminderDate").value = "";
  saveData();
  renderCalendar();
  toast("Reminder added!");
});

/* CODING LAB */

$("runCode").addEventListener("click", () => {
  const code = $("codeInput").value;
  $("codePreview").srcdoc = code;
  toast("Preview updated!");
});

/* MATH CHALLENGE */

let mathAnswer = 12;

function newMathQuestion() {
  const a = Math.floor(Math.random()*20)+1;
  const b = Math.floor(Math.random()*20)+1;
  const operations = ["+","-","×"];
  const operation = operations[Math.floor(Math.random()*operations.length)];

  if (operation === "+") mathAnswer = a+b;
  if (operation === "-") mathAnswer = a-b;
  if (operation === "×") mathAnswer = a*b;

  $("mathQuestion").textContent = `${a} ${operation} ${b} = ?`;
  $("mathAnswer").value = "";
  $("mathFeedback").textContent = "";
}

$("newMath").addEventListener("click", newMathQuestion);

$("checkMath").addEventListener("click", () => {
  if ($("mathAnswer").value.trim() === "") return toast("Enter your answer.");
  const answer = Number($("mathAnswer").value);
  if (answer === mathAnswer) {
    $("mathFeedback").textContent = "Correct! +5 XP";
    data.xp += 5;
    saveData();
    renderDashboard();
  } else {
    $("mathFeedback").textContent = "Not quite. Try again!";
  }
});

/* MEMORY CHALLENGE */

let memorySequence = "";

$("startMemory").addEventListener("click", () => {
  memorySequence = String(Math.floor(1000+Math.random()*9000));
  $("memoryNumber").textContent = memorySequence;
  $("memoryAnswer").value = "";
  $("memoryFeedback").textContent = "Remember the number!";
  $("startMemory").textContent = "Hide number";

  setTimeout(() => {
    $("memoryNumber").textContent = "????";
    $("memoryFeedback").textContent = "Now enter the number you saw.";
    $("startMemory").textContent = "Try again";
  },2500);
});

$("memoryAnswer").addEventListener("change", () => {
  if (!memorySequence) return;
  if ($("memoryAnswer").value.trim() === memorySequence) {
    $("memoryFeedback").textContent = "Excellent memory! +5 XP";
    data.xp += 5;
    saveData();
    renderDashboard();
    memorySequence = "";
  } else {
    $("memoryFeedback").textContent = "Incorrect. Start a new challenge.";
  }
});

/* EVENT DELEGATION FOR DYNAMIC BUTTONS */

document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.courseDone !== undefined) {
    const course = data.courses[Number(button.dataset.courseDone)];
    if (!course || course.progress >= 100) return;
    course.progress = Math.min(100,course.progress+10);
    data.xp += 10;
    saveData();
    renderAll();
    toast("Lesson completed! +10 XP");
  }

  if (button.dataset.courseDelete !== undefined) {
    const index = Number(button.dataset.courseDelete);
    if (confirm("Remove this course?")) {
      data.courses.splice(index,1);
      saveData();
      renderAll();
      toast("Course removed.");
    }
  }

  if (button.dataset.noteDelete !== undefined) {
    data.notes.splice(Number(button.dataset.noteDelete),1);
    saveData();renderNotes();renderDashboard();toast("Note deleted.");
  }

  if (button.dataset.taskToggle !== undefined) {
    const task = data.tasks[Number(button.dataset.taskToggle)];
    task.done = !task.done;
    if (task.done) data.xp += 5;
    saveData();renderAll();toast("Assignment updated.");
  }

  if (button.dataset.taskDelete !== undefined) {
    data.tasks.splice(Number(button.dataset.taskDelete),1);
    saveData();renderAll();toast("Assignment deleted.");
  }

  if (button.dataset.timeDelete !== undefined) {
    data.timetable.splice(Number(button.dataset.timeDelete),1);
    saveData();renderTimetable();toast("Session removed.");
  }

  if (button.dataset.attendanceDelete !== undefined) {
    data.attendance.splice(Number(button.dataset.attendanceDelete),1);
    saveData();renderAttendance();toast("Record deleted.");
  }

  if (button.dataset.markDelete !== undefined) {
    data.marks.splice(Number(button.dataset.markDelete),1);
    saveData();renderMarks();toast("Result deleted.");
  }

  if (button.dataset.reminderDelete !== undefined) {
    data.reminders.splice(Number(button.dataset.reminderDelete),1);
    saveData();renderCalendar();toast("Reminder deleted.");
  }
});

/* SEARCH CURRENT PAGE */

$("globalSearch").addEventListener("input", event => {
  const term = event.target.value.toLowerCase();
  const currentPage = document.querySelector(".page.active");
  if (!currentPage) return;

  currentPage.querySelectorAll(".course-card,.list-item,.quick-card").forEach(item => {
    item.style.display = item.textContent.toLowerCase().includes(term) ? "" : "none";
  });
});

/* DATA EXPORT AND RESET */

$("exportData").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "learnify-2026-backup.json";
  link.click();
  URL.revokeObjectURL(url);
  toast("Backup downloaded!");
});

$("resetData").addEventListener("click", () => {
  if (!confirm("This will permanently clear your saved Learnify data in this browser. Continue?")) return;
  localStorage.removeItem("learnify2026");
  data = structuredClone(defaultData);
  saveData();
  applyTheme();
  updateProfile();
  renderAll();
  showPage("dashboard");
  toast("App data reset.");
});

/* RENDERING */

function renderPage(name) {
  const renderers = {
    dashboard:renderDashboard,
    courses:renderCourses,
    quiz:renderQuiz,
    flashcards:renderFlashcard,
    notes:renderNotes,
    assignments:renderTasks,
    timetable:renderTimetable,
    attendance:renderAttendance,
    marks:renderMarks,
    calendar:renderCalendar
  };

  if (renderers[name]) renderers[name]();
}

function renderAll() {
  renderDashboard();
  renderCourses();
  renderNotes();
  renderTasks();
  renderTimetable();
  renderAttendance();
  renderMarks();
  renderCalendar();
  renderFlashcard();
  renderQuiz();
}

applyTheme();
updateProfile();
renderAll();
showPage("dashboard");
newMathQuestion();
$("codePreview").srcdoc = $("codeInput").value;