from typing import Union, List
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse, FileResponse
from pydantic import BaseModel
import requests
import json
from datetime import datetime
import os

app = FastAPI(title="News Analyst API", description="AI-powered news analysis for traders")

# Mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")

class NewsAnalysisRequest(BaseModel):
    query: str
    max_articles: int = 5

class NewsArticle(BaseModel):
    title: str
    url: str
    published_at: str
    source: str
    summary: str

class AnalysisReport(BaseModel):
    query: str
    articles: List[NewsArticle]
    market_sentiment: str
    key_insights: List[str]
    trading_recommendation: str
    confidence_score: float
    generated_at: str

@app.get("/", response_class=HTMLResponse)
async def serve_landing_page():
    return FileResponse("static/index.html")

@app.post("/api/analyze", response_model=AnalysisReport)
async def analyze_news(request: NewsAnalysisRequest):
    """
    Analyze news articles and provide trading insights
    """
    try:
        # Mock news data for demo (replace with real news API)
        mock_articles = [
            {
                "title": f"Market Update: {request.query} Shows Strong Performance",
                "url": "https://example.com/news1",
                "published_at": datetime.now().isoformat(),
                "source": "Financial Times",
                "summary": f"Recent developments in {request.query} indicate positive market trends with increased investor confidence."
            },
            {
                "title": f"{request.query} Sector Analysis: Key Trends to Watch",
                "url": "https://example.com/news2", 
                "published_at": datetime.now().isoformat(),
                "source": "Reuters",
                "summary": f"Industry experts highlight emerging opportunities in {request.query} with potential for significant growth."
            }
        ]
        
        # Mock analysis (replace with real AI analysis)
        analysis = AnalysisReport(
            query=request.query,
            articles=[NewsArticle(**article) for article in mock_articles[:request.max_articles]],
            market_sentiment="Bullish",
            key_insights=[
                f"Strong institutional interest in {request.query}",
                "Positive earnings outlook for Q4",
                "Regulatory environment remains favorable"
            ],
            trading_recommendation="BUY - Consider long positions with stop-loss at -5%",
            confidence_score=0.78,
            generated_at=datetime.now().isoformat()
        )
        
        return analysis
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}