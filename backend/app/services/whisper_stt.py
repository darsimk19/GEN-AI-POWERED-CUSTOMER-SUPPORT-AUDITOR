"""Whisper STT service for audio transcription."""
import logging
from functools import lru_cache
from typing import Optional

logger = logging.getLogger(__name__)

# Global model cache
_model_cache: Optional[object] = None


@lru_cache(maxsize=1)
def _get_model():
    """Get cached Whisper model."""
    global _model_cache
    if _model_cache is None:
        import whisper
        logger.info("Loading Whisper model...")
        _model_cache = whisper.load_model("small")
        logger.info("Whisper model loaded successfully")
    return _model_cache


def transcribe_audio(path: str) -> str:
    """Transcribe audio file using Whisper.
    
    Args:
        path: Path to audio file
        
    Returns:
        Transcribed text
    """
    try:
        model = _get_model()
        result = model.transcribe(path)
        logger.info(f"Audio transcribed successfully: {len(result['text'])} chars")
        return result["text"]
    except ImportError:
        logger.warning("Whisper not installed, using placeholder")
        return "Transcription placeholder - Whisper not installed."
    except Exception as e:
        logger.error(f"Transcription error: {str(e)}")
        return f"Transcription failed: {str(e)}"
