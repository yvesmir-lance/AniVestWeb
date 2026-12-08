import crypto from "node:crypto";
import path from "node:path";
import fs from "node:fs";
import { Pool } from "pg";
import { PGlite } from "@electric-sql/pglite";

export const PRODUCE_CATALOG = [
  { id: "pechay", name: "Native Pechay", unit: "kg", category: "Leafy Greens", benchmarkWholesale: 68, farmgateAvg: 48 },
  { id: "tomatoes", name: "Salad Tomatoes", unit: "kg", category: "Fruiting", benchmarkWholesale: 84, farmgateAvg: 58 },
  { id: "eggplant", name: "Purple Eggplant", unit: "kg", category: "Fruiting", benchmarkWholesale: 72, farmgateAvg: 50 },
  { id: "kangkong", name: "Upland Kangkong", unit: "kg", category: "Leafy Greens", benchmarkWholesale: 54, farmgateAvg: 38 },
  { id: "squash", name: "Calabasa (Squash)", unit: "kg", category: "Gourds & Roots", benchmarkWholesale: 46, farmgateAvg: 32 },
  { id: "okra", name: "Fresh Okra", unit: "kg", category: "Fruiting", benchmarkWholesale: 76, farmgateAvg: 52 },
  { id: "ampalaya", name: "Native Ampalaya", unit: "kg", category: "Gourds & Roots", benchmarkWholesale: 92, farmgateAvg: 64 },
  { id: "sweet-potato", name: "Camote (Sweet Potato)", unit: "kg", category: "Gourds & Roots", benchmarkWholesale: 52, farmgateAvg: 36 },
];

export const ORDER_STAGES = [
  "Confirmed",
  "Harvested & Packed",
  "In Transit",
  "Delivered",
];

let pgPool = null;
let pgliteInstance = null;
let initPromise = null;

function getConnectionString() {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
}

export function getDbMode() {
  return getConnectionString() ? "postgres" : "pglite";
}

function assertDatabaseConfigured() {
  if (!getConnectionString() && process.env.VERCEL === "1") {
    throw new Error(
      "DATABASE_URL is required on Vercel. Connect a Postgres database (e.g. Vercel Postgres/Neon) and set DATABASE_URL."
    );
  }
}

function getPgPool() {
  if (!pgPool) {
    const conn = getConnectionString();
    const needsSsl =
      conn.includes("neon.tech") ||
      conn.includes("supabase") ||
      conn.includes("sslmode=require") ||
      process.env.VERCEL === "1";

    pgPool = new Pool({
      connectionString: conn,
      ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
      max: 5,
    });
  }
  return pgPool;
}

function getPglite() {
  if (!pgliteInstance) {
    const dataDir = path.resolve(process.cwd(), ".data", "anivest-pg");
    fs.mkdirSync(dataDir, { recursive: true });
    pgliteInstance = new PGlite(dataDir);
  }
  return pgliteInstance;
}

export async function query(sql, params = []) {
  await ensureDbInitialized();
  if (getConnectionString()) {
    const result = await getPgPool().query(sql, params);
    return result.rows;
  }
  const result = await getPglite().query(sql, params);
  return result.rows;
}

async function rawExec(sql) {
  if (getConnectionString()) {
    await getPgPool().query(sql);
  } else {
    await getPglite().exec(sql);
  }
}

