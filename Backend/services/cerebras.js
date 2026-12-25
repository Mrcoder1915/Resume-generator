const { SYSTEM, AiError, parseReply } = require("./shared");

const ERRORS = {
    401: [503, "Cerebras rejected the API key. Check CEREBRAS_API_KEY in Backend/.env."],
    402: [503, "Your Cerebras account has no credits or payment method."],
    403: [503, "Your Cerebras key is not allowed to use this model."],
    404: [503, "Cerebras does not know that model. Check CEREBRAS_MODEL in Backend/.env."],
    413: [422, "That text is too long to process in one go. Shorten it and retry."],
    429: [429, "Cerebras rate limit reached. Wait a minute and retry."],
};

async function ask(prompt, schema) {
    const base = process.env.CEREBRAS_BASE_URL || "https://api.cerebras.ai";
    const response = await fetch(`${base}/v1/chat/completions`, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${process.env.CEREBRAS_API_KEY}` },
        body: JSON.stringify({
            model: process.env.CEREBRAS_MODEL || "qwen-3.8-27b",
            messages: [{ role: "system", content: SYSTEM }, { role: "user", content: prompt }],
            response_format: { type: "json_schema", json_schema: { name: "result", strict: true, schema } },
            reasoning_effort: "low",
            // Counted against the rate limit up front, so kept modest.
            max_completion_tokens: 8000,
        }),
        signal: AbortSignal.timeout(90_000),
    });

    if (!response.ok) {
        console.log("Cerebras error: ", response.status, (await response.text()).slice(0, 500));
        const [status, message] = ERRORS[response.status] || [502, "The AI request failed. Check the server log."];
        throw new AiError(status, message);
    }

    const choice = (await response.json()).choices?.[0];
    if (choice?.finish_reason === "length") throw new AiError(422, "That text is too long to process in one go. Shorten it and retry.");
    if (choice?.finish_reason !== "stop") throw new AiError(502, "The AI returned an incomplete answer. Please retry.");

    return parseReply(choice.message.content);
}

module.exports = { ask };
