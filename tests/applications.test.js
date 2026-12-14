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

describe("GET /applications", () => {
  test("boş tabloda boş dizi döner", async () => {
    const res = await request(app).get("/applications");

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual([]);
  });

  test("eklenen başvuruları listeler", async () => {
    await request(app).post("/applications").send({ company: "Acme", position: "Junior" });
    await request(app).post("/applications").send({ company: "Globex", position: "Intern" });

    const res = await request(app).get("/applications");

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(2);
  });
});

describe("GET /applications/:id", () => {
  test("var olan başvuruyu döner", async () => {
    await request(app).post("/applications").send({ company: "Acme", position: "Junior" });

    const res = await request(app).get("/applications/1");

    expect(res.statusCode).toBe(200);
    expect(res.body.company).toBe("Acme");
  });

  test("olmayan id için 404 döner", async () => {
    const res = await request(app).get("/applications/999");

    expect(res.statusCode).toBe(404);
  });

  test("sayı olmayan id için 400 döner", async () => {
    const res = await request(app).get("/applications/abc");

    expect(res.statusCode).toBe(400);
  });
});