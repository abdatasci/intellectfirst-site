// A made-up identity service: accounts live in memory, signing in needs the right password.
const ID = globalThis.__ID = globalThis.__ID || { users: new Map(), n: 0 };
export async function getUser() { return globalThis.__USER || null; }
export const login = (email, password) => { const u = [...ID.users.values()].find(x => x.email === email && x.password === password); return u ? { id: u.id, email: u.email } : null; };
export const admin = {
  async createUser({ email, password }) { if (ID.down) throw Object.assign(new Error('unavailable'), { status: 503 }); if ([...ID.users.values()].some(u => u.email === email)) throw Object.assign(new Error('A user with this email address has already been registered'), { status: 422 }); const u = { id: `fx-id-${++ID.n}`, email, password }; ID.users.set(u.id, u); return { id: u.id, email }; },
  async updateUser(id, d) { const u = ID.users.get(id); if (!u) throw Object.assign(new Error('not found'), { status: 404 }); if (d.password) u.password = d.password; return { id }; },
  async deleteUser(id) { ID.users.delete(id); }, async getUser(id) { return ID.users.get(id) || null; }, async listUsers() { return [...ID.users.values()]; }
};
