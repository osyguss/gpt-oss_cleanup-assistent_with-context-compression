from fastapi import APIRouter
from config.tools_config import get_tools_description
from schemas.api_models import WelcomeResponse, ToolInfo


router = APIRouter()


@router.get("/welcome", response_model=WelcomeResponse)
async def welcome():
	"""Welcome endpoint"""
	try:
		tool_descriptions = get_tools_description()

		# Convert to ToolInfo objects
		tools_info = []
		for tool_desc in tool_descriptions:
			tools_info.append(ToolInfo(
				name=tool_desc["name"],
				description=tool_desc["description"],
				parameters=tool_desc.get("parameters", {})
			))


		return WelcomeResponse(
			welcome_message="Willkommen beim gpt-oss Aufräumassistent!",
			agent_description="""
				Ich bin ein KI Aufräumassitent, der dir hilft Dinge leichter wieder zu finden.

				Sag mir einfach wo deine Dinge hinlegst und ich helfe dir später, wenn du sie nicht mehr findest.

				Funktionen:
				- Ablageorte von Gegenständen speichern
				- Gegenstände finden
			""".strip(),
			available_tools=tools_info
		)


	except Exception as e:
		# Fallback response if tool descriptions fail
		return WelcomeResponse(
			welcome_message="Willkommen beim gpt-oss Aufräumassistent!",
			agent_description="""
				Ich bin ein KI Aufräumassitent, der dir hilft Dinge leichter wieder zu finden.
				Leider konnte ich die verfügbaren Tools nicht laden. Bitte kontaktieren Sie den Administrator.
			""".strip(),
			available_tools=[]
		)
