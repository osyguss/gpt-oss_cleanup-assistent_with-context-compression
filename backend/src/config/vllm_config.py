from langchain_openai import ChatOpenAI
from .settings import BaseConfigModel


class VLLMConfig():
    @staticmethod
    def configure_vllm(gpt_oss_config: BaseConfigModel):
        """Konfiguriert die VLLM API"""
        try:
            llm = ChatOpenAI(
                model=gpt_oss_config.model_name,
                temperature=gpt_oss_config.temperature,
                base_url=gpt_oss_config.base_url,
                api_key=gpt_oss_config.api_key,
                output_version='responses/v1',
                verbose=True,
                disable_streaming=True,
            )
            print(f"✅ VLLM LLM erfolgreich konfiguriert (Modell: {gpt_oss_config.model_name})")
            return llm
        except Exception as e:
            print(f"❌ Fehler bei der VLLM-Konfiguration: {e}")
            return None