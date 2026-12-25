const Anthropic = require("@anthropic-ai/sdk");
const { SYSTEM, AiError, parseReply } = require("./shared");

// Picks up ANTHROPIC_API_KEY (Backend/.env) or an `ant auth login` profile.
const client = new Anthropic();

async function ask(prompt, schema) {
    const response = await client.beta.messages.create({
        model: "claude-opus-5-6",
        max_tokens: 16000,
        system: SYSTEM,
        messages: [{ role: "user", content: prompt }],
        output_config: { effort: "low", format: { type: "json_schema", schema } },
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
    });

    if (response.stop_reason === "refusal") throw new AiError(422, "The AI declined this request. Try rewording your text.");
    if (response.stop_reason === "max_tokens") throw new AiError(422, "That text is too long to process in one go. Shorten it and retry.");
    if (response.stop_reason !== "end_turn") throw new AiError(502, "The AI returned an incomplete answer. Please retry.");

    return parseReply(response.content.filter((b) => b.type === "text").map((b) => b.text).join(""));
}

module.exports = { ask, Anthropic };
