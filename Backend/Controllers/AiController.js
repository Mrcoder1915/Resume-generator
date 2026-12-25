const { ask, Anthropic } = require("../services/ai");
const { AiError, str, list, obj } = require("../services/shared");

const MAX_CHARS = 20000;

const field = (value, name, required = true) => {
    const text = typeof value === "string" ? value.trim() : "";
    if (required && !text) throw new AiError(400, `Add ${name} first.`);
    if (text.length > MAX_CHARS) throw new AiError(400, `The ${name} is too long (max ${MAX_CHARS} characters).`);
    return text;
};

const handle = (fn) => async (req, res) => {
    try {
        res.json(await fn(req.body || {}));
    } catch (error) {
        if (error instanceof AiError) return res.status(error.status).json({ message: error.message });
        console.log("AI error: ", error.message);
        const noCredentials = error instanceof Anthropic.AuthenticationError || /authentication method/i.test(error.message);
        if (noCredentials) {
            return res.status(503).json({ message: "AI is not set up. Add CEREBRAS_API_KEY or ANTHROPIC_API_KEY to Backend/.env, then restart the server." });
        }
        if (error instanceof Anthropic.RateLimitError) return res.status(429).json({ message: "AI rate limit reached. Wait a minute and retry." });
        res.status(502).json({ message: "The AI request failed. Check the server log." });
    }
};

const summary = handle(async (body) => {
    const resume = field(body.resume, "some experience or skills");
    const target = field(body.target, "target role", false);
    return ask(
        `Write three alternative professional summaries (2-3 sentences, under 60 words each, no first-person pronouns) based only on this resume.
<target_role>${target}</target_role>
<resume>${resume}</resume>`,
        obj({ options: list(str) }),
    );
});

// Small models sometimes bracket a figure the person did give, e.g. [40%].
const unbracket = (line, source) => line.replace(/\[([^\]]*\d[^\]]*)\]/g, (match, inner) => (source.includes(inner) ? inner : match));

const bullets = handle(async (body) => {
    const text = field(body.bullets, "a few notes about what you did");
    const role = field(body.role, "job title", false);
    const result = await ask(
        `Rewrite these notes as resume bullet points: one achievement each, starting with a strong action verb, under 28 words. Keep every fact; do not add new ones.
<job_title>${role}</job_title>
<notes>${text}</notes>`,
        obj({ bullets: list(str) }),
    );
    return { bullets: result.bullets.map((line) => unbracket(line, text)) };
});

const match = handle(async (body) => {
    const job = field(body.jobDescription, "a job description");
    const resume = field(body.resume, "resume content");
    return ask(
        `Compare the resume with the job description.
keywords: the 10-25 skills, tools, qualifications and phrases an ATS or recruiter would screen for, spelled as the job description spells them. aliases: other spellings that mean exactly the same thing (e.g. "JS" for "JavaScript"), or an empty list.
tips: up to 5 specific edits that would make this resume fit the job better, without claiming experience it does not show.
<job_description>${job}</job_description>
<resume>${resume}</resume>`,
        obj({
            jobTitle: str,
            keywords: list(obj({ term: str, aliases: list(str), importance: { type: "string", enum: ["required", "preferred"] } })),
            tips: list(str),
        }),
    );
});

const importResume = handle(async (body) => {
    const text = field(body.text, "your resume text");
    return ask(
        `Split this resume into the given fields. Copy wording as written; use an empty string or empty list for anything missing. Put each bullet on its own line inside "bullets".
<resume>${text}</resume>`,
        obj({
            personal: obj({ fullName: str, headline: str, email: str, phone: str, location: str, website: str, linkedin: str }),
            summary: str,
            experience: list(obj({ role: str, company: str, location: str, start: str, end: str, bullets: str })),
            education: list(obj({ school: str, degree: str, location: str, start: str, end: str, details: str })),
            projects: list(obj({ name: str, link: str, bullets: str })),
            skills: list(obj({ category: str, items: str })),
            certifications: str,
        }),
    );
});

module.exports = { summary, bullets, match, importResume };
