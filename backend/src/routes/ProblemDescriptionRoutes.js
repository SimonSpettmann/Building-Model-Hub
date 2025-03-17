const express = require("express");

const problemDescriptionController = require("../controllers/ProblemDescriptionController");
const jwtMiddleware = require("../middleware/jwtMiddleware");

const router = express.Router();
router.use(jwtMiddleware);

router.post("/", problemDescriptionController.create);
router.get("/", problemDescriptionController.getAll);
router.get("/:id", problemDescriptionController.getById);
router.put("/:id", problemDescriptionController.update);
router.delete("/:id", problemDescriptionController.delete);

module.exports = router;
