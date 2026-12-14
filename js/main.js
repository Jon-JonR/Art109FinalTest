function initializeInteractiveLevels() {
const textBoxes = document.querySelectorAll('input[type="text"], input[type="email"]');
const contractCheckbox = document.getElementById('contract');
const continueButton = document.getElementById('continue-button');

// The application form exists on index.html. Keep this code page-safe so the quiz
// can use the same JavaScript file without needing the application form elements.
if (contractCheckbox && continueButton) {
    function updateButtonState() {
        const everyTextBoxHasInformation = [...textBoxes].every((textBox) => textBox.value.trim() !== '');
        continueButton.disabled = !(contractCheckbox.checked && everyTextBoxHasInformation);
    }

    textBoxes.forEach((textBox) => textBox.addEventListener('input', updateButtonState));
    contractCheckbox.addEventListener('change', updateButtonState);
    continueButton.addEventListener('click', () => {
        window.location.href = 'JobApplicationGame.html';
    });
}

const flashlightCanvas = document.getElementById('flashlight-canvas');

if (flashlightCanvas) {
    function moveFlashlight(event) {
        const bounds = flashlightCanvas.getBoundingClientRect();
        const point = event.touches ? event.touches[0] : event;
        const x = point.clientX - bounds.left;
        const y = point.clientY - bounds.top;

        flashlightCanvas.style.setProperty('--flashlight-x', `${x}px`);
        flashlightCanvas.style.setProperty('--flashlight-y', `${y}px`);
    }

    flashlightCanvas.addEventListener('mousemove', moveFlashlight);
    flashlightCanvas.addEventListener('touchmove', moveFlashlight, { passive: true });
    flashlightCanvas.addEventListener('mouseleave', () => {
        flashlightCanvas.style.setProperty('--flashlight-x', '-100px');
        flashlightCanvas.style.setProperty('--flashlight-y', '-100px');
    });
}

const flashlightAnswerForm = document.getElementById('flashlight-answer-form');

if (flashlightAnswerForm) {
    const flashlightAnswer = document.getElementById('flashlight-answer');
    const flashlightAnswerMessage = document.getElementById('flashlight-answer-message');
    const flashlightContinue = document.getElementById('flashlight-continue');
    const flashlightSolution = 'Gre3D';

    flashlightAnswerForm.addEventListener('submit', event => event.preventDefault());

    flashlightAnswer.addEventListener('input', () => {
        const isCorrect = flashlightAnswer.value.trim() === flashlightSolution;

        flashlightAnswerMessage.textContent = isCorrect ? 'Correct! You may continue.' : '';
        flashlightAnswerMessage.className = `flashlight-answer-message${isCorrect ? ' is-success' : ''}`;
        flashlightContinue.disabled = !isCorrect;
    });

    flashlightContinue.addEventListener('click', () => {
        if (!flashlightContinue.disabled) {
            advanceJobLevel('L11-CupSwap.html');
        }
    });
}

const cupStage = document.getElementById('cup-stage');

if (cupStage) {
    const cups = [...cupStage.querySelectorAll('.cup-choice')];
    const cupContinue = document.getElementById('cup-swap-continue');
    const cupShuffle = document.getElementById('cup-swap-shuffle');
    const ballCupIndex = 0;
    let ballCupPosition = 0;
    let shuffleTimer;
    let finishTimer;
    let shuffleCount = 0;
    let cupSolved = false;

    function shuffleCupPositions() {
        const oldPositions = new Map(cups.map((cup) => [cup, cup.getBoundingClientRect()]));
        const positions = [0, 1, 2];
        do {
            for (let index = positions.length - 1; index > 0; index -= 1) {
                const randomIndex = Math.floor(Math.random() * (index + 1));
                [positions[index], positions[randomIndex]] = [positions[randomIndex], positions[index]];
            }
        } while (positions.every((position, index) => position === index));

        cups.forEach((cup, index) => {
            cup.style.order = positions[index];
        });

        ballCupPosition = positions[ballCupIndex];
        shuffleCount += 1;

        requestAnimationFrame(() => {
            cups.forEach((cup) => {
                const oldRect = oldPositions.get(cup);
                const newRect = cup.getBoundingClientRect();
                const moveX = oldRect.left - newRect.left;
                const moveY = oldRect.top - newRect.top;

                cup.animate([
                    { transform: `translate(${moveX}px, ${moveY}px)` },
                    { transform: 'translate(0, 0)' }
                ], {
                    duration: 560,
                    easing: 'ease-in-out',
                    fill: 'both'
                });
            });
        });
    }

    function finishCupSwap() {
        clearInterval(shuffleTimer);
        cupStage.classList.remove('is-shuffling');
        cupStage.classList.add('is-ready');
        cups.forEach((cup) => {
            cup.disabled = false;
        });
        if (cupShuffle) cupShuffle.disabled = false;
    }

    function beginCupShuffle() {
        cupStage.classList.add('is-shuffling');
        shuffleTimer = setInterval(() => {
            shuffleCupPositions();
        }, 650);
        finishTimer = setTimeout(finishCupSwap, 8000);
    }

    function startCupSwap(resetBoard = false) {
        clearInterval(shuffleTimer);
        clearTimeout(finishTimer);
        cupStage.classList.remove('is-ready', 'is-shuffling');
        cups.forEach((cup) => {
            cup.disabled = true;
            cup.classList.remove('is-correct', 'is-wrong');
        });
        // Removing the lifted state covers the ball before a manual reshuffle.
        cups.forEach((cup) => cup.classList.remove('is-lifted'));
        if (cupContinue) cupContinue.disabled = true;
        if (cupShuffle) cupShuffle.disabled = true;

        if (resetBoard) {
            cups.forEach((cup) => {
                cup.style.order = '';
            });
            cups[ballCupIndex].classList.add('is-lifted');
            setTimeout(() => {
                cups[ballCupIndex].classList.remove('is-lifted');
                beginCupShuffle();
            }, 5000);
        } else {
            beginCupShuffle();
        }
    }

    cups.forEach((cup) => {
        cup.addEventListener('click', () => {
            if (!cupStage.classList.contains('is-ready')) return;

            const selectedCup = Number(cup.style.order || cups.indexOf(cup));
            cup.classList.add('is-lifted');
            cups.forEach((item) => {
                item.disabled = true;
                const itemPosition = Number(item.style.order || cups.indexOf(item));
                item.classList.toggle('is-correct', itemPosition === ballCupPosition);
                item.classList.toggle('is-wrong', itemPosition === selectedCup && selectedCup !== ballCupPosition);
            });

            if (selectedCup === ballCupPosition) {
                cupSolved = true;
                if (cupShuffle) cupShuffle.disabled = true;
                if (cupContinue) cupContinue.disabled = false;
            } else {
                setTimeout(() => {
                    const correctCup = cups.find((item) => {
                        const itemPosition = Number(item.style.order || cups.indexOf(item));
                        return itemPosition === ballCupPosition;
                    });
                    if (correctCup) correctCup.classList.add('is-lifted');
                }, 450);
            }
        });
    });

    startCupSwap(true);

    if (cupShuffle) {
        cupShuffle.addEventListener('click', () => {
            if (!cupSolved) startCupSwap(false);
        });
    }

    if (cupContinue) {
        cupContinue.addEventListener('click', () => {
            if (!cupContinue.disabled) {
                advanceJobLevel('L12-EyeExam.html');
            }
        });
    }
}

// #region Choice level // 
const quizForm = document.getElementById('quiz-form');

if (quizForm && quizForm.dataset.layout === 'all-at-once') {
    const allAtOnceQuestions = [...quizForm.querySelectorAll('.quiz-question')];
    const allAtOnceMessage = document.getElementById('quiz-message');

    quizForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const unanswered = allAtOnceQuestions.find(question => !question.querySelector('input:checked'));

        if (unanswered) {
            allAtOnceMessage.textContent = `Please answer question ${unanswered.dataset.question} before submitting.`;
            unanswered.querySelector('input').focus();
            return;
        }

        const correctAnswers = allAtOnceQuestions.filter(question => {
            return question.querySelector('input:checked').value === question.dataset.correct;
        }).length;
        const incorrectAnswers = allAtOnceQuestions.length - correctAnswers;

        if (incorrectAnswers >= 3) {
            window.location.href = 'Message.html';
            return;
        }

        advanceJobLevel('Q2-Slider.html');
    });
}

