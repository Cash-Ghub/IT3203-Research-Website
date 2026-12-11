<script>
    // Quiz settings
    const TIME_LIMIT = 10 * 60;
    const PASSING_SCORE = 7;

    let timeRemaining = TIME_LIMIT;
    let startTime = null;
    let timerInterval = null;
    let submitted = false;
    let quizStarted = false;

    const form = document.getElementById("quizForm");
    const timerDisplay = document.getElementById("timer");
    const results = document.getElementById("results");
    const resultsScreen = document.getElementById("resultsScreen");
    const quizIntro = document.getElementById("quizIntro");
    const startScreen = document.getElementById("startScreen");
    const quizContent = document.getElementById("quizContent");
    const startQuizBtn = document.getElementById("startQuizBtn");

    // Correct answers
    const answers = {
        q1: ["https", "https protocol"],
        q2: ["1989", "1989-1991", "1991"],
        q3: "b",
        q4: "c",
        q5: "b",
        q6: "d",
        q7: "b",
        q8: "a",
        q9: "c",
        q10: ["a", "b", "d", "e"]
    };

    const questions = [
        "Question 1",
        "Question 2",
        "Question 3",
        "Question 4",
        "Question 5",
        "Question 6",
        "Question 7",
        "Question 8",
        "Question 9",
        "Question 10"
    ];

    // Update the countdown timer
    function updateTimer() {
        const minutes = Math.floor(timeRemaining / 60);
        const seconds = timeRemaining % 60;

        timerDisplay.textContent =
            String(minutes).padStart(2, "0") + ":" +
            String(seconds).padStart(2, "0");

        if (timeRemaining <= 60) {
            timerDisplay.classList.add("warning");
        }

        if (timeRemaining <= 0) {
            clearInterval(timerInterval);
            submitQuiz(true);
            return;
        }

        timeRemaining--;
    }

    // Track answered questions
    function updateProgress() {
        let answered = 0;

        for (let i = 1; i <= 10; i++) {
            let hasAnswer = false;

            if (i <= 2) {
                hasAnswer =
                    document.getElementById("q" + i)
                    .value.trim() !== "";
            } else if (i === 10) {
                hasAnswer = document.querySelectorAll(
                    'input[name="q10"]:checked'
                ).length > 0;
            } else {
                hasAnswer = document.querySelector(
                    'input[name="q' + i + '"]:checked'
                ) !== null;
            }

            if (hasAnswer) answered++;
        }

        document.getElementById("progressText").textContent =
            answered + " / 10 answered";

        document.getElementById("progressBar").style.width =
            (answered / 10 * 100) + "%";
    }

    form.addEventListener("input", updateProgress);
    form.addEventListener("change", updateProgress);

    // Get user's answer
    function getUserAnswer(number) {
        if (number <= 2) {
            return document.getElementById("q" + number)
                .value.trim();
        }

        if (number === 10) {
            return Array.from(
                document.querySelectorAll(
                    'input[name="q10"]:checked'
                )
            ).map(input => input.value);
        }

        const selected = document.querySelector(
            'input[name="q' + number + '"]:checked'
        );

        return selected ? selected.value : "";
    }

    // Display readable answers
    function formatAnswer(number, answer) {
        if (number === 1 || number === 2) {
            return answer || "No answer provided";
        }

        if (number === 10) {
            if (!answer.length) return "No answer selected";

            const names = {
                a: "Google Chrome",
                b: "Mozilla Firefox",
                c: "Microsoft Word",
                d: "Safari",
                e: "Microsoft Edge"
            };

            return answer.map(value => names[value]).join(", ");
        }

        const choices = {
            3: {
                a: "To create computer hardware",
                b: "To access and display websites",
                c: "To replace internet servers",
                d: "To design operating systems"
            },
            4: {
                a: "HTML",
                b: "Java",
                c: "CSS",
                d: "SQL"
            },
            5: {
                a: "Tim Berners-Lee",
                b: "Brendan Eich",
                c: "Bill Gates",
                d: "Steve Jobs"
            },
            6: {
                a: "Firefox",
                b: "Safari",
                c: "Internet Explorer",
                d: "Google Chrome"
            },
            7: {
                a: "WebKit",
                b: "Gecko",
                c: "Blink",
                d: "Trident"
            },
            8: {
                a: "Competition between web browsers",
                b: "Competition between computer manufacturers",
                c: "The invention of smartphones",
                d: "The creation of social media"
            },
            9: {
                a: "Google Chrome was immediately created",
                b: "Internet Explorer was discontinued",
                c: "The Mozilla project was created",
                d: "Apple created Safari"
            }
        };

        return answer ? choices[number][answer] : "No answer selected";
    }

    // Get the correct answer
    function getCorrectAnswer(number) {
        if (number === 1) return "HTTPS";
        if (number === 2) return "1989 (approximately 1989–1991)";

        if (number === 10) {
            return "Google Chrome, Mozilla Firefox, Safari, Microsoft Edge";
        }

        return formatAnswer(number, answers["q" + number]);
    }

    // Check whether an answer is correct
    function checkAnswer(number, userAnswer) {
        if (number <= 2) {
            const normalized = userAnswer.toLowerCase()
                .trim()
                .replace(/[.!?]/g, "");

            return answers["q" + number].includes(normalized);
        }

        if (number === 10) {
            const correct = answers.q10;

            return userAnswer.length === correct.length &&
                correct.every(value => userAnswer.includes(value));
        }

        return userAnswer === answers["q" + number];
    }

    // Prevent user answers from being interpreted as HTML
    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, function(char) {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };

            return entities[char];
        });
    }

    // Start the quiz and begin the 10-minute countdown
    function startQuiz() {
        if (quizStarted) return;
        
        quizIntro.hidden = true;
        quizStarted = true;
        submitted = false;
        timeRemaining = TIME_LIMIT;
        startTime = Date.now();

        startScreen.hidden = true;
        quizContent.hidden = false;

        updateProgress();
        updateTimer();

        timerInterval = setInterval(updateTimer, 1000);
    }

    startQuizBtn.addEventListener("click", startQuiz);

    // Submit and grade quiz
    function submitQuiz(timeExpired = false) {
        if (!quizStarted || submitted) return;

        submitted = true;
        clearInterval(timerInterval);

        const endTime = Date.now();
        const timeSpent = Math.floor((endTime - startTime) / 1000);

        let score = 0;
        let reviewHTML = "";

        for (let i = 1; i <= 10; i++) {
            const userAnswer = getUserAnswer(i);
            const correct = checkAnswer(i, userAnswer);

            if (correct) score++;

            const userText = escapeHTML(formatAnswer(i, userAnswer));
            const correctText = getCorrectAnswer(i);

            reviewHTML += `
                <div class="answer-review ${correct ? "correct" : "incorrect"}">
                    <strong>${questions[i - 1]}</strong>

                    <p><strong>Your answer:</strong> ${userText}</p>
                    <p><strong>Correct answer:</strong> ${correctText}</p>
                </div>
            `;
        }

        const passed = score >= PASSING_SCORE;
        const percentage = score * 10;

        const minutesSpent = Math.floor(timeSpent / 60);
        const secondsSpent = timeSpent % 60;

        const timeText =
            minutesSpent + " minute(s), " +
            secondsSpent + " second(s)";

        // Hide the questions and show the separate results screen
        quizIntro.hidden = true;
        quizContent.hidden = true;
        resultsScreen.hidden = false;

        results.className = passed ? "pass" : "fail";
        results.style.display = "block";

        results.innerHTML = `
            <h2>${passed ? "Congratulations! You Passed!" : "Quiz Not Passed"}</h2>

            <h3>Final Score: ${score} / 10 (${percentage}%)</h3>

            <p><strong>Time Spent:</strong> ${timeText}</p>

            ${timeExpired ? `
                <p><strong>Time limit reached.</strong>
                Your quiz was automatically submitted.</p>
            ` : ""}

            <hr>

            <h3>Results</h3>

            ${reviewHTML}

            <p><strong>Passing requirement:</strong> 7 out of 10 (70%)</p>
        `;

        form.querySelectorAll("input, button").forEach(element => {
            if (element.type !== "button") {
                element.disabled = true;
            }
        });

        document.getElementById("submitBtn").disabled = true;

        resultsScreen.scrollIntoView({
        behavior: "smooth",
        block: "start"
        });
    }

    form.addEventListener("submit", function(event) {
        event.preventDefault();
        submitQuiz(false);
    });

    // Reset and restart quiz
document.getElementById("resetBtn").addEventListener("click", function() {
    clearInterval(timerInterval);

    form.reset();

    submitted = false;
    quizStarted = true;
    timeRemaining = TIME_LIMIT;
    startTime = Date.now();

    // Hide results and show quiz again
    startScreen.hidden = true;
    quizIntro.hidden = true;
    resultsScreen.hidden = true;
    quizContent.hidden = false;

    results.style.display = "none";
    results.innerHTML = "";
    results.className = "";

    timerDisplay.classList.remove("warning");

    // Re-enable all quiz inputs and buttons
    form.querySelectorAll("input, button").forEach(element => {
        element.disabled = false;
    });

    updateProgress();
    updateTimer();

    timerInterval = setInterval(updateTimer, 1000);

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

</script>
