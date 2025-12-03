const express = require("express");
const pool = require("./db");
const router = express.Router();

// Home Page
router.get("/", (req, res) => {
    const submitted = req.query.submitted === "true";
    res.render("index", { title: "Home | School Website", submitted });
});

// About Page
router.get("/about", (req, res) => {
    res.render("about", { title: "About | School Website" });
});

// Courses Page
router.get("/courses", (req, res) => {
    res.render("courses", { title: "Courses | School Website" });
});

// Teachers Page
router.get("/teachers", (req, res) => {
    res.render("teachers", { title: "Teachers | School Website" });
});

// Admission Form Page
router.get("/admission", (req, res) => {
    res.render("admission", { title: "Apply for Admission" });
});

// Handle admission form submission
router.post("/admission/submit", async (req, res) => {
    const { name, email, phone, grade, message } = req.body;

    try {
        await pool.query(
            "INSERT INTO admissions (name, email, phone, grade, message) VALUES (?, ?, ?, ?, ?)",
            [name, email, phone, grade, message]
        );

        // Render a page with Bootstrap modal
        res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Success</title>
                <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
            </head>
            <body>
                <!-- Modal -->
                <div class="modal fade" id="successModal" tabindex="-1">
                  <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                      <div class="modal-header">
                        <h5 class="modal-title">Application Submitted</h5>
                      </div>
                      <div class="modal-body">
                        <p>Your application has been submitted successfully!</p>
                      </div>
                    </div>
                  </div>
                </div>

                <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
                <script>
                    var myModal = new bootstrap.Modal(document.getElementById('successModal'));
                    myModal.show();
                    setTimeout(() => {
                        window.location.href = "/";
                    }, 2000); // Redirect after 2 seconds
                </script>
            </body>
            </html>
        `);

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            res.send(`<script>alert("This email or phone number has already been used!"); window.history.back();</script>`);
        } else {
            console.error(error);
            res.status(500).send("An error occurred while submitting your application.");
        }
    }
});

// Admin page to list all applied students
router.get("/admin/applications", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM admissions ORDER BY created_at DESC");
        res.render("admin", { title: "Applied Students", applications: rows });
    } catch (error) {
        console.error("Error fetching applications:", error);
        res.status(500).send("An error occurred while fetching applications.");
    }
});

// Delete an application
router.post("/admin/applications/delete/:id", async (req, res) => {
    const id = req.params.id;
    try {
        await pool.query("DELETE FROM admissions WHERE id = ?", [id]);
        res.redirect("/admin/applications");
    } catch (error) {
        console.error("Error deleting application:", error);
        res.status(500).send("An error occurred while deleting the application.");
    }
});


module.exports = router;