if (quizForm && quizForm.dataset.layout !== 'all-at-once') {
    const questions = [...quizForm.querySelectorAll('.quiz-question')];
    const counter = document.getElementById('question-counter');
    const progressBar = document.getElementById('progress-bar');
    const message = document.getElementById('quiz-message');
    const previousButton = document.getElementById('previous-question');
    const nextButton = document.getElementById('next-question');
    const completePanel = document.getElementById('quiz-complete');
    const restartButton = document.getElementById('restart-quiz');
    const applicationMessage = document.getElementById('application-message');
    const rejectionNotification = document.getElementById('rejection-notification');
    const sliders = quizForm.querySelectorAll('input[type="range"]');
    let currentQuestion = 0;

    sliders.forEach((slider) => {
        const output = document.getElementById(`${slider.id.replace('-slider', '')}-output`);
        if (output) {
            slider.addEventListener('input', () => {
                const suffix = slider.id === 'years-slider' ? ' year' : slider.id === 'awards-slider' ? ' award' : '';
                const pluralSuffix = slider.id === 'years-slider' ? ' years' : slider.id === 'awards-slider' ? ' awards' : '';
                output.textContent = `${slider.value}${slider.value === '1' ? suffix : pluralSuffix}`;
            });
        }
    });

    function showQuestion(index) {
        currentQuestion = index;
        questions.forEach((question, questionIndex) => {
            question.classList.toggle('is-active', questionIndex === currentQuestion);
        });

        const questionNumber = currentQuestion + 1;
        counter.textContent = `Question ${questionNumber} of ${questions.length}`;
        progressBar.style.width = `${(questionNumber / questions.length) * 100}%`;
        previousButton.disabled = currentQuestion === 0;
        nextButton.textContent = currentQuestion === questions.length - 1 ? 'Finish quiz' : 'Next question';
        message.textContent = '';
    }

    // FAILURE EVENT: Question 1 B/C and any failed Question 2 slider use this same ending.
    function triggerFailure() {
        quizForm.reset();
        quizForm.hidden = true;
        applicationMessage.hidden = false;
        rejectionNotification.hidden = false;
    }

    nextButton.addEventListener('click', () => {
        const selectedAnswer = questions[currentQuestion].querySelector('input:checked');
        const hasSliderAnswer = currentQuestion === 1 && questions[currentQuestion].querySelector('input[type="range"]');
        if (!selectedAnswer && !hasSliderAnswer) {
            message.textContent = 'Please choose an answer before continuing.';
            return;
        }

        if (currentQuestion === 0 && ['B', 'C'].includes(selectedAnswer.value)) {
            triggerFailure();
            return;
        }

        if (currentQuestion === 1) {
            const years = Number(document.getElementById('years-slider').value);
            const awards = Number(document.getElementById('awards-slider').value);
            const confidence = Number(document.getElementById('confidence-slider').value);
            const sliderFailure = years < 10 || awards < 15 || confidence !== 10;

            if (sliderFailure) {
                triggerFailure();
                return;
            }

            showQuestion(currentQuestion + 1);
            return;
        }

        if (currentQuestion === questions.length - 1) {
            quizForm.hidden = true;
            completePanel.hidden = false;
            return;
        }

        showQuestion(currentQuestion + 1);
    });

    previousButton.addEventListener('click', () => showQuestion(currentQuestion - 1));
    restartButton.addEventListener('click', () => {
        quizForm.reset();
        completePanel.hidden = true;
        applicationMessage.hidden = true;
        rejectionNotification.hidden = true;
        quizForm.hidden = false;
        showQuestion(0);
    });

    showQuestion(0);
}

// #endregion Choice level // 

//#region Slider Level //
const sliderSurvey = document.getElementById('slider-survey-form');

