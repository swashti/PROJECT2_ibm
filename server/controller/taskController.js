const Task = require("../module/task");

exports.addTasks = async (req, res) => {
  try {
    console.log("Received data:", req.body);
    const { name, dosage, deadline, status } = req.body;
    if (!name || !dosage || !deadline || !status) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const deadlineDate = new Date(deadline);
    const deadlineOnlyDate = new Date(
      deadlineDate.getFullYear(),
      deadlineDate.getMonth(),
      deadlineDate.getDate()
    );

    if (deadlineOnlyDate < today) {
      return res.status(400).json({ error: "Deadline already passed!" });
    }
    const newTask = new Task({
      name,
      dosage,
      deadline,
      status,
    });
    await newTask.save();
    console.log("Medicine saved to database:", newTask);
    res.status(200).json({ message: "Medicine added", newTask });
  } catch (err) {
    console.error("Error adding tasks:", err);
    res
      .status(500)
      .json({ error: "Failed to add medicine", details: err.message });
  }
};

exports.getTasks = async (req, res) => {
  try {
    const tasks = await Task.find();
    res.status(200).json(tasks);
  } catch (err) {
    console.error("Get tasks error:", err);
    res
      .status(500)
      .json({ error: "Error fetching tasks", details: err.message });
  }
};

exports.updateTasks = async (req, res) => {
  try {
    console.log("Updating task with ID:", req.params.id);
    const updateTask = await Task.findByIdAndUpdate(
      req.params.id,
      { status: "taken" },
      { new: true }
    );
    if (!updateTask) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.status(200).json(updateTask);
  } catch (err) {
    console.error("Update error:", err);
    res
      .status(500)
      .json({ error: "Error updating tasks", details: err.message });
  }
};

exports.deleteTasks = async (req, res) => {
  try {
    console.log("Deleting task with ID:", req.params.id);
    const deletedTask = await Task.findByIdAndDelete(req.params.id);
    if (!deletedTask) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.status(200).json({ message: "Medicine Deleted successfully" });
  } catch (err) {
    console.error("Delete error:", err);
    res
      .status(500)
      .json({ error: "Error deleting tasks", details: err.message });
  }
};
