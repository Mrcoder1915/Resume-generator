const connection = require("../config/connection");

const MAX_RESUMES = 100;
const validId = (id) => /^[a-z0-9-]{1,40}$/i.test(id);

const list = async (req, res) => {
    const rows = await connection("SELECT id, data, updated_at, deleted FROM resumes WHERE user_id = ?", [req.user.id]);
    res.json({
        resumes: rows.filter((r) => !r.deleted).map((r) => JSON.parse(r.data)),
        deleted: rows.filter((r) => r.deleted).map((r) => ({ id: r.id, deletedAt: Number(r.updated_at) })),
    });
};

const save = async (req, res) => {
    const { id } = req.params;
    const resume = req.body;
    if (!validId(id) || resume?.id !== id || typeof resume.personal !== "object" || !Number.isSafeInteger(resume.updatedAt)) {
        return res.status(400).json({ message: "That is not a valid resume." });
    }

    const [{ total }] = await connection("SELECT COUNT(*) AS total FROM resumes WHERE user_id = ? AND deleted = 0 AND id <> ?", [req.user.id, id]);
    if (total >= MAX_RESUMES) return res.status(400).json({ message: `You can keep up to ${MAX_RESUMES} resumes.` });

    // An older copy (from another device) never overwrites a newer one. updated_at must be assigned last.
    await connection(
        `INSERT INTO resumes (user_id, id, data, updated_at) VALUES (?,?,?,?)
         ON DUPLICATE KEY UPDATE
           data = IF(VALUES(updated_at) >= updated_at, VALUES(data), data),
           deleted = IF(VALUES(updated_at) >= updated_at, 0, deleted),
           updated_at = GREATEST(VALUES(updated_at), updated_at)`,
        [req.user.id, id, JSON.stringify(resume), resume.updatedAt],
    );
    res.json({ message: "Saved" });
};

// Keeps an empty marker so other devices learn about the deletion instead of uploading it again.
const remove = async (req, res) => {
    if (!validId(req.params.id)) return res.status(400).json({ message: "That is not a valid resume." });
    const now = Date.now();
    await connection(
        `INSERT INTO resumes (user_id, id, data, updated_at, deleted) VALUES (?,?,'',?,1)
         ON DUPLICATE KEY UPDATE data = '', deleted = 1, updated_at = VALUES(updated_at)`,
        [req.user.id, req.params.id, now],
    );
    res.json({ message: "Deleted" });
};

module.exports = { list, save, remove };
