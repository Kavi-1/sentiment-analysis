from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalyzeIn(BaseModel):
    text: str
    
@app.post("/analyze")

async def analyze(inp: AnalyzeIn):
    # EXAMPLE FOR NOW
    text = inp.text
    sentiment = {"label": "POSITIVE", "score": 0.97}
    emotions  = [{"label": "joy", "score": 0.82}]
    summary   = "Short abstractive summary of the text."
    
    return {
        "text": text,
        "sentiment": sentiment,
        "emotions": emotions,
        "summary": summary,
    }