/**
 * The Book of Answers
 * Interactive oracle experience
 */

document.addEventListener('DOMContentLoaded', () => {
    const bookCover = document.getElementById('book-cover');
    const answerPage = document.getElementById('answer-page');
    const answerCn = document.getElementById('answer-cn');
    const answerEn = document.getElementById('answer-en');
    
    let isShowingAnswer = false;
    let lastAnswerIndex = -1;
    
    /**
     * Get a random answer, avoiding the last shown answer
     */
    function getRandomAnswer() {
        let index;
        do {
            index = Math.floor(Math.random() * ANSWERS.length);
        } while (index === lastAnswerIndex && ANSWERS.length > 1);
        
        lastAnswerIndex = index;
        return ANSWERS[index];
    }
    
    /**
     * Show the answer page with a random answer
     */
    function showAnswer() {
        const answer = getRandomAnswer();
        
        // Reset animation by removing and re-adding elements
        answerCn.style.animation = 'none';
        answerEn.style.animation = 'none';
        
        // Set the answer text
        answerCn.textContent = answer.cn;
        answerEn.textContent = answer.en;
        
        // Trigger reflow to restart animation
        void answerCn.offsetWidth;
        void answerEn.offsetWidth;
        
        // Re-apply animations
        answerCn.style.animation = '';
        answerEn.style.animation = '';
        
        // Switch pages
        bookCover.classList.remove('active');
        answerPage.classList.add('active');
        
        isShowingAnswer = true;
    }
    
    /**
     * Return to the book cover
     */
    function showCover() {
        answerPage.classList.remove('active');
        bookCover.classList.add('active');
        
        isShowingAnswer = false;
    }
    
    /**
     * Handle user interaction
     */
    function handleInteraction(e) {
        // Prevent double-tap zoom on mobile
        e.preventDefault();
        
        if (isShowingAnswer) {
            showCover();
        } else {
            showAnswer();
        }
    }
    
    // Event listeners
    document.body.addEventListener('click', handleInteraction);
    document.body.addEventListener('touchend', handleInteraction);
    
    // Prevent scrolling on mobile
    document.body.addEventListener('touchmove', (e) => {
        e.preventDefault();
    }, { passive: false });
});
