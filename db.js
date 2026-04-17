const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "", // kosong kalau default XAMPP
    database: "absensi",
    port: 3306
});

db.connect(err => {
    if (err) {
        console.error("❌ DB ERROR:", err);
    } else {
        console.log("✅ MySQL Connected");
    }
});

module.exports = db;