const request = require("supertest");
const app = require("../src/app");
const pool = require("../src/db");

afterAll(async () => {
  await pool.end();
});

describe("Hata yönetimi", () => {
  test("olmayan endpoint için JSON 404 döner", async () => {
    const res = await request(app).get("/basvurular");

    expect(res.statusCode).toBe(404);
    expect(res.body.error).toBe("Endpoint bulunamadı");
  });

  test("bozuk JSON için 400 döner", async () => {
    const res = await request(app)
      .post("/applications")
      .set("Content-Type", "application/json")
      .send('{"company":');

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe("Geçersiz JSON");
  });

  test("geçersiz tarih için 400 döner", async () => {
    const res = await request(app)
      .post("/applications")
      .send({ company: "Acme", position: "Junior", applied_at: "dün" });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe("Geçersiz tarih");
  });
});