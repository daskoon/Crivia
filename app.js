// Game state management
class CrellyTriviaGame {
    constructor() {
        this.questions = [];
        this.categories = [];
        this.currentScreen = 'welcome';
        this.gameSettings = {
            difficulty: 'all',
            category: 'all',
            questionCount: 10
        };
        this.gameState = {
            currentQuestionIndex: 0,
            filteredQuestions: [],
            userAnswers: [],
            score: 0,
            startTime: null
        };
    }

    async init() {
        await this.loadTriviaData();
        this.populateCategorySelect();
        this.setupEventListeners();
        this.showScreen('welcome');
    }

    async loadTriviaData() {
        try {
            const response = await fetch('https://ppl-ai-code-interpreter-files.s3.amazonaws.com/web/direct-files/035b8a71510463a448bdb9f3ce3f98fb/fa8216dc-a1f7-43f7-b4f5-9ca51a3b13ba/5ccb1b7f.json');
            const data = await response.json();
            this.questions = data.questions;
            this.categories = data.categories;
        } catch (error) {
            // Fallback to inline data if fetch fails
            this.questions = [
                {
                    "category": "Basic Info",
                    "question": "When is Crelly's birthday?",
                    "options": ["March 22", "April 21", "May 15", "June 10"],
                    "correct": 1,
                    "explanation": "Crelly's birthday is April 21, making her a Taurus zodiac sign.",
                    "difficulty": "easy"
                },
                {
                    "category": "Memes",
                    "question": "What infamous item has been on Crelly's floor for months?",
                    "options": ["A pizza box", "A mayonnaise jar", "A milk carton", "A cheese wheel"],
                    "correct": 1,
                    "explanation": "The 'floor mayo' became a legendary meme - an unopened mayonnaise jar that sat on her floor for months.",
                    "difficulty": "easy"
                },
                {
                    "category": "Memes",
                    "question": "What controversial meme group was Crelly associated with?",
                    "options": ["Foottubers", "Backtubers", "Necktubers", "Armtubers"],
                    "correct": 1,
                    "explanation": "Crelly became associated with the 'Backtuber' meme involving reactions to Vedal content.",
                    "difficulty": "easy"
                },
                {
                    "category": "Community",
                    "question": "What hashtag is used for Crelly fan art?",
                    "options": ["#crellyfanart", "#crellart", "#cowart", "#crellyart"],
                    "correct": 1,
                    "explanation": "The official fan art hashtag is #crellart.",
                    "difficulty": "easy"
                },
                {
                    "category": "Streaming",
                    "question": "What type of games does Crelly primarily play?",
                    "options": ["Racing games", "Horror games", "Puzzle games", "Sports games"],
                    "correct": 1,
                    "explanation": "Crelly is known for playing horror games and has an affinity for all things horror.",
                    "difficulty": "easy"
                },
                {
                    "category": "Personality",
                    "question": "How does Crelly describe herself?",
                    "options": ["Sweet but salty", "Chaotic but caring", "Cringe, but free", "Loud but lovable"],
                    "correct": 2,
                    "explanation": "Crelly's bio describes her as 'Chaotic cow. Cringe, but free.'",
                    "difficulty": "easy"
                },
                {
                    "category": "Basic Info",
                    "question": "What is Crelly's height?",
                    "options": ["160cm", "164cm", "168cm", "170cm"],
                    "correct": 1,
                    "explanation": "Crelly is 164cm tall (5'5\").",
                    "difficulty": "medium"
                },
                {
                    "category": "Appearance",
                    "question": "What are Crelly's oshi marks?",
                    "options": ["🐄🎮", "🎱🐮", "🔮🐄", "🎯🐮"],
                    "correct": 1,
                    "explanation": "Crelly's oshi marks are 🎱🐮 (8-ball and cow).",
                    "difficulty": "medium"
                },
                {
                    "category": "Collaborations",
                    "question": "Which VTuber raided Crelly and gave her one of the best retention rates?",
                    "options": ["Vedal", "Filian", "Neuro-sama", "Camila"],
                    "correct": 0,
                    "explanation": "Vedal raided Crelly and she had incredible viewer retention, maintaining over 900 viewers and finishing with around 600.",
                    "difficulty": "medium"
                },
                {
                    "category": "Zodiac",
                    "question": "What zodiac sign is Crelly?",
                    "options": ["Gemini", "Aries", "Taurus", "Cancer"],
                    "correct": 2,
                    "explanation": "Born on April 21, Crelly is a Taurus.",
                    "difficulty": "easy"
                }
            ];
            this.categories = ["Basic Info", "Appearance", "Community", "Memes", "Streaming", "Personality", "Collaborations", "Zodiac"];
        }
    }

