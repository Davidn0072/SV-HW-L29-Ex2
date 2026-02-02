require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const Task = require("./models/Task");

const app = express();

// Middleware לקריאת JSON
app.use(express.json());
app.use(express.static("public"));

// חיבור ל־MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error(err));

// GET /tasks – תמיכה בחיפוש לפי שדה או כל השדות
app.get("/tasks", async (req, res) => {
  try {
    const { q, field } = req.query; // q = טקסט חיפוש, field = השדה לחיפוש
    let filter = {};

    // אם אין טקסט חיפוש או אם נבחר ALL FIELDS, מחזירים הכל
    if (q && field !== "all") {
      const regex = new RegExp(q, "i"); // חיפוש לא תלוי רישיות

      switch (field) {
        case "title":
          filter = { title: regex };
          break;
        case "description":
          filter = { description: regex };
          break;
        case "status":
          filter = { status: regex };
          break;
        default:
          filter = {}; // לא אמור להגיע לכאן
      }
    } else if (q && field === "all") {
      const regex = new RegExp(q, "i");
      filter = {
        $or: [
          { title: regex },
          { description: regex },
          { status: regex }
        ]
      };
    }
    // אם אין q → filter = {} → מחזיר הכל

// OR CONDITION 
// { $and: [ { status: "todo" }, { title: regex } ] }
// { age: { $gt: 18 } }

    const tasks = await Task.find(filter);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
});

// POST /tasks – יצירת משימה חדשה
app.post("/tasks", async (req, res) => {
  try {
    const { title, description, status } = req.body;
    const newTask = new Task({ title, description, status });
    const savedTask = await newTask.save();
    res.status(201).json(savedTask);
  } catch (error) {
    res.status(400).json({ error: "Failed to create task" });
  }
});

// PUT /tasks/:id – עדכון משימה
app.put("/tasks/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, status } = req.body;

    const updatedTask = await Task.findByIdAndUpdate(
      id,
      { title, description, status },
      { new: true }
    );

    if (!updatedTask) return res.status(404).json({ error: "Task not found" });
    res.json(updatedTask);
  } catch (error) {
    res.status(400).json({ error: "Failed to update task" });
  }
});

// DELETE /tasks/:id – מחיקת משימה
app.delete("/tasks/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deletedTask = await Task.findByIdAndDelete(id);
    if (!deletedTask) return res.status(404).json({ error: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch (error) {
    res.status(400).json({ error: "Failed to delete task" });
  }
});

// הפעלת השרת
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
