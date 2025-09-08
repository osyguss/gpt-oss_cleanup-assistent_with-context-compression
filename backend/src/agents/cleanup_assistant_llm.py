from langchain_ollama import ChatOllama
from config.settings import BaseConfigModel
import sys
from pathlib import Path

SRC_DIR = Path(__file__).resolve().parents[1]  # .../gpt-oss/src
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from config import VLLMConfig, OllamaConfig

class CleanupAssistantLLM:
    """Klasse für reine LLM-Textanfragen (ohne Agent/Tools)"""

    def __init__(self, gpt_oss_config: BaseConfigModel, configtype: str = "vllm"):
        self.config = gpt_oss_config
        self.llm = None
        self._setup(configtype)

    def _setup(self, configtype: str = "vllm"):
        """Initialisiert das LLM"""
        try:
            if configtype == "vllm":
                self.llm = VLLMConfig.configure_vllm(self.config)
            elif configtype == "ollama":
                self.llm = OllamaConfig.configure_ollama(self.config)
        except Exception as e:
            print(f"❌ Fehler bei der LLM-Konfiguration ({configtype}): {e}")
            print("⚠️  Fallback auf Ollama.")
            self.llm = OllamaConfig.configure_ollama(self.config)

    def query(self, prompt: str) -> str:
        """Stellt eine reine Textanfrage an das LLM"""
        if not self.llm:
            print("❌ LLM nicht verfügbar")
            return "❌ LLM nicht verfügbar"
        try:
            response = self.llm.invoke(prompt)
            print(f"✅ Antwort erhalten: {response}")
            return response
        except Exception as e:
            print(f"❌ Fehler bei der Anfrage: {e}")
            return "❌ Fehler bei der Anfrage"

    # def count_tokens(self, string: str):
    #     return get_num_tokens(string, self.llm)

    def get_context_length(self):
        return self.llm.context_length