async function rawQuery(sql, params = []) {
  if (getConnectionString()) {
    const res = await getPgPool().query(sql, params);
    return res.rows;
  }
  const res = await getPglite().query(sql, params);
  return res.rows;
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  if (!stored || !stored.includes(":")) return false;
  const [salt, keyHex] = stored.split(":");
  const expected = Buffer.from(keyHex, "hex");
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export async function ensureDbInitialized() {
  if (!initPromise) {
    initPromise = (async () => {
      assertDatabaseConfigured();
      await rawExec(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          email TEXT NOT NULL UNIQUE,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'user',
          org_name TEXT NOT NULL,
          org_type TEXT NOT NULL DEFAULT 'Public Institution',
          district TEXT NOT NULL DEFAULT 'Zamboanga City',
          contact_person TEXT NOT NULL,
          phone TEXT NOT NULL DEFAULT '',
          status TEXT NOT NULL DEFAULT 'Pending Verification',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS cooperatives (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          barangay TEXT NOT NULL,
          accreditation_no TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'Pending Review',
          member_count INTEGER NOT NULL DEFAULT 30,
          delivery_days JSONB NOT NULL DEFAULT '["Mon","Thu"]'::jsonb,
          delivery_window TEXT NOT NULL DEFAULT '6:00-7:30 AM',
          reliability_score INTEGER NOT NULL DEFAULT 95,
          specialties JSONB NOT NULL DEFAULT '[]'::jsonb,
          catalog JSONB NOT NULL DEFAULT '[]'::jsonb,
          notes TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS requests (
          id TEXT PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          title TEXT NOT NULL,
          delivery_window TEXT NOT NULL,
          grade TEXT NOT NULL DEFAULT 'Grade A',
          status TEXT NOT NULL DEFAULT 'Quotes Ready',
          notes TEXT NOT NULL DEFAULT '',
          items JSONB NOT NULL DEFAULT '[]'::jsonb,
          quotes JSONB NOT NULL DEFAULT '[]'::jsonb,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS orders (
          id TEXT PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          buyer_name TEXT NOT NULL,
          coop_id INTEGER REFERENCES cooperatives(id) ON DELETE SET NULL,
          coop_name TEXT NOT NULL,
          accreditation_no TEXT NOT NULL,
          delivery_window TEXT NOT NULL,
          stage TEXT NOT NULL DEFAULT 'Confirmed',
          total_kg INTEGER NOT NULL DEFAULT 0,
          total_php INTEGER NOT NULL DEFAULT 0,
          savings_php INTEGER NOT NULL DEFAULT 0,
          receipt_no TEXT NOT NULL DEFAULT 'Pending Delivery',
          receipt_status TEXT NOT NULL DEFAULT 'Draft OR Prepared',
          items JSONB NOT NULL DEFAULT '[]'::jsonb,
          delivered_at TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS audit_logs (
          id SERIAL PRIMARY KEY,
          actor TEXT NOT NULL,
          action TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'system',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS reports (
          id SERIAL PRIMARY KEY,
          reporter_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
          reporter_name TEXT NOT NULL,
          reporter_role TEXT NOT NULL DEFAULT 'user',
          target_type TEXT NOT NULL,
          target_id TEXT NOT NULL,
          target_name TEXT NOT NULL,
          reason TEXT NOT NULL,
          details TEXT NOT NULL DEFAULT '',
          status TEXT NOT NULL DEFAULT 'Open',
          admin_note TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      await rawExec(
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS coop_id INTEGER REFERENCES cooperatives(id) ON DELETE SET NULL"
      );

      await rawExec("ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT NOT NULL DEFAULT ''");

      const existingUsers = await rawQuery("SELECT COUNT(*)::int AS cnt FROM users");
      if ((existingUsers[0].cnt || 0) === 0) {
        const adminEmail = (process.env.ADMIN_EMAIL || "admin@anivest.ph").toLowerCase();
        const adminPass = process.env.ADMIN_PASSWORD || "AniVestAdmin2026!";

        await rawQuery(
          `INSERT INTO users (email, password_hash, role, org_name, org_type, district, contact_person, phone, status)
           VALUES ($1, $2, 'admin', 'AniVest Operations', 'Platform Administration', 'Zamboanga City', 'Platform Administrator', '+63 917 555 0100', 'Verified')`,
          [adminEmail, hashPassword(adminPass)]
        );

        const seededBuyer = await rawQuery(
          `INSERT INTO users (email, password_hash, role, org_name, org_type, district, contact_person, phone, status)
           VALUES ($1, $2, 'user', 'Zamboanga City Medical Center Kitchen', 'Public Hospital', 'Tetuan, Zamboanga City', 'Maria Elena Santos', '+63 917 555 0142', 'Verified')
           RETURNING id, org_name`,
          ["buyer@zcmc.gov.ph", hashPassword("BuyerZcmc2026!")]
        );
        const buyerId = seededBuyer[0].id;
        const buyerName = seededBuyer[0].org_name;

        await rawQuery(
          `INSERT INTO users (email, password_hash, role, org_name, org_type, district, contact_person, phone, status)
           VALUES ($1, $2, 'user', 'Regional Nutrition & Dietary Center', 'Public Institution', 'Baliwasan, Zamboanga City', 'Lorna Bautista', '+63 917 555 0188', 'Pending Verification')`,
          ["purchasing@rndc-zambo.gov.ph", hashPassword("BuyerRndc2026!")]
        );

        const coopRows = await rawQuery(
          `INSERT INTO cooperatives (name, barangay, accreditation_no, status, member_count, delivery_days, delivery_window, reliability_score, specialties, catalog, notes)
           VALUES
           ('Zamboanga Upland Farmers Co-op', 'Pasonanca - Dulian Zone', 'DA-R9-2026-0118', 'Accredited', 64, '["Mon","Thu"]'::jsonb, '6:00-7:30 AM', 98,
            '["Native Pechay","Salad Tomatoes","Purple Eggplant","Native Ampalaya"]'::jsonb,
            '[{"produceId":"pechay","pricePerKg":48,"availableKg":240,"grade":"Grade A"},{"produceId":"tomatoes","pricePerKg":59,"availableKg":310,"grade":"Grade A"},{"produceId":"eggplant","pricePerKg":50,"availableKg":420,"grade":"Grade A"},{"produceId":"ampalaya","pricePerKg":65,"availableKg":160,"grade":"Grade A"}]'::jsonb,
            'Consistent early-morning cold-crate dispatch; complete BIR & DA Sagip Saka papers on file.'),
           ('East Coast Growers Association', 'Curuan - Vitali Corridor', 'DA-R9-2026-0204', 'Accredited', 92, '["Mon","Wed","Fri"]'::jsonb, '6:30-8:00 AM', 95,
            '["Calabasa (Squash)","Purple Eggplant","Fresh Okra","Camote (Sweet Potato)"]'::jsonb,
            '[{"produceId":"squash","pricePerKg":32,"availableKg":600,"grade":"Grade A"},{"produceId":"eggplant","pricePerKg":53,"availableKg":350,"grade":"Grade A"},{"produceId":"okra","pricePerKg":52,"availableKg":190,"grade":"Grade A"},{"produceId":"sweet-potato","pricePerKg":36,"availableKg":500,"grade":"Grade A"}]'::jsonb,
            'High-volume root and gourd harvests suited for multi-site institutional meal schedules.'),
           ('West Coast Veg & Greens Multi-Purpose Co-op', 'Ayala - Labuan Zone', 'DA-R9-2026-0279', 'Accredited', 48, '["Tue","Fri"]'::jsonb, '5:45-7:00 AM', 96,
            '["Upland Kangkong","Native Pechay","Salad Tomatoes","Fresh Okra"]'::jsonb,
            '[{"produceId":"kangkong","pricePerKg":38,"availableKg":280,"grade":"Grade A"},{"produceId":"pechay","pricePerKg":51,"availableKg":180,"grade":"Grade A"},{"produceId":"tomatoes","pricePerKg":61,"availableKg":220,"grade":"Grade A"},{"produceId":"okra","pricePerKg":54,"availableKg":150,"grade":"Grade A"}]'::jsonb,
            'Same-morning harvest bundles for leafy greens; pre-washed and crate-weighed.'),
           ('Barangay Salaan Agri-Producers Co-op', 'Salaan - Mercedes Zone', 'DA-R9-2026-0341 (Pending)', 'Pending Review', 37, '["Mon","Thu"]'::jsonb, '7:00-8:30 AM', 91,
            '["Salad Tomatoes","Calabasa (Squash)","Camote (Sweet Potato)"]'::jsonb,
            '[{"produceId":"tomatoes","pricePerKg":57,"availableKg":200,"grade":"Grade A"},{"produceId":"squash","pricePerKg":31,"availableKg":380,"grade":"Grade A"},{"produceId":"sweet-potato","pricePerKg":35,"availableKg":300,"grade":"Grade A"}]'::jsonb,
            'Submitted DA Certificate of Accreditation & BIR ATP; awaiting Admin verification.')
           RETURNING id, name`
        );

        const uplandId = coopRows[0].id;
        const eastCoastId = coopRows[1].id;
        const westBayId = coopRows[2].id;

        await rawQuery(
          `INSERT INTO requests (id, user_id, title, delivery_window, grade, status, notes, items, quotes)
           VALUES ($1, $2, 'Monday Kitchen Replenishment', 'Mon 6:00-7:30 AM', 'Grade A', 'Quotes Ready',
             'Crate-packed leafy greens preferred before 7:00 AM receiving cutoff.',
             '[{"produceId":"pechay","name":"Native Pechay","qtyKg":60},{"produceId":"tomatoes","name":"Salad Tomatoes","qtyKg":85},{"produceId":"eggplant","name":"Purple Eggplant","qtyKg":120}]'::jsonb,
             $3::jsonb)`,
          [
            "REQ-2026-041",
            buyerId,
            JSON.stringify([
              {
                id: "q-41-1",
                coopId: uplandId,
                coopName: "Zamboanga Upland Farmers Co-op",
                accreditationNo: "DA-R9-2026-0118",
                fulfillmentPct: 100,
                deliverySlot: "Mon 6:15 AM",
                totalPhp: 13895,
                wholesaleBenchmarkPhp: 19860,
                note: "Full 265 kg matched from Pasonanca morning harvest.",
              },
              {
                id: "q-41-2",
                coopId: westBayId,
                coopName: "West Coast Veg & Greens Multi-Purpose Co-op",
                accreditationNo: "DA-R9-2026-0279",
                fulfillmentPct: 86,
                deliverySlot: "Tue 6:30 AM",
                totalPhp: 14645,
                wholesaleBenchmarkPhp: 19860,
                note: "Eggplant sourced via partner co-op allocation.",
              },
            ]),
          ]
        );

        await rawQuery(
          `INSERT INTO orders (id, user_id, buyer_name, coop_id, coop_name, accreditation_no, delivery_window, stage, total_kg, total_php, savings_php, receipt_no, receipt_status, items, delivered_at)
           VALUES
           ('ANV-2026-014', $1, $2, $3, 'Zamboanga Upland Farmers Co-op', 'DA-R9-2026-0118', 'Thu 6:15 AM', 'Delivered', 265, 13895, 5965, 'OR-2026-00842', 'Audit Ready',
            '[{"name":"Native Pechay","qtyKg":60,"unitPrice":48},{"name":"Salad Tomatoes","qtyKg":85,"unitPrice":59},{"name":"Purple Eggplant","qtyKg":120,"unitPrice":50}]'::jsonb,
            'Dec 5, 2026 6:20 AM'),
           ('ANV-2026-015', $1, $2, $4, 'East Coast Growers Association', 'DA-R9-2026-0204', 'Fri 7:00 AM', 'In Transit', 230, 9280, 4120, 'Pending Delivery', 'Draft OR Prepared',
            '[{"name":"Calabasa (Squash)","qtyKg":120,"unitPrice":32},{"name":"Fresh Okra","qtyKg":60,"unitPrice":52},{"name":"Camote (Sweet Potato)","qtyKg":50,"unitPrice":36}]'::jsonb,
            'ETA Today 7:00 AM')`,
          [buyerId, buyerName, uplandId, eastCoastId]
        );

        await rawQuery(
          `INSERT INTO audit_logs (actor, action, role)
           VALUES
           ('Barangay Salaan Agri-Producers Co-op', 'Submitted DA-R9 accreditation documents for Admin review', 'admin'),
           ('Zamboanga Upland Farmers Co-op', 'Quoted ₱13,895 for REQ-2026-041 (100% volume match)', 'user'),
           ('Admin Compliance', 'Archived Official Receipt OR-2026-00842 for Order ANV-2026-014', 'admin')`
        );
      }

      const sellerSeeds = [
        {
          email: "seller@anivest.ph",
          password: "SellerUpland2026!",
          coopName: "Zamboanga Upland Farmers Co-op",
          contact: "Danilo Mercado",
        },
        {
          email: "eastcoast@anivest.ph",
          password: "SellerEast2026!",
          coopName: "East Coast Growers Association",
          contact: "Rebecca Lim",
        },
      ];
      for (const seed of sellerSeeds) {
        const already = await rawQuery("SELECT id FROM users WHERE email = $1 LIMIT 1", [seed.email]);
        if (already.length > 0) continue;
        const coopRows = await rawQuery(
          "SELECT id, barangay FROM cooperatives WHERE name = $1 LIMIT 1",
          [seed.coopName]
        );
        if (!coopRows[0]) continue;
        await rawQuery(
          `INSERT INTO users (email, password_hash, role, org_name, org_type, district, contact_person, phone, status, coop_id)
           VALUES ($1, $2, 'seller', $3, 'Farmer Cooperative', $4, $5, '+63 917 555 0201', 'Verified', $6)`,
          [
            seed.email,
            hashPassword(seed.password),
            seed.coopName,
            coopRows[0].barangay,
            seed.contact,
            coopRows[0].id,
          ]
        );
      }

      const reportCount = await rawQuery("SELECT COUNT(*)::int AS cnt FROM reports");
      if ((reportCount[0]?.cnt || 0) === 0) {
        const demoBuyer = await rawQuery(
          "SELECT id, org_name FROM users WHERE email = 'buyer@zcmc.gov.ph' LIMIT 1"
        );
        const demoCoop = await rawQuery(
          "SELECT id, name, accreditation_no FROM cooperatives WHERE status = 'Pending Review' ORDER BY id ASC LIMIT 1"
        );
        if (demoBuyer[0] && demoCoop[0]) {
          await rawQuery(
            `INSERT INTO reports (reporter_id, reporter_name, reporter_role, target_type, target_id, target_name, reason, details, status)
             VALUES ($1, $2, 'user', 'cooperative', $3, $4, 'Unverified accreditation', $5, 'Open')`,
            [
              demoBuyer[0].id,
              demoBuyer[0].org_name,
              String(demoCoop[0].id),
              demoCoop[0].name,
              `Storefront lists ${demoCoop[0].accreditation_no} but accepts orders before AniVest verification is complete.`,
            ]
          );
        }
      }
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}
