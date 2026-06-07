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

// Fetch metrics from Azure Function API
async function updateVisitorMetrics() {
    try {
        const response = await fetch('YOUR_AZURE_FUNCTION_URL_HERE');
        const data = await response.json();
        
        // Updates the new badge with real-time database count
        document.getElementById('visitor-count').innerText = data.count || data;
    } catch (error) {
        console.error('Error fetching cloud metrics:', error);
        document.getElementById('visitor-count').innerText = 'Online';
    }
}

window.addEventListener('DOMContentLoaded', updateVisitorMetrics);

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