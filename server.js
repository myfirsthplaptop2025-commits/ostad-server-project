const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const express = require("express");
const multer = require("multer");

const app = express();
const port = process.env.PORT || 3000;
const uploadDirectory = path.join(__dirname, "uploads");

fs.mkdirSync(uploadDirectory, { recursive: true });

const allowedTypes = new Map([
  [".jpg", new Set(["image/jpeg"])],
  [".jpeg", new Set(["image/jpeg"])],
  [".png", new Set(["image/png"])],
  [".doc", new Set(["application/msword"])],
  [".pdf", new Set(["application/pdf"])],
  [".zip", new Set(["application/zip", "application/x-zip-compressed"])],
]);

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, uploadDirectory),
  filename: (_req, file, callback) => {
    callback(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 100 * 1024 * 1024,
    files: 10,
  },
  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const validMimes = allowedTypes.get(extension);

    if (!validMimes || !validMimes.has(file.mimetype)) {
      const error = new Error("Unsupported file type. Use JPG, PNG, DOC, PDF, or ZIP files.");
      error.status = 400;
      callback(error);
      return;
    }

    callback(null, true);
  },
});

app.use(express.static(path.join(__dirname, "public")));

function describeFile(file) {
  return {
    originalName: file.originalname,
    storedName: file.filename,
    size: file.size,
  };
}

app.post("/upload/single", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Choose a file to upload." });
  }

  return res.status(201).json({
    message: "File uploaded successfully.",
    files: [describeFile(req.file)],
  });
});

app.post("/upload/multiple", upload.array("files", 10), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: "Choose one or more files to upload." });
  }

  return res.status(201).json({
    message: `${req.files.length} file(s) uploaded successfully.`,
    files: req.files.map(describeFile),
  });
});

app.use((error, _req, res, _next) => {
  if (error instanceof multer.MulterError) {
    const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    return res.status(status).json({ error: error.message });
  }

  if (error.status) {
    return res.status(error.status).json({ error: error.message });
  }

  console.error(error);
  return res.status(500).json({ error: "An unexpected error occurred." });
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`File upload app listening at http://localhost:${port}`);
  });
}

module.exports = app;
