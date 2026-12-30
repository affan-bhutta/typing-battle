import { generate } from "https://esm.sh/random-words";

let typing_div = document.getElementById("typing");
let score_span = document.getElementById("score");
let lives_span = document.getElementById("lives");
let highScore_span = document.getElementById("highScore");
let words_div = document.getElementById("words");
let gameOver_div = document.getElementById("gameOver");
let restart_btn = document.getElementById("restart");

let score = 0;
let lives = 3;
let speed = 1;
let maxLength = 5;
let isGameOver = false;
let spawnTimer;
let highScore = Number(localStorage.getItem("highScore") || 0);
highScore_span.textContent = highScore;

function explode(word, type) {
  let boom = document.createElement("div");
  boom.className = "boom " + type;
  boom.style.left = word.offsetLeft + word.offsetWidth / 2 + "px";
  boom.style.top = word.offsetTop + word.offsetHeight / 2 + "px";
  words_div.append(boom);
  setTimeout(() => boom.remove(), 600);
}

function shake() {
  let game = document.getElementById("game");
  game.classList.remove("shake");
  void game.offsetWidth; // restarts the animation
  game.classList.add("shake");
}

function buildCity() {
  let city = document.getElementById("city");
  for (let i = 0; i < 24; i++) {
    let building = document.createElement("i");
    building.style.height = 25 + Math.random() * 65 + "px";
    city.append(building);
  }
}

function endGame() {
  isGameOver = true;
  clearTimeout(spawnTimer);
  gameOver_div.hidden = false;
  typing_div.disabled = true;

  if (score > highScore) {
    highScore = score;
    highScore_span.textContent = highScore;
    localStorage.setItem("highScore", highScore);
  }
}

function restartGame() {
  score = 0;
  lives = 3;
  speed = 1;
  maxLength = 5;
  isGameOver = false;

  score_span.textContent = score;
  lives_span.textContent = lives;
  gameOver_div.hidden = true;
  typing_div.value = "";

  document.querySelectorAll(".word").forEach(function (word) {
    word.remove();
  });

  startCountdown();
}

function startCountdown() {
  let countdown = document.getElementById("countdown");
  let count = 3;
  typing_div.disabled = true;
  countdown.textContent = count;
  countdown.hidden = false;

  let timer = setInterval(() => {
    count--;
    countdown.textContent = count;

    if (count === 0) {
      clearInterval(timer);
      countdown.hidden = true;
      typing_div.disabled = false;
      typing_div.focus();
      spawnWord();
      fall();
    }
  }, 1000);
}

function spawnWord() {
  if (isGameOver) return;

  if (!document.hidden) {
    let word_span = document.createElement("span");
    word_span.textContent = generate({ minLength: 3, maxLength: maxLength });
    word_span.classList.add("word");
    word_span.style.left = Math.random() * (words_div.clientWidth - 160) + "px";
    word_span.style.top = "0px";
    words_div.append(word_span);
  }

  spawnTimer = setTimeout(spawnWord, 2200);
}

function fall() {
  if (isGameOver) return;

  document.querySelectorAll(".word").forEach(function (word) {
    if (isGameOver) return;

    let top = parseFloat(word.style.top);
    if (top >= words_div.clientHeight - word.offsetHeight - 45) {
      explode(word, "hit");
      word.remove();
      typing_div.value = "";
      shake();
      lives--;
      lives_span.textContent = lives;
      if (lives <= 0) endGame();
    } else {
      word.style.top = top + speed + 0.5 + "px";
    }
  });

  requestAnimationFrame(fall);
}

function typing() {
  typing_div.addEventListener("input", () => {
    let typed_value = typing_div.value.trim().toLowerCase();
    let match = Array.from(document.querySelectorAll(".word")).find(
      (word) => word.textContent === typed_value
    );
    if (!match) return;

    explode(match, "zap");
    match.remove();
    typing_div.value = "";
    score++;
    score_span.textContent = score;

    if (score % 5 === 0) {
      speed += 0.25;
      maxLength = Math.min(maxLength + 1, 10);
    }
  });
}

restart_btn.addEventListener("click", restartGame);

buildCity();
typing();
startCountdown();