    setupEventListeners() {
        // Welcome screen
        const startBtn = document.getElementById('start-game-btn');
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                console.log('Start game clicked');
                this.showScreen('settings');
            });
        }

        // Settings screen
        const backBtn = document.getElementById('back-to-welcome-btn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                this.showScreen('welcome');
            });
        }

        const beginBtn = document.getElementById('begin-trivia-btn');
        if (beginBtn) {
            beginBtn.addEventListener('click', () => {
                this.startGame();
            });
        }

        // Difficulty selection
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.gameSettings.difficulty = btn.dataset.difficulty;
            });
        });

        // Question count selection
        document.querySelectorAll('.count-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.count-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.gameSettings.questionCount = btn.dataset.count === 'all' ? 'all' : parseInt(btn.dataset.count);
            });
        });

        // Category selection
        const categorySelect = document.getElementById('category-select');
        if (categorySelect) {
            categorySelect.addEventListener('change', (e) => {
                this.gameSettings.category = e.target.value;
            });
        }

        // Answer selection
        document.querySelectorAll('.answer-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.selectAnswer(parseInt(btn.dataset.option));
            });
        });

        // Next question
        const nextBtn = document.getElementById('next-question-btn');
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                this.nextQuestion();
            });
        }

        // Results screen
        const playAgainBtn = document.getElementById('play-again-btn');
        if (playAgainBtn) {
            playAgainBtn.addEventListener('click', () => {
                this.resetGame();
            });
        }

        const shareBtn = document.getElementById('share-results-btn');
        if (shareBtn) {
            shareBtn.addEventListener('click', () => {
                this.shareResults();
            });
        }

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            this.handleKeyboard(e);
        });

        // Add sound effects to buttons
        document.querySelectorAll('.btn, .answer-btn, .difficulty-btn, .count-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                SoundEffects.playClick();
            });
        });
    }

    populateCategorySelect() {
        const select = document.getElementById('category-select');
        if (select && this.categories.length > 0) {
            // Clear existing options except the first one
            const firstOption = select.firstElementChild;
            select.innerHTML = '';
            if (firstOption) {
                select.appendChild(firstOption);
            } else {
                const allOption = document.createElement('option');
                allOption.value = 'all';
                allOption.textContent = 'All Categories 🌟';
                select.appendChild(allOption);
            }

            this.categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category;
                option.textContent = category;
                select.appendChild(option);
            });
        }
    }

    showScreen(screenName) {
        console.log(`Switching to screen: ${screenName}`);
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        setTimeout(() => {
            const targetScreen = document.getElementById(`${screenName}-screen`);
            if (targetScreen) {
                targetScreen.classList.add('active');
                this.currentScreen = screenName;
            } else {
                console.error(`Screen not found: ${screenName}-screen`);
            }
        }, 150);
    }

    filterQuestions() {
        let filtered = [...this.questions];

        // Filter by difficulty
        if (this.gameSettings.difficulty !== 'all') {
            filtered = filtered.filter(q => q.difficulty === this.gameSettings.difficulty);
        }

        // Filter by category
        if (this.gameSettings.category !== 'all') {
            filtered = filtered.filter(q => q.category === this.gameSettings.category);
        }

        // Shuffle questions
        filtered = this.shuffleArray(filtered);

        // Limit question count
        if (this.gameSettings.questionCount !== 'all') {
            filtered = filtered.slice(0, this.gameSettings.questionCount);
        }

        return filtered;
    }

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    startGame() {
        this.gameState.filteredQuestions = this.filterQuestions();
        
        if (this.gameState.filteredQuestions.length === 0) {
            alert('No questions available for the selected settings. Please adjust your filters.');
            return;
        }

        this.gameState.currentQuestionIndex = 0;
        this.gameState.userAnswers = [];
        this.gameState.score = 0;
        this.gameState.startTime = new Date();

        this.showScreen('question');
        setTimeout(() => {
            this.displayQuestion();
        }, 300);
    }

    displayQuestion() {
        const question = this.gameState.filteredQuestions[this.gameState.currentQuestionIndex];
        const totalQuestions = this.gameState.filteredQuestions.length;

        // Update question counter
        const questionCounter = document.getElementById('question-counter');
        if (questionCounter) {
            questionCounter.textContent = `Question ${this.gameState.currentQuestionIndex + 1} of ${totalQuestions}`;
        }

        // Update progress bar
        const progress = ((this.gameState.currentQuestionIndex) / totalQuestions) * 100;
        const progressFill = document.getElementById('progress-fill');
        if (progressFill) {
            progressFill.style.width = `${progress}%`;
        }

        // Update score
        const currentScore = document.getElementById('current-score');
        if (currentScore) {
            currentScore.textContent = `Score: ${this.gameState.score}`;
        }

        // Update difficulty indicator
        const difficultyElement = document.getElementById('difficulty-indicator');
        if (difficultyElement) {
            const difficultyText = question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1);
            difficultyElement.innerHTML = `<span class="difficulty-dot ${question.difficulty}"></span> ${difficultyText}`;
        }

        // Update category badge
        const categoryBadge = document.getElementById('category-badge');
        if (categoryBadge) {
            categoryBadge.textContent = question.category;
        }

        // Update question text
        const questionText = document.getElementById('question-text');
        if (questionText) {
            questionText.textContent = question.question;
        }

        // Update answer options
        const answerBtns = document.querySelectorAll('.answer-btn');
        question.options.forEach((option, index) => {
            if (answerBtns[index]) {
                const btn = answerBtns[index];
                const optionText = btn.querySelector('.option-text');
                if (optionText) {
                    optionText.textContent = option;
                }
                btn.classList.remove('selected', 'correct', 'incorrect');
                btn.disabled = false;
            }
        });
    }

    selectAnswer(selectedOption) {
        const question = this.gameState.filteredQuestions[this.gameState.currentQuestionIndex];
        const answerBtns = document.querySelectorAll('.answer-btn');
        
        // Disable all buttons
        answerBtns.forEach(btn => btn.disabled = true);

        // Mark selected answer
        if (answerBtns[selectedOption]) {
            answerBtns[selectedOption].classList.add('selected');
        }

        // Show correct/incorrect feedback
        setTimeout(() => {
            if (answerBtns[question.correct]) {
                answerBtns[question.correct].classList.add('correct');
            }
            if (selectedOption !== question.correct && answerBtns[selectedOption]) {
                answerBtns[selectedOption].classList.add('incorrect');
            }

            // Store user answer
            const isCorrect = selectedOption === question.correct;
            this.gameState.userAnswers.push({
                questionIndex: this.gameState.currentQuestionIndex,
                selectedOption,
                correct: question.correct,
                isCorrect,
                category: question.category
            });

            if (isCorrect) {
                this.gameState.score++;
                SoundEffects.playCorrect();
            } else {
                SoundEffects.playIncorrect();
            }

            // Show feedback screen
            setTimeout(() => {
                this.showFeedback(isCorrect, question.explanation);
            }, 1500);
        }, 500);
    }

    showFeedback(isCorrect, explanation) {
        const icon = document.getElementById('feedback-icon');
        const title = document.getElementById('feedback-title');
        const explanationElement = document.getElementById('feedback-explanation');
        const scoreChange = document.querySelector('.score-change');
        const totalScore = document.querySelector('.total-score');

        if (icon && title && explanationElement && scoreChange && totalScore) {
            if (isCorrect) {
                icon.textContent = '✅';
                title.textContent = 'Correct!';
                title.style.color = 'var(--color-success)';
                scoreChange.textContent = '+1';
                scoreChange.style.color = 'var(--color-success)';
                this.showCelebrationParticles();
            } else {
                icon.textContent = '❌';
                title.textContent = 'Incorrect';
                title.style.color = 'var(--color-error)';
                scoreChange.textContent = '+0';
                scoreChange.style.color = 'var(--color-error)';
            }

            explanationElement.textContent = explanation;
            totalScore.textContent = `Score: ${this.gameState.score}/${this.gameState.currentQuestionIndex + 1}`;
        }

        this.showScreen('feedback');
    }

    showCelebrationParticles() {
        const particles = document.querySelectorAll('.particle');
        particles.forEach(particle => {
            particle.style.animation = 'none';
            setTimeout(() => {
                particle.style.animation = 'celebrate 2s ease-out forwards';
            }, 10);
        });
    }

    nextQuestion() {
        this.gameState.currentQuestionIndex++;
        
        if (this.gameState.currentQuestionIndex >= this.gameState.filteredQuestions.length) {
            this.showResults();
        } else {
            this.showScreen('question');
            setTimeout(() => {
                this.displayQuestion();
            }, 300);
        }
    }

    showResults() {
        const totalQuestions = this.gameState.filteredQuestions.length;
        const percentage = Math.round((this.gameState.score / totalQuestions) * 100);

        // Update score circle
        this.animateScoreCircle(percentage);
        
        // Update score text
        const finalPercentage = document.getElementById('final-percentage');
        const finalScore = document.getElementById('final-score');
        if (finalPercentage && finalScore) {
            finalPercentage.textContent = `${percentage}%`;
            finalScore.textContent = `${this.gameState.score}/${totalQuestions}`;
        }

        // Update performance rating
        this.updatePerformanceRating(percentage);

        // Update category breakdown
        this.updateCategoryBreakdown();

        this.showScreen('results');
    }

    animateScoreCircle(percentage) {
        const circle = document.getElementById('progress-ring-fill');
        if (circle) {
            const circumference = 314; // 2 * π * 50
            const offset = circumference - (percentage / 100) * circumference;
            
            setTimeout(() => {
                circle.style.strokeDashoffset = offset;
            }, 500);
        }
    }

    updatePerformanceRating(percentage) {
        const ratingIcon = document.querySelector('.rating-icon');
        const ratingText = document.querySelector('.rating-text');
        const ratingDescription = document.querySelector('.rating-description');

        if (ratingIcon && ratingText && ratingDescription) {
            if (percentage >= 90) {
                ratingIcon.textContent = '🏆';
                ratingText.textContent = 'Crelly Expert!';
                ratingDescription.textContent = 'You know the cow inside and out!';
            } else if (percentage >= 70) {
                ratingIcon.textContent = '🌟';
                ratingText.textContent = 'Crelly Fan!';
                ratingDescription.textContent = "You're well-versed in cow culture!";
            } else if (percentage >= 50) {
                ratingIcon.textContent = '📚';
                ratingText.textContent = 'Getting There!';
                ratingDescription.textContent = 'Time to watch more Crelly streams!';
            } else {
                ratingIcon.textContent = '🐮';
                ratingText.textContent = 'New to the Pasture?';
                ratingDescription.textContent = 'Welcome to the Crelly community!';
            }
        }
    }

    updateCategoryBreakdown() {
        const categoryStats = document.getElementById('category-stats');
        if (!categoryStats) return;

        const categoryPerformance = {};

        // Calculate performance by category
        this.gameState.userAnswers.forEach(answer => {
            const category = answer.category;
            if (!categoryPerformance[category]) {
                categoryPerformance[category] = { correct: 0, total: 0 };
            }
            categoryPerformance[category].total++;
            if (answer.isCorrect) {
                categoryPerformance[category].correct++;
            }
        });

        // Create category stat elements
        categoryStats.innerHTML = '';
        Object.entries(categoryPerformance).forEach(([category, stats]) => {
            const statElement = document.createElement('div');
            statElement.className = 'category-stat';
            statElement.innerHTML = `
                <span class="category-name">${category}</span>
                <span class="category-score">${stats.correct}/${stats.total}</span>
            `;
            categoryStats.appendChild(statElement);
        });
    }

    resetGame() {
        this.gameState = {
            currentQuestionIndex: 0,
            filteredQuestions: [],
            userAnswers: [],
            score: 0,
            startTime: null
        };
        this.showScreen('settings');
    }

    shareResults() {
        const totalQuestions = this.gameState.filteredQuestions.length;
        const percentage = Math.round((this.gameState.score / totalQuestions) * 100);
        
        const text = `I just scored ${this.gameState.score}/${totalQuestions} (${percentage}%) on the Crelly the Cow VTuber Trivia Challenge! 🐮🎱 Think you can beat my score?`;
        
        if (navigator.share) {
            navigator.share({
                title: 'Crelly the Cow VTuber Trivia Challenge',
                text: text,
                url: window.location.href
            });
        } else {
            // Fallback to copying to clipboard
            navigator.clipboard.writeText(text).then(() => {
                alert('Results copied to clipboard!');
            }).catch(() => {
                alert(`Share your results:\n\n${text}`);
            });
        }
    }

    handleKeyboard(e) {
        if (this.currentScreen === 'question') {
            // Handle answer selection with number keys
            const key = e.key;
            if (['1', '2', '3', '4'].includes(key)) {
                const option = parseInt(key) - 1;
                const answerBtns = document.querySelectorAll('.answer-btn');
                if (answerBtns[option] && !answerBtns[option].disabled) {
                    this.selectAnswer(option);
                }
            }
        } else if (this.currentScreen === 'feedback') {
            // Handle next question with Enter or Space
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.nextQuestion();
            }
        }
    }
}

