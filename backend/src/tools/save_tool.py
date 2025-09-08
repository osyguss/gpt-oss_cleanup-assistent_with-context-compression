from langchain_core.tools import BaseTool
from utils import upsert_chunk
from typing import List
from pydantic import BaseModel, Field
from typing import Type

class SaveDataToolCallArguments(BaseModel):
    texts: List[str] = Field(..., description="An array of strings of context information to save to the vector space.")

class SaveDataTool(BaseTool):
    name: str = "save_data_tool"
    description: str = "Takes an array of strings of context information and saves it to a vector space."

    args_schema: Type[BaseModel] = SaveDataToolCallArguments

    def _run(self, texts: List[str]) -> str:
        """Legt Daten in der VektorDB ab"""
        return upsert_chunk(texts=texts)

    def _arun(self, text: List[str]) -> str:
        """Legt Daten in der VektorDB ab"""
        return self._run([text])
