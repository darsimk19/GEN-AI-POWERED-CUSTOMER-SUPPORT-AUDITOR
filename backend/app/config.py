"""Application configuration."""
import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
    DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./auditor.db")
    PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
    JWT_SECRET = os.getenv("JWT_SECRET", "supersecret")
    JWT_ALGO = "HS256"
    JWT_EXPIRATION_HOURS = int(os.getenv("JWT_EXPIRATION_HOURS", 24))
    BCRYPT_ROUNDS = int(os.getenv("BCRYPT_ROUNDS", 12))
    TEMP_DIR = os.getenv("TEMP_DIR", "./temp")
    MAX_FILE_SIZE = int(os.getenv("MAX_FILE_SIZE", 10485760))


settings = Settings()
