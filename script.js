let currentPage = "";

(function () {
  let savedTheme = localStorage.getItem("theme");

  if (savedTheme === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
  }
})();

const dashboard = document.getElementById("dashboard");
const pages = document.querySelectorAll(".view");

function openPage(name) {
  if (currentPage === name) {
    return;
  }

  dashboard.style.display = "none";

  for (const page of pages) {
    page.classList.remove("active");
  }

  const selected = document.getElementById("view-" + name);

  if (selected) {
    selected.classList.add("active");
    currentPage = name;
  }
}

function backHome() {
  for (const page of pages) {
    page.classList.remove("active");
  }

  dashboard.style.display = "grid";
  currentPage = "";
}

const cards = document.querySelectorAll(".card");

for (const card of cards) {
  card.onclick = function () {
    openPage(card.dataset.target);
  };
}

const closeButtons = document.querySelectorAll("[data-close]");

for (const button of closeButtons) {
  button.onclick = backHome;
}

function updateClock() {
  const now = new Date();

  let hour = now.getHours();
  let minute = now.getMinutes();

  if (minute < 10) {
    minute = "0" + minute;
  }

  let period = "AM";

  if (hour >= 12) {
    period = "PM";
  }

  hour = hour % 12;

  if (hour === 0) {
    hour = 12;
  }

  document.getElementById("clock-time").textContent =
    hour + ":" + minute + " " + period;

  const dayNames = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  document.getElementById("clock-date").textContent =
    dayNames[now.getDay()] +
    ", " +
    now.getDate() +
    " " +
    monthNames[now.getMonth()];
}

updateClock();
setInterval(updateClock, 1000);

function updateTimeTheme() {
  let hour = new Date().getHours();
  let state = "night";

  if (hour >= 5 && hour < 12) {
    state = "morning";
  } else if (hour >= 12 && hour < 17) {
    state = "afternoon";
  } else if (hour >= 17 && hour < 21) {
    state = "evening";
  }

  document.body.setAttribute("data-time", state);
}

updateTimeTheme();
setInterval(updateTimeTheme, 300000);

const themeButton = document.getElementById("theme-toggle");

themeButton.onclick = function () {
  let current = document.documentElement.getAttribute("data-theme");

  if (current === "dark") {
    current = "light";
  } else {
    current = "dark";
  }

  document.documentElement.setAttribute("data-theme", current);
  localStorage.setItem("theme", current);
};

let todoItems = [];

function getTodos() {
  let saved = localStorage.getItem("todos");

  if (saved) {
    todoItems = JSON.parse(saved);
  } else {
    todoItems = [];
  }
}

function saveTodos() {
  localStorage.setItem("todos", JSON.stringify(todoItems));
}

function displayTodos() {
  const list = document.getElementById("todo-list");

  list.innerHTML = "";

  for (let i = 0; i < todoItems.length; i++) {
    let task = todoItems[i];

    let item = document.createElement("li");

    item.dataset.id = task.id;

    if (task.completed) {
      item.classList.add("completed");
    }

    if (task.important) {
      item.classList.add("important");
    }

    let text = document.createElement("span");
    text.className = "text";
    text.textContent = task.text;

    let star = document.createElement("button");
    star.textContent = "star";
    star.dataset.action = "important";

    let done = document.createElement("button");
    done.textContent = "done";
    done.dataset.action = "complete";

    let remove = document.createElement("button");
    remove.textContent = "delete";
    remove.dataset.action = "delete";

    item.appendChild(text);
    item.appendChild(star);
    item.appendChild(done);
    item.appendChild(remove);

    list.appendChild(item);
  }
}

getTodos();
displayTodos();

const todoForm = document.getElementById("todo-form");

todoForm.addEventListener("submit", function (e) {
  e.preventDefault();

  let input = document.getElementById("todo-input");
  let value = input.value.trim();

  if (value === "") {
    return;
  }

  todoItems.push({
    id: Date.now(),
    text: value,
    completed: false,
    important: false,
  });

  saveTodos();
  displayTodos();

  input.value = "";
});