if (sliderSurvey) {
    const surveySliders = [...sliderSurvey.querySelectorAll('input[type="range"]')];
    const surveyGroups = [...sliderSurvey.querySelectorAll('.slider-group')];
    const surveyMessage = document.getElementById('slider-survey-message');

    surveySliders.forEach((slider) => {
        const output = document.getElementById(`${slider.id}-output`);
        slider.addEventListener('input', () => {
            output.textContent = slider.value;
        });
    });

    sliderSurvey.addEventListener('submit', (event) => {
        event.preventDefault();

        const incorrectAnswers = surveyGroups.filter((group) => {
            const slider = group.querySelector('input[type="range"]');
            return !slider
                || slider.value !== group.dataset.correct
                || !['1', '10'].includes(slider.value);
        }).length;

        if (incorrectAnswers >= 3) {
            window.location.href = 'Message.html';
            return;
        }

        advanceJobLevel('Q3-Wordle.html');
    });
}

const wordleGame = document.querySelector('wordle-for-good');

if (wordleGame) {
    const wordleSuccess = document.getElementById('success');
    const wordleFailure = document.getElementById('failure');
    const wordleContinue = document.getElementById('wordle-continue');
    wordleContinue.disabled = true;

    function isVisible(element) {
        return element
            && element.isConnected
            && element.getAttribute('aria-hidden') !== 'true'
            && window.getComputedStyle(element).display !== 'none';
    }

    function updateWordleResult() {
        wordleGame.hidden = false;

        if (isVisible(wordleFailure)) {
            window.location.href = 'Message.html';
            return;
        }

        if (isVisible(wordleSuccess)) {
            wordleContinue.disabled = false;
        }
    }

    const wordleObserver = new MutationObserver(updateWordleResult);
    wordleObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ['hidden', 'aria-hidden', 'style', 'class'],
        childList: true,
        subtree: true
    });
    updateWordleResult();

    wordleContinue.addEventListener('click', () => {
        advanceJobLevel('Q4-Slots.html');
    });
}
// #endregion //

// #region Slot Machine Level //
const spinButton = document.getElementById('q4-slot-spin-button') || document.getElementById('spin-button');

if (spinButton) {
    const symbols = ['\uD83C\uDF52', '\u2B50', '\uD83D\uDC8E', '\uD83C\uDF40', '\uD83D\uDD14', '\uD83C\uDF4B'];
    const reels = [...document.querySelectorAll('.slot-reel')];
    const reelSymbols = reels.map((reel) => reel.querySelector('.slot-symbol') || reel);
    const slotMessage = document.getElementById('q4-slot-message') || document.getElementById('slot-message');
    const continueButton = document.getElementById('q4-slot-continue');
    let spinCount = 0;

    if (continueButton) {
        continueButton.hidden = false;
        continueButton.disabled = true;
    }

    function getSpinResult() {
        spinCount += 1;
        const guaranteedWinWindow = spinCount >= 20 && Math.random() < .9;

        if (guaranteedWinWindow) {
            return ['\u2B50', '\u2B50', '\u2B50'];
        }

        const result = reels.map(() => symbols[Math.floor(Math.random() * symbols.length)]);
        if (result.every((symbol) => symbol === '\u2B50')) {
            result[result.length - 1] = '\uD83C\uDF52';
        }
        return result;
    }

    spinButton.addEventListener('click', () => {
        spinButton.disabled = true;
        slotMessage.textContent = 'Spinning...';
        reelSymbols.forEach((symbol) => symbol.classList.add('is-spinning'));

        window.setTimeout(() => {
            const result = getSpinResult();
            result.forEach((symbol, index) => {
                reelSymbols[index].textContent = symbol;
                reelSymbols[index].classList.remove('is-spinning');
            });

            const isTripleStar = result.every((symbol) => symbol === '\u2B50');
            slotMessage.textContent = isTripleStar ? 'Thank you, please continue.' : 'Please try again';
            if (isTripleStar && continueButton) {
                continueButton.hidden = false;
                continueButton.disabled = false;
            }
            spinButton.disabled = false;
        }, 900);
    });

    if (continueButton) {
        continueButton.addEventListener('click', () => {
            advanceJobLevel('Q5-Minecraft.html');
        });
    }
}

// #endregion //

