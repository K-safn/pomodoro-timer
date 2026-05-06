class PomodoroTimer {
    constructor() {
        this.workTime = 25 * 60; // 25 minutes in seconds
        this.breakTime = 5 * 60; // 5 minutes in seconds
        this.longBreakTime = 15 * 60; // 15 minutes in seconds
        this.currentTime = this.workTime;
        this.isRunning = false;
        this.isWorkSession = true;
        this.sessionsCompleted = 0;
        this.timer = null;
        this.totalTime = this.workTime;

        this.initElements();
        this.bindEvents();
        this.updateDisplay();
        this.updateProgress();
    }

    initElements() {
        this.minutesEl = document.getElementById('minutes');
        this.secondsEl = document.getElementById('seconds');
        this.startPauseBtn = document.getElementById('start-pause');
        this.resetBtn = document.getElementById('reset');
        this.sessionLabel = document.getElementById('session-label');
        this.progressEl = document.getElementById('progress');
        this.completedSessionsEl = document.getElementById('completed-sessions');
    }

    bindEvents() {
        this.startPauseBtn.addEventListener('click', () => this.toggleTimer());
        this.resetBtn.addEventListener('click', () => this.resetTimer());
    }

    toggleTimer() {
        if (this.isRunning) {
            this.pauseTimer();
        } else {
            this.startTimer();
        }
    }

    startTimer() {
        this.isRunning = true;
        this.startPauseBtn.textContent = 'Pause';
        this.startPauseBtn.className = 'btn warning';

        this.timer = setInterval(() => {
            this.currentTime--;
            this.updateDisplay();
            this.updateProgress();

            if (this.currentTime <= 0) {
                this.completeSession();
            }
        }, 1000);
    }

    pauseTimer() {
        this.isRunning = false;
        this.startPauseBtn.textContent = 'Start';
        this.startPauseBtn.className = 'btn primary';
        clearInterval(this.timer);
    }

    resetTimer() {
        this.pauseTimer();
        this.isWorkSession = true;
        this.currentTime = this.workTime;
        this.totalTime = this.workTime;
        this.updateDisplay();
        this.updateProgress();
        this.updateSessionLabel();
    }

    completeSession() {
        this.pauseTimer();
        this.playNotification();

        if (this.isWorkSession) {
            this.sessionsCompleted++;
            this.completedSessionsEl.textContent = this.sessionsCompleted;

            // Long break every 4 sessions, otherwise short break
            const isLongBreak = this.sessionsCompleted % 4 === 0;
            this.currentTime = isLongBreak ? this.longBreakTime : this.breakTime;
            this.totalTime = isLongBreak ? this.longBreakTime : this.breakTime;
            this.isWorkSession = false;
        } else {
            this.currentTime = this.workTime;
            this.totalTime = this.workTime;
            this.isWorkSession = true;
        }

        this.updateDisplay();
        this.updateProgress();
        this.updateSessionLabel();

        // Auto-start next session after 3 seconds
        setTimeout(() => {
            if (!this.isRunning) {
                this.startTimer();
            }
        }, 3000);
    }

    updateDisplay() {
        const minutes = Math.floor(this.currentTime / 60);
        const seconds = this.currentTime % 60;

        this.minutesEl.textContent = minutes.toString().padStart(2, '0');
        this.secondsEl.textContent = seconds.toString().padStart(2, '0');

        this.updateSessionLabel();
    }

    updateSessionLabel() {
        if (this.isWorkSession) {
            this.sessionLabel.textContent = 'Work Session';
            document.body.className = 'work-session';
        } else {
            const isLongBreak = this.totalTime === this.longBreakTime;
            this.sessionLabel.textContent = isLongBreak ? 'Long Break' : 'Short Break';
            document.body.className = 'break-session';
        }
    }

    updateProgress() {
        const elapsed = this.totalTime - this.currentTime;
        const percentage = (elapsed / this.totalTime) * 100;
        this.progressEl.style.width = `${percentage}%`;
    }

    playNotification() {
        // Create audio notification
        const audio = new Audio();
        audio.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmMcCTGH0fPTgSoELYbS9N2QQAoUXrTp66hVFAPB';
        audio.play().catch(() => {
            // Fallback to system notification if audio fails
            if (Notification.permission === 'granted') {
                new Notification(this.isWorkSession ? 'Break time!' : 'Work time!', {
                    body: this.isWorkSession ? 'Time for a break!' : 'Time to get back to work!',
                    icon: './assets/icon.png'
                });
            }
        });

        // Request notification permission if not granted
        if (Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }
}

// Initialize the timer when the page loads
window.addEventListener('DOMContentLoaded', () => {
    new PomodoroTimer();
});