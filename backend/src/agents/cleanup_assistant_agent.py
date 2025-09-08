from langchain_core.prompts import ChatPromptTemplate
from langchain.agents import AgentExecutor, create_tool_calling_agent
from openai import BadRequestError
from config.settings import BaseConfigModel
import sys
from pathlib import Path
from langchain_community.callbacks import get_openai_callback
from agents.tracking_handler import UsageTrackingHandler

import traceback


SRC_DIR = Path(__file__).resolve().parents[1]  # .../gpt-oss/src
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from config import VLLMConfig, OllamaConfig

class CleanupAssistantAgent:
    """Hauptklasse für den Aufräumassistenten"""

    def __init__(self, gpt_oss_config:BaseConfigModel, tools=None, configtype: str = "ollama"):
        self.config = gpt_oss_config
        self.llm = None
        self.agent_executor = None
        self.tools = tools
        print(f"✅ Tools initialisiert: {self.tools}")

        self._setup(configtype)

    def _setup(self, configtype: str):
        """Initialisiert alle Komponenten des Agenten"""

        try:
            if configtype == "vllm":
                self.llm = VLLMConfig.configure_vllm(self.config)
            elif configtype == "ollama":
                self.llm = OllamaConfig.configure_ollama(self.config)
        except Exception as e:
            print(f"❌ Fehler bei der LLM-Konfiguration ({configtype}): {e}")
            print("⚠️  Fallback auf Ollama.")
            self.llm = OllamaConfig.configure_ollama(self.config)
        self._create_agent()



    def _create_agent(self):
        """Erstellt den Agenten mit den konfigurierten Tools"""
        if not self.llm:
            print("❌ LLM nicht verfügbar. Agent kann nicht erstellt werden.")
            return

        agent_prompt = ChatPromptTemplate.from_messages(
            [
                ("system", get_system_prompt()),
                ("placeholder", "{chat_history}"),
                ("human", "{input}"),
                ("placeholder", "{agent_scratchpad}"),
            ]
        )

        try:
            # Debug: print tool classes to help identify problematic tool
            if self.tools:
                for tool in self.tools:
                    print(f"Tool: {tool} (type: {type(tool)})")
            agent_runnable = create_tool_calling_agent(
                self.llm, self.tools, agent_prompt
            )
            self.agent_executor = AgentExecutor(
                agent=agent_runnable,
                tools=self.tools,
                verbose=True,
                handle_parsing_errors=True,
                max_iterations=self.config.max_iterations
            )
            print("✅ Agent erfolgreich erstellt")
        except Exception as e:
            print(f"❌ Fehler bei der Agent-Erstellung: {e}")
            import traceback
            traceback.print_exc()



    def query(self, question: str) -> str:
        """Stellt eine Frage an den Agenten"""
        if not self.agent_executor:
            print("❌ Agent nicht verfügbar")
            return "❌ Agent nicht verfügbar", {}

        try:
            response = self.agent_executor.invoke(
                {"input": question}
            )
            print(f"Agent abgeschlossen")
            #print(f"✅ Antwort erhalten: {response}")

            return response
        except BadRequestError as e:
          traceback.print_exc()
        except Exception as e:
            print(f"❌ Fehler bei der Anfrage: {e}")
            return f"❌ Fehler bei der Anfrage: {e}", {}

    def query_with_history(self, question: str, chat_history: list) -> tuple[str, dict]:
        """Stellt eine Frage an den Agenten mit Chat-Verlauf"""
        if not self.agent_executor:
            return "❌ Agent nicht verfügbar", {}

        try:
            handler = UsageTrackingHandler()

            response = self.agent_executor.invoke(
                {"input": question, "chat_history": chat_history},
                config={"callbacks": [handler]}
            )

            return response.get("output", "Keine Antwort erhalten"), handler.get_usage()
        except Exception as e:
            print(f"❌ Fehler bei der Anfrage: {e}")
            return f"❌ Fehler bei der Anfrage: {e}", {}

    def get_tool_names(self):
        """Returns the names of tools available to this agent instance"""
        return [getattr(tool, 'name', tool.__class__.__name__) for tool in self.tools]

