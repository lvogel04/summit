'''sampler'''

from summit.types import Prompt, Completion, SamplingConfig, ModelConfig
from vllm import LLM, SamplingParams
import re

def build_messages(system_prompt, prompt):
    return [{
        "role": "system",
        "content": system_prompt
    },
    {
        "role": "user",
        "content": prompt
    }]

def extract_code(text: str):
    pattern = r"```(?:javascript|js)?\s*\n?(.*?)\s*```"
    match = re.search(pattern, text, flags=re.DOTALL | re.IGNORECASE)

    if match:
        return match.group(1).strip()

    return None

class Sampler:
    def __init__(self, cfg: ModelConfig):
        self.llm = LLM(model = cfg.name, revision = cfg.revision, dtype = cfg.dtype, max_model_len=cfg.max_model_len)
        

    def generate(self, prompts: list[Prompt], samplingConfig: SamplingConfig, system_prompt: str) -> list[Completion]:
        '''generate samples given prompts'''
        params = SamplingParams(n = samplingConfig.n, temperature = samplingConfig.temperature, top_p = samplingConfig.top_p, max_tokens = samplingConfig.max_tokens, seed = samplingConfig.seed)
        completions = []
        conversations = [build_messages(system_prompt, prompt.task) for prompt in prompts]
        outputs = self.llm.chat(conversations, params)
        for prompt, out in zip(prompts, outputs):
            for i, content in enumerate(out.outputs):    
                code = extract_code(content.text)
                completion = Completion(prompt_id = prompt.id, sample_index=i, raw_text=content.text, extracted_code = code, finish_reason = content.finish_reason, n_tokens = len(content.token_ids))
                completions.append(completion)

        return completions

