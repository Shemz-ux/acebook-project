const User = require("../models/user");

async function searchUsers(req, res) {
  let searchText = "";

  if (req.query.q) {
    searchText = req.query.q;
  } else if (req.query.query) {
    searchText = req.query.query;
  }

  searchText = searchText.trim();

  if (searchText === "") {
    return res.status(200).json({ users: [] });
  }

  try {
    const textRegex = new RegExp(searchText, "i");
    const words = searchText.split(" ");
    const conditions = [];

    conditions.push({ username: textRegex });
    conditions.push({ first_name: textRegex });
    conditions.push({ last_name: textRegex });

    if (words.length >= 2) {
      const first = new RegExp(words[0], "i");
      const last = new RegExp(words[1], "i");

      conditions.push({
        $and: [
          { first_name: first },
          { last_name: last }
        ]
      });
    }

    const users = await User.find({ $or: conditions }).select(
      "username first_name last_name profile_picture"
    );

    res.status(200).json({ users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { searchUsers };