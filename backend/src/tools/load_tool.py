from langchain_core.tools import BaseTool
from utils import query_closest_chunk
from pydantic import BaseModel, Field
from typing import Type
import json

class LoadToolCallArguments(BaseModel):
    query: str = Field(..., description="The query string to search for in the vector space.")
    k: int = Field(default=5, description="Number of closest location or information in the vector space to return.")

class SearchObjectTool(BaseTool):
    name: str = "search_objects_tool"
    description: str = "This tool queries a vector database to find possible known locations for a given query. It returns the closest matches based on the query string."

    args_schema: Type[BaseModel] = LoadToolCallArguments

    def _run(self, query: str, k: int = 4) -> str:
        """Lädt Daten aus der VektorDB basierend auf der Abfrage"""
        # Placeholder for actual loading logic
        print(f"called tool")
        tool_response = json.dumps(query_closest_chunk(query=query, k=k),
                                ensure_ascii=False, default=str)
        return tool_response

    def _arun(self, query: str) -> str:
        """Asynchronously loads data from the vector DB based on the query"""
        return self._run(query)
