from pathlib import Path
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

app = FastAPI(title="Капи-миры", docs_url=None, redoc_url=None)
app.mount("/", StaticFiles(directory=Path(__file__).parent / "static", html=True), name="worlds")