document.getElementById("todo-list").addEventListener("click", function (e) {
  if (e.target.tagName !== "BUTTON") {
    return;
  }

  let id = Number(e.target.parentElement.dataset.id);
  let action = e.target.dataset.action;

  for (let i = 0; i < todoItems.length; i++) {
    if (todoItems[i].id !== id) {
      continue;
    }

    if (action === "complete") {
      todoItems[i].completed = !todoItems[i].completed;
    }

    if (action === "important") {
      todoItems[i].important = !todoItems[i].important;
    }

    if (action === "delete") {
      todoItems.splice(i, 1);
    }

    break;
  }

  saveTodos();
  displayTodos();
});

const plannerArea = document.getElementById("planner-slots");

let plannerData = {};

let storedPlanner = localStorage.getItem("planner");

if (storedPlanner) {
  plannerData = JSON.parse(storedPlanner);
}

for (let hour = 6; hour <= 22; hour++) {
  let row = document.createElement("div");
  row.className = "slot";

  if (hour === new Date().getHours()) {
    row.classList.add("now");
  }

  let hourText = document.createElement("span");
  hourText.className = "hour";

  let displayHour = hour % 12;

  if (displayHour === 0) {
    displayHour = 12;
  }

  hourText.textContent = displayHour + (hour < 12 ? " AM" : " PM");

  let input = document.createElement("input");

  input.type = "text";
  input.placeholder = "Nothing planned";
  input.dataset.hour = hour;

  if (plannerData[hour]) {
    input.value = plannerData[hour];
  }

  row.appendChild(hourText);
  row.appendChild(input);

  plannerArea.appendChild(row);
}

let saveTimer;

plannerArea.addEventListener("input", function (e) {
  if (e.target.tagName !== "INPUT") {
    return;
  }

  clearTimeout(saveTimer);

  saveTimer = setTimeout(function () {
    plannerData[e.target.dataset.hour] = e.target.value;

    localStorage.setItem("planner", JSON.stringify(plannerData));
  }, 400);
});

let goalData = [];

let savedGoals = localStorage.getItem("goals");

if (savedGoals) {
  goalData = JSON.parse(savedGoals);
}

const goalList = document.getElementById("goal-list");
const goalProgress = document.getElementById("goal-progress");

function updateGoalList() {
  goalList.innerHTML = "";

  let completed = 0;

  for (let i = 0; i < goalData.length; i++) {
    let goal = goalData[i];

    let item = document.createElement("li");

    item.dataset.id = goal.id;

    if (goal.done) {
      item.classList.add("completed");
      completed++;
    }

    let text = document.createElement("span");
    text.className = "text";
    text.textContent = goal.text;

    let toggle = document.createElement("button");

    if (goal.done) {
      toggle.textContent = "undo";
    } else {
      toggle.textContent = "done";
    }

    toggle.dataset.action = "toggle";

    let remove = document.createElement("button");
    remove.textContent = "delete";
    remove.dataset.action = "delete";

    item.appendChild(text);
    item.appendChild(toggle);
    item.appendChild(remove);

    goalList.appendChild(item);
  }

  goalProgress.textContent = completed + " of " + goalData.length + " done";
}

updateGoalList();

document.getElementById("goal-form").addEventListener("submit", function (e) {
  e.preventDefault();

  let input = document.getElementById("goal-input");
  let value = input.value.trim();

  if (value === "") {
    return;
  }

  goalData.push({
    id: Date.now(),
    text: value,
    done: false,
  });

  localStorage.setItem("goals", JSON.stringify(goalData));

  input.value = "";

  updateGoalList();
});

goalList.addEventListener("click", function (e) {
  if (e.target.tagName !== "BUTTON") {
    return;
  }

  let id = Number(e.target.parentElement.dataset.id);
  let action = e.target.dataset.action;

  for (let i = 0; i < goalData.length; i++) {
    if (goalData[i].id !== id) {
      continue;
    }

    if (action === "toggle") {
      goalData[i].done = !goalData[i].done;
    }

    if (action === "delete") {
      goalData.splice(i, 1);
    }

    break;
  }

  localStorage.setItem("goals", JSON.stringify(goalData));

  updateGoalList();
});

const workTime = 25 * 60;
const breakTime = 5 * 60;

let timer = workTime;
let timerRunning = null;
let breakMode = false;

const timerText = document.getElementById("pomodoro-time");
const timerLabel = document.getElementById("pomodoro-label");

function showTimer() {
  let mins = Math.floor(timer / 60);
  let secs = timer % 60;

  if (mins < 10) {
    mins = "0" + mins;
  }

  if (secs < 10) {
    secs = "0" + secs;
  }

  timerText.textContent = mins + ":" + secs;

  if (breakMode) {
    timerLabel.textContent = "Break";
  } else {
    timerLabel.textContent = "Work Session";
  }
}

