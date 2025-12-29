/**
 * The Book of Answers
 * Enhanced Interactive Oracle Experience
 */

document.addEventListener('DOMContentLoaded', () => {
    const bookCover = document.getElementById('book-cover');
    const answerPage = document.getElementById('answer-page');
    const answerCn = document.getElementById('answer-cn');
    const answerEn = document.getElementById('answer-en');
    const holdProgressBar = document.querySelector('.hold-progress-bar');
    const particlesContainer = document.getElementById('particles');

    // State
    let isShowingAnswer = false;
    let lastAnswerIndex = -1;
    let holdTimer = null;
    let holdStartTime = null;
    let isHolding = false;

    // Configuration
    const HOLD_DURATION = 800; // ms to hold before reveal
    const TYPEWRITER_SPEED = 40; // ms per character
    const PARTICLE_COUNT = 15;

    // ========================================
    // Time-of-Day Theming
    // ========================================

    function updateTimeOfDayTheme() {
        const hour = new Date().getHours();
        const isNight = hour < 6 || hour >= 20;
        document.body.classList.toggle('night-mode', isNight);
    }

    updateTimeOfDayTheme();
    setInterval(updateTimeOfDayTheme, 60000); // Check every minute

    // ========================================
    // Floating Dust Particles
    // ========================================

    function createParticles() {
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.animationDuration = (15 + Math.random() * 20) + 's';
            particle.style.animationDelay = (Math.random() * 15) + 's';
            particle.style.width = (1 + Math.random() * 2) + 'px';
            particle.style.height = particle.style.width;
            particlesContainer.appendChild(particle);
        }
    }

    createParticles();

    // ========================================
    // Parallax Shadow Effect (Desktop)
    // ========================================

    const pages = document.querySelectorAll('.page');

    function handleMouseMove(e) {
        if (window.innerWidth < 768) return; // Skip on mobile

        const rect = document.body.getBoundingClientRect();
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const rotateY = ((mouseX - centerX) / centerX) * 1.5; // Max 1.5 degrees
        const rotateX = ((centerY - mouseY) / centerY) * 1; // Max 1 degree

        pages.forEach(page => {
            page.classList.add('parallax-active');
            page.style.setProperty('--rotateX', rotateX + 'deg');
            page.style.setProperty('--rotateY', rotateY + 'deg');
        });
    }

    function handleMouseLeave() {
        pages.forEach(page => {
            page.classList.remove('parallax-active');
            page.style.setProperty('--rotateX', '0deg');
            page.style.setProperty('--rotateY', '0deg');
        });
    }

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    // ========================================
    // Typewriter Effect
    // ========================================

    function typewriterEffect(element, text, speed, callback) {
        element.textContent = '';
        element.classList.add('typewriter');

        // Add cursor
        const cursor = document.createElement('span');
        cursor.className = 'cursor';
        element.appendChild(cursor);

        let charIndex = 0;

        function typeNextChar() {
            if (charIndex < text.length) {
                const textNode = document.createTextNode(text.charAt(charIndex));
                element.insertBefore(textNode, cursor);
                charIndex++;
                setTimeout(typeNextChar, speed);
            } else {
                // Remove cursor after typing completes
                setTimeout(() => {
                    cursor.remove();
                    if (callback) callback();
                }, 500);
            }
        }

        // Start after a brief pause
        setTimeout(typeNextChar, 200);
    }

    // ========================================
    // Haptic Feedback
    // ========================================

    function hapticFeedback(style = 'light') {
        if ('vibrate' in navigator) {
            switch (style) {
                case 'light':
                    navigator.vibrate(10);
                    break;
                case 'medium':
                    navigator.vibrate(25);
                    break;
                case 'success':
                    navigator.vibrate([15, 50, 15]);
                    break;
            }
        }
    }

    // ========================================
    // Hold-to-Reveal Logic
    // ========================================

    function updateHoldProgress() {
        if (!isHolding || isShowingAnswer) return;

        const elapsed = Date.now() - holdStartTime;
        const progress = Math.min((elapsed / HOLD_DURATION) * 100, 100);
        holdProgressBar.style.width = progress + '%';

        if (progress >= 100) {
            // Trigger reveal
            hapticFeedback('success');
            showAnswer();
        } else {
            requestAnimationFrame(updateHoldProgress);
        }
    }

    function startHold(e) {
        if (isShowingAnswer) {
            // If showing answer, just go back on any interaction
            showCover();
            return;
        }

        e.preventDefault();
        isHolding = true;
        holdStartTime = Date.now();
        document.body.classList.add('holding');
        hapticFeedback('light');

        requestAnimationFrame(updateHoldProgress);
    }

    function endHold() {
        if (!isHolding) return;

        isHolding = false;
        document.body.classList.remove('holding');
        holdProgressBar.style.width = '0%';
    }

    // ========================================
    // Answer Display
    // ========================================

    function getRandomAnswer() {
        let index;
        do {
            index = Math.floor(Math.random() * ANSWERS.length);
        } while (index === lastAnswerIndex && ANSWERS.length > 1);

        lastAnswerIndex = index;
        return ANSWERS[index];
    }

    function showAnswer() {
        isHolding = false;
        document.body.classList.remove('holding');
        holdProgressBar.style.width = '0%';

        const answer = getRandomAnswer();

        // Clear previous content
        answerCn.textContent = '';
        answerEn.textContent = '';
        answerCn.classList.remove('typewriter');
        answerEn.classList.remove('typewriter');

        // Switch pages
        bookCover.classList.remove('active');
        answerPage.classList.add('active');

        // Typewriter effect for both answers
        setTimeout(() => {
            typewriterEffect(answerCn, answer.cn, TYPEWRITER_SPEED, () => {
                typewriterEffect(answerEn, answer.en, TYPEWRITER_SPEED);
            });
        }, 300);

        isShowingAnswer = true;
    }

    function showCover() {
        hapticFeedback('light');
        answerPage.classList.remove('active');
        bookCover.classList.add('active');
        isShowingAnswer = false;
    }

    // ========================================
    // Event Listeners
    // ========================================

    // Touch events
    document.body.addEventListener('touchstart', startHold, { passive: false });
    document.body.addEventListener('touchend', endHold);
    document.body.addEventListener('touchcancel', endHold);

    // Mouse events
    document.body.addEventListener('mousedown', startHold);
    document.body.addEventListener('mouseup', endHold);
    document.body.addEventListener('mouseleave', endHold);

    // Prevent scrolling on mobile
    document.body.addEventListener('touchmove', (e) => {
        e.preventDefault();
    }, { passive: false });

    // Prevent context menu on long press
    document.body.addEventListener('contextmenu', (e) => {
        e.preventDefault();
    });
});
