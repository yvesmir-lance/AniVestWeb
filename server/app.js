import express from "express";
import {
  ORDER_STAGES,
  PRODUCE_CATALOG,
  ensureDbInitialized,
  getDbMode,
  hashPassword,
  query,
  verifyPassword,
} from "./db.js";
import {
  clearSessionCookie,
  getSessionUser,
  requireAdmin,
  requireAuth,
  requireSeller,
  sanitizeUser,
  setSessionCookie,
  signSessionToken,
} from "./auth.js";

const app = express();
app.use(express.json({ limit: "1mb" }));

async function logAudit(actor, action, role = "system") {
  await query("INSERT INTO audit_logs (actor, action, role) VALUES ($1, $2, $3)", [
    actor,
    action,
    role,
  ]);
}

function formatCoop(row) {
  return {
    id: row.id,
    name: row.name,
    barangay: row.barangay,
    accreditationNo: row.accreditation_no,
    status: row.status,
    memberCount: row.member_count,
    deliveryDays: row.delivery_days || [],
    deliveryWindow: row.delivery_window,
    reliabilityScore: row.reliability_score,
    specialties: row.specialties || [],
    catalog: row.catalog || [],
    notes: row.notes,
  };
}

function formatRequest(row) {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    deliveryWindow: row.delivery_window,
    grade: row.grade,
    status: row.status,
    notes: row.notes,
    items: row.items || [],
    quotes: row.quotes || [],
    createdAt: row.created_at,
  };
}

function formatOrder(row) {
  return {
    id: row.id,
    userId: row.user_id,
    buyerName: row.buyer_name,
    coopId: row.coop_id,
    coopName: row.coop_name,
    accreditationNo: row.accreditation_no,
    deliveryWindow: row.delivery_window,
    stage: row.stage,
    totalKg: row.total_kg,
    totalPhp: row.total_php,
    savingsPhp: row.savings_php,
    receiptNo: row.receipt_no,
    receiptStatus: row.receipt_status,
    items: row.items || [],
    deliveredAt: row.delivered_at,
    orderedDate: new Date(row.created_at).toISOString().slice(0, 10),
  };
}

// Health check
app.get("/api/health", async (_req, res, next) => {
  try {
    await ensureDbInitialized();
    res.json({ ok: true, dbMode: getDbMode(), catalogCount: PRODUCE_CATALOG.length });
  } catch (err) {
    next(err);
  }
});

// Auth routes
app.get("/api/auth/me", async (req, res, next) => {
  try {
    const user = await getSessionUser(req);
    res.json({ user: user || null });
  } catch (err) {
    next(err);
  }
});

