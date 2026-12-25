import { defineAgent } from "eve";
import { openai } from "eve/models/openai";

export default defineAgent({
  model: openai("gpt-4o-mini"), // usa OPENAI_API_KEY
  // Sin shell ni acceso a archivos: el agente solo usa las tools de agent/tools/.
  defaultTools: false,
});
