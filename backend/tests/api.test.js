const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const jwt = require("jsonwebtoken");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret-key-for-vethathiri-yoga-centre-32chars";
process.env.CLIENT_URL = "http://localhost:5173";

const Admin = require("../src/models/Admin");
const Student = require("../src/models/Student");
const { createApp } = require("../src/app");

const startTestServer = async () => {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  return { server, baseUrl };
};

const jsonRequest = async (baseUrl, path, { method = "GET", body, token } = {}) => {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));
  return { status: response.status, data };
};

test("API health check and public courses endpoint", async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const health = await jsonRequest(baseUrl, "/api/health");
    assert.equal(health.status, 200);
    assert.equal(health.data.success, true);

    const courses = await jsonRequest(baseUrl, "/api/courses");
    assert.equal(courses.status, 200);
    assert.ok(Array.isArray(courses.data.data));
    assert.deepEqual(
      courses.data.data.map((course) => [course.name, course.duration]),
      [
        ["Foundation", "3-4 weeks"],
        ["Kayakalpa", "Every month, 2nd Sunday, 10:00 AM to 1:00 PM"],
        ["BrahmaGnanam", "4 months"],
        ["Diploma (Jain University)", "1 year"],
        ["M.VOC (Central University)", "2 years"],
      ]
    );
  } finally {
    server.close();
  }
});

test("Protected admin routes reject unauthenticated requests", async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const stats = await jsonRequest(baseUrl, "/api/students/stats");
    assert.equal(stats.status, 401);

    const list = await jsonRequest(baseUrl, "/api/students");
    assert.equal(list.status, 401);

    const me = await jsonRequest(baseUrl, "/api/auth/me");
    assert.equal(me.status, 401);
  } finally {
    server.close();
  }
});

test("Student registration validation rejects invalid payloads", async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const res = await jsonRequest(baseUrl, "/api/students", {
      method: "POST",
      body: {
        fullName: "A",
        age: 2,
        gender: "Unknown",
        mobileNumber: "123",
        email: "not-an-email",
        address: "no",
        aadhaarNumber: "12345678901",
        yogaCourse: "Invalid Course",
        registrationDate: "not-a-date",
      },
    });
    assert.equal(res.status, 400);
    assert.equal(res.data.success, false);
    assert.ok(Array.isArray(res.data.errors));
    assert.ok(res.data.errors.length >= 6);
  } finally {
    server.close();
  }
});

