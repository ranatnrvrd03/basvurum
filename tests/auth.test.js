const request = require("supertest");
const jwt = require("jsonwebtoken");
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

describe("POST /auth/login", () => {
  beforeEach(async () => {
    await request(app).post("/auth/register").send(user);
  });

  test("doğru bilgilerle token döner", async () => {
    const res = await request(app).post("/auth/login").send(user);

    expect(res.statusCode).toBe(200);
    expect(typeof res.body.token).toBe("string");
  });

  test("token içinde doğru userId var", async () => {
    const res = await request(app).post("/auth/login").send(user);
    const payload = jwt.verify(res.body.token, process.env.JWT_SECRET);

    expect(payload.userId).toBe(1);
  });

  test("yanlış şifre için 401 döner", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({ ...user, password: "yanlis-sifre-123" });

    expect(res.statusCode).toBe(401);
  });

  test("kayıtlı olmayan email ile aynı 401 mesajı döner", async () => {
    const wrongPassword = await request(app)
      .post("/auth/login")
      .send({ ...user, password: "yanlis-sifre-123" });

    const unknownEmail = await request(app)
      .post("/auth/login")
      .send({ email: "yok@example.com", password: "gizli-sifre-123" });

    expect(unknownEmail.statusCode).toBe(401);
    expect(unknownEmail.body.error).toBe(wrongPassword.body.error);
  });
});