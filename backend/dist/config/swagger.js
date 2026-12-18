"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const path = require("path");
const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");
const { env } = require("./env");
const options = {
    swaggerDefinition: {
        openapi: "3.0.0",
        info: {
            title: "Faxhion E-Commerce API",
            version: "2.0.0",
            description: "Enterprise REST API documentation for Faxhion Storefront & Admin Portal",
        },
        servers: [
            {
                url: `${env.appBaseUrl}/api/v1`,
                description: "API v1",
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                },
            },
        },
    },
    apis: [path.resolve(__dirname, "../modules/**/*.routes.{ts,js}")],
};
const specs = swaggerJsdoc(options);
function setupSwagger(app) {
    app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(specs));
}
module.exports = { setupSwagger };
//# sourceMappingURL=swagger.js.map