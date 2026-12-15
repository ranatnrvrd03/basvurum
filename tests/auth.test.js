const request = require("supertest");
const app = require("../src/app");
const pool = require("../src/db");

const user = { email: "rana@example.com", password: "gizli-sifre-123" };

beforeEach(async () => {
  await pool.query("TRUNCATE users RESTART IDENTITY CASCADE");
});

afterAll(async () => {
  await pool.end();
});

describe("POST /auth/register", () => {
  test("kullanıcıyı kaydeder ve şifreyi döndürmez", async () => {
    const res = await request(app).post("/auth/register").send(user);

    expect(res.statusCode).toBe(201);
    expect(res.body.email).toBe("rana@example.com");
    expect(res.body.password).toBeUndefined();
    expect(res.body.password_hash).toBeUndefined();
  });

  test("şifreyi düz metin olarak saklamaz", async () => {
    await request(app).post("/auth/register").send(user);

    const result = await pool.query("SELECT password_hash FROM users WHERE id = 1");

    expect(result.rows[0].password_hash).not.toBe(user.password);
  });

  test("aynı email ile ikinci kayıt 409 döner", async () => {
    await request(app).post("/auth/register").send(user);

    const res = await request(app)
      .post("/auth/register")
      .send({ ...user, email: "RANA@example.com" });

    expect(res.statusCode).toBe(409);
  });

  test("kısa şifre için 400 döner", async () => {
    const res = await request(app)
      .post("/auth/register")
      .send({ email: "rana@example.com", password: "123" });

    expect(res.statusCode).toBe(400);
  });

  test("geçersiz email için 400 döner", async () => {
    const res = await request(app)
      .post("/auth/register")
      .send({ email: "rana", password: "gizli-sifre-123" });

    expect(res.statusCode).toBe(400);
  });
});