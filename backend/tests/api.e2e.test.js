process.env.NODE_ENV = "test";
const request = require("supertest");
const { app } = require("../src/app");
const { connectDatabase, disconnectDatabase } = require("../src/config/database");

beforeAll(async () => {
  await connectDatabase();
});

afterAll(async () => {
  await disconnectDatabase();
});

describe("Faxhion Enterprise API E2E Tests", () => {
  test("GET /api/v1/health returns ok with connected Prisma MongoDB", async () => {
    const res = await request(app).get("/api/v1/health");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.database).toContain("connected");
  });

  test("GET /api/v1/products supports filtering, sorting, and pagination", async () => {
    const res = await request(app).get(
      "/api/v1/products?category=women&sort=price_asc&page=1&limit=4"
    );
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.products)).toBe(true);
    expect(res.body.pagination).toHaveProperty("totalPages");
  });

  test("GET /api/v1/settings returns default CMS site settings", async () => {
    const res = await request(app).get("/api/v1/settings");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.settings).toHaveProperty("siteName");
  });

  test("POST /api/v1/coupons/validate computes WELCOME10 discount accurately", async () => {
    const res = await request(app)
      .post("/api/v1/coupons/validate")
      .send({ code: "WELCOME10", subtotal: 120 });
    expect(res.status).toBe(200);
    expect(res.body.discountAmount).toBe(12);
    expect(res.body.finalTotal).toBe(108);
  });

  test("RBAC rejects unauthenticated access to admin analytics and audit logs", async () => {
    const [analyticsRes, auditRes, usersRes] = await Promise.all([
      request(app).get("/api/v1/analytics/admin/overview"),
      request(app).get("/api/v1/audit-logs/admin"),
      request(app).get("/api/v1/users/admin/all"),
    ]);
    expect(analyticsRes.status).toBe(401);
    expect(auditRes.status).toBe(401);
    expect(usersRes.status).toBe(401);
  });

  test("Payment webhook rejects invalid HMAC signature with 401", async () => {
    const res = await request(app)
      .post("/api/v1/orders/webhook/payment")
      .set("x-payment-signature", "invalid_sig")
      .send({
        orderCode: "FX-20261217-0001",
        transactionId: "TX-TEST-1",
        status: "PAID",
      });
    expect(res.status).toBe(401);
  });

  test("Admin login succeeds and grants access to Analytics, Users, and Excel export", async () => {
    const loginRes = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "admin@faxhion.com", password: "Admin@123" });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.accessToken).toBeTruthy();

    const token = loginRes.body.accessToken;
    const overviewRes = await request(app)
      .get("/api/v1/analytics/admin/overview")
      .set("Authorization", `Bearer ${token}`);
    expect(overviewRes.status).toBe(200);
    expect(overviewRes.body.kpis).toHaveProperty("totalRevenue");

    const xlsxRes = await request(app)
      .get("/api/v1/analytics/admin/export-report.xlsx")
      .set("Authorization", `Bearer ${token}`);
    expect(xlsxRes.status).toBe(200);
    expect(xlsxRes.headers["content-type"]).toContain("spreadsheetml.sheet");
  });
});
