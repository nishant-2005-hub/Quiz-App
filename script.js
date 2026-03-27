// ===== Quiz Data =====
// Each question has: text, options array, correct answer index (0-3)
const QUESTIONS = [
  {
    question: "Which HTML tag is used to define the largest heading?",
    options: ["<heading>", "<h6>", "<h1>", "<head>"],
    correctIndex: 2
  },
  {
    question: "Which CSS property controls the text size?",
    options: ["font-style", "font-size", "text-style", "text-size"],
    correctIndex: 1
  },
  {
    question: "Inside which HTML element do we put the JavaScript?",
    options: ["<javascript>", "<js>", "<script>", "<code>"],
    correctIndex: 2
  },
  {
    question: "Which symbol is used for comments in JavaScript?",
    options: ["//", "<!-- -->", "#", "/* */"],
    correctIndex: 0
  },
  {
    question: "Which keyword is used to declare a constant in JavaScript?",
    options: ["var", "let", "const", "static"],
    correctIndex: 2
  },
  {
    question: "Which CSS property is used to change the background color?",
    options: ["color", "background-color", "bg-color", "background"],
    correctIndex: 1
  },
  {
    question: "What does DOM stand for?",
    options: [
      "Document Object Model",
      "Display Object Management",
      "Digital Ordinance Model",
      "Desktop Oriented Mode"
    ],
    correctIndex: 0
  }
];

// ===== Configuration =====
const QUESTION_TIME_SECONDS = 15; // Time allowed per question

// ===== DOM Elements =====
const questionTextEl = document.getElementById("question-text");
const optionsContainerEl = document.getElementById("options-container");
const nextBtn = document.getElementById("next-btn");
const timerEl = document.getElementById("timer");
const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("high-score");
const questionCounterEl = document.getElementById("question-counter");

const resultScreenEl = document.getElementById("result-screen");
const finalScoreEl = document.getElementById("final-score");
const totalQuestionsEl = document.getElementById("total-questions");
const scoreMessageEl = document.getElementById("score-message");
const restartBtn = document.getElementById("restart-btn");

// ===== State =====
let shuffledQuestions = [];
let currentQuestionIndex = 0;
let currentScore = 0;
let timerId = null;
let timeRemaining = QUESTION_TIME_SECONDS;
let hasAnsweredCurrent = false;
let highScore = 0;

// ===== Initialization =====
function initQuiz() {
  // Load high score from localStorage if available
  const storedHighScore = localStorage.getItem("quizHighScore");
  highScore = storedHighScore ? parseInt(storedHighScore, 10) : 0;
  highScoreEl.textContent = highScore;

  // Randomize question order
  shuffledQuestions = shuffleArray(QUESTIONS.slice());

  currentQuestionIndex = 0;
  currentScore = 0;
  scoreEl.textContent = currentScore;
  hasAnsweredCurrent = false;
  nextBtn.disabled = true;

  hideResultScreen();
  showQuestion();
  startTimer();
}

document.addEventListener("DOMContentLoaded", initQuiz);

// ===== Utility Functions =====

