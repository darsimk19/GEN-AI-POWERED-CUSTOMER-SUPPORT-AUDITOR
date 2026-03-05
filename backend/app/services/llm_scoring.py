"""LLM scoring service for transcript quality evaluation."""
import json
import logging

from app.config import settings

logger = logging.getLogger(__name__)

client = None

def _get_client():
    global client
    if client is None:
        from openai import OpenAI
        client = OpenAI(api_key=settings.OPENAI_API_KEY)
    return client

def score_quality(transcript: str) -> str:
    prompt = f"""You are a quality evaluator for customer support transcripts.
Evaluate the following transcript and return a JSON response with:
- empathy: 0-10 score for empathy shown
- compliance: 0-10 score for policy compliance
- resolution: 0-10 score for issue resolution
- violations: list of any policy violations found
- suggestions: list of improvement suggestions

Transcript:
{transcript}

Respond with valid JSON only, no other text."""

    try:
        openai_client = _get_client()
        response = openai_client.chat.completions.create(
            model="gpt-4.1",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3
        )
        result = response.choices[0].message.content
        logger.info(f"Scoring completed for transcript: {len(transcript)} chars")
        return result
    except Exception as e:
        logger.error(f"Error scoring transcript: {str(e)}")
        return json.dumps({
            "empathy": 0.0,
            "compliance": 0.0,
            "resolution": 0.0,
            "violations": ["Scoring service unavailable"],
            "suggestions": ["Please try again later"]
        })