// #region Rhythm Level // 
        const rhythmKeys = ["d", "f", "j", "k"];
        const rhythmBoard = document.getElementById("rhythm-board");
        const rhythmLanes = [...document.querySelectorAll(".rhythm-lane")];
        const rhythmStart = document.getElementById("rhythm-start");
        const rhythmTime = document.getElementById("rhythm-time");
        const rhythmScore = document.getElementById("rhythm-score");
        const rhythmMessage = document.getElementById("rhythm-message");
        const rhythmHealthFill = document.getElementById("rhythm-health-fill");
        const rhythmHealthText = document.getElementById("rhythm-health-text");
        const rhythmContinue = document.getElementById("rhythm-continue");

        if (rhythmContinue) {
            rhythmContinue.hidden = false;
            rhythmContinue.disabled = true;
        }

        let rhythmPlaying = false;
        let rhythmHealth = 100;
        let rhythmPoints = 0;
        let rhythmSeconds = 30;
        let rhythmNotes = [];
        let rhythmStartTime = 0;
        let rhythmLastSpawn = 0;
        let rhythmAnimation;
        let rhythmTimer;

        const rhythmTravelTime = 1500;
        const rhythmHitWindow = 260;
        const rhythmSpawnInterval = 620;

        function updateRhythmHealth(amount) {
            rhythmHealth = Math.max(0, rhythmHealth - amount);
            rhythmHealthFill.style.width = `${rhythmHealth}%`;
            rhythmHealthText.textContent = `${rhythmHealth}%`;

            if (rhythmHealth <= 35) {
                rhythmHealthFill.style.backgroundColor = "#9b2727";
            } else if (rhythmHealth <= 65) {
                rhythmHealthFill.style.backgroundColor = "#c98527";
            }

            if (rhythmHealth === 0) {
                endRhythmGame(true);
            }
        }

        function spawnRhythmNote(now) {
            const laneIndex = Math.floor(Math.random() * rhythmKeys.length);
            const note = document.createElement("div");
            note.className = "rhythm-note";
            note.setAttribute("aria-hidden", "true");
            rhythmLanes[laneIndex].appendChild(note);
            rhythmNotes.push({ laneIndex, element: note, spawnTime: now, hit: false });
        }

        function removeRhythmNote(note) {
            note.element.remove();
            rhythmNotes = rhythmNotes.filter(activeNote => activeNote !== note);
        }

        function animateRhythmHit(laneIndex) {
            const target = rhythmLanes[laneIndex].querySelector(".rhythm-target");
            if (!target) return;

            target.classList.remove("is-hit");
            void target.offsetWidth;
            target.classList.add("is-hit");
            window.setTimeout(() => target.classList.remove("is-hit"), 300);
        }

        function endRhythmGame(lost) {
            if (!rhythmPlaying) return;
            rhythmPlaying = false;
            cancelAnimationFrame(rhythmAnimation);
            clearInterval(rhythmTimer);
            rhythmNotes.forEach(note => note.element.remove());
            rhythmNotes = [];
            rhythmStart.disabled = false;

            if (lost) {
                rhythmMessage.textContent = "Your health reached 0. Redirecting...";
                window.setTimeout(() => {
                    window.location.href = "Message.html";
                }, 500);
            } else {
                rhythmMessage.textContent = `Nice rhythm! Final score: ${rhythmPoints}.`;
                rhythmStart.textContent = "Play Again";
                if (rhythmContinue && rhythmHealth > 0) {
                    rhythmContinue.disabled = false;
                }
            }
        }

        function rhythmFrame(now) {
            if (!rhythmPlaying) return;

            if (now - rhythmLastSpawn >= rhythmSpawnInterval && now - rhythmStartTime < 30000) {
                spawnRhythmNote(now);
                rhythmLastSpawn = now;
            }

            const boardHeight = rhythmBoard.clientHeight;
            rhythmNotes.slice().forEach(note => {
                const age = now - note.spawnTime;
                const progress = age / rhythmTravelTime;
                const target = rhythmLanes[note.laneIndex].querySelector(".rhythm-target");
                const targetTop = target ? target.offsetTop : boardHeight - 70;
                note.element.style.top = `${progress * targetTop}px`;

                if (age > rhythmTravelTime + rhythmHitWindow) {
                    updateRhythmHealth(10);
                    rhythmMessage.textContent = "Missed note! Keep going.";
                    removeRhythmNote(note);
                }
            });

            rhythmAnimation = requestAnimationFrame(rhythmFrame);
        }

        function startRhythmGame() {
            rhythmPlaying = true;
            rhythmHealth = 100;
            rhythmPoints = 0;
            rhythmSeconds = 30;
            rhythmNotes = [];
            rhythmStartTime = performance.now();
            rhythmLastSpawn = rhythmStartTime;
            rhythmStart.disabled = true;
            rhythmStart.textContent = "Playing...";
            if (rhythmContinue) rhythmContinue.disabled = true;
            rhythmScore.textContent = "Score: 0";
            rhythmTime.textContent = "Time: 30s";
            rhythmMessage.textContent = "Follow the beat!";
            rhythmHealthFill.style.width = "100%";
            rhythmHealthFill.style.backgroundColor = "#20b2ab";
            rhythmHealthText.textContent = "100%";

            rhythmTimer = setInterval(() => {
                rhythmSeconds -= 1;
                rhythmTime.textContent = `Time: ${Math.max(0, rhythmSeconds)}s`;
                if (rhythmSeconds <= 0) endRhythmGame(false);
            }, 1000);

            rhythmAnimation = requestAnimationFrame(rhythmFrame);
        }

        document.addEventListener("keydown", event => {
            if (!rhythmPlaying || !rhythmKeys.includes(event.key.toLowerCase())) return;
            event.preventDefault();

            const key = event.key.toLowerCase();
            const laneIndex = rhythmKeys.indexOf(key);
            const now = performance.now();
            const matchingNotes = rhythmNotes.filter(note => note.laneIndex === laneIndex);
            const note = matchingNotes.sort((a, b) =>
                Math.abs((now - a.spawnTime) - rhythmTravelTime) - Math.abs((now - b.spawnTime) - rhythmTravelTime)
            )[0];

            if (note && Math.abs((now - note.spawnTime) - rhythmTravelTime) <= rhythmHitWindow) {
                rhythmPoints += 10;
                rhythmScore.textContent = `Score: ${rhythmPoints}`;
                rhythmMessage.textContent = "Great hit!";
                animateRhythmHit(laneIndex);
                removeRhythmNote(note);
            } else {
                updateRhythmHealth(15);
                rhythmMessage.textContent = "Wrong timing!";
            }
        });

        if (rhythmStart) {
            rhythmStart.addEventListener("click", startRhythmGame);
        }

        if (rhythmContinue) {
            rhythmContinue.addEventListener("click", () => {
                if (rhythmHealth > 0 && !rhythmPlaying && rhythmSeconds <= 0) {
                    advanceJobLevel("Q8-Movie.html");
                }
            });
        }
// #endregion //

// #region Signature Level //
        const signatureCanvas = document.getElementById("signature-canvas");
