// The made-up AI marker: globalThis.__AI(prompt) gives the reply.
export default class { messages = { create: async p => ({ stop_reason: 'end_turn', content: [{ text: JSON.stringify(globalThis.__AI(p.messages[0].content)) }] }) }; }
