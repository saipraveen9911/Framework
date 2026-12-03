import { test, expect } from "@playwright/test";
import Ajv from "ajv";
import dotenv from "dotenv";
import { Routes } from "../../api/endpoints/routes";
import { RandomDataUtil } from "../../utils/dataGenerator";
import { DataProvider } from "../../utils/DataReader";

dotenv.config();

test.describe("FakeStore Carts API Tests", () => {
  const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
  const CART_ID = Number(process.env.CART_ID ?? 1);
  const USER_ID = Number(process.env.USER_ID ?? 1);
  const LIMIT = Number(process.env.LIMIT ?? 3);
  const START_DATE = process.env.START_DATE || "2019-12-10";
  const END_DATE = process.env.END_DATE || "2020-10-10";

  test("GET - All Carts @master @sanity @api", async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CARTS}`);

    expect(response.status()).toBe(200);
    const carts = await response.json();

    expect(Array.isArray(carts)).toBeTruthy();
    expect(carts.length).toBeGreaterThan(0);
  });

  test("GET - Cart by ID @master @sanity @api", async ({ request }) => {
    const route = Routes.GET_CART_BY_ID.replace("{id}", String(CART_ID));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status()).toBe(200);
    const cart = await response.json();
    expect(cart.id).toBe(CART_ID);
  });

  test("GET - Carts by date range @master @regression @api", async ({ request }) => {
    const route = Routes.GET_CARTS_BY_DATE_RANGE
      .replace("{startdate}", START_DATE)
      .replace("{enddate}", END_DATE);
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status()).toBe(200);
    const carts = await response.json();

    expect(Array.isArray(carts)).toBeTruthy();
    for (const cart of carts) {
      const cartDate = new Date(cart.date).getTime();
      expect(cartDate).toBeGreaterThanOrEqual(new Date(START_DATE).getTime());
      expect(cartDate).toBeLessThanOrEqual(new Date(`${END_DATE}T23:59:59.999Z`).getTime());
    }
  });

  test("GET - Carts by user @master @regression @api", async ({ request }) => {
    const route = Routes.GET_USER_CART.replace("{userId}", String(USER_ID));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status()).toBe(200);
    const carts = await response.json();

    expect(Array.isArray(carts)).toBeTruthy();
    for (const cart of carts) {
      expect(cart.userId).toBe(USER_ID);
    }
  });

  test("GET - Carts with limit @master @regression @api", async ({ request }) => {
    const route = Routes.GET_CARTS_WITH_LIMIT.replace("{limit}", String(LIMIT));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status()).toBe(200);
    const carts = await response.json();
    expect(Array.isArray(carts)).toBeTruthy();
    expect(carts.length).toBe(LIMIT);
  });

  test("GET - Carts sorted ascending @master @regression @api", async ({ request }) => {
    const route = Routes.GET_CARTS_SORTED.replace("{order}", "asc");
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status()).toBe(200);
    const carts = await response.json();
    const cartIds = carts.map((cart: { id: number }) => cart.id);

    expect(cartIds.length).toBeGreaterThan(0);
    expect(cartIds).toEqual([...cartIds].sort((a: number, b: number) => a - b));
  });

  test("GET - Carts sorted descending @master @regression @api", async ({ request }) => {
    const route = Routes.GET_CARTS_SORTED.replace("{order}", "desc");
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status()).toBe(200);
    const carts = await response.json();
    const cartIds = carts.map((cart: { id: number }) => cart.id);

    expect(cartIds.length).toBeGreaterThan(0);
    expect(cartIds).toEqual([...cartIds].sort((a: number, b: number) => b - a));
  });

  test("POST - Create Cart @master @regression @api", async ({ request }) => {
    const payload = RandomDataUtil.generateCartPayload(USER_ID);
    const response = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: payload });

    expect(response.status()).toBe(201);
    const createdCart = await response.json();

    expect(createdCart.id).toEqual(expect.any(Number));
    expect(createdCart.userId).toBe(payload.userId);
    expect(createdCart.products).toEqual(payload.products);
  });

  test("PUT - Update Cart @master @regression @api", async ({ request }) => {
    const payload = RandomDataUtil.generateUpdatedCartPayload(USER_ID);
    const route = Routes.UPDATE_CART.replace("{id}", String(CART_ID));
    const response = await request.put(`${BASE_URL}${route}`, { data: payload });

    expect(response.status()).toBe(200);
    const updatedCart = await response.json();

    expect(updatedCart.id).toBe(CART_ID);
    expect(updatedCart.userId).toBe(payload.userId);
    expect(updatedCart.products).toEqual(payload.products);
    expect(updatedCart.products[0].quantity).toBe(payload.products[0].quantity);
  });

  test("DELETE - Cart @master @regression @api", async ({ request }) => {
    const route = Routes.DELETE_CART.replace("{id}", String(CART_ID));
    const response = await request.delete(`${BASE_URL}${route}`);

    expect(response.status()).toBe(200);
    const deletedCart = await response.json();
    expect(deletedCart.id).toBe(CART_ID);
  });

  test("SCHEMA - Cart response @master @regression @api", async ({ request }) => {
    const route = Routes.GET_CART_BY_ID.replace("{id}", String(CART_ID));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status()).toBe(200);
    const cart = await response.json();
    const schema = DataProvider.readJson("api/schemas/cart_api_schema.json");
    const validate = new Ajv().compile(schema);
    const isValid = validate(cart);

    expect(isValid, `Cart response does not match schema: ${JSON.stringify(validate.errors)}`).toBeTruthy();
  });

  test("WORKFLOW - Cart CRUD @master @end-to-end @api", async ({ request }) => {
    const cartPayload = RandomDataUtil.generateCartPayload(USER_ID);
    const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: cartPayload });

    expect(createResponse.status()).toBe(201);
    const createdCart = await createResponse.json();
    const cartId = createdCart.id as number;

    expect(cartId).toEqual(expect.any(Number));
    expect(createdCart.userId).toBe(cartPayload.userId);
    expect(createdCart.products).toEqual(cartPayload.products);

    const updatePayload = RandomDataUtil.generateUpdatedCartPayload(USER_ID);
    updatePayload.products[0].quantity = cartPayload.products[0].quantity + 1;
    const updateRoute = Routes.UPDATE_CART.replace("{id}", String(cartId));
    const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatePayload });

    expect(updateResponse.status()).toBe(200);
    const updatedCart = await updateResponse.json();
    expect(updatedCart.id).toBe(cartId);
    expect(updatedCart.userId).toBe(updatePayload.userId);
    expect(updatedCart.products).toEqual(updatePayload.products);
    expect(updatedCart.products[0].quantity).toBe(updatePayload.products[0].quantity);

    const deleteRoute = Routes.DELETE_CART.replace("{id}", String(cartId));
    const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);

    expect(deleteResponse.status()).toBe(200);
  });
});
