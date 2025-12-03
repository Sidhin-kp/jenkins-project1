const express = require("express");
const path = require("path");
const routes = require("./routes");

const app = express();

// Template engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "../views"));

app.use(express.static(path.join(__dirname, "../public")));
app.use(express.urlencoded({ extended: true })); // <-- IMPORTANT

app.use("/", routes);

app.listen(3000, () => {
    console.log("School website running at http://localhost:3000");
});
