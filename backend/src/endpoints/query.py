from fastapi import FastAPI

from agents.cleanup_assistant_agent import CleanupAssistantAgent
from agents.cleanup_assistant_llm import CleanupAssistantLLM
from config.settings import BaseConfigModel
from config.tools_config import get_tools
from schemas.api_models import QueryRequest, QueryResponse
from pydantic import BaseModel


from fastapi import APIRouter
router = APIRouter()

gpt_oss_config = BaseConfigModel()
agent = CleanupAssistantAgent(gpt_oss_config, get_tools())
llm = CleanupAssistantLLM(gpt_oss_config, configtype="ollama")

class queryBody(BaseModel):
	query: str


@router.post("/queryAgent", tags=["Agent"], summary="Query Cleanup assistant")
async def queryAgent(body: QueryRequest):
	"""Send query to cleanup assistant"""
	import time
	from schemas.api_models import ToolCall, UsageMetadata
	
	start_time = time.time()
	
	try:
		# Convert chat history to expected format
		chat_history_dict = [
			{"role": msg.role, "content": msg.content} 
			for msg in body.chat_history
		]
		
		result, usage_data = agent.query_with_history(body.question, chat_history_dict)
		
		end_time = time.time()
		duration = round(end_time - start_time, 2)
		
		# Convert usage_data to structured format matching langchain_agent
		tool_calls_data = []
		for tool_call in usage_data.get("tool_calls", []):
			tool_calls_data.append(ToolCall(
				name=tool_call.get("name", ""),
				parameters=tool_call.get("parameters", {}),
				result=tool_call.get("result"),
				error=tool_call.get("error")
			))
		
		usage_metadata = UsageMetadata(
			input_tokens=usage_data.get("input_tokens", 0),
			output_tokens=usage_data.get("output_tokens", 0),
			total_tokens=usage_data.get("total_tokens", 0),
			iterations_count=usage_data.get("iterations_count", 0),
			ttft=usage_data.get("ttft"),
			tool_calls=tool_calls_data
		)
		
		return QueryResponse(
			answer=result,
			usage_metadata=usage_metadata,
			allowed_tools=agent.get_tool_names() if hasattr(agent, 'get_tool_names') else []
		)
		
	except Exception as e:
		end_time = time.time()
		duration = round(end_time - start_time, 2)
		
		# Return error response with empty metadata
		usage_metadata = UsageMetadata(
			input_tokens=0,
			output_tokens=0,
			total_tokens=0,
			iterations_count=0,
			ttft=None,
			tool_calls=[]
		)
		
		return QueryResponse(
			answer=f"❌ Fehler bei der Anfrage: {str(e)}",
			usage_metadata=usage_metadata,
			allowed_tools=[]
		)



@router.post("/queryLlm", tags=["LLM"], summary="Query llm")
async def queryLlm(body: queryBody):
	"""Send query to gpt-oss llm"""
	return llm.query(body.query)
