import "dotenv/config";
import { forceSeedCatalog } from "./seed-catalog";
import { pool } from "./index";

async function main() {
  const total = await forceSeedCatalog();
  const { rows } = await pool.query(
    "SELECT type, COUNT(*)::int AS total FROM catalog_items GROUP BY type ORDER BY type"
  );
  console.log("Catalog seed complete:", total, "items");
  console.log("Breakdown:", rows);
  await pool.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
