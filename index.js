const express = require("express");
const app = express();
app.get("/", (req, res) => res.json({ status: "ok", message: "Berjalan di Docker" }));
app.listen(3000, () => console.log("Server port 3000"));