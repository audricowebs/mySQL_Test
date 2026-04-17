const express = require("express");
const db = require("./db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const app = express();

app.use(express.json());
app.use(cors());
app.use(express.static("public"));

const SECRET = "absen_pro";

/* ================= AUTH ================= */
function auth(req, res, next) {
    const token = req.headers.authorization;

    if (!token) return res.status(401).json({ error: "No token" });

    try {
        req.user = jwt.verify(token, SECRET);
        next();
    } catch {
        res.status(401).json({ error: "Invalid token" });
    }
}

/* ================= REGISTER ================= */
app.post("/api/register", async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.json({ error: "Isi semua field" });
    }

    const hash = await bcrypt.hash(password, 10);

    db.query(
        "INSERT INTO users (username,password) VALUES (?,?)",
        [username, hash],
        (err) => {

            if (err) {
                console.log("REGISTER ERROR:", err);

                if (err.code === "ER_DUP_ENTRY") {
                    return res.json({ error: "Username sudah ada" });
                }

                return res.json({ error: "Database error" });
            }

            res.json({ status: "Register berhasil" });
        }
    );
});

/* ================= LOGIN (FIXED) ================= */
app.post("/api/login", (req, res) => {
    const { username, password } = req.body;

    db.query(
        "SELECT * FROM users WHERE username=?",
        [username],
        async (err, result) => {

            if (err) {
                console.log("DB ERROR:", err);
                return res.json({ error: "Database error" });
            }

            if (!result || result.length === 0) {
                return res.json({ error: "User tidak ditemukan" });
            }

            const user = result[0];

            const valid = await bcrypt.compare(password, user.password);

            if (!valid) {
                return res.json({ error: "Password salah" });
            }

            const token = jwt.sign({ id: user.id }, SECRET);

            res.json({ token });
        }
    );
});

/* ================= ABSEN ================= */
app.post("/api/absen", auth, (req, res) => {

    db.query(
        "INSERT INTO absen (user_id,tanggal,waktu) VALUES (?,CURDATE(),CURTIME())",
        [req.user.id],
        (err) => {
            if (err) {
                console.log(err);
                return res.json({ error: "Gagal absen" });
            }
            res.json({ status: "Absen berhasil" });
        }
    );
});

/* ================= GET DATA ================= */
app.get("/api/absen", auth, (req, res) => {

    db.query(
        `SELECT absen.*, users.username 
         FROM absen 
         JOIN users ON users.id = absen.user_id 
         ORDER BY absen.id DESC`,
        (err, result) => {

            if (err) {
                console.log(err);
                return res.json({ error: "Gagal ambil data" });
            }

            if (!result) return res.json([]);

            res.json(result);
        }
    );
});

/* ================= START ================= */
app.listen(3000, () => {
    console.log("🚀 http://localhost:3000");
});