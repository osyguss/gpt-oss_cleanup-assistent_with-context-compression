from langchain_core.tools import BaseTool
from pydantic import BaseModel, Field
from typing import Type
from agents.cleanup_assistant_llm import CleanupAssistantLLM
from schemas.promts import DEFAULT_DATA_TREATMENT_PROMPT
from config.settings import BaseConfigModel

class TreatmentDataInputs(BaseModel):
    text: str = Field(description="Daten zum Aufbereiten")

class TreatmentDataTool(BaseTool):
    """Tool zum aufbereiten der Daten"""
    name: str = "treatment_data_tool"
    description: str = (
        "Nimmt Daten entgegen und komprimiert sie um den Kontext zu verbessern."
    )
    args_schema: Type[BaseModel] = TreatmentDataInputs

    def _run(self, text) -> str:
        """Gibt den aufbereiteten Text zurück"""
        gpt_oss_config = BaseConfigModel()
        llm = CleanupAssistantLLM(gpt_oss_config, configtype="ollama")

        treatment_prompt = text + "\n" + DEFAULT_DATA_TREATMENT_PROMPT
        treated_text = llm.query(treatment_prompt)

        return treated_text.content

