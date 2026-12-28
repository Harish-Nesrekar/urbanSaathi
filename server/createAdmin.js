require("dotenv").config({
  path: require("path").join(__dirname, ".env"),
});

const readline = require("readline");
const { hashPassword } = require("./src/services/passwordService");
const db = require("./src/config/db");

const fullName = "Harish";
const email = "admin@urbansaathi.com";

function promptHidden(query) {
  return new Promise((resolve, reject) => {
    const stdin = process.stdin;

    if (!stdin.isTTY) {
      return reject(new Error("Run this script directly in a terminal."));
    }

    let password = "";

    process.stdout.write(query);
    stdin.setRawMode(true);
    stdin.resume();

    const cleanup = () => {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.removeListener("data", onData);
      process.stdout.write("\n");
    };

    const onData = (key) => {
      const char = key.toString();

      if (char === "\u0003") {
        cleanup();
        reject(new Error("Password entry cancelled."));
      } else if (char === "\r" || char === "\n") {
        cleanup();
        resolve(password);
      } else if (char === "\u007f" || char === "\b") {
        password = password.slice(0, -1);
      } else if (!/[\x00-\x1F\x7F]/.test(char)) {
        password += char;
      }
    };

    stdin.on("data", onData);
  });
}

async function createAdmin() {
  let connection;

  try {
    const password = await promptHidden("Enter Admin password: ");
    const confirmation = await promptHidden("Confirm Admin password: ");

    if (password !== confirmation) {
      throw new Error("Passwords do not match.");
    }

    const isStrongPassword =
      password.length >= 8 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /\d/.test(password) &&
      /[^A-Za-z0-9\s]/.test(password) &&
      !/\s/.test(password);

    if (!isStrongPassword) {
      throw new Error(
        "Password needs at least 8 characters, uppercase, lowercase, a number, and a special character, with no spaces."
      );
    }

    const [existingUsers] = await db.query(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    if (existingUsers.length > 0) {
      throw new Error(
        "This Admin email already exists. No changes were made."
      );
    }

    const passwordHash = await hashPassword(password);

    connection = await db.getConnection();
    await connection.beginTransaction();

    const [userResult] = await connection.query(
      `INSERT INTO users
       (full_name, email, original_email, phone, password_hash,
        role, status, email_verified)
       VALUES (?, ?, ?, NULL, ?, 'ADMIN', 'ACTIVE', TRUE)`,
      [fullName, email, email, passwordHash]
    );

    const userId = userResult.insertId;

    await connection.query(
      "INSERT INTO admins (user_id) VALUES (?)",
      [userId]
    );

    await connection.commit();

    console.log("\nAdmin account created successfully.");
    console.log("User ID:", userId);
    console.log("Name:", fullName);
    console.log("Email:", email);
    console.log("Role: ADMIN");
    console.log("Password storage: Argon2id");
  } catch (error) {
    if (connection) {
      await connection.rollback().catch(() => {});
    }

    console.error("\nAdmin creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (connection) connection.release();
    await db.end();
  }
}

createAdmin();
