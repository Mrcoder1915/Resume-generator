const claude = require("./claude");
const cerebras = require("./cerebras");
const ollama = require("./ollama");

// AI_PROVIDER wins; otherwise a Cerebras key selects Cerebras.
const provider = () => process.env.AI_PROVIDER || (process.env.CEREBRAS_API_KEY ? "cerebras" : "anthropic");

const services = { anthropic: claude, cerebras, ollama };

const ask = (prompt, schema) => (services[provider()] || claude).ask(prompt, schema);

module.exports = { ask, provider, Anthropic: claude.Anthropic };
