require('dotenv').config()
const express = require('express')
const path = require('path')
const cors = require('cors')
const fs = require('fs')

const connectToDatabase = require('./database/index.js')
const Blog = require('./model/blogModel.js')

const app = express()

// middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:4173', 'http://localhost:3001'],
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type'],
}))
app.use(express.json())

// ✅ STATIC IMAGE SERVING (ONLY THIS ONE)
app.use('/images', express.static(path.join(__dirname, 'storage')))

// multer
const { multer, storage } = require('./middleware/multerConfig.js')
const upload = multer({ storage })

connectToDatabase()

// HOME
app.get("/", (req, res) => {
    res.json({ message: "homepage" })
})

// CREATE
app.post("/blog", upload.single('image'), async (req, res) => {
    try {
        const { title, description, subtitle } = req.body

        if (!req.file) {
            return res.status(400).json({ message: "Image required" })
        }

        await Blog.create({
            title,
            description,
            subtitle,
            image: req.file.filename
        })

        res.status(201).json({ message: "Created" })
    } catch (err) {
        res.status(500).json(err)
    }
})

// GET ALL
app.get("/blog", async (req, res) => {
    const blogs = await Blog.find()
    res.json({ data: blogs })
})

// GET ONE
app.get("/blog/:id", async (req, res) => {
    const blog = await Blog.findById(req.params.id)
    res.json({ data: blog })
})

// DELETE
app.delete("/blog/:id", async (req, res) => {
  const blog = await Blog.findById(req.params.id);

  if (!blog) return res.status(404).json({ message: "Blog not found" });

  // Only delete image file if it exists
  if (blog.image) {
    const imagePath = "uploads/" + blog.image;
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }
  }

  await Blog.findByIdAndDelete(req.params.id);
  res.json({ message: "Blog deleted successfully" });
});

// UPDATE
app.patch("/blog/:id", upload.single('image'), async (req, res) => {
    const blog = await Blog.findById(req.params.id)

    const updateData = {
        title: req.body.title,
        subtitle: req.body.subtitle,
        description: req.body.description
    }

    if (req.file) {
        if (blog?.image) {
            fs.unlinkSync(path.join(__dirname, 'storage', blog.image))
        }
        updateData.image = req.file.filename
    }

    await Blog.findByIdAndUpdate(req.params.id, updateData)
    res.json({ message: "Updated" })
})

// SERVER
const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
    console.log(`Server running on ${PORT}`)
})