// Sound effects (simple beep implementation)
class SoundEffects {
    static playCorrect() {
        this.playBeep(800, 0.1, 'sine');
    }

    static playIncorrect() {
        this.playBeep(300, 0.2, 'sawtooth');
    }

    static playClick() {
        this.playBeep(600, 0.05, 'square');
    }

    static playBeep(frequency, duration, type = 'sine') {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
            oscillator.type = type;

            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

            oscillator.start();
            oscillator.stop(audioContext.currentTime + duration);
        } catch (error) {
            // Silently fail if audio context is not available
        }
    }
}

// Global game instance
let game;

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
    console.log('DOM loaded, initializing game...');
    game = new CrellyTriviaGame();
    await game.init();
    
    // Add some fun easter eggs
    // Konami code easter egg (up, up, down, down, left, right, left, right, B, A)
    let konamiCode = [];
    const konamiSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'KeyB', 'KeyA'];
    
    document.addEventListener('keydown', (e) => {
        konamiCode.push(e.code);
        if (konamiCode.length > konamiSequence.length) {
            konamiCode.shift();
        }
        
        if (konamiCode.length === konamiSequence.length && 
            konamiCode.every((code, index) => code === konamiSequence[index])) {
            // Easter egg: Show floor mayo
            const mayo = document.createElement('div');
            mayo.textContent = '🥄';
            mayo.style.position = 'fixed';
            mayo.style.fontSize = '3rem';
            mayo.style.bottom = '20px';
            mayo.style.right = '20px';
            mayo.style.zIndex = '9999';
            mayo.style.animation = 'bounce 1s infinite';
            mayo.title = 'Floor Mayo Easter Egg! 🐮';
            document.body.appendChild(mayo);
            
            setTimeout(() => {
                mayo.remove();
            }, 5000);
            
            konamiCode = [];
        }
    });
});