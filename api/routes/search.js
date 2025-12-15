const express = require("express");
const router = express.Router();

const SearchController = require("../controllers/search");

router.get("/", SearchController.searchUsers);

module.exports = router;