if (signatureCanvas) {
        const signatureCanvasWrap = document.querySelector(".signature-canvas-wrap");
        const signaturePenTrigger = document.getElementById("signature-pen-trigger");
        const signatureActivePen = document.getElementById("signature-pen-active");
        const signatureStatus = document.getElementById("signature-status");
        const signatureContinue = document.getElementById("signature-continue");
        const signatureContext = signatureCanvas.getContext("2d");
        let signaturePenEnabled = false;
        let signatureDrawing = false;
        let signatureHasDrawn = false;

        if (signatureContinue) {
            signatureContinue.hidden = false;
            signatureContinue.disabled = true;
        }

        function resizeSignatureCanvas() {
            const previousImage = signatureCanvas.width && signatureCanvas.height
                ? signatureContext.getImageData(0, 0, signatureCanvas.width, signatureCanvas.height)
                : null;
            const scale = window.devicePixelRatio || 1;
            const bounds = signatureCanvas.getBoundingClientRect();
            signatureCanvas.width = Math.round(bounds.width * scale);
            signatureCanvas.height = Math.round(bounds.height * scale);
            signatureContext.setTransform(scale, 0, 0, scale, 0, 0);
            signatureContext.lineWidth = 4;
            signatureContext.lineCap = "round";
            signatureContext.lineJoin = "round";
            signatureContext.strokeStyle = "#2b5044";

            if (previousImage) {
                signatureContext.putImageData(previousImage, 0, 0);
            }
        }

        function canvasPoint(event) {
            const bounds = signatureCanvas.getBoundingClientRect();
            return {
                x: event.clientX - bounds.left,
                y: event.clientY - bounds.top
            };
        }

        function moveActivePen(event) {
            const canvasBounds = signatureCanvas.getBoundingClientRect();
            const wrapBounds = signatureCanvasWrap.getBoundingClientRect();
            signatureActivePen.style.left = `${event.clientX - canvasBounds.left}px`;
            signatureActivePen.style.top = `${event.clientY - canvasBounds.top}px`;
            signatureActivePen.style.maxWidth = `${wrapBounds.width * .75}px`;
        }

        signaturePenTrigger.addEventListener("click", () => {
            signaturePenEnabled = true;
            signaturePenTrigger.classList.add("is-hidden");
            signatureCanvas.classList.add("is-active");
            signatureActivePen.style.left = "50%";
            signatureActivePen.style.top = "50%";
            signatureActivePen.classList.add("is-visible");
        });

        signatureCanvas.addEventListener("pointerdown", event => {
            if (!signaturePenEnabled) return;
            signatureDrawing = true;
            signatureHasDrawn = true;
            if (signatureContinue) signatureContinue.disabled = false;
            signatureCanvas.setPointerCapture(event.pointerId);
            const point = canvasPoint(event);
            signatureContext.beginPath();
            signatureContext.moveTo(point.x, point.y);
            moveActivePen(event);
            signatureActivePen.classList.add("is-visible");
        });

        signatureCanvas.addEventListener("pointermove", event => {
            if (!signaturePenEnabled) return;
            moveActivePen(event);
            if (!signatureDrawing) return;
            const point = canvasPoint(event);
            signatureContext.lineTo(point.x, point.y);
            signatureContext.stroke();
        });

        function stopSignatureDrawing(event) {
            if (!signatureDrawing) return;
            signatureDrawing = false;
            if (event && signatureCanvas.hasPointerCapture(event.pointerId)) {
                signatureCanvas.releasePointerCapture(event.pointerId);
            }
            signatureContext.closePath();
        }

        signatureCanvas.addEventListener("pointerup", stopSignatureDrawing);
        signatureCanvas.addEventListener("pointercancel", stopSignatureDrawing);
        window.addEventListener("resize", resizeSignatureCanvas);
        resizeSignatureCanvas();

        if (signatureContinue) {
            signatureContinue.addEventListener("click", () => {
                if (signatureHasDrawn) {
                    advanceJobLevel("Q9-Captcha.html");
                }
            });
        }
}
// #endregion //

// #region Movie Level //

        const movieTimer = document.getElementById("movie-timer");
if (movieTimer) {
        const movieStatus = document.getElementById("movie-status");
        const movieContinue = document.getElementById("movie-continue");
        const movieFastForward = document.getElementById("movie-fast-forward");
        const movieTotalSeconds = 1 * 60 * 60 + 33 * 60 + 40;
        let movieDurationSeconds = movieTotalSeconds;
        let movieRemainingSeconds = movieDurationSeconds;
        let moviePlayer = null;
        let movieTimestampSync = null;
        let movieFastForwardTimer = null;

        function formatMovieTime(totalSeconds) {
            const hours = Math.floor(totalSeconds / 3600);
            const minutes = Math.floor((totalSeconds % 3600) / 60);
            const seconds = totalSeconds % 60;
            return [hours, minutes, seconds]
                .map(value => String(value).padStart(2, "0"))
                .join(":");
        }

        function renderMovieTimer() {
            movieTimer.textContent = formatMovieTime(movieRemainingSeconds);
        }

        function syncMovieTimerToVideo() {
            if (!moviePlayer || typeof moviePlayer.getCurrentTime !== "function") return;

            const videoDuration = moviePlayer.getDuration();
            if (videoDuration > 0) {
                movieDurationSeconds = Math.floor(videoDuration);
            }

            const videoTimestamp = Math.floor(moviePlayer.getCurrentTime());
            movieRemainingSeconds = Math.max(0, movieDurationSeconds - videoTimestamp);
            renderMovieTimer();

            if (movieRemainingSeconds === 0) {
                finishMovie();
            }
        }

        function finishMovie() {
            movieRemainingSeconds = 0;
            renderMovieTimer();
            movieStatus.textContent = "Movie complete. You may continue.";
            if (movieContinue) movieContinue.disabled = false;
            if (movieTimestampSync) clearInterval(movieTimestampSync);
            stopMovieFastForward();
            if (moviePlayer && typeof moviePlayer.pauseVideo === "function") {
                moviePlayer.pauseVideo();
            }
        }

        window.onYouTubeIframeAPIReady = function () {
            moviePlayer = new YT.Player("movie-video", {
                events: {
                    onReady() {
                        const videoDuration = moviePlayer.getDuration();
                        if (videoDuration > 0) {
                            movieDurationSeconds = Math.floor(videoDuration);
                            movieRemainingSeconds = movieDurationSeconds;
                            renderMovieTimer();
                        }
                        syncMovieTimerToVideo();
                        movieTimestampSync = setInterval(syncMovieTimerToVideo, 250);
                    },
                    onStateChange(event) {
                        if (event.data === YT.PlayerState.PLAYING) {
                            movieStatus.textContent = "Timer running with the video.";
                            syncMovieTimerToVideo();
                        } else if (event.data === YT.PlayerState.PAUSED) {
                            movieStatus.textContent = "Timer paused while the video is paused.";
                            syncMovieTimerToVideo();
                        } else if (event.data === YT.PlayerState.BUFFERING) {
                            movieStatus.textContent = "Buffering — timer paused.";
                            syncMovieTimerToVideo();
                        } else if (event.data === YT.PlayerState.ENDED) {
                            movieStatus.textContent = "Video ended.";
                            finishMovie();
                        }
                    }
                }
            });
        };

        if (window.YT && typeof window.YT.Player === "function") {
            window.onYouTubeIframeAPIReady();
        }

        function fastForwardMovie() {
            if (movieRemainingSeconds === 0) return;

            if (!moviePlayer || typeof moviePlayer.getCurrentTime !== "function") {
                movieRemainingSeconds = Math.max(0, movieRemainingSeconds - 10);
                renderMovieTimer();
                if (movieRemainingSeconds === 0) finishMovie();
                return;
            }

            const currentTime = moviePlayer.getCurrentTime();
            const nextTime = Math.min(movieDurationSeconds, currentTime + 10);

            if (typeof moviePlayer.seekTo === "function") {
                moviePlayer.seekTo(nextTime, true);
            }
            syncMovieTimerToVideo();
        }

        function stopMovieFastForward() {
            if (movieFastForwardTimer) {
                clearInterval(movieFastForwardTimer);
                movieFastForwardTimer = null;
            }
        }

        if (movieContinue) {
            movieContinue.hidden = false;
            movieContinue.disabled = true;
            movieContinue.addEventListener("click", () => {
                if (movieRemainingSeconds === 0) {
                    advanceJobLevel("L10-Flashlight.html");
                }
            });
        }

        if (movieFastForward) {
            movieFastForward.addEventListener("pointerdown", event => {
                event.preventDefault();
                fastForwardMovie();
                stopMovieFastForward();
                movieFastForwardTimer = setInterval(fastForwardMovie, 150);
            });
            window.addEventListener("pointerup", stopMovieFastForward);
            movieFastForward.addEventListener("pointerleave", stopMovieFastForward);
            movieFastForward.addEventListener("pointercancel", stopMovieFastForward);
        }

        renderMovieTimer();
}