test("Admin password hashing & student CRUD flows with stubbed models", async () => {
  const { server, baseUrl } = await startTestServer();

  // Save originals so tests remain isolated
  const origAdminFindOne = Admin.findOne;
  const origAdminFindById = Admin.findById;
  const origStudentCreate = Student.create;
  const origStudentFind = Student.find;
  const origStudentCount = Student.countDocuments;
  const origStudentFindById = Student.findById;
  const origStudentUpdate = Student.findByIdAndUpdate;
  const origStudentDelete = Student.findByIdAndDelete;
  const origStudentAggregate = Student.aggregate;

  try {
    const passwordHash = await Admin.hashPassword("StrongPass@123");
    assert.notEqual(passwordHash, "StrongPass@123");

    const fakeAdminId = "676000000000000000000001";
    const fakeAdmin = {
      _id: fakeAdminId,
      name: "Centre Admin",
      email: "admin@vethathiriyoga.org",
      role: "admin",
      passwordHash,
      lastLoginAt: null,
      comparePassword(plain) {
        return Admin.schema.methods.comparePassword.call(this, plain);
      },
      save: async function save() {
        return this;
      },
      toSafeObject() {
        return Admin.schema.methods.toSafeObject.call(this);
      },
    };

    Admin.findOne = () => ({ select: async () => fakeAdmin });
    Admin.findById = async (id) => (id === fakeAdminId ? fakeAdmin : null);

    // 1. Wrong password rejected
    const badLogin = await jsonRequest(baseUrl, "/api/auth/login", {
      method: "POST",
      body: { email: "admin@vethathiriyoga.org", password: "wrong-password" },
    });
    assert.equal(badLogin.status, 401);

    // 2. Valid login issues JWT and never leaks passwordHash
    const goodLogin = await jsonRequest(baseUrl, "/api/auth/login", {
      method: "POST",
      body: { email: "admin@vethathiriyoga.org", password: "StrongPass@123" },
    });
    assert.equal(goodLogin.status, 200);
    assert.ok(goodLogin.data.token);
    assert.equal(goodLogin.data.admin.passwordHash, undefined);

    const decoded = jwt.verify(goodLogin.data.token, process.env.JWT_SECRET);
    assert.equal(decoded.sub, fakeAdminId);
    const token = goodLogin.data.token;

    // 3. In-memory student store to test Create / Read / Update / Delete / Stats
    const fakeStudentId = "676000000000000000000010";
    const store = new Map();

    Student.create = async (payload) => {
      const record = {
        _id: fakeStudentId,
        ...payload,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      store.set(record._id, record);
      return record;
    };

    Student.find = () => ({
      sort: () => ({
        skip: () => ({
          limit: () => ({
            lean: async () => Array.from(store.values()),
            select: () => ({ lean: async () => Array.from(store.values()) }),
          }),
        }),
        limit: () => ({
          select: () => ({ lean: async () => Array.from(store.values()) }),
        }),
      }),
    });
    Student.countDocuments = async (query = {}) => {
      if (query.status) {
        return Array.from(store.values()).filter((s) => s.status === query.status)
          .length;
      }
      return store.size;
    };
    Student.aggregate = async () => [
      { _id: "Kayakalpa", count: store.size },
    ];
    Student.findById = (id) => ({
      lean: async () => store.get(id) || null,
    });
    Student.findByIdAndUpdate = (id, updates) => ({
      lean: async () => {
        const existing = store.get(id);
        if (!existing) return null;
        const updated = { ...existing, ...updates };
        store.set(id, updated);
        return updated;
      },
    });
    Student.findByIdAndDelete = (id) => ({
      lean: async () => {
        const existing = store.get(id);
        if (!existing) return null;
        store.delete(id);
        return existing;
      },
    });

    // Public registration
    const created = await jsonRequest(baseUrl, "/api/students", {
      method: "POST",
      body: {
        fullName: "Meenakshi Sundaram",
        age: 42,
        gender: "Female",
        mobileNumber: "9840123456",
        aadhaarNumber: "234567890123",
        email: "meenakshi@example.com",
        address: "12 Temple Street, Pollachi",
        yogaCourse: "Kayakalpa",
        registrationDate: "2026-12-19",
      },
    });
    assert.equal(created.status, 201);
    assert.equal(created.data.data.fullName, "Meenakshi Sundaram");
    assert.equal(created.data.data.email, undefined); // Safe public response
    assert.equal(created.data.data.aadhaarNumber, undefined);

    // Get all students (admin)
    const listRes = await jsonRequest(baseUrl, "/api/students?search=Meenakshi", {
      token,
    });
    assert.equal(listRes.status, 200);
    assert.equal(listRes.data.data.length, 1);
    assert.equal(listRes.data.data[0].aadhaarNumber, "234567890123");

    // Get by ID (invalid format returns 400)
    const badIdRes = await jsonRequest(baseUrl, "/api/students/invalid-id", {
      token,
    });
    assert.equal(badIdRes.status, 400);

    // Get by ID (valid)
    const singleRes = await jsonRequest(
      baseUrl,
      `/api/students/${fakeStudentId}`,
      { token }
    );
    assert.equal(singleRes.status, 200);
    assert.equal(singleRes.data.data.email, "meenakshi@example.com");

    // Dashboard stats
    const statsRes = await jsonRequest(baseUrl, "/api/students/stats", { token });
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.data.data.totalStudents, 1);
    assert.equal(statsRes.data.data.activeStudents, 1);
    assert.equal(statsRes.data.data.availableCourses, 5);

    // Update student
    const updateRes = await jsonRequest(
      baseUrl,
      `/api/students/${fakeStudentId}`,
      {
        method: "PUT",
        token,
        body: {
          fullName: "Meenakshi S.",
          age: 43,
          gender: "Female",
          mobileNumber: "9840123456",
          aadhaarNumber: "987654321098",
          email: "meenakshi@example.com",
          address: "12 Temple Street, Pollachi",
          yogaCourse: "Kayakalpa",
          registrationDate: "2026-12-19",
          status: "Inactive",
        },
      }
    );
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.data.data.fullName, "Meenakshi S.");
    assert.equal(updateRes.data.data.status, "Inactive");
    assert.equal(updateRes.data.data.aadhaarNumber, "987654321098");

    // Delete student
    const deleteRes = await jsonRequest(
      baseUrl,
      `/api/students/${fakeStudentId}`,
      { method: "DELETE", token }
    );
    assert.equal(deleteRes.status, 200);
    assert.equal(store.size, 0);
  } finally {
    Admin.findOne = origAdminFindOne;
    Admin.findById = origAdminFindById;
    Student.create = origStudentCreate;
    Student.find = origStudentFind;
    Student.countDocuments = origStudentCount;
    Student.findById = origStudentFindById;
    Student.findByIdAndUpdate = origStudentUpdate;
    Student.findByIdAndDelete = origStudentDelete;
    Student.aggregate = origStudentAggregate;
    server.close();
  }
});