showTimer();

function playSound() {
  const audio = new (window.AudioContext || window.webkitAudioContext)();

  const osc = audio.createOscillator();
  const gain = audio.createGain();

  osc.frequency.value = 650;

  osc.connect(gain);
  gain.connect(audio.destination);

  gain.gain.value = 0.15;

  osc.start();

  osc.stop(audio.currentTime + 0.4);
}

document
  .getElementById("pomodoro-start")
  .addEventListener("click", function () {
    if (timerRunning) {
      return;
    }

    timerRunning = setInterval(function () {
      timer--;

      if (timer <= 0) {
        playSound();

        if (breakMode) {
          timer = workTime;
          breakMode = false;
        } else {
          timer = breakTime;
          breakMode = true;
        }
      }

      showTimer();
    }, 1000);
  });

document
  .getElementById("pomodoro-pause")
  .addEventListener("click", function () {
    clearInterval(timerRunning);
    timerRunning = null;
  });

document
  .getElementById("pomodoro-reset")
  .addEventListener("click", function () {
    clearInterval(timerRunning);

    timerRunning = null;

    breakMode = false;

    timer = workTime;

    showTimer();
  });

const quotes = [
  {
    text: "Small steps every day add up to big things.",
    author: "Daybox",
  },
  {
    text: "Done is better than perfect.",
    author: "Daybox",
  },
  {
    text: "Start before you feel ready.",
    author: "Daybox",
  },
  {
    text: "Focus on one thing at a time.",
    author: "Daybox",
  },
];

const quoteText = document.getElementById("quote-text");
const quoteAuthor = document.getElementById("quote-author");

function loadQuote() {
  quoteText.textContent = "Loading...";
  quoteAuthor.textContent = "";

  fetch("https://api.quotable.io/random")
    .then(function (response) {
      if (!response.ok) {
        throw "error";
      }

      return response.json();
    })
    .then(function (data) {
      quoteText.textContent = data.content;
      quoteAuthor.textContent = "— " + data.author;
    })
    .catch(function () {
      let random = Math.floor(Math.random() * quotes.length);

      quoteText.textContent = quotes[random].text;
      quoteAuthor.textContent = "— " + quotes[random].author;
    });
}

document.getElementById("quote-new").addEventListener("click", loadQuote);

loadQuote();

function weatherText(code) {
  if (code === 0) {
    return "Clear Sky";
  }

  if (code <= 3) {
    return "Partly Cloudy";
  }

  if (code <= 48) {
    return "Foggy";
  }

  if (code <= 57) {
    return "Drizzle";
  }

  if (code <= 67) {
    return "Rain";
  }

  if (code <= 77) {
    return "Snow";
  }

  if (code <= 82) {
    return "Showers";
  }

  if (code <= 99) {
    return "Thunderstorm";
  }

  return "Unknown";
}

const weatherTemp = document.getElementById("weather-temp");
const weatherDesc = document.getElementById("weather-desc");

function loadWeather() {
  if (!navigator.geolocation) {
    weatherDesc.textContent = "Location not supported";

    return;
  }

  navigator.geolocation.getCurrentPosition(
    function (position) {
      let lat = position.coords.latitude;
      let lon = position.coords.longitude;

      fetch(
        "https://api.open-meteo.com/v1/forecast?latitude=" +
          lat +
          "&longitude=" +
          lon +
          "&current_weather=true",
      )
        .then(function (response) {
          return response.json();
        })
        .then(function (data) {
          weatherTemp.textContent =
            Math.round(data.current_weather.temperature) + "°C";

          weatherDesc.textContent = weatherText(
            data.current_weather.weathercode,
          );

          return fetch(
            "https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=" +
              lat +
              "&longitude=" +
              lon,
          )
            .then(function (response) {
              return response.json();
            })
            .then(function (place) {
              let city = place.city || place.locality;

              if (city) {
                weatherDesc.textContent =
                  weatherText(data.current_weather.weathercode) + " in " + city;
              }
            });
        })
        .catch(function () {
          weatherDesc.textContent = "Weather unavailable";
        });
    },
    function () {
      weatherDesc.textContent = "Location denied";
    },
  );
}

loadWeather();