// #endregion /

// #region Captcha Level //

        const captchaForm = document.getElementById("captcha-form");
if (captchaForm) {
        const captchaAnswer = document.getElementById("captcha-answer");
        const captchaMessage = document.getElementById("captcha-message");
        const captchaContinue = document.getElementById("captcha-continue");
        const captchaSolution = "Imascam";

        if (captchaContinue) {
            captchaContinue.hidden = false;
            captchaContinue.disabled = true;
        }

        captchaForm.addEventListener("submit", event => {
            event.preventDefault();
            const answer = captchaAnswer.value.trim();
            const isCorrect = answer === captchaSolution;

            captchaMessage.className = `captcha-message ${isCorrect ? "is-success" : "is-error"}`;
            captchaMessage.textContent = isCorrect
                ? "Correct! CAPTCHA verified."
                : "That answer is incorrect. Please try again.";

            if (isCorrect) {
                captchaAnswer.disabled = true;
                captchaForm.querySelector("button").disabled = true;
                if (captchaContinue) captchaContinue.disabled = false;
            } else {
                captchaAnswer.focus();
                captchaAnswer.select();
            }
        });

        if (captchaContinue) {
            captchaContinue.addEventListener("click", () => {
                if (captchaContinue.disabled) return;
                advanceJobLevel("Q1-Choices.html");
            });
        }
}

// #endregion //

// #region Wordle Level //

// #endregion Wordle Level //

// #region Eye Exam Level //
const eyeExamForm = document.getElementById('eye-exam-form');

if (eyeExamForm) {
    const eyeExamAnswer = document.getElementById('eye-exam-answer');
    const eyeExamMessage = document.getElementById('eye-exam-message');
    const eyeExamContinue = document.getElementById('eye-exam-continue');
    const eyeExamSolution = 'FECFDE';

    eyeExamForm.addEventListener('submit', event => {
        event.preventDefault();
        const answer = eyeExamAnswer.value.trim().toUpperCase();
        const isCorrect = answer === eyeExamSolution;

        eyeExamMessage.className = `eye-exam-message ${isCorrect ? 'is-success' : 'is-error'}`;
        eyeExamMessage.textContent = isCorrect
            ? 'Correct! You may continue.'
            : 'That answer is incorrect. Try again.';

        if (isCorrect) {
            eyeExamAnswer.disabled = true;
            eyeExamForm.querySelector('button[type="submit"]').disabled = true;
            eyeExamContinue.disabled = false;
            eyeExamContinue.focus();
        } else {
            eyeExamAnswer.focus();
            eyeExamAnswer.select();
        }
    });

    eyeExamContinue.addEventListener('click', () => {
        if (!eyeExamContinue.disabled) {
            advanceJobLevel('L13-Simon.html');
        }
    });
}

// #endregion Eye Exam Level //

// #region Simon Level //
const simonGame = document.getElementById('simon-game');

if (simonGame) {
    const simonPads = [...simonGame.querySelectorAll('.simon-pad')];
    const simonStart = document.getElementById('simon-start');
    const simonContinue = document.getElementById('simon-continue');
    const simonBoard = simonGame.querySelector('.simon-board');
    const maxSimonLevel = 7;
    let simonPattern = [];
    let simonInputIndex = 0;
    let simonLevel = 1;
    let simonInputLocked = false;

    function wait(milliseconds) {
        return new Promise(resolve => setTimeout(resolve, milliseconds));
    }

    async function lightPad(color, duration = 360) {
        const pad = simonPads.find(item => item.dataset.color === color);
        if (!pad) return;
        pad.classList.add('is-lit');
        await wait(duration);
        pad.classList.remove('is-lit');
    }

    function setPadState(disabled) {
        simonPads.forEach(pad => {
            pad.disabled = disabled;
        });
    }

    async function playPattern() {
        setPadState(true);
        simonBoard.classList.remove('is-player-turn');
        simonStart.disabled = true;
        simonContinue.disabled = true;
        await wait(500);

        for (const color of simonPattern) {
            await lightPad(color);
            await wait(150);
        }

        simonInputIndex = 0;
        setPadState(false);
        simonBoard.classList.add('is-player-turn');
    }

    function startSimonRound() {
        const nextColor = simonPads[Math.floor(Math.random() * simonPads.length)].dataset.color;
        if (simonPattern.length < simonLevel) {
            simonPattern.push(nextColor);
        }
        simonInputIndex = 0;
        simonInputLocked = false;
        playPattern();
    }

    simonStart.addEventListener('click', startSimonRound);

    simonPads.forEach(pad => {
        pad.addEventListener('click', async () => {
            if (pad.disabled || simonInputLocked || !simonPattern.length) return;

            simonInputLocked = true;

            const selectedColor = pad.dataset.color;
            const expectedColor = simonPattern[simonInputIndex];
            pad.classList.add('is-player-clicked');
            await lightPad(selectedColor, 180);
            pad.classList.remove('is-player-clicked');

            if (selectedColor !== expectedColor) {
                setPadState(true);
                simonBoard.classList.remove('is-player-turn');
                simonStart.disabled = false;
                return;
            }

            simonInputIndex += 1;
            if (simonInputIndex === simonPattern.length) {
                setPadState(true);
                if (simonLevel === maxSimonLevel) {
                    simonBoard.classList.remove('is-player-turn');
                    simonStart.disabled = true;
                    simonContinue.disabled = false;
                } else {
                    simonLevel += 1;
                    simonBoard.classList.remove('is-player-turn');
                    simonStart.disabled = true;
                    setTimeout(startSimonRound, 900);
                }
            } else {
                simonInputLocked = false;
            }
        });
    });

    simonContinue.addEventListener('click', () => {
        if (!simonContinue.disabled) {
            advanceJobLevel('L14-Ghost.html');
        }
    });
}

