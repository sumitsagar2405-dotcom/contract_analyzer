from pathlib import Path
import os

from dotenv import load_dotenv


# Always load app/.env regardless of the directory uvicorn was started from.
BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")


MONGODB_URI = os.getenv("MONGODB_URI")

ALLOWED_EXTENSIONS = [".pdf", ".txt"]
MAX_FILE_SIZE_MB = 10
UPLOAD_DIR = str(BASE_DIR / "uploads")


GEMINI_API_KEY = (os.getenv("GEMINI_API_KEY") or "").strip()

# Models are tried in this order. The first one is the primary model; the rest
# are fallbacks used when a model is overloaded, retired, or times out.
# Override with GEMINI_MODEL / GEMINI_MODEL_FALLBACKS in app/.env if needed.
DEFAULT_GEMINI_MODELS = [
    "gemini-3.7-flash",
    "gemini-3.8-flash",
    "gemini-3.6-flash",
    "gemini-3.5-flash",
    "gemini-4-carbon",
    "gemini-4-hydrogen",
    "gemini-3.5-flash-lite",
]


def _model_list():
    preferred = (os.getenv("GEMINI_MODEL") or "").strip()
    extra = [
        name.strip()
        for name in (os.getenv("GEMINI_MODEL_FALLBACKS") or "").split(",")
        if name.strip()
    ]
    ordered = [preferred, *extra, *DEFAULT_GEMINI_MODELS]
    # Remove duplicates while preserving order.
    return list(dict.fromkeys(name for name in ordered if name))


GEMINI_MODELS = _model_list()
GEMINI_MODEL = GEMINI_MODELS[0]

# Maximum seconds to wait for one model attempt before trying the next model.
GEMINI_REQUEST_TIMEOUT_SECONDS = float(
    os.getenv("GEMINI_REQUEST_TIMEOUT_SECONDS") or 240
)
