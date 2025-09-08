import sys, os
from pathlib import Path

SRC_DIR = Path(__file__).resolve().parents[1]# .../gpt-oss/src
print(SRC_DIR)
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from agents.cleanup_assistant_agent import CleanupAssistantAgent
from config.settings import BaseConfigModel
from tools import SaveDataTool, SearchObjectTool, TreatmentDataTool


def main():
    gpt_oss_config = BaseConfigModel()
    tools = [SaveDataTool(), SearchObjectTool(), TreatmentDataTool()]
    agent = CleanupAssistantAgent(gpt_oss_config, tools)
    response = agent.query("Ich habe meinen Schlüssel in die Schale gelegt.")

    print(response)

if __name__ == "__main__":
    main()
