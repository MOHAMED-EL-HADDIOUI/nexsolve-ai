// Validates required environment variables before running the app.

const requiredEnvVars = {
  development: [
    "DATABASE_URL",
    "NEXTAUTH_SECRET",
    "NEXTAUTH_URL",
    "ANTHROPIC_API_KEY",
  ],
  production: [
    "DATABASE_URL",
    "NEXTAUTH_SECRET",
    "NEXTAUTH_URL",
    "ANTHROPIC_API_KEY",
    "STRIPE_SECRET_KEY",
    "STRIPE_WEBHOOK_SECRET",
    "BLOB_READ_WRITE_TOKEN",
  ],
};

const env = process.env.NODE_ENV || "development";
const required = requiredEnvVars[env] || requiredEnvVars.development;

const missing = required.filter((varName) => !process.env[varName]);

if (missing.length > 0) {
  console.error("Missing required environment variables:");
  missing.forEach((varName) => {
    console.error(`   - ${varName}`);
  });
  console.error("\nPlease check your .env file and ensure all required variables are set.");
  console.error("See .env.example for reference.\n");
  process.exit(1);
}

console.log("All required environment variables are set");