// #endregion Simon Level //

// #region Ghost Level //
const ghostGame = document.getElementById('ghost-game');

if (ghostGame) {
    const ghostField = document.getElementById('ghost-field');
    const ghostDropZone = document.getElementById('ghost-drop-zone');
    const ghostContinue = document.getElementById('ghost-continue');
    const ghosts = [...ghostField.querySelectorAll('.ghost')];
    const ghostPositions = [
        ['8vw', '20vh'], ['24vw', '75vh'], ['42vw', '16vh'], ['64vw', '78vh'],
        ['82vw', '23vh'], ['90vw', '60vh'], ['12vw', '48vh'], ['35vw', '88vh'],
        ['55vw', '30vh'], ['75vw', '48vh']
    ];
    let placedGhosts = 0;
    const ghostMotion = new Map();

    function randomVelocity() {
        const speed = .7 + Math.random() * 1.5;
        const angle = Math.random() * Math.PI * 2;
        return {
            velocityX: Math.cos(angle) * speed,
            velocityY: Math.sin(angle) * speed,
            nextTurnAt: performance.now() + 700 + Math.random() * 1800
        };
    }

    function rectanglesOverlap(first, second) {
        return first.left < second.right &&
            first.right > second.left &&
            first.top < second.bottom &&
            first.bottom > second.top;
    }

    function animateGhosts(now) {
        const fieldBounds = ghostField.getBoundingClientRect();
        const zoneBounds = ghostDropZone.getBoundingClientRect();

        ghosts.forEach(ghost => {
            if (ghost.classList.contains('is-dragging')) return;

            const ghostBounds = ghost.getBoundingClientRect();
            const motion = ghostMotion.get(ghost);
            if (!motion) return;

            if (now >= motion.nextTurnAt) {
                const newVelocity = randomVelocity();
                motion.velocityX = newVelocity.velocityX;
                motion.velocityY = newVelocity.velocityY;
                motion.nextTurnAt = newVelocity.nextTurnAt;
            }

            let left = ghostBounds.left + motion.velocityX;
            let top = ghostBounds.top + motion.velocityY;
            const movementBounds = ghost.classList.contains('is-placed') ? zoneBounds : fieldBounds;
            const minLeft = movementBounds.left;
            const minTop = movementBounds.top;
            const maxLeft = movementBounds.right - ghostBounds.width;
            const maxTop = movementBounds.bottom - ghostBounds.height;

            if (left <= minLeft || left >= maxLeft) {
                motion.velocityX *= -1;
                left = Math.max(minLeft, Math.min(left, maxLeft));
            }
            if (top <= minTop || top >= maxTop) {
                motion.velocityY *= -1;
                top = Math.max(minTop, Math.min(top, maxTop));
            }

            const nextBounds = {
                left,
                top,
                right: left + ghostBounds.width,
                bottom: top + ghostBounds.height
            };

            if (!ghost.classList.contains('is-placed') && rectanglesOverlap(nextBounds, zoneBounds)) {
                motion.velocityX *= -1;
                motion.velocityY *= -1;
                left = ghostBounds.left;
                top = ghostBounds.top;
            }

            ghost.style.left = `${left - fieldBounds.left}px`;
            ghost.style.top = `${top - fieldBounds.top}px`;
            ghost.style.transform = motion.velocityX < 0 ? 'scaleX(1)' : 'scaleX(-1)';
        });

        requestAnimationFrame(animateGhosts);
    }

    ghosts.forEach((ghost, index) => {
        ghost.style.left = ghostPositions[index][0];
        ghost.style.top = ghostPositions[index][1];
        ghostMotion.set(ghost, randomVelocity());

        let dragOffsetX = 0;
        let dragOffsetY = 0;

        ghost.addEventListener('pointerdown', event => {
            if (ghost.classList.contains('is-placed')) return;
            event.preventDefault();
            const bounds = ghost.getBoundingClientRect();
            const fieldBounds = ghostField.getBoundingClientRect();
            dragOffsetX = event.clientX - bounds.left;
            dragOffsetY = event.clientY - bounds.top;
            ghost.dataset.fieldLeft = String(fieldBounds.left);
            ghost.dataset.fieldTop = String(fieldBounds.top);
            ghost.classList.add('is-dragging');
            ghost.setPointerCapture(event.pointerId);
        });

        ghost.addEventListener('pointermove', event => {
            if (!ghost.classList.contains('is-dragging')) return;
            const fieldBounds = ghostField.getBoundingClientRect();
            ghost.style.left = `${event.clientX - fieldBounds.left - dragOffsetX}px`;
            ghost.style.top = `${event.clientY - fieldBounds.top - dragOffsetY}px`;
        });

        ghost.addEventListener('pointerup', event => {
            if (!ghost.classList.contains('is-dragging')) return;
            ghost.classList.remove('is-dragging');
            if (ghost.hasPointerCapture(event.pointerId)) {
                ghost.releasePointerCapture(event.pointerId);
            }

            const ghostBounds = ghost.getBoundingClientRect();
            const zoneBounds = ghostDropZone.getBoundingClientRect();
            const fieldBounds = ghostField.getBoundingClientRect();
            const overlaps = ghostBounds.left < zoneBounds.right &&
                ghostBounds.right > zoneBounds.left &&
                ghostBounds.top < zoneBounds.bottom &&
                ghostBounds.bottom > zoneBounds.top;

            if (!overlaps) return;

            ghost.classList.add('is-placed');
            const placedIndex = placedGhosts;
            const columns = 5;
            const cellWidth = zoneBounds.width / columns;
            const cellHeight = zoneBounds.height / 2;
            ghost.style.left = `${zoneBounds.left - fieldBounds.left + (placedIndex % columns) * cellWidth + (cellWidth - ghostBounds.width) / 2}px`;
            ghost.style.top = `${zoneBounds.top - fieldBounds.top + Math.floor(placedIndex / columns) * cellHeight + (cellHeight - ghostBounds.height) / 2}px`;
            placedGhosts += 1;
            ghostMotion.set(ghost, randomVelocity());
            ghostDropZone.classList.add('is-ready');

            if (placedGhosts === ghosts.length) {
                ghostContinue.disabled = false;
            }
        });

        ghost.addEventListener('pointercancel', () => {
            ghost.classList.remove('is-dragging');
        });
    });

    requestAnimationFrame(() => {
        const fieldBounds = ghostField.getBoundingClientRect();
        const zoneBounds = ghostDropZone.getBoundingClientRect();
        const safeStartingPositions = [
            [.03, .08], [.82, .08], [.03, .35], [.82, .35], [.03, .65],
            [.82, .65], [.22, .08], [.62, .08], [.22, .78], [.62, .78]
        ];

        ghosts.forEach((ghost, index) => {
            if (rectanglesOverlap(ghost.getBoundingClientRect(), zoneBounds)) {
                const [leftRatio, topRatio] = safeStartingPositions[index];
                ghost.style.left = `${fieldBounds.width * leftRatio}px`;
                ghost.style.top = `${fieldBounds.height * topRatio}px`;
            }
        });
    });

    requestAnimationFrame(animateGhosts);

    ghostContinue.addEventListener('click', () => {
        if (!ghostContinue.disabled) {
            advanceJobLevel('L15-Agreement.html');
        }
    });
}

