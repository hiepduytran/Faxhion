"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const { prisma } = require("../../config/database");
async function getNextSequence(name, fallbackCurrentMax = 0) {
    const existing = await prisma.counter.findUnique({ where: { id: name } });
    if (!existing) {
        const created = await prisma.counter.create({
            data: { id: name, seq: fallbackCurrentMax + 1 },
        });
        return created.seq;
    }
    const updated = await prisma.counter.update({
        where: { id: name },
        data: { seq: { increment: 1 } },
    });
    return updated.seq;
}
module.exports = { getNextSequence };
//# sourceMappingURL=sequence.js.map