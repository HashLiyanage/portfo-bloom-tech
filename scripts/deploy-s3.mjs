import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const loadEnvFile = () => {
  const envPath = resolve(process.cwd(), ".env");
  if (!existsSync(envPath)) return;

  const content = readFileSync(envPath, "utf8");
  content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#") && line.includes("="))
    .forEach((line) => {
      const separatorIndex = line.indexOf("=");
      const key = line.slice(0, separatorIndex).trim();
      const rawValue = line.slice(separatorIndex + 1).trim();
      const value = rawValue.replace(/^['\"]|['\"]$/g, "");
      if (!(key in process.env)) {
        process.env[key] = value;
      }
    });
};

loadEnvFile();

const bucket = process.env.S3_BUCKET;
const distributionId = process.env.CLOUDFRONT_DISTRIBUTION_ID;
const syncDelete = process.env.S3_SYNC_DELETE === "1";

if (!bucket) {
  console.error("Missing S3_BUCKET environment variable.");
  console.error("Example:");
  console.error("  S3_BUCKET=my-bucket npm run deploy:s3");
  process.exit(1);
}

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      stdio: "inherit",
      shell: true,
    });

    child.on("exit", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(
          new Error(
            `${command} ${args.join(" ")} failed with exit code ${code}`,
          ),
        );
      }
    });
  });
}

async function main() {
  console.log("Building frontend...");
  await run("npm", ["run", "build"]);

  console.log(
    syncDelete ?
      `Syncing dist/ to s3://${bucket} and deleting removed objects ...`
    : `Syncing dist/ to s3://${bucket} without deleting existing objects ...`,
  );

  const syncArgs = ["s3", "sync", "dist", `s3://${bucket}`];
  if (syncDelete) {
    syncArgs.push("--delete");
  }
  await run("aws", syncArgs);

  if (distributionId) {
    console.log(
      `Creating CloudFront invalidation for distribution ${distributionId} ...`,
    );
    await run("aws", [
      "cloudfront",
      "create-invalidation",
      "--distribution-id",
      distributionId,
      "--paths",
      "/*",
    ]);
  }

  console.log("Deploy complete.");
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