// #endregion Ghost Level //

// #region Agreement Level //
const agreementForm = document.getElementById('agreement-form');

if (agreementForm) {
    const agreementName = document.getElementById('agreement-full-name');
    const agreementContinue = document.getElementById('agreement-continue');

    agreementName.addEventListener('input', () => {
        agreementContinue.disabled = agreementName.value.trim() === '';
    });

    agreementForm.addEventListener('submit', event => {
        event.preventDefault();
    });

    agreementContinue.addEventListener('click', () => {
        if (!agreementContinue.disabled) {
            window.location.href = 'Message2.html';
        }
    });
}

// #endregion Agreement Level //
}

// #region Job Application Game //
const jobGameLevel = document.getElementById('job-game-level');
const jobGameAboutLink = document.getElementById('job-game-about-link');
const jobGameWarning = document.getElementById('job-game-warning');
const jobGameWarningYes = document.getElementById('job-game-warning-yes');
const jobGameWarningNo = document.getElementById('job-game-warning-no');
const jobGameOrder = [
    'Q7-Signature.html',
    'Q9-Captcha.html',
    'Q1-Choices.html',
    'Q2-Slider.html',
    'Q3-Wordle.html',
    'Q4-Slots.html',
    'Q5-Minecraft.html',
    'Q6-Rhythm.html',
    'Q8-Movie.html',
    'L10-Flashlight.html',
    'L11-CupSwap.html',
    'L12-EyeExam.html',
    'L13-Simon.html',
    'L14-Ghost.html',
    'L15-Agreement.html'
];

if (jobGameAboutLink && jobGameWarning) {
    jobGameAboutLink.addEventListener('click', event => {
        event.preventDefault();
        jobGameWarning.showModal();
        jobGameWarningNo.focus();
    });

    jobGameWarningYes.addEventListener('click', () => {
        window.location.href = jobGameAboutLink.href;
    });

    jobGameWarningNo.addEventListener('click', () => {
        jobGameWarning.close();
        jobGameAboutLink.focus();
    });
}

function showJobGameComplete() {
    jobGameLevel.className = 'job-game-complete';
    jobGameLevel.innerHTML = `
        <p class="eyebrow">EmeraldCorps application</p>
        <h2>Application Complete</h2>
        <p>You completed every level of the EmeraldCorps application.</p>
    `;
    document.getElementById('job-game-progress').textContent = 'All 15 levels complete';
}

function advanceJobLevel(targetPage) {
    if (!jobGameLevel) {
        window.location.href = targetPage === 'complete' ? 'Message.html' : targetPage;
        return;
    }

    if (targetPage === 'complete') {
        showJobGameComplete();
        return;
    }

    loadJobGameLevel(targetPage);
}

async function loadJobGameLevel(pageName) {
    const levelIndex = jobGameOrder.indexOf(pageName);
    if (levelIndex === -1) return;

    try {
        const response = await fetch(pageName);
        if (!response.ok) throw new Error(`Unable to load ${pageName}`);
        const pageText = await response.text();
        const pageDocument = new DOMParser().parseFromString(pageText, 'text/html');
        const sourceMain = pageDocument.querySelector('main');

        document.querySelectorAll('[data-job-game-control]').forEach(control => control.remove());
        jobGameLevel.className = sourceMain.className;
        jobGameLevel.innerHTML = sourceMain.innerHTML;

        [...pageDocument.body.children]
            .filter(element => element.tagName === 'BUTTON')
            .forEach(control => {
                const clonedControl = control.cloneNode(true);
                clonedControl.dataset.jobGameControl = 'true';
                jobGameLevel.insertAdjacentElement('afterend', clonedControl);
            });

        jobGameLevel.dataset.level = String(levelIndex + 1);
        document.getElementById('job-game-progress').textContent = `Level ${levelIndex + 1} of ${jobGameOrder.length}`;
        initializeInteractiveLevels();

        if (pageName === 'Q5-Minecraft.html' && !document.querySelector('script[data-minecraft-game]')) {
            const minecraftScript = document.createElement('script');
            minecraftScript.src = 'js/minecraft.js';
            minecraftScript.dataset.minecraftGame = 'true';
            document.body.appendChild(minecraftScript);
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
        jobGameLevel.innerHTML = '<p role="alert">This level could not be loaded. Please refresh and try again.</p>';
        console.error(error);
    }
}

initializeInteractiveLevels();

if (jobGameLevel) {
    loadJobGameLevel(jobGameOrder[0]);
}

// #endregion //

