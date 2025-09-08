# ...hier können Standard-Prompts als Strings oder Funktionen abgelegt werden...
DEFAULT_SORT_IN_PROMPT = """
Du bist ein Aufräumassistent. Merke Dir dass ich {object} in {place} ab
"""
DEFAULT_FIND_PROMPT = """
Du bist ein Aufräumassistent. Wo habe ich aktuell meinen {object}.
"""
DEFAULT_DATA_TREATMENT_PROMPT = """
Komprimiere den oberen Text. Lasse unnötige Füllwörter und Token weg. Fokussiere dich auf die Fakten und komprimiere den Inhalt auf das Wesentliche. Wandle den Text in ein Token sparendes Format um, das aber für LLMs weiterhin verständlich bleibt. Nimm keine Rücksicht auf Semantik, Grammatik und Rechtschreibung.
"""
