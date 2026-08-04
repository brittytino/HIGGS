from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # App
    DEBUG: bool = False
    CORS_ORIGIN: str = "http://localhost:3000"

    # Neo4j
    NEO4J_URI: str = "bolt://localhost:7687"
    NEO4J_USER: str = "neo4j"
    NEO4J_PASSWORD: str = "higgs_neo4j_password"
    NEO4J_DATABASE: str = "neo4j"

    # Cloudinary (for fetching uploaded files during extraction)
    CLOUDINARY_CLOUD_NAME: str = ""
    CLOUDINARY_API_KEY: str = ""
    CLOUDINARY_API_SECRET: str = ""

    # Google Gemini API for Layer 3 narration & recommendations
    GEMINI_API_KEY: str = ""
    GOOGLE_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-1.5-flash"
    ANTHROPIC_API_KEY: str = ""


    # STUB_ML flag kept for backward compat but no longer drives model loading
    STUB_ML: bool = False


settings = Settings()
