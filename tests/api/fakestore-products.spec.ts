import { test, expect } from "@playwright/test";
import Ajv from "ajv";
import dotenv from "dotenv";
import { Routes } from "../../api/endpoints/routes";
import { RandomDataUtil } from "../../utils/dataGenerator";
import { DataProvider } from "../../utils/DataReader";

dotenv.config();

test.describe("FakeStore Products API Tests", () => {
  const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
  const PRODUCT_ID = Number(process.env.PRODUCT_ID ?? 1);
  const LIMIT = Number(process.env.LIMIT ?? 3);

  test("GET - All Products @master @sanity @api", async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`);

    expect(response.status(), "Getting all products should return status 200").toBe(200);
    const products = await response.json();

    expect(Array.isArray(products), "Products response should be an array").toBeTruthy();
    expect(products.length, "At least one product should be returned").toBeGreaterThan(0);
    expect(products[0]).toEqual(expect.objectContaining({
      id: expect.any(Number),
      title: expect.any(String),
      price: expect.any(Number),
      category: expect.any(String),
      image: expect.any(String),
    }));
  });

  test("GET - Product by ID @master @sanity @api", async ({ request }) => {
    const route = Routes.GET_PRODUCT_BY_ID.replace("{id}", String(PRODUCT_ID));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), "Getting a product by ID should return status 200").toBe(200);
    const product = await response.json();

    expect(product.id).toBe(PRODUCT_ID);
    expect(product.title).toEqual(expect.any(String));
    expect(product.price).toEqual(expect.any(Number));
    expect(product.category).toEqual(expect.any(String));
    expect(product.image).toEqual(expect.any(String));
  });

  test("GET - Products with limit @master @regression @api", async ({ request }) => {
    const route = Routes.GET_PRODUCTS_WITH_LIMIT.replace("{limit}", String(LIMIT));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), "Limited product search should return status 200").toBe(200);
    const products = await response.json();

    expect(Array.isArray(products)).toBeTruthy();
    expect(products.length, "Product count should match the requested limit").toBe(LIMIT);
  });

  test("GET - Products sorted ascending @master @regression @api", async ({ request }) => {
    const route = Routes.GET_PRODUCTS_SORTED.replace("{order}", "asc");
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status()).toBe(200);
    const products = await response.json();
    const productIds = products.map((product: { id: number }) => product.id);

    expect(productIds.length).toBeGreaterThan(0);
    expect(productIds).toEqual([...productIds].sort((a: number, b: number) => a - b));
  });

  test("GET - Products sorted descending @master @regression @api", async ({ request }) => {
    const route = Routes.GET_PRODUCTS_SORTED.replace("{order}", "desc");
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status()).toBe(200);
    const products = await response.json();
    const productIds = products.map((product: { id: number }) => product.id);

    expect(productIds.length).toBeGreaterThan(0);
    expect(productIds).toEqual([...productIds].sort((a: number, b: number) => b - a));
  });

  test("GET - All product categories @master @sanity @api", async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CATEGORIES}`);

    expect(response.status()).toBe(200);
    const categories = await response.json();

    expect(Array.isArray(categories)).toBeTruthy();
    expect(categories.length).toBeGreaterThan(0);
    expect(categories.every((category: unknown) => typeof category === "string")).toBeTruthy();
  });

  test("GET - Products by category @master @regression @api", async ({ request }) => {
    const category = "electronics";
    const route = Routes.GET_PRODUCTS_BY_CATEGORY.replace("{category}", category);
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status()).toBe(200);
    const products = await response.json();

    expect(Array.isArray(products)).toBeTruthy();
    expect(products.length).toBeGreaterThan(0);
    expect(products.every((product: { category: string }) => product.category === category)).toBeTruthy();
  });

  test("POST - Create Product @master @regression @api", async ({ request }) => {
    const payload = RandomDataUtil.generateProductPayload();
    const response = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: payload });

    expect(response.status()).toBe(201);
    const createdProduct = await response.json();

    expect(createdProduct.id).toEqual(expect.any(Number));
    expect(createdProduct).toEqual(expect.objectContaining(payload));
  });

  test("PUT - Update Product @master @regression @api", async ({ request }) => {
    const payload = RandomDataUtil.generateUpdatedProductPayload();
    const route = Routes.UPDATE_PRODUCT.replace("{id}", String(PRODUCT_ID));
    const response = await request.put(`${BASE_URL}${route}`, { data: payload });

    expect(response.status()).toBe(200);
    const updatedProduct = await response.json();

    expect(updatedProduct.id).toBe(PRODUCT_ID);
    expect(updatedProduct.title).toBe(payload.title);
    expect(updatedProduct.price).toBe(payload.price);
    expect(updatedProduct.description).toBe(payload.description);
    expect(updatedProduct.image).toBe(payload.image);
    expect(updatedProduct.category).toBe(payload.category);
  });

  test("DELETE - Product @master @regression @api", async ({ request }) => {
    const route = Routes.DELETE_PRODUCT.replace("{id}", String(PRODUCT_ID));
    const response = await request.delete(`${BASE_URL}${route}`);

    expect(response.status()).toBe(200);
    const deletedProduct = await response.json();
    expect(deletedProduct.id).toBe(PRODUCT_ID);
  });

  test("SCHEMA - Product response @master @regression @api", async ({ request }) => {
    const route = Routes.GET_PRODUCT_BY_ID.replace("{id}", String(PRODUCT_ID));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status()).toBe(200);
    const product = await response.json();
    const schema = DataProvider.readJson("api/schemas/product_api_schema.json");
    const validate = new Ajv().compile(schema);
    const isValid = validate(product);

    expect(isValid, `Product response does not match schema: ${JSON.stringify(validate.errors)}`).toBeTruthy();
  });

  test("WORKFLOW - Product CRUD @master @end-to-end @api", async ({ request }) => {
    const productPayload = RandomDataUtil.generateProductPayload();
    const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: productPayload });

    expect(createResponse.status()).toBe(201);
    const createdProduct = await createResponse.json();
    const productId = createdProduct.id as number;

    expect(productId).toEqual(expect.any(Number));
    expect(createdProduct).toEqual(expect.objectContaining(productPayload));

    const updatePayload = RandomDataUtil.generateUpdatedProductPayload();
    const updateRoute = Routes.UPDATE_PRODUCT.replace("{id}", String(productId));
    const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatePayload });

    expect(updateResponse.status()).toBe(200);
    const updatedProduct = await updateResponse.json();
    expect(updatedProduct.id).toBe(productId);
    expect(updatedProduct.title).toBe(updatePayload.title);
    expect(updatedProduct.price).toBe(updatePayload.price);
    expect(updatedProduct.description).toBe(updatePayload.description);
    expect(updatedProduct.image).toBe(updatePayload.image);
    expect(updatedProduct.category).toBe(updatePayload.category);

    const deleteRoute = Routes.DELETE_PRODUCT.replace("{id}", String(productId));
    const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);

    expect(deleteResponse.status()).toBe(200);
  });
});
