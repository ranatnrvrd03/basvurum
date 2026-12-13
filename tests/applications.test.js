const request = require("supertest");
const app = require("../src/app");
const pool = require("../src/db");

beforeEach(async () => {
  await pool.query("TRUNCATE applications RESTART IDENTITY");
});

afterAll(async () => {
  await pool.end();
});

describe("POST /applications", () => {
  test("geçerli başvuruyu kaydeder ve 201 döner", async () => {
    const res = await request(app)
      .post("/applications")
      .send({ company: "Acme", position: "Junior Backend Developer" });

    expect(res.statusCode).toBe(201);
    expect(res.body.id).toBe(1);
    expect(res.body.company).toBe("Acme");
    expect(res.body.status).toBe("applied");
    expect(res.body.applied_at).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test("company eksikse 400 döner", async () => {
    const res = await request(app)
      .post("/applications")
      .send({ position: "Junior Backend Developer" });

    expect(res.statusCode).toBe(400);
  });

  test("geçersiz status için 400 döner", async () => {
    const res = await request(app)
      .post("/applications")
      .send({ company: "Acme", position: "Junior", status: "beklemede" });

    expect(res.statusCode).toBe(400);
  });
});