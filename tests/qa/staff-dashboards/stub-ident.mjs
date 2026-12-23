export async function getUser() { return globalThis.__USER || null; }
export const admin = { async getUser() { return null; }, async updateUser() { return null; }, async listUsers() { return []; } };
