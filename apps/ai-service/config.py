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

    # Cloudinary (for fetching uploaded files)
    CLOUDINARY_CLOUD_NAME: str = ""
    CLOUDINARY_API_KEY: str = ""
    CLOUDINARY_API_SECRET: str = ""

    # Phase 1: stub mode (no real ML models loaded)
    STUB_ML: bool = True


settings = Settings()
