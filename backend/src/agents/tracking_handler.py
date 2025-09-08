from langchain.callbacks.base import BaseCallbackHandler
import time


class UsageTrackingHandler(BaseCallbackHandler):
    def __init__(self):
        self.usage = {
            "input_tokens": 0,
            "output_tokens": 0,
            "total_tokens": 0,
            "tool_calls": [],
            "iterations_count": 0,
        }
        self.first_token_time = None
        self.current_tool_calls = {}  # Track ongoing tool calls by run_id

    def get_usage(self):
        return self.usage

    def on_llm_start(self, *args, **kwargs):

        self.start_time = time.time()
        self.usage["iterations_count"] += 1
        return super().on_llm_start(*args, **kwargs)

    def on_llm_new_token(self, token: str, **kwargs):

        if self.first_token_time is None:

            self.first_token_time = time.time()
            self.usage["ttft"] = self.first_token_time - self.start_time
        return super().on_llm_new_token(token, **kwargs)

    def on_tool_start(self, serialized, input_str, *, run_id, parent_run_id = None, tags = None, metadata = None, inputs = None, **kwargs):
        # Store tool call info with run_id for later completion
        tool_call = {
            "name": serialized["name"],
            "parameters": inputs,
            "result": None,  # Will be filled in on_tool_end
            "error": None
        }
        self.current_tool_calls[str(run_id)] = tool_call
        return super().on_tool_start(serialized, input_str, run_id=run_id, parent_run_id=parent_run_id, tags=tags, metadata=metadata, inputs=inputs, **kwargs)


    def on_tool_end(self, output, *, run_id, parent_run_id=None, **kwargs):
        # Complete the tool call with its result
        run_id_str = str(run_id)
        if run_id_str in self.current_tool_calls:
            self.current_tool_calls[run_id_str]["result"] = str(output)
            # Move completed tool call to the final list
            self.usage["tool_calls"].append(self.current_tool_calls[run_id_str])
            del self.current_tool_calls[run_id_str]
        return super().on_tool_end(output, run_id=run_id, parent_run_id=parent_run_id, **kwargs)

    def on_tool_error(self, error, *, run_id, parent_run_id=None, **kwargs):
        # Handle tool errors
        run_id_str = str(run_id)
        if run_id_str in self.current_tool_calls:
            self.current_tool_calls[run_id_str]["error"] = str(error)
            self.current_tool_calls[run_id_str]["result"] = None
            # Move failed tool call to the final list
            self.usage["tool_calls"].append(self.current_tool_calls[run_id_str])
            del self.current_tool_calls[run_id_str]
        return super().on_tool_error(error, run_id=run_id, parent_run_id=parent_run_id, **kwargs)

    def on_llm_end(self, response, **kwargs):
        try:
            # Handle different response formats
            if hasattr(response, 'generations') and response.generations:
                generation = response.generations[0][0]
                if hasattr(generation, 'message') and hasattr(generation.message, 'usage_metadata'):
                    usage_metadata = generation.message.usage_metadata
                    self.usage["input_tokens"] += usage_metadata.get("input_tokens", 0)
                    self.usage["output_tokens"] += usage_metadata.get("output_tokens", 0)
                    self.usage["total_tokens"] += usage_metadata.get("total_tokens", 0)
                elif hasattr(generation, 'generation_info') and generation.generation_info:
                    # Fallback for different LLM response formats
                    gen_info = generation.generation_info
                    if 'token_usage' in gen_info:
                        token_usage = gen_info['token_usage']
                        self.usage["input_tokens"] += token_usage.get("prompt_tokens", 0)
                        self.usage["output_tokens"] += token_usage.get("completion_tokens", 0)
                        self.usage["total_tokens"] += token_usage.get("total_tokens", 0)
        except (AttributeError, KeyError, IndexError) as e:
            # If we can't extract token usage, continue without it
            print(f"Warning: Could not extract token usage: {e}")
        return super().on_llm_end(response, **kwargs)
