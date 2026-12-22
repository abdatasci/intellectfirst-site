// One place for every AI call (22 Dec 2026). The 5.5 models think before they answer, and the thinking counts toward
// max_tokens, so short limits cut replies off (IELTS marking failed that way). Up-front thinking is off here (each model
// has its own setting for that), and a reply that is still cut off is asked for once more with double the room.
import Anthropic from '@anthropic-ai/sdk';

export const noThinking = model => /sonnet-5-5/.test(model) ? { thinking: { type: 'between_tools' } } : /haiku-5-5/.test(model) ? { thinking: { type: 'disabled' } } : {};

/** Same parameters and result as anthropic.messages.create. */
export async function aiCreate(params) {
  const ai = new Anthropic();
  let p = { ...params, max_tokens: Math.max(1000, params.max_tokens || 0), ...noThinking(params.model) };
  for (let i = 0; ; i++) {
    let m;
    try { m = await ai.messages.create(p); }
    catch (e) {
      if (e?.status !== 400 || !p.thinking || i) throw e;   // only a refused thinking setting is worth another try
      const { thinking, ...rest } = p; p = { ...rest, max_tokens: p.max_tokens + 4000 };
      continue;
    }
    if (m.stop_reason !== 'max_tokens' || i) return m;
    console.error('AI reply cut off, asking again', p.model, p.max_tokens);
    p = { ...p, max_tokens: p.max_tokens * 2 };
  }
}
