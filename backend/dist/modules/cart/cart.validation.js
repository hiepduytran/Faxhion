"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { z } = require("zod");
const cartItemSchema = z.object({
    itemKey: z.string().trim().min(1).optional(),
    itemId: z.coerce.number().int().min(0).optional(),
    size: z.string().trim().optional(),
    color: z.string().trim().optional(),
    quantity: z.coerce.number().int().min(1).optional().default(1),
});
module.exports = {
    cartItemSchema,
};
//# sourceMappingURL=cart.validation.js.map