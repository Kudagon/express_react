// routes/web.js
import express from "express";
const router = express.Router();

router.get("*", (req, res) => {
  res.render("app", {
    title: "My React App"
  });
});

export default router; // <--- default export
