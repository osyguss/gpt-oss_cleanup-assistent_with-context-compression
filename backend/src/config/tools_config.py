

from tools import SaveDataTool, SearchObjectTool, TreatmentDataTool

def get_tools():
	"""Get all available tools"""
	tools = [
		SaveDataTool(),
		SearchObjectTool(),
		TreatmentDataTool()
	]

	return tools


def get_tools_description():
	try:
		tools = get_tools()
		tool_descriptions = []

		for tool in tools:
			# Extract tool information safely
			name = getattr(tool, 'name', tool.__class__.__name__)
			description = getattr(tool, 'description', 'No description available')
			args_schema = getattr(tool, 'args_schema', None)

			# Convert args_schema to dict if it exists
			parameters = {}
			if args_schema and hasattr(args_schema, 'schema'):
				try:
					parameters = args_schema.schema()
				except Exception:
					parameters = {}

			tool_descriptions.append({
				"name": name,
				"description": description,
				"parameters": parameters
			})

		return tool_descriptions

	except Exception as e:
		print(f"Error getting tool descriptions: {e}")
		return []