app.post("/api/auth/register", async (req, res, next) => {
  try {
    const {
      email,
      password,
      orgName,
      orgType = "Public Institution",
      district = "Zamboanga City",
      contactPerson,
      phone = "",
      accountType = "buyer",
      barangay = "",
      accreditationNo = "",
    } = req.body || {};

    const normalizedEmail = String(email || "").trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }
    if (!password || String(password).length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters." });
    }
    if (!orgName || !String(orgName).trim()) {
      return res.status(400).json({ error: "Organization name is required." });
    }
    if (!contactPerson || !String(contactPerson).trim()) {
      return res.status(400).json({ error: "Contact person name is required." });
    }

    const existing = await query("SELECT id FROM users WHERE email = $1 LIMIT 1", [normalizedEmail]);
    if (existing.length > 0) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }

    if (accountType === "seller") {
      const coopName = String(orgName).trim();
      const coopBarangay = String(barangay || district || "Zamboanga City").trim();
      const accNo =
        String(accreditationNo || "").trim() ||
        `DA-R9-2026-${Math.floor(1000 + Math.random() * 8000)} (Pending)`;

      const coopRows = await query(
        `INSERT INTO cooperatives (name, barangay, accreditation_no, status, member_count, delivery_days, delivery_window, reliability_score, specialties, catalog, notes)
         VALUES ($1, $2, $3, 'Pending Review', 30, '["Mon","Thu"]'::jsonb, '6:00-7:30 AM', 90, '[]'::jsonb, '[]'::jsonb, $4)
         RETURNING id`,
        [
          coopName,
          coopBarangay,
          accNo,
          "Registered via AniVest seller onboarding; awaiting admin accreditation.",
        ]
      );
      const coopId = coopRows[0].id;

      const sellerRows = await query(
        `INSERT INTO users (email, password_hash, role, org_name, org_type, district, contact_person, phone, status, coop_id)
         VALUES ($1, $2, 'seller', $3, 'Farmer Cooperative', $4, $5, $6, 'Pending Verification', $7)
         RETURNING id, email, role, org_name, org_type, district, contact_person, phone, status, created_at, coop_id`,
        [
          normalizedEmail,
          hashPassword(String(password)),
          coopName,
          coopBarangay,
          String(contactPerson).trim(),
          String(phone).trim(),
          coopId,
        ]
      );

      const seller = sellerRows[0];
      const sellerToken = signSessionToken({ userId: seller.id, role: seller.role });
      setSessionCookie(res, sellerToken);
      await logAudit(coopName, `New cooperative seller registered (${seller.email})`, "seller");
      return res.status(201).json({ user: seller });
    }

    const rows = await query(
      `INSERT INTO users (email, password_hash, role, org_name, org_type, district, contact_person, phone, status)
       VALUES ($1, $2, 'user', $3, $4, $5, $6, $7, 'Pending Verification')
       RETURNING id, email, role, org_name, org_type, district, contact_person, phone, status, created_at, coop_id`,
      [
        normalizedEmail,
        hashPassword(String(password)),
        String(orgName).trim(),
        String(orgType).trim(),
        String(district).trim(),
        String(contactPerson).trim(),
        String(phone).trim(),
      ]
    );

    const user = rows[0];
    const token = signSessionToken({ userId: user.id, role: user.role });
    setSessionCookie(res, token);
    await logAudit(user.org_name, `New buyer account registered (${user.email})`, "user");

    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
});

app.post("/api/auth/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const normalizedEmail = String(email || "").trim().toLowerCase();
    if (!normalizedEmail || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const rows = await query("SELECT * FROM users WHERE email = $1 LIMIT 1", [normalizedEmail]);
    const user = rows[0];
    if (!user || !verifyPassword(String(password), user.password_hash)) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    if (user.status === "Suspended") {
      return res.status(403).json({ error: "This account is suspended. Contact AniVest Admin." });
    }

    const token = signSessionToken({ userId: user.id, role: user.role });
    setSessionCookie(res, token);
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
});

