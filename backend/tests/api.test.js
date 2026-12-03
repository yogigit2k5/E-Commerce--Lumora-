require("dotenv").config();

const test = require("node:test");
const assert = require("node:assert/strict");

const BASE_URL =
    process.env.TEST_API_URL ||
    "http://localhost:5000/api";

async function request(endpoint, options = {}) {

    const response = await fetch(
        `${BASE_URL}${endpoint}`,
        options
    );

    const data = await response.json();

    return {
        status: response.status,
        data
    };
}

test("Backend and database health", async () => {

    const result = await request("/health");

    assert.equal(result.status, 200);
    assert.equal(result.data.database, "Connected");

});

test("Product catalogue loads", async () => {

    const result = await request("/products");

    assert.equal(result.status, 200);

    assert.ok(
        Array.isArray(result.data.products)
    );

    assert.ok(result.data.total > 0);

});

test("Categories load successfully", async () => {

    const result = await request("/categories");

    assert.equal(result.status, 200);

    assert.ok(result.data.categories.length > 0);

});

test("Product search works", async () => {

    const result = await request(
        "/products?search=serum"
    );

    assert.equal(result.status, 200);

    assert.ok(result.data.products.length > 0);

    for (const product of result.data.products) {

        assert.ok(
            `${product.name} ${product.brand}`
                .toLowerCase()
                .includes("serum")
        );
    }

});

test("Product price sorting works", async () => {

    const result = await request(
        "/products?sort=price-low&limit=12"
    );

    assert.equal(result.status, 200);

    const products = result.data.products;

    for (let i = 1; i < products.length; i++) {

        assert.ok(
            products[i].price >= products[i - 1].price
        );
    }

});

test("Price filtering works", async () => {

    const result = await request(
        "/products?maxPrice=500"
    );

    assert.equal(result.status, 200);

    for (const product of result.data.products) {

        assert.ok(product.price <= 500);
    }

});

test("Pagination works", async () => {

    const result = await request(
        "/products?page=1&limit=5"
    );

    assert.equal(result.status, 200);

    assert.ok(result.data.products.length <= 5);

});

test("Invalid product ID is rejected", async () => {

    const result = await request(
        "/products/invalid-id"
    );

    assert.equal(result.status, 400);

});

test("Invalid login is rejected", async () => {

    const result = await request("/auth/login", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            email: "nonexistent@example.invalid",
            password: "InvalidPassword123"
        })
    });

    assert.equal(result.status, 401);

});

test("Unauthenticated cart access is blocked", async () => {

    const result = await request("/cart");

    assert.equal(result.status, 401);

});

test("Unauthenticated wishlist access is blocked", async () => {

    const result = await request("/wishlist");

    assert.equal(result.status, 401);

});

test("Unauthenticated order access is blocked", async () => {

    const result = await request("/orders/my");

    assert.equal(result.status, 401);

});

test("Unauthenticated admin access is blocked", async () => {

    const result = await request("/admin/dashboard");

    assert.equal(result.status, 401);

});

test(
    "Administrator login and authorization",
    {
        skip: !process.env.ADMIN_EMAIL ||
              !process.env.ADMIN_PASSWORD
    },
    async () => {

        const login = await request("/auth/login", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email: process.env.ADMIN_EMAIL,
                password: process.env.ADMIN_PASSWORD
            })
        });

        assert.equal(login.status, 200);

        assert.equal(login.data.user.role, "admin");

        assert.ok(login.data.token);

        const dashboard = await request(
            "/admin/dashboard",
            {
                headers: {
                    Authorization:
                        `Bearer ${login.data.token}`
                }
            }
        );

        assert.equal(dashboard.status, 200);

        assert.ok(
            typeof dashboard.data.totalProducts === "number"
        );
    }
);