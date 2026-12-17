const express = require("express");
const cors = require("cors");
const path = require("path");
const dotenv = require("dotenv");
const pool = require("./db");

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 4000);

app.use(cors());
app.use(express.json());

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

app.get("/api/tools", async (req, res) => {
  try {
    const category = req.query.category ? String(req.query.category).trim() : "";
    const search = req.query.search ? String(req.query.search).trim() : "";

    const where = [];
    const params = [];

    if (category && category.toLowerCase() !== "all") {
      where.push("category = ?");
      params.push(category);
    }

    if (search) {
      where.push("(name LIKE ? OR description LIKE ?)");
      params.push(`%${search}%`, `%${search}%`);
    }

    const whereClause = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const sql = `
      SELECT id, name, description, tool_url AS url, category, featured
      FROM ai_tools
      ${whereClause}
      ORDER BY featured DESC, name ASC
    `;

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post("/api/tools", async (req, res) => {
  try {
    const { name, description, url, category, featured } = req.body;
    if (!name || !description || !url || !category) {
      return res.status(400).json({
        message: "name, description, url, and category are required"
      });
    }

    const [result] = await pool.query(
      "INSERT INTO ai_tools (name, description, tool_url, category, featured) VALUES (?, ?, ?, ?, ?)",
      [name.trim(), description.trim(), url.trim(), category.trim(), featured ? 1 : 0]
    );

    res.status(201).json({ id: result.insertId, message: "Tool created" });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Tool with this name already exists" });
    }
    res.status(500).json({ message: error.message });
  }
});

app.put("/api/tools/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, description, url, category, featured } = req.body;
    if (!id || !name || !description || !url || !category) {
      return res.status(400).json({
        message: "Valid id, name, description, url, and category are required"
      });
    }

    const [result] = await pool.query(
      "UPDATE ai_tools SET name = ?, description = ?, tool_url = ?, category = ?, featured = ? WHERE id = ?",
      [name.trim(), description.trim(), url.trim(), category.trim(), featured ? 1 : 0, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Tool not found" });
    }

    res.json({ message: "Tool updated" });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Tool with this name already exists" });
    }
    res.status(500).json({ message: error.message });
  }
});

app.delete("/api/tools/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) {
      return res.status(400).json({ message: "Valid id is required" });
    }

    const [result] = await pool.query("DELETE FROM ai_tools WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Tool not found" });
    }

    res.json({ message: "Tool deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.use(express.static(path.join(__dirname, "..")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "index.html"));
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