app.post("/api/auth/logout", (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.patch("/api/auth/profile", requireAuth, async (req, res, next) => {
  try {
    const { orgName, orgType, district, contactPerson, phone, avatarUrl, currentPassword, newPassword } =
      req.body || {};

    let nextAvatar = null;
    if (avatarUrl !== undefined) {
      const value = String(avatarUrl || "").trim();
      if (value) {
        if (!/^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/.test(value)) {
          return res.status(400).json({ error: "Profile photo must be a PNG, JPG, or WebP image." });
        }
        if (value.length > 400000) {
          return res.status(400).json({ error: "Profile photo is too large. Please choose a smaller image." });
        }
      }
      nextAvatar = value;
    }

    if (newPassword) {
      if (String(newPassword).length < 8) {
        return res.status(400).json({ error: "New password must be at least 8 characters." });
      }
      const userRows = await query("SELECT password_hash FROM users WHERE id = $1", [req.user.id]);
      if (!userRows[0] || !verifyPassword(String(currentPassword || ""), userRows[0].password_hash)) {
        return res.status(400).json({ error: "Current password is incorrect." });
      }
      await query("UPDATE users SET password_hash = $1 WHERE id = $2", [
        hashPassword(String(newPassword)),
        req.user.id,
      ]);
    }

    const updated = await query(
      `UPDATE users
       SET org_name = COALESCE($1, org_name),
           org_type = COALESCE($2, org_type),
           district = COALESCE($3, district),
           contact_person = COALESCE($4, contact_person),
           phone = COALESCE($5, phone),
           avatar_url = COALESCE($6, avatar_url)
       WHERE id = $7
       RETURNING id, email, role, org_name, org_type, district, contact_person, phone, status, created_at, coop_id, avatar_url`,
      [
        orgName ? String(orgName).trim() : null,
        orgType ? String(orgType).trim() : null,
        district ? String(district).trim() : null,
        contactPerson ? String(contactPerson).trim() : null,
        phone !== undefined ? String(phone).trim() : null,
        nextAvatar,
        req.user.id,
      ]
    );

    res.json({ user: updated[0] });
  } catch (err) {
    next(err);
  }
});

// Cooperatives
app.get("/api/cooperatives", requireAuth, async (req, res, next) => {
  try {
    let rows;
    if (req.user.role === "admin") {
      rows = await query("SELECT * FROM cooperatives ORDER BY id DESC");
    } else if (req.user.role === "seller") {
      rows = req.user.coop_id
        ? await query("SELECT * FROM cooperatives WHERE id = $1 LIMIT 1", [req.user.coop_id])
        : [];
    } else {
      rows = await query("SELECT * FROM cooperatives WHERE status = 'Accredited' ORDER BY id ASC");
    }
    res.json({ cooperatives: rows.map(formatCoop) });
  } catch (err) {
    next(err);
  }
});

app.post("/api/cooperatives", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const {
      name,
      barangay,
      accreditationNo,
      memberCount = 40,
      deliveryWindow = "6:00-7:30 AM",
      status = "Accredited",
      notes = "Onboarded via AniVest Admin Portal.",
    } = req.body || {};

    if (!name || !barangay) {
      return res.status(400).json({ error: "Cooperative name and barangay are required." });
    }

    const accNo =
      (accreditationNo && String(accreditationNo).trim()) ||
      `DA-R9-2026-${Math.floor(400 + Math.random() * 500)}`;

    const catalog = [
      { produceId: "pechay", pricePerKg: 49, availableKg: 180, grade: "Grade A" },
      { produceId: "tomatoes", pricePerKg: 58, availableKg: 240, grade: "Grade A" },
      { produceId: "eggplant", pricePerKg: 51, availableKg: 260, grade: "Grade A" },
    ];

    const rows = await query(
      `INSERT INTO cooperatives (name, barangay, accreditation_no, status, member_count, delivery_days, delivery_window, reliability_score, specialties, catalog, notes)
       VALUES ($1, $2, $3, $4, $5, '["Mon","Thu"]'::jsonb, $6, 95, '["Native Pechay","Salad Tomatoes","Purple Eggplant"]'::jsonb, $7::jsonb, $8)
       RETURNING *`,
      [
        String(name).trim(),
        String(barangay).trim(),
        accNo,
        status,
        Number(memberCount) || 40,
        deliveryWindow,
        JSON.stringify(catalog),
        String(notes).trim(),
      ]
    );

    const coop = formatCoop(rows[0]);
    await logAudit(req.user.org_name, `Added cooperative ${coop.name} (${coop.status})`, "admin");
    res.status(201).json({ cooperative: coop });
  } catch (err) {
    next(err);
  }
});

app.patch("/api/cooperatives/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body || {};
    if (!["Accredited", "Pending Review", "Suspended"].includes(status)) {
      return res.status(400).json({ error: "Invalid cooperative status." });
    }

    const existing = await query("SELECT * FROM cooperatives WHERE id = $1", [id]);
    if (!existing[0]) return res.status(404).json({ error: "Cooperative not found." });

    const cleanAccNo =
      status === "Accredited"
        ? existing[0].accreditation_no.replace(" (Pending)", "")
        : existing[0].accreditation_no;

    const updated = await query(
      "UPDATE cooperatives SET status = $1, accreditation_no = $2 WHERE id = $3 RETURNING *",
      [status, cleanAccNo, id]
    );

    const coop = formatCoop(updated[0]);
    await logAudit(req.user.org_name, `Marked ${coop.name} as ${status}`, "admin");
    res.json({ cooperative: coop });
  } catch (err) {
    next(err);
  }
});

// Seller (cooperative) self-service
app.get("/api/seller/coop", requireAuth, requireSeller, async (req, res, next) => {
  try {
    const rows = await query("SELECT * FROM cooperatives WHERE id = $1 LIMIT 1", [req.user.coop_id]);
    if (!rows[0]) return res.status(404).json({ error: "Cooperative profile not found." });
    res.json({ cooperative: formatCoop(rows[0]) });
  } catch (err) {
    next(err);
  }
});

