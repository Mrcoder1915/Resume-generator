const { SYSTEM, AiError, parseReply } = require("./shared");

// Ollama's default context (4k on small GPUs) silently cuts long input, so set it and cap the text.
const CONTEXT = 8192;
const MAX_PROMPT_CHARS = 16000;

async function ask(prompt, schema) {
    if (prompt.length > MAX_PROMPT_CHARS) throw new AiError(422, "That text is too long for the local model. Shorten it and retry.");

    const base = process.env.OLLAMA_HOST_URL || "http://localhost:11434";
    const model = process.env.OLLAMA_MODEL || "qwen3.5:4b";
    let response;
    try {
        response = await fetch(`${base}/api/chat`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
                model,
                messages: [
                    { role: "system", content: SYSTEM },
                    { role: "user", content: `${prompt}\n\nReply with JSON matching this schema:\n${JSON.stringify(schema)}` },
                ],
                format: schema,
                think: false,
                stream: false,
                keep_alive: "15m", // reloading the model is the slow part
                options: { num_ctx: CONTEXT, temperature: 0.3, num_predict: 4000 },
            }),
            signal: AbortSignal.timeout(290_000),
        });
    } catch (error) {
        if (error.name === "TimeoutError") throw new AiError(504, "The local model took too long. Try shorter text.");
        throw new AiError(503, "Ollama is not running. Start the Ollama app and retry.");
    }

    if (!response.ok) {
        console.log("Ollama error: ", response.status, (await response.text()).slice(0, 500));
        if (response.status === 404) throw new AiError(503, `The model is not downloaded. Run \`ollama pull ${model}\`.`);
        throw new AiError(502, "The local AI request failed. Check the server log.");
    }

    const data = await response.json();
    if (data.done_reason === "length") throw new AiError(422, "That text is too long for the local model. Shorten it and retry.");

    const result = parseReply(data.message?.content);
    // Small local models do not always respect the schema.
    if (!matches(result, schema)) throw new AiError(502, "The local model returned an unusable answer. Please retry.");
    return result;
}

const matches = (value, schema) => {
    if (schema.type === "string") return typeof value === "string" && (!schema.enum || schema.enum.includes(value));
    if (schema.type === "array") return Array.isArray(value) && value.every((v) => matches(v, schema.items));
    return Boolean(value) && typeof value === "object" && schema.required.every((key) => matches(value[key], schema.properties[key]));
};

module.exports = { ask };