// Fisher–Yates shuffle
function shuffleArray(array) {
  const arr = array.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function startTimer() {
  clearTimer();
  timeRemaining = QUESTION_TIME_SECONDS;
  timerEl.textContent = timeRemaining;

  timerId = setInterval(() => {
    timeRemaining -= 1;
    timerEl.textContent = timeRemaining;

    if (timeRemaining <= 0) {
      clearTimer();
      handleTimeUp();
    }
  }, 1000);
}

function clearTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

// ===== Rendering Question & Options =====
function showQuestion() {
  const currentQuestion = shuffledQuestions[currentQuestionIndex];

  if (!currentQuestion) {
    // No more questions, end quiz
    endQuiz();
    return;
  }

  questionTextEl.textContent = currentQuestion.question;
  questionCounterEl.textContent = `${currentQuestionIndex + 1} / ${shuffledQuestions.length}`;

  // Clear previous options
  optionsContainerEl.innerHTML = "";

  currentQuestion.options.forEach((optionText, index) => {
    const button = document.createElement("button");
    button.className = "btn-option";
    button.dataset.index = index.toString();

    const indexSpan = document.createElement("span");
    indexSpan.className = "option-index";
    indexSpan.textContent = String.fromCharCode(65 + index); // A, B, C, D

    const textSpan = document.createElement("span");
    textSpan.className = "option-text";
    textSpan.textContent = optionText;

    button.appendChild(indexSpan);
    button.appendChild(textSpan);

    button.addEventListener("click", () => handleOptionClick(index));

    optionsContainerEl.appendChild(button);
  });

  hasAnsweredCurrent = false;
  nextBtn.disabled = true;
}

function disableOptions() {
  const optionButtons = optionsContainerEl.querySelectorAll(".btn-option");
  optionButtons.forEach((btn) => {
    btn.classList.add("disabled");
    btn.disabled = true;
  });
}

// ===== Answer Handling =====
function handleOptionClick(selectedIndex) {
  if (hasAnsweredCurrent) {
    return;
  }

  hasAnsweredCurrent = true;
  clearTimer();

  const currentQuestion = shuffledQuestions[currentQuestionIndex];
  const correctIndex = currentQuestion.correctIndex;

  const optionButtons = optionsContainerEl.querySelectorAll(".btn-option");

  optionButtons.forEach((btn) => {
    const idx = parseInt(btn.dataset.index, 10);

    if (idx === selectedIndex) {
      btn.classList.add("selected");
    }

    if (idx === correctIndex) {
      btn.classList.add("correct");
    } else if (idx === selectedIndex && idx !== correctIndex) {
      btn.classList.add("wrong");
    }
  });

  disableOptions();

  if (selectedIndex === correctIndex) {
    currentScore += 1;
    scoreEl.textContent = currentScore;
  }

  // If this is not the last question, enable "Next" button
  // Otherwise, we will end the quiz on next click
  nextBtn.disabled = false;
}

function handleTimeUp() {
  if (hasAnsweredCurrent) return;
  hasAnsweredCurrent = true;

  const currentQuestion = shuffledQuestions[currentQuestionIndex];
  const correctIndex = currentQuestion.correctIndex;
  const optionButtons = optionsContainerEl.querySelectorAll(".btn-option");

  optionButtons.forEach((btn) => {
    const idx = parseInt(btn.dataset.index, 10);
    if (idx === correctIndex) {
      btn.classList.add("correct");
    }
  });

  disableOptions();
  nextBtn.disabled = false;
}

// ===== Next Question / End Quiz =====
nextBtn.addEventListener("click", () => {
  if (currentQuestionIndex < shuffledQuestions.length - 1) {
    currentQuestionIndex += 1;
    showQuestion();
    startTimer();
  } else {
    endQuiz();
  }
});

function endQuiz() {
  clearTimer();
  showResultScreen();
  updateHighScoreIfNeeded();
}

// ===== Result Screen =====
function showResultScreen() {
  finalScoreEl.textContent = currentScore;
  totalQuestionsEl.textContent = shuffledQuestions.length;

  const percentage = (currentScore / shuffledQuestions.length) * 100;
  let message = "";

  if (percentage === 100) {
    message = "Excellent work! You nailed every question.";
  } else if (percentage >= 70) {
    message = "Great job! You have a strong grasp of the material.";
  } else if (percentage >= 40) {
    message = "Not bad! A little more practice will make you perfect.";
  } else {
    message = "Keep practicing and you’ll improve in no time.";
  }

  scoreMessageEl.textContent = message;
  resultScreenEl.classList.remove("hidden");
  // allow transition animation
  requestAnimationFrame(() => {
    resultScreenEl.classList.add("visible");
  });
}

function hideResultScreen() {
  resultScreenEl.classList.add("hidden");
  resultScreenEl.classList.remove("visible");
}

// ===== High Score =====
function updateHighScoreIfNeeded() {
  if (currentScore > highScore) {
    highScore = currentScore;
    highScoreEl.textContent = highScore;
    localStorage.setItem("quizHighScore", String(highScore));
  }
}

// ===== Restart =====
restartBtn.addEventListener("click", () => {
  initQuiz();
});

// Optional: handle page unload to clear timer
window.addEventListener("beforeunload", () => {
  clearTimer();
});