export async function getDeepSeekStream({ messages, model = "deepseek-v4-flash", temperature = 0.7 }) {
  // Use bracket notation to prevent Turbopack from statically replacing the env var
  const apiKey = process.env['DEEPSEEK_API_KEY'];
  if (!apiKey) {
    throw new Error("Missing DEEPSEEK_API_KEY in environment variables");
  }

  const body = {
    model: model,
    messages: messages,
    temperature: temperature,
    stream: true,
  };

  // Enable thinking/reasoning for v4 models
  if (model === "deepseek-v4-pro") {
    body.thinking = { type: "enabled" };
    body.reasoning_effort = "high";
  } else if (model === "deepseek-v4-flash") {
    body.thinking = { type: "enabled" };
    body.reasoning_effort = "low";
  }

  console.log('[deepseek] Sending request to DeepSeek API, model:', model);

  const response = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('[deepseek] API error:', response.status, errorText);
    throw new Error(`DeepSeek API error: ${response.status} - ${errorText}`);
  }

  return response.body; // ReadableStream
}
