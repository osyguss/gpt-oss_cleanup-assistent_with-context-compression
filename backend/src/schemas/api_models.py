"""
Pydantic models for FastAPI server
"""

from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class ChatMessage(BaseModel):
    role: str = Field(..., description="Role of the message sender", pattern="^(user|assistant)$")
    content: str = Field(..., description="Content of the message")

class QueryRequest(BaseModel):
    question: str = Field(..., description="The question to ask the agent")
    chat_history: List[ChatMessage] = Field(default=[], description="Previous conversation history")
    allowed_tools: Optional[List[str]] = Field(default=None, description="Optional list of tool names to restrict agent to. If None, all tools are available.")

class ToolCall(BaseModel):
    name: str = Field(..., description="Name of the tool that was called")
    parameters: Dict[str, Any] = Field(default={}, description="Parameters passed to the tool")
    result: Optional[str] = Field(None, description="Result returned by the tool")
    error: Optional[str] = Field(None, description="Error message if tool call failed")

class UsageMetadata(BaseModel):
    input_tokens: int = Field(default=0, description="Number of input tokens")
    output_tokens: int = Field(default=0, description="Number of output tokens")
    total_tokens: int = Field(default=0, description="Total number of tokens")
    iterations_count: int = Field(default=0, description="Number of agent iterations")
    ttft: Optional[float] = Field(None, description="Time to first token in seconds")
    tool_calls: List[ToolCall] = Field(default=[], description="List of tool calls with results")

class QueryResponse(BaseModel):
    answer: str = Field(..., description="Agent's response to the question")
    usage_metadata: UsageMetadata = Field(default_factory=UsageMetadata, description="Token usage and performance metadata")
    allowed_tools: List[str] = Field(default=[], description="List of tool names that were available for this request")

class ToolInfo(BaseModel):
    name: str = Field(..., description="Tool name")
    description: str = Field(..., description="Tool description")
    parameters: Dict[str, Any] = Field(default={}, description="Tool parameters schema")

class WelcomeResponse(BaseModel):
    welcome_message: str = Field(..., description="Welcome message in German")
    agent_description: str = Field(..., description="Description of the agent capabilities")
    available_tools: List[ToolInfo] = Field(..., description="List of available tools")
