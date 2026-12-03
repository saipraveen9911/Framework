import { test, expect } from "@playwright/test";
import Ajv from "ajv";
import dotenv from "dotenv";
import { Routes } from "../../api/endpoints/routes";
import { RandomDataUtil } from "../../utils/dataGenerator";
import { DataProvider } from "../../utils/DataReader";

dotenv.config();

test.describe("FakeStore Users API Tests", () => {
  const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
  const USER_ID = Number(process.env.USER_ID ?? 1);
  const LIMIT = Number(process.env.LIMIT ?? 3);

  test("GET - All Users @master @sanity @api", async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_ALL_USERS}`);

    expect(response.status()).toBe(200);
    const users = await response.json();

    expect(Array.isArray(users)).toBeTruthy();
    expect(users.length).toBeGreaterThan(0);
  });

  test("GET - User by ID @master @sanity @api", async ({ request }) => {
    const route = Routes.GET_USER_BY_ID.replace("{id}", String(USER_ID));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status()).toBe(200);
    const user = await response.json();
    expect(user.id).toBe(USER_ID);
  });

  test("GET - Users with limit @master @regression @api", async ({ request }) => {
    const route = Routes.GET_USERS_WITH_LIMIT.replace("{limit}", String(LIMIT));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status()).toBe(200);
    const users = await response.json();
    expect(Array.isArray(users)).toBeTruthy();
    expect(users.length).toBe(LIMIT);
  });

  test("GET - Users sorted ascending @master @regression @api", async ({ request }) => {
    const route = Routes.GET_USERS_SORTED.replace("{order}", "asc");
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status()).toBe(200);
    const users = await response.json();
    const userIds = users.map((user: { id: number }) => user.id);

    expect(userIds.length).toBeGreaterThan(0);
    expect(userIds).toEqual([...userIds].sort((a: number, b: number) => a - b));
  });

  test("GET - Users sorted descending @master @regression @api", async ({ request }) => {
    const route = Routes.GET_USERS_SORTED.replace("{order}", "desc");
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status()).toBe(200);
    const users = await response.json();
    const userIds = users.map((user: { id: number }) => user.id);

    expect(userIds.length).toBeGreaterThan(0);
    expect(userIds).toEqual([...userIds].sort((a: number, b: number) => b - a));
  });

  test("POST - Create User @master @regression @api", async ({ request }) => {
    const payload = RandomDataUtil.generateUserPayload();
    const response = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: payload });

    expect(response.status()).toBe(201);
    const createdUser = await response.json();

    expect(createdUser.id).toEqual(expect.any(Number));
  });

  test("PUT - Update User @master @regression @api", async ({ request }) => {
    const payload = RandomDataUtil.generateUserUpdatePayload();
    const route = Routes.UPDATE_USER.replace("{id}", String(USER_ID));
    const response = await request.put(`${BASE_URL}${route}`, { data: payload });

    expect(response.status()).toBe(200);
    const updatedUser = await response.json();

    expect(updatedUser.email).toBe(payload.email);
    expect(updatedUser.username).toBe(payload.username);
    expect(updatedUser.name).toEqual(payload.name);
    expect(updatedUser.address).toEqual(payload.address);
    expect(updatedUser.phone).toBe(payload.phone);
  });

  test("DELETE - User @master @regression @api", async ({ request }) => {
    const route = Routes.DELETE_USER.replace("{id}", String(USER_ID));
    const response = await request.delete(`${BASE_URL}${route}`);

    expect(response.status()).toBe(200);
    const deletedUser = await response.json();
    expect(deletedUser.id).toBe(USER_ID);
  });

  test("SCHEMA - User response @master @regression @api", async ({ request }) => {
    const route = Routes.GET_USER_BY_ID.replace("{id}", String(USER_ID));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status()).toBe(200);
    const user = await response.json();
    const schema = DataProvider.readJson("api/schemas/user_api_schema.json");
    const validate = new Ajv().compile(schema);
    const isValid = validate(user);

    expect(isValid, `User response does not match schema: ${JSON.stringify(validate.errors)}`).toBeTruthy();
  });

  test("WORKFLOW - User CRUD @master @end-to-end @api", async ({ request }) => {
    const userPayload = RandomDataUtil.generateUserPayload();
    const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: userPayload });

    expect(createResponse.status()).toBe(201);
    const createdUser = await createResponse.json();
    const userId = createdUser.id as number;

    expect(userId).toEqual(expect.any(Number));

    const updatePayload = RandomDataUtil.generateUserUpdatePayload();
    const updateRoute = Routes.UPDATE_USER.replace("{id}", String(userId));
    const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatePayload });

    expect(updateResponse.status()).toBe(200);
    const updatedUser = await updateResponse.json();
    expect(updatedUser.email).toBe(updatePayload.email);
    expect(updatedUser.username).toBe(updatePayload.username);
    expect(updatedUser.name).toEqual(updatePayload.name);
    expect(updatedUser.address).toEqual(updatePayload.address);
    expect(updatedUser.phone).toBe(updatePayload.phone);

    const deleteRoute = Routes.DELETE_USER.replace("{id}", String(userId));
    const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);

    expect(deleteResponse.status()).toBe(200);
  });
});
