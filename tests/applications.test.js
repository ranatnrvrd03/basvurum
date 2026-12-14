const request = require("supertest");
const app = require("../src/app");
const pool = require("../src/db");

function createApplication(data = { company: "Acme", position: "Junior" }) {
  return request(app).post("/applications").send(data);
}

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
    await createApplication();
    await createApplication({ company: "Globex", position: "Intern" });

    const res = await request(app).get("/applications");

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(2);
  });
});

describe("GET /applications/:id", () => {
  test("var olan başvuruyu döner", async () => {
    await createApplication();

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

describe("PATCH /applications/:id", () => {
  test("sadece gönderilen alanı günceller", async () => {
    await createApplication();

    const res = await request(app)
      .patch("/applications/1")
      .send({ status: "interview" });

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("interview");
    expect(res.body.company).toBe("Acme");
  });

  test("olmayan id için 404 döner", async () => {
    const res = await request(app)
      .patch("/applications/999")
      .send({ status: "interview" });

    expect(res.statusCode).toBe(404);
  });

  test("geçersiz status için 400 döner", async () => {
    await createApplication();

    const res = await request(app)
      .patch("/applications/1")
      .send({ status: "beklemede" });

    expect(res.statusCode).toBe(400);
  });

  test("boş gövde için 400 döner", async () => {
    await createApplication();

    const res = await request(app).patch("/applications/1").send({});

    expect(res.statusCode).toBe(400);
  });
});

describe("DELETE /applications/:id", () => {
  test("başvuruyu siler ve 204 döner", async () => {
    await createApplication();

    const res = await request(app).delete("/applications/1");
    const after = await request(app).get("/applications/1");

    expect(res.statusCode).toBe(204);
    expect(after.statusCode).toBe(404);
  });

  test("olmayan id için 404 döner", async () => {
    const res = await request(app).delete("/applications/999");

    expect(res.statusCode).toBe(404);
  });
});