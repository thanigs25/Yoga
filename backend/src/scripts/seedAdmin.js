const { env, validateEnv } = require("../config/env");
const { connectDB, disconnectDB } = require("../config/db");
const Admin = require("../models/Admin");

const seedAdmin = async () => {
  try {
    validateEnv();

    if (!env.adminEmail || !env.adminPassword) {
      throw new Error(
        "ADMIN_EMAIL and ADMIN_PASSWORD must be set in backend/.env before seeding."
      );
    }

    if (env.adminPassword.length < 8) {
      throw new Error("ADMIN_PASSWORD must be at least 8 characters long.");
    }

    await connectDB(env.mongodbUri);

    const normalizedEmail = env.adminEmail.trim().toLowerCase();
    const existing = await Admin.findOne({ email: normalizedEmail });

    if (existing) {
      console.log(`[Seed] Admin account already exists for ${normalizedEmail}.`);
      return;
    }

    const passwordHash = await Admin.hashPassword(env.adminPassword);

    await Admin.create({
      name: env.adminName,
      email: normalizedEmail,
      passwordHash,
      role: "admin",
    });

    console.log(`[Seed] Admin account created successfully: ${normalizedEmail}`);
  } catch (error) {
    console.error("[Seed Error]", error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB().catch(() => {});
  }
};

seedAdmin();
