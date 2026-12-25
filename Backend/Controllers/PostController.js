const connection = require("../config/connection");

const allUser = async (req, res) => {
    // Never send password hashes out.
    const users = await connection("SELECT user_Id, Email, user_name, Role FROM userdb");
    res.json({ Allusers: users });
};

module.exports = { allUser };
