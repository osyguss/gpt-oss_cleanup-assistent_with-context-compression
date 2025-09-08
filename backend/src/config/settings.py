from pydantic_settings import BaseSettings, SettingsConfigDict
from dotenv import load_dotenv
import os
from pathlib import Path

# Load environment variables from .env file
load_dotenv(override=True)


class BaseConfigModel(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=os.path.join(os.path.dirname(__file__), "../../.env"),
        env_file_encoding="utf-8",
        case_sensitive=False
    )

    base_url: str
    model_name: str
    temperature: float
    max_iterations: int
    api_key: str
    no_proxy: str


class CleanupAgentSettings(BaseSettings):
    # Beispiel-Konfigurationswerte
    model_config = SettingsConfigDict(env_file="../.env", env_file_encoding="utf-8")

    agent_name: str = "Aufräumassistent"
    log_level: str = "INFO"
    base_config: BaseConfigModel

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.base_config = BaseConfigModel()
