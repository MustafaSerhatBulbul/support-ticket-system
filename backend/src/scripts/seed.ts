import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";
import dbase, { initDatabase } from "../config/database";

const SALT_ROUNDS = 10;

const seedDatabase = async () => {
  console.log("Starting database seeding...");

  // Initialize database first
  initDatabase();

  // Check if users already exist
  const existingUsers = dbase
    .prepare("SELECT COUNT(*) as count FROM users")
    .get() as { count: number };

  if (existingUsers.count > 0) {
    console.log("Database already contains users. Skipping seed.");
    return;
  }

  // Create admin user
  const adminId = uuidv4();
  const adminPasswordHash = await bcrypt.hash("admin123", SALT_ROUNDS);

  dbase
    .prepare(
      `
    INSERT INTO users (id, name, email, passwordHash, role)
    VALUES (?, ?, ?, ?, ?)
  `
    )
    .run(
      adminId,
      "Admin User",
      "admin@example.com",
      adminPasswordHash,
      "admin"
    );

  console.log("✓ Created admin user:");
  console.log("  Email: admin@example.com");
  console.log("  Password: admin123");

  // Create normal user
  const userId = uuidv4();
  const userPasswordHash = await bcrypt.hash("user123", SALT_ROUNDS);

  dbase
    .prepare(
      `
    INSERT INTO users (id, name, email, passwordHash, role)
    VALUES (?, ?, ?, ?, ?)
  `
    )
    .run(userId, "Normal User", "user@example.com", userPasswordHash, "user");

  console.log("✓ Created normal user:");
  console.log("  Email: user@example.com");
  console.log("  Password: user123");

  // Create some sample tickets
  const ticket1Id = uuidv4();
  const now = new Date().toISOString();

  dbase
    .prepare(
      `
    INSERT INTO tickets (id, title, description, userId, status, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `
    )
    .run(
      ticket1Id,
      "Sample Ticket from User",
      "This is a sample ticket created by the normal user",
      userId,
      "open",
      now,
      now
    );

  const ticket2Id = uuidv4();

  dbase
    .prepare(
      `
    INSERT INTO tickets (id, title, description, userId, status, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `
    )
    .run(
      ticket2Id,
      "Sample Ticket from Admin",
      "This is a sample ticket created by the admin",
      adminId,
      "in-progress",
      now,
      now
    );

  console.log("✓ Created 2 sample tickets");
  console.log("\nDatabase seeding completed successfully!");
};

seedDatabase()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error("Error seeding database:", error);
    process.exit(1);
  });
