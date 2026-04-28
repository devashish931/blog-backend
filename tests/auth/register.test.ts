import request from "supertest";
import app from "../../src/app";
import { buildRegisterUser } from "@tests/helpers/factories/user.factory";
import { IUser } from "@shared/types/auth";

type TestCase = [string, Partial<IUser>, number];

describe("POST /auth/register",()=>{
    
        const cases: TestCase[] = [
            ["missing name", {name:undefined}, 400],
            ["missing email", {email:undefined}, 400],
            ["missing username", {username:undefined}, 400],
            ["missing password", {password:undefined}, 400],
            ["short name", {name:'ab'}, 400],
            ["long name", {name: "ab".repeat(26)}, 400],
            ["short username", {username:'ab'}, 400],
            ["long username", {username: "ab".repeat(26)}, 400],
            ["wrong email", {email:"testUser.com"}, 400],
            ["short password", {password:"12345"}, 400],
            ["long password", {password:"12".repeat(17)}, 400],
        ]

        test.each(cases)(
            "should fail for %s",
            async (_, overwrites, expectedStatus) => {
                const body = buildRegisterUser(overwrites as Record<string,any>);
                const response = await request(app).post("/auth/register").send(body);
                expect(response.status).toBe(expectedStatus);
                expect(response.body).toMatchObject({
                    success: false,
                    message: "Invalid data",
                    data:{code: "VALIDATION_ERROR"}
                })

            }
        )

        test("should register successfully", async() => {
            const body = buildRegisterUser({});
            const response = await request(app).post("/auth/register").send(body);
            console.log('response', response.body);
            
            expect(response.status).toBe(201);
            expect(response.body).toMatchObject({
                success: true,
                message: "User registered successfully",
            })

        })
})

