const express = require("express");
const router = express.Router();
const taskController = require("../controller/taskController");

router.get("/", taskController.getTasks);
router.post("/", taskController.addTasks);
router.put("/:id", taskController.updateTasks);
router.delete("/:id", taskController.deleteTasks);

module.exports = router;