app.patch("/api/seller/coop", requireAuth, requireSeller, async (req, res, next) => {
  try {
    const { catalog, deliveryDays, deliveryWindow, notes } = req.body || {};
    const existing = await query("SELECT * FROM cooperatives WHERE id = $1 LIMIT 1", [req.user.coop_id]);
    if (!existing[0]) return res.status(404).json({ error: "Cooperative profile not found." });

    const known = new Set(PRODUCE_CATALOG.map((p) => p.id));
    let cleanCatalog = existing[0].catalog || [];
    if (Array.isArray(catalog)) {
      const seen = new Set();
      cleanCatalog = catalog
        .filter((c) => c && known.has(c.produceId))
        .map((c) => ({
          produceId: c.produceId,
          pricePerKg: Math.max(1, Math.round(Number(c.pricePerKg) || 0)),
          availableKg: Math.max(0, Math.round(Number(c.availableKg) || 0)),
          grade: String(c.grade || "Grade A"),
        }))
        .filter((c) => {
          if (seen.has(c.produceId)) return false;
          seen.add(c.produceId);
          return c.pricePerKg > 0;
        });
    }

    const validDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const days =
      Array.isArray(deliveryDays) && deliveryDays.length
        ? deliveryDays.filter((d) => validDays.includes(d))
        : existing[0].delivery_days || [];

    const updated = await query(
      `UPDATE cooperatives
       SET catalog = $1::jsonb, delivery_days = $2::jsonb, delivery_window = $3, notes = $4
       WHERE id = $5
       RETURNING *`,
      [
        JSON.stringify(cleanCatalog),
        JSON.stringify(days),
        String(deliveryWindow || existing[0].delivery_window),
        notes !== undefined ? String(notes) : existing[0].notes,
        req.user.coop_id,
      ]
    );

    await logAudit(
      req.user.org_name,
      `Updated cooperative catalog (${cleanCatalog.length} produce lines)`,
      "seller"
    );
    res.json({ cooperative: formatCoop(updated[0]) });
  } catch (err) {
    next(err);
  }
});

// Weekly Requests & Quotes
app.get("/api/requests", requireAuth, async (req, res, next) => {
  try {
    let rows;
    if (req.user.role === "admin" || req.user.role === "seller") {
      rows = await query("SELECT * FROM requests ORDER BY created_at DESC");
    } else {
      rows = await query("SELECT * FROM requests WHERE user_id = $1 ORDER BY created_at DESC", [
        req.user.id,
      ]);
    }

    let formatted = rows.map(formatRequest);
    if (req.user.role === "seller") {
      const coopRows = req.user.coop_id
        ? await query("SELECT catalog FROM cooperatives WHERE id = $1 LIMIT 1", [req.user.coop_id])
        : [];
      const catalog = coopRows[0]?.catalog || [];
      const produceIds = new Set(catalog.map((c) => c.produceId));
      formatted = formatted
        .filter((r) => (r.items || []).some((i) => produceIds.has(i.produceId)))
        .map((r) => ({
          ...r,
          quotes: (r.quotes || []).filter((q) => q.coopId === req.user.coop_id),
        }));
    }

    res.json({ requests: formatted });
  } catch (err) {
    next(err);
  }
});

