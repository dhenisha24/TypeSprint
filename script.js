const paragraphs = [
    "Technology has changed the way we learn, communicate and work. Developing new skills every day helps us grow and achieve our goals.",
    "Success does not come overnight. Small improvements made consistently can lead to remarkable results over time.",
    "Programming is not just about writing code. It is about solving problems, thinking logically and creating useful solutions.",
    "Learning something new every day makes us more confident. Practice, patience and determination are the keys to success."
];

const quote = document.getElementById("quote");
const input = document.getElementById("input");
const timer = document.getElementById("timer");
const wpm = document.getElementById("wpm");
const accuracy = document.getElementById("accuracy");
const errors = document.getElementById("errors");
const startBtn = document.getElementById("startBtn");
const result = document.getElementById("result");

let duration = 30;
let timeLeft = duration;
let interval = null;
let started = false;
let currentText = "";
let best = Number(localStorage.getItem("typeSprintBest")) || 0;

document.getElementById("best").textContent = best + " WPM";

// Select duration
document.querySelectorAll(".time-btn").forEach(button => {
    button.addEventListener("click", () => {
        if (started) return;

        document.querySelectorAll(".time-btn").forEach(btn =>
            btn.classList.remove("active")
        );

        button.classList.add("active");
        duration = Number(button.dataset.time);
        resetTest();
    });
});

function loadParagraph() {
    currentText = paragraphs[
        Math.floor(Math.random() * paragraphs.length)
    ];

    quote.innerHTML = currentText
        .split("")
        .map(char => `<span>${char}</span>`)
        .join("");
}

function startTest() {
    if (started) return;

    loadParagraph();
    input.disabled = false;
    input.value = "";
    input.focus();

    result.classList.add("hidden");
    startBtn.classList.add("hidden");

    timeLeft = duration;
    timer.textContent = timeLeft + "s";

    started = true;

    interval = setInterval(() => {
        timeLeft--;
        timer.textContent = timeLeft + "s";

        updateStats();

        if (timeLeft <= 0) {
            finishTest();
        }
    }, 1000);
}

function updateStats() {
    const typed = input.value;
    const spans = quote.querySelectorAll("span");

    let correct = 0;
    let wrong = 0;

    spans.forEach((span, index) => {
        const character = typed[index];

        span.classList.remove("correct", "incorrect");

        if (character == null) return;

        if (character === currentText[index]) {
            span.classList.add("correct");
            correct++;
        } else {
            span.classList.add("incorrect");
            wrong++;
        }
    });

    const elapsed = duration - timeLeft;
    const minutes = Math.max(elapsed / 60, 1 / 60);

    const currentWpm = Math.round(correct / 5 / minutes);
    const totalTyped = correct + wrong;
    const currentAccuracy = totalTyped === 0
        ? 100
        : Math.round((correct / totalTyped) * 100);

    wpm.textContent = currentWpm;
    accuracy.textContent = currentAccuracy + "%";
    errors.textContent = wrong;

    return { currentWpm, currentAccuracy, wrong };
}

input.addEventListener("input", () => {
    if (!started) return;

    updateStats();

    if (input.value.length >= currentText.length) {
        finishTest();
    }
});

function finishTest() {
    if (!started) return;

    clearInterval(interval);
    started = false;
    input.disabled = true;

    const stats = updateStats();

    document.getElementById("finalWpm").textContent = stats.currentWpm;
    document.getElementById("finalAccuracy").textContent =
        stats.currentAccuracy + "%";
    document.getElementById("finalErrors").textContent = stats.wrong;

    if (stats.currentWpm > best) {
        best = stats.currentWpm;
        localStorage.setItem("typeSprintBest", best);
        document.getElementById("best").textContent = best + " WPM";
    }

    document.getElementById("message").textContent =
        stats.currentWpm >= 50
            ? "Excellent! You are a speed typing star! 🌟"
            : stats.currentWpm >= 30
            ? "Great work! Keep improving! 🚀"
            : "Good effort! Practice makes perfect! 💪";

    result.classList.remove("hidden");
    startBtn.classList.remove("hidden");
    startBtn.textContent = "Start New Test →";
}

function resetTest() {
    clearInterval(interval);
    started = false;
    timeLeft = duration;

    timer.textContent = duration + "s";
    wpm.textContent = "0";
    accuracy.textContent = "100%";
    errors.textContent = "0";

    input.value = "";
    input.disabled = true;

    quote.textContent = "Click Start Test to begin your typing challenge!";

    result.classList.add("hidden");
    startBtn.classList.remove("hidden");
    startBtn.textContent = "Start Test →";
}

startBtn.addEventListener("click", startTest);
document.getElementById("restartBtn").addEventListener("click", resetTest);

resetTest();
