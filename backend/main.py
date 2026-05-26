"""FastAPI application entry point for the Interactive Compiler Visualizer."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .api.routes import router

app = FastAPI(
    title="Interactive Compiler Visualizer",
    description="API for simulating the first 4 phases of a compiler",
    version="1.0.0",
)

# CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API router
app.include_router(router)


@app.get("/")
async def root():
    return {
        "name": "Interactive Compiler Visualizer",
        "version": "1.0.0",
        "endpoints": [
            "/api/compile",
            "/api/lexer",
            "/api/parser",
            "/api/semantic",
            "/api/icg",
            "/api/samples",
        ],
    }
