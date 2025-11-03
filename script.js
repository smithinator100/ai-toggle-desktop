// Animation configuration
const DELAY_DURATION = 1500;

// Initialize stars background animation
const starsAnimation = lottie.loadAnimation({
    container: document.getElementById('lottie-stars-background'),
    renderer: 'svg',
    loop: true,
    autoplay: true,
    path: 'lottie/stars.json'
});

// Initialize main toggle animation with custom looping behavior
const animation = lottie.loadAnimation({
    container: document.getElementById('lottie-animation'),
    renderer: 'svg',
    loop: false,
    autoplay: false,
    path: 'lottie/toggle-anim.json'
});

// Animation controller
let hasPlayedIntro = false;
let isAnimating = false;
let currentActiveButton = 'search-button-duck'; // Track which button is currently active
let animationState = 'intro'; // 'intro', 'looping', 'finishing', 'stopped'
let delayTimeout = null; // Track active delay timeout

function startAnimation() {
    isAnimating = true;
    animationState = 'intro';
    animation.goToAndStop(0, true);
    animation.setDirection(1);
    animation.play();
}

function startLooping() {
    animationState = 'looping';
    animation.goToAndStop(21, true);
    animation.setDirection(1);
    animation.play();
}

// Listen for each frame to check direction changes
animation.addEventListener('enterFrame', function() {
    const currentFrame = Math.round(animation.currentFrame);
    
    if (animationState === 'intro') {
        // Check if intro is finished (frame 20)
        if (currentFrame >= 20 && !hasPlayedIntro) {
            hasPlayedIntro = true;
            animation.pause(); // Pause to prevent continuing
            if (currentActiveButton === 'search-button-duck') {
                // Start looping after delay
                setTimeout(() => {
                    startLooping();
                }, DELAY_DURATION);
            } else {
                // Continue to end
                animationState = 'finishing';
                animation.play(); // Resume playing to end
            }
        }
    } else if (animationState === 'looping') {
        // Check frame-based direction changes
        if (animation.playDirection === 1) {
            // Playing forward
            if (currentFrame >= 40) {
                if (currentActiveButton === 'search-button-duck') {
                    // Search only hasn't been pressed - pause and play in reverse after delay
                    animation.pause();
                    delayTimeout = setTimeout(() => {
                        delayTimeout = null;
                        animation.setDirection(-1);
                        animation.play();
                    }, DELAY_DURATION);
                } else {
                    // Search only has been pressed - continue immediately to end (frame 100)
                    animationState = 'finishing';
                }
            }
        } else {
            // Playing backwards
            if (currentFrame <= 20) {
                if (currentActiveButton === 'search-button-duck') {
                    // Search only hasn't been pressed - pause and play forwards after delay
                    animation.pause();
                    delayTimeout = setTimeout(() => {
                        delayTimeout = null;
                        animation.setDirection(1);
                        animation.play();
                    }, DELAY_DURATION);
                } else {
                    // Search only has been pressed - continue immediately to start (frame 0)
                    animationState = 'finishing';
                    // Keep playing backwards to frame 0 (don't change direction)
                }
            }
        }
    } else if (animationState === 'finishing') {
        // Check if we've reached the end or start
        if (animation.playDirection === 1 && currentFrame >= 100) {
            // Playing forward and reached frame 100
            animation.pause();
            animationState = 'stopped';
            isAnimating = false;
        } else if (animation.playDirection === -1 && currentFrame <= 0) {
            // Playing backward and reached frame 0
            animation.pause();
            animationState = 'stopped';
            isAnimating = false;
        }
    }
});

// Listen for animation complete event (for when it naturally ends)
animation.addEventListener('complete', function() {
    isAnimating = false;
    if (animationState === 'finishing') {
        animationState = 'stopped';
    }
});

// Start the animation sequence when the animation is loaded
animation.addEventListener('DOMLoaded', function() {
    // Start with the intro
    startAnimation();
});

// Optional: Add click interaction to play/pause
document.getElementById('lottie-animation').addEventListener('click', function() {
    if (animation.isPaused) {
        animation.play();
    } else {
        animation.pause();
    }
});

// Tab functionality - swap images when clicked
function setActiveTab(activeTabId) {
    const duckButton = document.getElementById('search-button-duck');
    const onlyButton = document.getElementById('search-button-only');
    
    // Store previous active button for comparison
    const previousActiveButton = currentActiveButton;
    currentActiveButton = activeTabId;
    
    if (activeTabId === 'search-button-duck') {
        // Duck tab is active
        duckButton.src = 'img/btn-search-duck-active.png';
        onlyButton.src = 'img/btn-search-only.png';
        
        // Handle animation logic when switching TO Duck button
        if (previousActiveButton === 'search-button-only') {
            handleSwitchToDuck();
        }
    } else {
        // Only tab is active  
        duckButton.src = 'img/btn-search-duck.png';
        onlyButton.src = 'img/btn-search-only-active.png';
        
        // Handle animation logic when switching TO Only button
        if (previousActiveButton === 'search-button-duck') {
            handleSwitchToOnly();
        }
    }
    
    console.log('Active tab:', activeTabId);
}

function handleSwitchToDuck() {
    // If 'Search Only' is active and the 'Search with Duck' button is clicked...
    // Play the intro 0-30, then loop as before 31-50 delay 50-31 etc.
    
    // Reset animation state and restart from intro
    hasPlayedIntro = false;
    animation.stop();
    startAnimation();
}

function handleSwitchToOnly() {
    // If 'Search with Duck' is active and the 'Search Only' button is clicked...
    
    // Check if we're in a delay and cancel it
    if (delayTimeout) {
        clearTimeout(delayTimeout);
        delayTimeout = null;
        
        // Determine direction based on current frame
        const currentFrame = Math.round(animation.currentFrame);
        
        if (currentFrame >= 40) {
            // At frame 40 - continue forward to frame 100
            animationState = 'finishing';
            animation.setDirection(1);
            animation.play();
        } else if (currentFrame <= 20) {
            // At frame 20 - continue backward to frame 0
            animationState = 'finishing';
            animation.setDirection(-1);
            animation.play();
        }
    }
    // If not in delay, the enterFrame listener will handle the logic automatically
}

// Add click listeners to both tab buttons
document.getElementById('search-button-duck').addEventListener('click', function() {
    setActiveTab('search-button-duck');
});

document.getElementById('search-button-only').addEventListener('click', function() {
    setActiveTab('search-button-only');
});
