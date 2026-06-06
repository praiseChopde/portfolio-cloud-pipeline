window.addEventListener('DOMContentLoaded', () => {
    getVisitorCount();
});

const functionApiUrl = 'http://localhost:7071/api/GetVisitorCount';

async function getVisitorCount() {
    try {
        let response = await fetch(functionApiUrl);
        let data = await response.json();
        
        // Trigger the rolling animation up to the real view count
        animateCounter(data.views);
    } catch (error) {
        console.error("Error connecting to the backend API:", error);
        document.getElementById('counter').innerText = "❌";
    }
}

// Fun visual effect: Smoothly ticks up to your database number
function animateCounter(targetValue) {
    const counterElement = document.getElementById('counter');
    let startValue = 0;
    
    // Adjust duration based on how big the number is
    const duration = 1000; 
    const stepTime = Math.max(Math.floor(duration / targetValue), 30);
    
    const timer = setInterval(() => {
        startValue++;
        counterElement.innerText = startValue;
        
        if (startValue >= targetValue) {
            clearInterval(timer);
            counterElement.innerText = targetValue; // Ensure it finishes exactly on target
        }
    }, stepTime);
}