app.post("/api/requests", requireAuth, async (req, res, next) => {
  try {
    const { title, deliveryWindow, grade = "Grade A", notes = "", items = [] } = req.body || {};
    const validItems = (Array.isArray(items) ? items : []).filter((i) => Number(i.qtyKg) > 0);
    if (!validItems.length) {
      return res.status(400).json({ error: "Select at least one produce item with quantity > 0." });
    }

    const knownIds = new Set(PRODUCE_CATALOG.map((p) => p.id));
    const invalid = validItems.find((i) => !knownIds.has(i.produceId));
    if (invalid) {
      return res.status(400).json({ error: "Invalid produce item in request." });
    }

    const enrichedItems = validItems.map((item) => {
      const ref = PRODUCE_CATALOG.find((p) => p.id === item.produceId);
      return {
        produceId: item.produceId,
        name: ref ? ref.name : item.produceId,
        qtyKg: Number(item.qtyKg),
      };
    });

    const wholesaleBenchmarkPhp = enrichedItems.reduce((sum, item) => {
      const ref = PRODUCE_CATALOG.find((p) => p.id === item.produceId);
      return sum + (ref ? ref.benchmarkWholesale : 70) * item.qtyKg;
    }, 0);

    const accreditedCoops = (await query("SELECT * FROM cooperatives WHERE status = 'Accredited'")).map(formatCoop);

    const reqId = `REQ-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;

    const quotes = accreditedCoops
      .map((coop, idx) => {
        let matched = 0;
        let totalPhp = 0;

        enrichedItems.forEach((reqItem) => {
          const entry = coop.catalog.find((c) => c.produceId === reqItem.produceId);
          const ref = PRODUCE_CATALOG.find((p) => p.id === reqItem.produceId);
          if (entry) {
            matched += 1;
            totalPhp += entry.pricePerKg * reqItem.qtyKg;
          } else {
            totalPhp += ((ref ? ref.farmgateAvg : 48) + 4) * reqItem.qtyKg;
          }
        });

        const fulfillmentPct = Math.round((matched / enrichedItems.length) * 100);
        if (fulfillmentPct === 0) return null;

        return {
          id: `q-${reqId}-${idx + 1}`,
          coopId: coop.id,
          coopName: coop.name,
          accreditationNo: coop.accreditationNo,
          fulfillmentPct,
          deliverySlot: `${coop.deliveryDays[0] || "Mon"} ${(coop.deliveryWindow.match(/^\d{1,2}:\d{2}/) || [coop.deliveryWindow])[0]}`,
          totalPhp,
          wholesaleBenchmarkPhp,
          note:
            fulfillmentPct === 100
              ? `100% direct match from ${coop.barangay} harvest.`
              : `Partial direct stock (${fulfillmentPct}%) with partner co-op fill.`,
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.fulfillmentPct - a.fulfillmentPct || a.totalPhp - b.totalPhp);

    const status = quotes.length > 0 ? "Quotes Ready" : "Open for Quotes";
    const inserted = await query(
      `INSERT INTO requests (id, user_id, title, delivery_window, grade, status, notes, items, quotes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9::jsonb)
       RETURNING *`,
      [
        reqId,
        req.user.id,
        String(title || "Weekly Institutional Produce Order").trim(),
        String(deliveryWindow || "Mon 6:00-7:30 AM"),
        String(grade),
        status,
        String(notes).trim(),
        JSON.stringify(enrichedItems),
        JSON.stringify(quotes),
      ]
    );

    const totalKg = enrichedItems.reduce((s, i) => s + i.qtyKg, 0);
    await logAudit(
      req.user.org_name,
      `Posted ${reqId} (${totalKg} kg across ${enrichedItems.length} produce lines)`,
      "user"
    );

    res.status(201).json({ request: formatRequest(inserted[0]) });
  } catch (err) {
    next(err);
  }
});

app.delete("/api/requests/:id", requireAuth, async (req, res, next) => {
  try {
    const reqId = req.params.id;
    const reqRows = await query("SELECT * FROM requests WHERE id = $1 LIMIT 1", [reqId]);
    const reqRow = reqRows[0];
    if (!reqRow) return res.status(404).json({ error: "Request not found." });
    if (req.user.role !== "admin" && reqRow.user_id !== req.user.id) {
      return res.status(403).json({ error: "Forbidden." });
    }
    await query("DELETE FROM requests WHERE id = $1", [reqId]);
    await logAudit(req.user.org_name, `Cancelled request ${reqId}`, req.user.role);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

app.post("/api/requests/:id/confirm", requireAuth, async (req, res, next) => {
  try {
    const reqId = req.params.id;
    const { quoteId } = req.body || {};

    const reqRows = await query("SELECT * FROM requests WHERE id = $1 LIMIT 1", [reqId]);
    const reqRow = reqRows[0];
    if (!reqRow) return res.status(404).json({ error: "Request not found." });
    if (req.user.role !== "admin" && reqRow.user_id !== req.user.id) {
      return res.status(403).json({ error: "Forbidden." });
    }

    const quotes = reqRow.quotes || [];
    const quote = quotes.find((q) => q.id === quoteId);
    if (!quote) return res.status(400).json({ error: "Selected quote not found." });

    const buyerRows = await query("SELECT org_name FROM users WHERE id = $1 LIMIT 1", [reqRow.user_id]);
    const buyerName = buyerRows[0].org_name || req.user.org_name;

    const coopRows = await query("SELECT * FROM cooperatives WHERE id = $1 LIMIT 1", [quote.coopId]);
    const coop = coopRows[0] ? formatCoop(coopRows[0]) : null;

    const reqItems = reqRow.items || [];
    const totalKg = reqItems.reduce((sum, i) => sum + Number(i.qtyKg), 0);
    const savingsPhp = Math.max(0, Number(quote.wholesaleBenchmarkPhp || 0) - Number(quote.totalPhp));

    const orderItems = reqItems.map((item) => {
      const catEntry = coop.catalog.find((c) => c.produceId === item.produceId);
      const ref = PRODUCE_CATALOG.find((p) => p.id === item.produceId);
      return {
        name: item.name,
        qtyKg: Number(item.qtyKg),
        unitPrice: catEntry ? catEntry.pricePerKg : ref ? ref.farmgateAvg : 48,
      };
    });

    const orderId = `ANV-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
    const insertedOrder = await query(
      `INSERT INTO orders (id, user_id, buyer_name, coop_id, coop_name, accreditation_no, delivery_window, stage, total_kg, total_php, savings_php, receipt_no, receipt_status, items, delivered_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'Confirmed', $8, $9, $10, 'Pending Delivery', 'Draft OR Prepared', $11::jsonb, $12)
       RETURNING *`,
      [
        orderId,
        reqRow.user_id,
        buyerName,
        quote.coopId,
        quote.coopName,
        quote.accreditationNo,
        quote.deliverySlot,
        totalKg,
        quote.totalPhp,
        savingsPhp,
        JSON.stringify(orderItems),
        `Scheduled ${quote.deliverySlot}`,
      ]
    );

    await query("DELETE FROM requests WHERE id = $1", [reqId]);
    await logAudit(
      buyerName,
      `Confirmed ${orderId} with ${quote.coopName} (₱${Number(quote.totalPhp).toLocaleString()})`,
      "user"
    );

    res.status(201).json({ order: formatOrder(insertedOrder[0]) });
  } catch (err) {
    next(err);
  }
});

