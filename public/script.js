const medicineForm = document.getElementById("medicineForm");
const medicineList = document.getElementById("medicineList");
const errorMsg = document.getElementById("formError");
const alarmSound = document.getElementById("alarmSound");

medicineForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("medicine-name").value.trim();
  const dosage = document.getElementById("dosage").value.trim();
  const deadline = document.getElementById("deadline").value;
  const status = document.getElementById("status").value;

  if (!name || !dosage || !deadline || !status) {
    alert("Please fill all fields");
    return;
  }

  const deadlines = new Date(deadline);
  const now = new Date();
  const deadlineDate = new Date(
    deadlines.getFullYear(),
    deadlines.getMonth(),
    deadlines.getDate()
  );
  const nowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (deadlineDate < nowDate) {
    alert("Deadline already passed! You cannot add this medicine");
    errorMsg.textContent =
      "Deadline already passed! You cannot add this medicine";
    errorMsg.style.color = "red";
    return;
  }

  if (status !== "pending" && status !== "taken") {
    alert("Invalid status");
    return;
  }

  try {
    const response = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-type": "application/json" },
      body: JSON.stringify({ name, dosage, deadline, status: status }),
    });

    if (response.ok) {
      alert("Medicine added successfully");
      medicineForm.reset();
      errorMsg.textContent = "";
      fetchTasks();
    } else {
      const errorData = await response.json();
      alert(`Failed to add medicine: ${errorData.error}`);
      errorMsg.textContent = `Failed to add medicine: ${errorData.error}`;
      errorMsg.style.color = "red";
      return;
    }
  } catch (error) {
    console.error("Error adding medicine:", error);
    alert("Failed to add medicine");
  }
});

async function fetchTasks() {
  try {
    console.log("Fetching tasks");
    const response = await fetch("/api/tasks");
    if (!response.ok) throw new Error("Failed to fetch tasks");
    const tasks = await response.json();
    console.log("Fetched tasks from server:", tasks);
    displayTasks(tasks);
    checkReminders(tasks);
  } catch (error) {
    console.error("Error fetching tasks:", error);
  }
}

function displayTasks(tasks) {
  console.log("Displaying tasks:", tasks);
  const now = new Date();
  medicineList.innerHTML = "";

  tasks.forEach((task) => {
    console.log("Rendering task:", task);
    const li = document.createElement("li");
    const id = task._id || task.id;

    let taskTime = null;
    let deadlineDisplay = "No deadline";

    if (task.deadline) {
      const parsedDate = new Date(task.deadline);
      if (!isNaN(parsedDate.getTime())) {
        taskTime = parsedDate;
        deadlineDisplay = parsedDate.toISOString();
      } else {
        console.warn(`Invalid deadline for task ${id}:`, task.deadline);
        deadlineDisplay = "Invalid deadline";
      }
    } else {
      console.warn(`Missing deadline for task ${id}`);
    }

    const span = document.createElement("span");
    span.textContent = `${task.name} - ${task.dosage}`;
    const deadlineSpan = document.createElement("span");
    deadlineSpan.classList.add("deadline");
    deadlineSpan.textContent = ` (${deadlineDisplay})`;

    span.appendChild(deadlineSpan);

    if (task.status === "taken") {
      span.classList.add("taken");
    } else if (taskTime && taskTime < now) {
      span.classList.add("overdue");
      li.classList.add("overdue");
    } else {
      span.classList.add("pending");
    }

    const btnDiv = document.createElement("div");

    if (task.status === "pending") {
      const takenBtn = document.createElement("button");
      takenBtn.textContent = "Taken";
      takenBtn.classList.add("takenBtn");
      takenBtn.onclick = () => updateTaken(id);
      btnDiv.appendChild(takenBtn);
    }

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.classList.add("deleteBtn");

    deleteBtn.onclick = () => deleteTask(id);
    btnDiv.appendChild(deleteBtn);

    li.appendChild(span);
    li.appendChild(btnDiv);
    medicineList.appendChild(li);
  });
}

async function updateTaken(id) {
  if (!id) return;
  try {
    const response = await fetch(`/api/tasks/${id}`, {
      method: "PUT",
    });
    if (!response.ok) {
      throw new Error("Failed update task");
    }
    stopAlarm();

    fetchTasks();
  } catch (error) {
    console.error("Error updating task:", error);
  }
}

async function deleteTask(id) {
  if (!id) return;
  try {
    const response = await fetch(`/api/tasks/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error("Failed to delete task");
    }

    fetchTasks();
  } catch (error) {
    console.error("Error deleting task:", error);
  }
}

let remindedTasks = new Set();

function startAlarm() {
  alarmSound.loop = true;
  alarmSound.currentTime = 0;
  alarmSound.play();
}

function stopAlarm() {
  alarmSound.pause();
  alarmSound.currentTime = 0;
  alarmSound.loop = false;
}

function checkReminders(tasks) {
  const now = new Date();
  tasks.forEach((task) => {
    const taskTime = new Date(task.deadline);
    if (Number.isNaN(taskTime.getTime())) return;

    const key = String(task._id || task.id);
    if (task.status !== "pending") return;

    const timeDiff = taskTime.getTime() - now.getTime();
    if ((timeDiff <= 0 || timeDiff < 60000) && !remindedTasks.has(key)) {
      remindedTasks.add(key);
      alert(`⏰ Alarm: "Time to take ${task.name} - ${task.dosage}!"`);
      startAlarm();
    }
  });
}

setInterval(fetchTasks, 1000);
fetchTasks();
