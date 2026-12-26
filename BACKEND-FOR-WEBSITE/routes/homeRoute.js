// will make the code to throw a html page
import express from 'express'

const router = express.Router()

import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Tell Express to serve the static frontend files
router.use(express.static(path.join(__dirname, "../frontend_folder")));

// Catch-all route to serve the HTML file
router.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend_folder", "index.html"));
});
export default router