// Orders
app.get("/api/orders", requireAuth, async (req, res, next) => {
  try {
    let rows;
    if (req.user.role === "admin") {
      rows = await query("SELECT * FROM orders ORDER BY created_at DESC");
    } else if (req.user.role === "seller") {
      rows = req.user.coop_id
        ? await query("SELECT * FROM orders WHERE coop_id = $1 ORDER BY created_at DESC", [
            req.user.coop_id,
          ])
        : [];
    } else {
      rows = await query("SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC", [
        req.user.id,
      ]);
    }
    res.json({ orders: rows.map(formatOrder) });
  } catch (err) {
    next(err);
  }
});

app.patch("/api/orders/:id/advance", requireAuth, async (req, res, next) => {
  try {
    const orderId = req.params.id;
    const rows = await query("SELECT * FROM orders WHERE id = $1 LIMIT 1", [orderId]);
    const order = rows[0];
    if (!order) return res.status(404).json({ error: "Order not found." });

    const isOwner = order.user_id === req.user.id;
    const isAdmin = req.user.role === "admin";
    const isSeller = req.user.role === "seller" && order.coop_id === req.user.coop_id;
    if (!isAdmin && !isOwner && !isSeller) {
      return res.status(403).json({ error: "Forbidden." });
    }

    const idx = ORDER_STAGES.indexOf(order.stage);
    const upcomingStage = ORDER_STAGES[idx + 1];
    if (isSeller && !isAdmin && upcomingStage === "Delivered") {
      return res.status(403).json({ error: "The buyer confirms final delivery receipt." });
    }
    if (!isAdmin && !isSeller && order.stage !== "In Transit") {
      return res.status(403).json({ error: "Buyers can confirm delivery once order is In Transit." });
    }
    if (idx === -1 || idx >= ORDER_STAGES.length - 1) {
      return res.status(400).json({ error: "Order is already delivered." });
    }

    const nextStage = ORDER_STAGES[idx + 1];
    const isNowDelivered = nextStage === "Delivered";
    const receiptNo =
      isNowDelivered && order.receipt_no === "Pending Delivery"
        ? `OR-${new Date().getFullYear()}-${String(Math.floor(10000 + Math.random() * 89999))}`
        : order.receipt_no;
    const receiptStatus = isNowDelivered ? "Audit Ready" : order.receipt_status;
    const deliveredAt = isNowDelivered
      ? `Delivered - ${new Date().toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" })}`
      : order.delivered_at;

    const updated = await query(
      `UPDATE orders
       SET stage = $1, receipt_no = $2, receipt_status = $3, delivered_at = $4
       WHERE id = $5
       RETURNING *`,
      [nextStage, receiptNo, receiptStatus, deliveredAt, orderId]
    );

    await logAudit(
      req.user.org_name,
      `Order ${orderId} updated to ${nextStage}${isNowDelivered ? ` (${receiptNo})` : ""}`,
      req.user.role
    );

    res.json({ order: formatOrder(updated[0]) });
  } catch (err) {
    next(err);
  }
});

