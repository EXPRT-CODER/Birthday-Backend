require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

/* =======================
   MIDDLEWARE
======================= */
app.use(cors());
app.use(express.json());

/* =======================
   DATABASE CONNECTION
======================= */
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });

/* =======================
   MODEL (Schema)
======================= */
const linkSchema = new mongoose.Schema({
  linkId: {
    type: Number,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  date: {
    type: String,
    required: true,
  },
  photoUrls: {
    type: [String],
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Link = mongoose.model("Link", linkSchema);

/* =======================
   ROUTES
======================= */

// Health check
app.get("/", (req, res) => {
  res.json({ message: "Backend running" });
});

// Create link (SAVE TO DB)
app.post("/create-link", async (req, res) => {
  const { name, date , photoUrls } = req.body;

  if (!name || !date) {
    return res.status(400).json({ error: "Name and date are required" });
  }

  try {
    const id = Date.now(); // numeric unique ID

    const newLink = new Link({
      linkId: id,
      name,
      date,
      photoUrls,
    });

    await newLink.save();

    res.json({ id });
  } catch (error) {
    console.error("Error saving link:", error);
    res.status(500).json({ error: "Failed to create link" });
  }
});

app.get("/link/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const link = await Link.findOne({ linkId: Number(id) });

    if (!link) {
      return res.status(404).json({ error: "Link not found" });
    }

    res.json({
      name: link.name,
      date: link.date,
      photoUrls: link.photoUrls,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

/* =======================
   START SERVER
======================= */
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
