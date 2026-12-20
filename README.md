# Multer File Upload App

A basic Express application demonstrating single and multiple file uploads with Multer.

## Requirements

- Node.js 18 or newer
- npm

## Run locally

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser. Set the `PORT` environment variable to use a different port.

## Upload endpoints

- `POST /upload/single` accepts one multipart file field named `file`.
- `POST /upload/multiple` accepts up to 10 multipart file fields named `files`.

Both endpoints respond with JSON listing the uploaded file names and sizes. Files are stored in the local `uploads/` directory, which is excluded from Git.

Supported file types are JPG, PNG, DOC, PDF, and ZIP. Each file can be up to 100 MB.
