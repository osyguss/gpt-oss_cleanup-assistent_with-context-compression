from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from endpoints.root import router as router_root
from endpoints.welcome import router as router_welcome
from endpoints.query import router as router_query


app = FastAPI(
	title="Cleanup assistant",
	description="Cleanup assistant ai agent using gpt-oss model"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router_root)
app.include_router(router_welcome)
app.include_router(router_query)

if __name__ == "__main__":
    import uvicorn
    import os

    # Get port from environment or default to 8000
    port = int(os.getenv("PORT", 8000))

    print(f"Starting Cleanup assistant Agent API on port {port}")
    print(f"Docs available at: http://localhost:{port}/docs")

    uvicorn.run(
        "server:app",
        host="0.0.0.0",
        port=port,
        reload=True
    )
