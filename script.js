if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("sw.js")
    .then(() => console.log("Service Worker Registered"));
}
const API_URL = "http://localhost:5000/api/days";
const dateInput = document.getElementById("day-date");

if (dateInput) {
  const today = new Date().toISOString().split("T")[0];
  dateInput.value = today;
  fetchDayData(today);

  dateInput.addEventListener("change", (e) => {
    fetchDayData(e.target.value);
  });
}

async function fetchDayData(date) {
  try {
    const response = await fetch(`${API_URL}/${date}`);
    const data = await response.json();
    console.log("البيانات اللي رجعت من السيرفر بعد الريفريش:", data); // عشان نتأكد إن السيرفر حفظها
    updateUI(data);
  } catch (error) {
    console.error("Error fetching:", error);
  }
}

let saveTimeout;
async function saveAllData() {
  clearTimeout(saveTimeout);

  saveTimeout = setTimeout(async () => {
    const currentDate = dateInput.value;
    if (!currentDate) return;

    let prayersState = {
      fajr: { fard: false, sunnah: false },
      dhuhr: { fard: false, sunnah: false },
      asr: { fard: false, sunnah: false },
      maghrib: { fard: false, sunnah: false },
      isha: { fard: false, sunnah: false },
    };
    document.querySelectorAll(".prayer-check").forEach((chk) => {
      const pName = chk.getAttribute("data-prayer");
      const pType = chk.getAttribute("data-type");
      if (pName && pType) prayersState[pName][pType] = chk.checked;
    });

    let azkarState = {
      morning: document.getElementById("azkar-morning")
        ? document.getElementById("azkar-morning").checked
        : false,
      evening: document.getElementById("azkar-evening")
        ? document.getElementById("azkar-evening").checked
        : false,
      sleep: document.getElementById("azkar-sleep")
        ? document.getElementById("azkar-sleep").checked
        : false,
      duha: document.getElementById("azkar-duha")
        ? document.getElementById("azkar-duha").checked
        : false,
      quran: document.getElementById("azkar-quran")
        ? document.getElementById("azkar-quran").checked
        : false,
      qiyam: document.getElementById("azkar-qiyam")
        ? document.getElementById("azkar-qiyam").checked
        : false,
      sadaqah: document.getElementById("azkar-sadaqah")
        ? document.getElementById("azkar-sadaqah").checked
        : false,
      zikrToday: document.getElementById("zekr-text")
        ? document.getElementById("zekr-text").value
        : "",
      duaaToday: document.getElementById("duaa-text")
        ? document.getElementById("duaa-text").value
        : "",
    };

    // --- طريقة أبسط وأضمن بكتير لتجميع المهام ---
    let tasksState = [];
    document.querySelectorAll(".task-row").forEach((row, index) => {
      const input = row.querySelector(".task-input");
      const checkbox = row.querySelector(".task-check");
      if (input && checkbox) {
        tasksState.push({
          title: input.value,
          isCompleted: checkbox.checked,
          category: index < 3 ? "priority" : "other", // أول 3 أولويات، والباقي مهام عادية
        });
      }
    });

    const waterCups = document.querySelectorAll(".cup.active").length;

    console.log("جاري الحفظ...", { tasks: tasksState });

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: currentDate,
          prayers: prayersState,
          azkar: azkarState,
          tasks: tasksState,
          waterCups: waterCups,
        }),
      });
      if (response.ok) {
        console.log("تم حفظ اليوم بنجاح في قاعدة البيانات!");
      }
    } catch (error) {
      console.error("Error saving:", error);
    }
  }, 500);
}

const cups = document.querySelectorAll(".cup");
cups.forEach((cup, index) => {
  cup.addEventListener("click", () => {
    cups.forEach((c, i) => {
      if (i <= index) c.classList.add("active");
      else c.classList.remove("active");
    });
    saveAllData();
  });
});

document
  .querySelectorAll(".prayer-check, .azkar-check, .task-check")
  .forEach((checkbox) => {
    checkbox.addEventListener("change", saveAllData);
  });

function adjustDirection(input) {
  const text = input.value;
  const checkbox = input.nextElementSibling;

  if (text.length > 0 && /^[a-zA-Z]/.test(text)) {
    input.style.direction = "ltr";
    input.style.textAlign = "left";
    if (
      input.parentElement &&
      input.parentElement.classList.contains("task-row")
    )
      input.parentElement.style.flexDirection = "row";
    if (checkbox) {
      checkbox.style.marginRight = "15px";
      checkbox.style.marginLeft = "0";
    }
  } else {
    input.style.direction = "rtl";
    input.style.textAlign = "right";
    if (
      input.parentElement &&
      input.parentElement.classList.contains("task-row")
    )
      input.parentElement.style.flexDirection = "row-reverse";
    if (checkbox) {
      checkbox.style.marginLeft = "15px";
      checkbox.style.marginRight = "0";
    }
  }
}

document
  .querySelectorAll(".task-input, .custom-text-input")
  .forEach((input) => {
    input.addEventListener("input", function () {
      adjustDirection(this);
      saveAllData();
    });
  });

function updateUI(data) {
  const waterCupsCount = data.waterCups || 0;
  cups.forEach((cup, index) => {
    if (index < waterCupsCount) cup.classList.add("active");
    else cup.classList.remove("active");
  });

  const prayers = data.prayers || {};
  document.querySelectorAll(".prayer-check").forEach((chk) => {
    const pName = chk.getAttribute("data-prayer");
    const pType = chk.getAttribute("data-type");
    chk.checked = prayers[pName] ? prayers[pName][pType] : false;
  });

  const azkar = data.azkar || {};
  if (document.getElementById("azkar-morning"))
    document.getElementById("azkar-morning").checked = azkar.morning || false;
  if (document.getElementById("azkar-evening"))
    document.getElementById("azkar-evening").checked = azkar.evening || false;
  if (document.getElementById("azkar-sleep"))
    document.getElementById("azkar-sleep").checked = azkar.sleep || false;
  if (document.getElementById("azkar-duha"))
    document.getElementById("azkar-duha").checked = azkar.duha || false;
  if (document.getElementById("azkar-quran"))
    document.getElementById("azkar-quran").checked = azkar.quran || false;
  if (document.getElementById("azkar-qiyam"))
    document.getElementById("azkar-qiyam").checked = azkar.qiyam || false;
  if (document.getElementById("azkar-sadaqah"))
    document.getElementById("azkar-sadaqah").checked = azkar.sadaqah || false;
  if (document.getElementById("zekr-text"))
    document.getElementById("zekr-text").value = azkar.zikrToday || "";
  if (document.getElementById("duaa-text"))
    document.getElementById("duaa-text").value = azkar.duaaToday || "";

  // --- السحر الجديد للمهام (تعبئة بالترتيب) ---
  const tasks = data.tasks || [];
  const rows = document.querySelectorAll(".task-row");

  rows.forEach((row, index) => {
    const input = row.querySelector(".task-input");
    const checkbox = row.querySelector(".task-check");

    if (input && checkbox) {
      if (tasks[index]) {
        input.value = tasks[index].title || "";
        checkbox.checked = tasks[index].isCompleted || false;
      } else {
        input.value = "";
        checkbox.checked = false;
      }
      adjustDirection(input);
    }
  });

  document.querySelectorAll(".custom-text-input").forEach((input) => {
    adjustDirection(input);
  });
}
