from abc import ABC, abstractmethod

class AgentBase(ABC):
    def __init__(self, settings):
        self.settings = settings

    @abstractmethod
    def run(self, *args, **kwargs):
        pass