// Reports & flags
const REPORT_TARGET_TYPES = ["cooperative", "user", "order"];
const REPORT_STATUSES = ["Open", "Reviewing", "Resolved", "Dismissed"];

function formatReport(row) {
  return {
    id: row.id,
    reporterId: row.reporter_id,
    reporterName: row.reporter_name,
    reporterRole: row.reporter_role,
    targetType: row.target_type,
    targetId: row.target_id,
    targetName: row.target_name,
    reason: row.reason,
    details: row.details,
    status: row.status,
    adminNote: row.admin_note,
    createdAt: row.created_at,
  };
}

app.post("/api/reports", requireAuth, async (req, res, next) => {
  try {
    const { targetType, targetId, targetName, reason, details = "" } = req.body || {};

    if (!REPORT_TARGET_TYPES.includes(String(targetType))) {
      return res.status(400).json({ error: "Invalid report target type." });
    }
    if (!String(targetId || "").trim() || !String(targetName || "").trim()) {
      return res.status(400).json({ error: "Report target is required." });
    }
    if (!String(reason || "").trim()) {
      return res.status(400).json({ error: "Please choose a reason for the report." });
    }
    if (String(details).length > 1000) {
      return res.status(400).json({ error: "Report details must be 1000 characters or fewer." });
    }

    const existing = await query(
      `SELECT id FROM reports
       WHERE reporter_id = $1 AND target_type = $2 AND target_id = $3 AND status IN ('Open','Reviewing')
       LIMIT 1`,
      [req.user.id, String(targetType), String(targetId)]
    );
    if (existing[0]) {
      return res.status(409).json({ error: "You already have an open report for this item. AniVest Admin is reviewing it." });
    }

    const rows = await query(
      `INSERT INTO reports (reporter_id, reporter_name, reporter_role, target_type, target_id, target_name, reason, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        req.user.id,
        req.user.org_name,
        req.user.role,
        String(targetType),
        String(targetId),
        String(targetName).slice(0, 200),
        String(reason).slice(0, 120),
        String(details).trim(),
      ]
    );

    await logAudit(req.user.org_name, `Filed a report on ${targetType} "${targetName}" (${reason})`, req.user.role);
    res.status(201).json({ report: formatReport(rows[0]) });
  } catch (err) {
    next(err);
  }
});

app.get("/api/reports", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const rows = await query("SELECT * FROM reports ORDER BY id DESC");
    res.json({ reports: rows.map(formatReport) });
  } catch (err) {
    next(err);
  }
});

app.patch("/api/reports/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const reportId = Number(req.params.id);
    const { status, adminNote } = req.body || {};

    if (status !== undefined && !REPORT_STATUSES.includes(status)) {
      return res.status(400).json({ error: "Invalid report status." });
    }
    if (adminNote !== undefined && String(adminNote).length > 1000) {
      return res.status(400).json({ error: "Admin note must be 1000 characters or fewer." });
    }

    const existing = await query("SELECT * FROM reports WHERE id = $1 LIMIT 1", [reportId]);
    if (!existing[0]) return res.status(404).json({ error: "Report not found." });

    const rows = await query(
      `UPDATE reports
       SET status = COALESCE($1, status),
           admin_note = COALESCE($2, admin_note),
           updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [status || null, adminNote !== undefined ? String(adminNote).trim() : null, reportId]
    );

    await logAudit(
      req.user.org_name,
      `Updated report #${reportId} to ${rows[0].status}${adminNote !== undefined ? " with an admin note" : ""}`,
      "admin"
    );
    res.json({ report: formatReport(rows[0]) });
  } catch (err) {
    next(err);
  }
});

// Admin endpoints
app.get("/api/admin/overview", requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const logs = await query("SELECT id, actor, action, role, created_at FROM audit_logs ORDER BY id DESC LIMIT 12");
    res.json({ activities: logs });
  } catch (err) {
    next(err);
  }
});

