const express = require("express");
const app = express();
app.get("/", (_req, res) => res.send("<h1>Express is running</h1><p>Edit index.js and push: Applyn Cloud deploys it.</p>"));
app.get("/health", (_req, res) => res.json({ ok: true }));
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Listening on ${port}`));
