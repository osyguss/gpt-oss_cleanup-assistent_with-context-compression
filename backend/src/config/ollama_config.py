from langchain_ollama import ChatOllama
from .settings import BaseConfigModel


class OllamaConfig:
    @staticmethod
    def configure_ollama(baseconfig : BaseConfigModel):
        """Konfiguriert die Ollama API"""  
        try:
            llm = ChatOllama(
                model=baseconfig.model_name,
                temperature=baseconfig.temperature,
                base_url=baseconfig.base_url
            )
            print(f"✅ Ollama LLM erfolgreich konfiguriert (Modell: {baseconfig.model_name})")
        except Exception as e:
            print(f"❌ Fehler bei der Ollama-Konfiguration: {e}")
        return llm or None