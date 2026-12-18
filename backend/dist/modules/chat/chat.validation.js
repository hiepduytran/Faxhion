"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { z } = require("zod");
const sendMessageSchema = z.object({
    content: z.string().trim().min(1, "Message cannot be empty").max(1000),
    shopId: z.string().trim().optional(),
    productId: z.coerce.number().int().optional(),
});
module.exports = { sendMessageSchema };
//# sourceMappingURL=chat.validation.js.map