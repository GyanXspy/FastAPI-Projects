// DOM Elements
const analyzeBtn = document.getElementById('analyzeBtn');
const searchQuery = document.getElementById('searchQuery');
const maxArticles = document.getElementById('maxArticles');
const loadingSpinner = document.getElementById('loadingSpinner');
const analysisResults = document.getElementById('analysisResults');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeHeroChart();
    setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
    analyzeBtn.addEventListener('click', handleAnalysis);
    
    searchQuery.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleAnalysis();
        }
    });
    
    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Scroll to analyzer function
function scrollToAnalyzer() {
    document.getElementById('analyzer').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// Handle news analysis
async function handleAnalysis() {
    const query = searchQuery.value.trim();
    
    if (!query) {
        alert('Please enter a stock symbol or company name');
        return;
    }
    
    // Show loading state
    showLoading();
    
    try {
        const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                query: query,
                max_articles: parseInt(maxArticles.value)
            })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        displayResults(data);
        
    } catch (error) {
        console.error('Analysis failed:', error);
        showError('Failed to analyze news. Please try again.');
    } finally {
        hideLoading();
    }
}

// Show loading state
function showLoading() {
    analyzeBtn.disabled = true;
    analyzeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Analyzing...';
    loadingSpinner.style.display = 'block';
    analysisResults.style.display = 'none';
}

// Hide loading state
function hideLoading() {
    analyzeBtn.disabled = false;
    analyzeBtn.innerHTML = '<i class="fas fa-search"></i> Analyze News';
    loadingSpinner.style.display = 'none';
}

// Display analysis results
function displayResults(data) {
    const sentimentClass = getSentimentClass(data.market_sentiment);
    const confidencePercentage = Math.round(data.confidence_score * 100);
    
    const resultsHTML = `
        <div class="card-header bg-gradient-primary text-white p-4">
            <h3 class="mb-2">Analysis Results for "${data.query}"</h3>
            <p class="mb-0 opacity-75">Generated at: ${new Date(data.generated_at).toLocaleString()}</p>
        </div>
        <div class="card-body p-4">
            <div class="mb-4">
                <h4 class="fw-bold mb-3">Market Sentiment</h4>
                <span class="badge ${sentimentClass} fs-6 px-3 py-2">${data.market_sentiment}</span>
            </div>
            
            <div class="mb-4">
                <h4 class="fw-bold mb-3">Confidence Score</h4>
                <div class="d-flex align-items-center gap-3">
                    <div class="confidence-bar flex-grow-1">
                        <div class="confidence-fill" style="width: ${confidencePercentage}%"></div>
                    </div>
                    <span class="fw-bold">${confidencePercentage}%</span>
                </div>
            </div>
            
            <div class="mb-4">
                <h4 class="fw-bold mb-3">Key Insights</h4>
                <ul class="list-unstyled">
                    ${data.key_insights.map(insight => `
                        <li class="mb-2 pb-2 border-bottom">
                            <i class="fas fa-check-circle text-success me-2"></i>
                            ${insight}
                        </li>
                    `).join('')}
                </ul>
            </div>
            
            <div class="mb-4">
                <h4 class="fw-bold mb-3">Trading Recommendation</h4>
                <div class="alert alert-info border-start border-4 border-primary">
                    <strong>${data.trading_recommendation}</strong>
                </div>
            </div>
            
            <div>
                <h4 class="fw-bold mb-3">Analyzed Articles (${data.articles.length})</h4>
                <div class="row g-3">
                    ${data.articles.map(article => `
                        <div class="col-12">
                            <div class="card border shadow-sm">
                                <div class="card-body">
                                    <h5 class="card-title">${article.title}</h5>
                                    <p class="card-text text-muted small mb-2">
                                        <strong>Source:</strong> ${article.source} | 
                                        <strong>Published:</strong> ${new Date(article.published_at).toLocaleDateString()}
                                    </p>
                                    <p class="card-text">${article.summary}</p>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    
    analysisResults.innerHTML = resultsHTML;
    analysisResults.style.display = 'block';
    
    // Scroll to results
    analysisResults.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// Get sentiment CSS class
function getSentimentClass(sentiment) {
    switch (sentiment.toLowerCase()) {
        case 'bullish':
            return 'bg-success';
        case 'bearish':
            return 'bg-danger';
        default:
            return 'bg-warning text-dark';
    }
}

// Show error message
function showError(message) {
    analysisResults.innerHTML = `
        <div class="card-body text-center text-danger p-5">
            <i class="fas fa-exclamation-triangle display-1 mb-4"></i>
            <h3 class="mb-3">Analysis Failed</h3>
            <p class="lead">${message}</p>
        </div>
    `;
    analysisResults.style.display = 'block';
}

// Initialize hero chart (simple animated chart)
function initializeHeroChart() {
    const canvas = document.getElementById('heroChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    
    // Simple animated line chart
    let animationFrame = 0;
    
    function drawChart() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Chart styling
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        
        // Draw animated line
        ctx.beginPath();
        const points = 50;
        for (let i = 0; i < points; i++) {
            const x = (i / points) * canvas.width;
            const y = canvas.height / 2 + Math.sin((i + animationFrame) * 0.1) * 50 + Math.sin((i + animationFrame) * 0.05) * 30;
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.stroke();
        
        // Draw grid
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        
        // Horizontal lines
        for (let i = 0; i < 5; i++) {
            const y = (i / 4) * canvas.height;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }
        
        // Vertical lines
        for (let i = 0; i < 6; i++) {
            const x = (i / 5) * canvas.width;
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
        
        animationFrame += 0.5;
        requestAnimationFrame(drawChart);
    }
    
    drawChart();
}

// Utility function to format numbers
function formatNumber(num) {
    return new Intl.NumberFormat().format(num);
}

// Utility function to format currency
function formatCurrency(num) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(num);
}