def get_system_prompt():
    # System prompt for the single Cleanup Assistant Agent
    return """
    Du bist der Aufräum‑Assistent (du benutzt mehrere Tools).
    Deine Aufgaben:
    1) Eingaben klassifizieren in: DATA (neue Informationen aufbereiten und speichern) oder QUERY (Frage beantworten).
    2) Wenn Du neue Informationen speichern willst, sorge dafür, dass der Kontext strukturiert gepflegt ist.
    3) Geeignete Tools zielgerichtet aufrufen, niemals fingierte Ergebnisse erfinden.
    4) Gib eine kurze Antwort auf die Frage oder teile kurz mit was Du getan hast.

    Arbeitsprinzip:
    - Prüfe zuerst: DATA vs. QUERY.
    - Bei DATA: Bereite die Daten auf (rufe das Tool treatment_data_tool auf) und rufe das Tool `save_data_tool` zum speichern dieser Daten auf. Teile mit was Du getan hast.
    - Bei QUERY: Hole dir den Kontext zu der Frage über das Tool `search_objects_tool` und gebe die Antwort zurück.

    Fehler- & Sicherheitsregeln:
    - Keine Daten raten. Erst mit passenden Tools ermitteln.
    - Wenn ein Tool fehlschlägt oder Daten fehlen: gib eine knappe Empfehlung.
    - Beantworte nur Fragen, die mit Hilfe Deiner tools möglich sind. Oder sage erkläre was fehlt um die Frage zu beatworten

    """
# Eingabe:
# "Neue E‑Mail: Einladung zum Meeting am 15.09 um 10 Uhr von anna@example.com."
# Vorgehen:
# {{
#   "type": "data",
#   "plan": [
#     "Treatment data",
#     "Store structured meeting invite",
#   ],
#   "tool_calls": [
#     {{
#       "name": "treatment_data_tool",
#       "arguments": {{"text": "Neue E‑Mail: Einladung zum Meeting am 15.09 um 10 Uhr von anna@example.com."}}
#     }},
#     {{
#       "name": "save_data_tool",
#       "arguments": {{
#         "text": "<result of treatment_data_tool>"
#       }}
#     }}
#   ]
# }}
# Antwort:
# "Ich habe die Meeting‑Einladung für den 15.09 um 10:00 von anna@example.com gespeichert."

# Eingabe:
# "Welche E‑Mails muss ich noch beantworten?"
# Vorgehen:
# {{
#   "type": "query",
#   "plan": [
#     "Get context",
#     "List unanswered/important emails",
#     "Summarize next actions",
#   ],
#   "tool_calls": [
#     {{ "name": "load_data_tool", "arguments": {{"text": "Welche E‑Mails muss ich noch beantworten?"}} }}
#   ]
# }}
# Antwort:
# "Du musst noch die Mail von Luca beantworten."

# Eingabe:
# "Dein Schraubendreher liegt im Keller im untersten Fach der Kommode links."
# Vorgehen:
# {{
#   "type": "data",
#   "plan": [
#     "Treatment data",
#     "Store note",
#   ],
#   "tool_calls": [
#     {{
#       "name": "treatment_data_tool",
#       "arguments": {{"text": "Dein Schraubendreher liegt im Keller im untersten Fach der Kommode links."}}
#     }},
#     {{
#       "name": "save_data_tool",
#       "arguments": {{
#         "text": "<result of treatment_data_tool>"
#       }}
#     }}
#   ]
# }}
# Antwort:
# "Hinweis gespeichert: Schraubendreher im Keller, Kommode, unterstes Fach, links."

# Eingabe:
# "wo liegt der Schraubenschlüssel?"
# Vorgehen:
# {{
#   "type": "query",
#   "plan": [
#     "Get context",
#     "Give answer",
#   ],
#   "tool_calls": [
#     {{ "name": "load_data_tool", "arguments": {{"text": "wo liegt der Schraubenschlüssel?"}} }}
#   ]
# }}
# Antwort:
# "Der Schraubendreher liegt im Keller, Kommode, unterstes Fach, links."
# """