app.get("/api/admin/users", requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const rows = await query(
      `SELECT id, email, role, org_name, org_type, district, contact_person, phone, status, created_at, coop_id, avatar_url
       FROM users ORDER BY id DESC`
    );
    res.json({ users: rows });
  } catch (err) {
    next(err);
  }
});

app.delete("/api/admin/users/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const userId = Number(req.params.id);
    if (userId === req.user.id) return res.status(400).json({ error: "You cannot delete your own account." });
    const rows = await query("SELECT id, email, role FROM users WHERE id = $1 LIMIT 1", [userId]);
    if (!rows[0]) return res.status(404).json({ error: "User not found." });
    const orderCount = await query("SELECT COUNT(*)::int AS cnt FROM orders WHERE user_id = $1", [userId]);
    if ((orderCount[0]?.cnt || 0) > 0) {
      return res.status(400).json({ error: "Cannot delete an account with existing orders. Suspend it instead." });
    }
    await query("DELETE FROM requests WHERE user_id = $1", [userId]);
    await query("DELETE FROM users WHERE id = $1", [userId]);
    await logAudit(req.user.org_name, `Deleted account ${rows[0].email}`, "admin");
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

app.post("/api/admin/users", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const {
      email,
      password,
      role = "user",
      orgName,
      orgType = "Public Institution",
      district = "Zamboanga City",
      contactPerson,
      phone = "",
      status = "Verified",
      coopId = null,
    } = req.body || {};

    const normalizedEmail = String(email || "").trim().toLowerCase();
    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      return res.status(400).json({ error: "Valid email is required." });
    }
    if (!password || String(password).length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters." });
    }
    if (!["user", "admin", "seller"].includes(role)) {
      return res.status(400).json({ error: "Invalid role." });
    }

    const existing = await query("SELECT id FROM users WHERE email = $1 LIMIT 1", [normalizedEmail]);
    if (existing.length > 0) {
      return res.status(409).json({ error: "Email is already registered." });
    }

    const rows = await query(
      `INSERT INTO users (email, password_hash, role, org_name, org_type, district, contact_person, phone, status, coop_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id, email, role, org_name, org_type, district, contact_person, phone, status, created_at, coop_id, avatar_url`,
      [
        normalizedEmail,
        hashPassword(String(password)),
        role,
        String(orgName || (role === "admin" ? "AniVest Operations" : "Buyer Organization")).trim(),
        String(orgType).trim(),
        String(district).trim(),
        String(contactPerson || "Account Holder").trim(),
        String(phone).trim(),
        status,
        role === "seller" && coopId ? Number(coopId) : null,
      ]
    );

    await logAudit(req.user.org_name, `Created ${role} account (${normalizedEmail})`, "admin");
    res.status(201).json({ user: rows[0] });
  } catch (err) {
    next(err);
  }
});

app.patch("/api/admin/users/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const userId = Number(req.params.id);
    const { status, role } = req.body || {};

    if (status && !["Verified", "Pending Verification", "Suspended"].includes(status)) {
      return res.status(400).json({ error: "Invalid user status." });
    }
    if (role && !["user", "admin", "seller"].includes(role)) {
      return res.status(400).json({ error: "Invalid role." });
    }
    if (userId === req.user.id && status === "Suspended") {
      return res.status(400).json({ error: "You cannot suspend your own active admin account." });
    }
    if (userId === req.user.id && role && role !== "admin") {
      return res.status(400).json({ error: "You cannot demote your own admin account." });
    }

    const rows = await query(
      `UPDATE users
       SET status = COALESCE($1, status),
           role = COALESCE($2, role)
       WHERE id = $3
       RETURNING id, email, role, org_name, org_type, district, contact_person, phone, status, created_at, coop_id, avatar_url`,
      [status || null, role || null, userId]
    );
    if (!rows[0]) return res.status(404).json({ error: "User not found." });

    await logAudit(req.user.org_name, `Updated ${rows[0].email} (${rows[0].role}, ${rows[0].status})`, "admin");
    res.json({ user: rows[0] });
  } catch (err) {
    next(err);
  }
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error("[anivest-api]", err);
  res.status(500).json({ error: err.message || "Internal server error." });
});

export default app;
