const mysql = require("mysql2/promise");

function connectDB() {
  const pool = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "sumit@rot",
    database: "hackathon",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  console.log("MySQL Pool created ✅");
  return pool;
}

module.exports = connectDB;
