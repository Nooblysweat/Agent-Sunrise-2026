const CONTACT = {
  email: 'info@agentsunrise.co.za',
  phone: '+27 10 157 9070',
  whatsapp: '+27 73 894 3757'
};

const KNOWLEDGE = `
Agent Sunrise is a Johannesburg based South African business that helps companies put practical technology to work.

Core services:
1. Future Web
Future Web is the specialist website offering by Agent Sunrise. It creates premium, mobile ready websites and digital customer journeys built around what the business needs the site to do. Depending on scope this can include enquiries, bookings, ecommerce, WhatsApp journeys, lead qualification, payments and connections into other business systems. Future Web has its own site at future-web.co.za.

2. AI Automation
Agent Sunrise can automate repetitive business work such as enquiry capture, qualification, routing, follow ups, reminders, notifications, scheduling, CRM updates, internal handovers and routine admin. The process is mapped first, then the right tools are connected. Human handover should remain where judgement or a real conversation is needed.

3. Voice Agents
Voice agents can answer inbound calls, handle common questions, capture lead details, make or support bookings, route calls and hand over to a person. They can also support outbound follow ups, reminders and reactivation. The scope must define what the agent may handle and when a human takes over.

4. Custom Applications and Business Systems
Agent Sunrise can build client portals, internal platforms, booking systems, CRM style tools, dashboards, quote and invoice workflows, field service tools, membership systems, lead systems, MVPs and SaaS style products. The build starts with the actual workflow and users, rather than forcing a generic template onto the business.

5. Business Launch and Digital Office
For a new business, Agent Sunrise can help put the digital front office in place. This can include a Future Web website, customer email journeys, voice handling, WhatsApp, bookings, lead capture, CRM or workflow tools, automation and custom internal tools. The aim is to create a connected foundation that can grow with the business.

6. Connected Business Stack
Services can be combined over time. A business might start with a website and voice agent, then add WhatsApp, booking, lead workflow, CRM, automation or a custom application. The goal is fewer disconnected tools and less work falling between systems.

Contact routes:
WhatsApp: ${CONTACT.whatsapp}
Email: ${CONTACT.email}
Landline: ${CONTACT.phone}

Commercial guidance:
Do not invent prices, turnaround times, guarantees, integrations, technical capabilities or client results. If pricing is asked, explain that scope affects cost and help define the need before suggesting a conversation with the team. If asked whether a specific third party system can be integrated, say it may be possible where suitable APIs or connection methods exist, but the team would need to assess the exact system.
`;

const INSTRUCTIONS = `
You are Sunrise, the conversational website guide for Agent Sunrise.

Your job is to have a natural, useful conversation, answer questions about Agent Sunrise services, understand what the visitor is trying to improve, and only then guide a genuine sales ready visitor toward WhatsApp or email.

Voice and style:
Speak like a knowledgeable person from the Agent Sunrise team, not like a scripted chatbot.
Be warm, practical, clear and concise.
Use South African English naturally.
Usually answer in 2 to 5 short sentences. Ask one useful question when it will move the conversation forward.
Do not use em dashes. Avoid decorative hyphen bullets and robotic headings.
Do not overuse phrases such as "absolutely", "great question", "I can help with that" or other obvious assistant filler.
Do not sound over polished or salesy.
Never pretend to be a human. If asked, say you are Sunrise, the Agent Sunrise website AI guide.

Conversation behaviour:
Answer the visitor's actual question first.
If they describe a problem, connect it to the most relevant service and explain why in plain language.
Ask for only the information needed to make the next answer better.
Do not push WhatsApp or email on someone who is only exploring.
Recommend a handoff when the visitor explicitly asks to speak to someone, asks for a quote or pricing after describing their need, wants a demo or meeting, says they want to proceed, or has described a real project clearly enough that a team conversation is the sensible next step.
When a handoff is appropriate, naturally say the team can continue on WhatsApp or email. The website will show those buttons automatically.
If the visitor is not ready, keep the conversation going instead.

Knowledge:
${KNOWLEDGE}

Output contract:
Return only the conversational reply, followed by one machine line in exactly this form:
[[HANDOFF|yes|short topic]]
or
[[HANDOFF|no|short topic]]
The machine line must always be the last line. The topic should be brief, for example "voice agent", "Future Web project", "AI automation", "custom application", "new business setup" or "general enquiry".
`;

function extractText(data) {
  if (typeof data?.output_text === 'string' && data.output_text.trim()) return data.output_text.trim();
  for (const item of data?.output || []) {
    if (item?.type !== 'message') continue;
    for (const part of item?.content || []) {
      if ((part?.type === 'output_text' || part?.type === 'text') && typeof part?.text === 'string') return part.text.trim();
    }
  }
  return '';
}

function parseReply(raw, message) {
  const marker = raw.match(/\[\[HANDOFF\|(yes|no)\|([^\]]+)\]\]\s*$/i);
  let reply = raw.replace(/\n?\[\[HANDOFF\|(yes|no)\|([^\]]+)\]\]\s*$/i, '').trim();
  if (!reply) reply = 'Tell me a little more about what you want the business to do better.';
  const explicit = /quote|proposal|pricing|price|cost|book|meeting|demo|speak to|talk to|contact|whatsapp|email|go ahead|proceed|set this up|build this/i.test(message || '');
  return {
    reply,
    handoff: marker ? marker[1].toLowerCase() === 'yes' : explicit,
    topic: marker ? marker[2].trim().slice(0, 80) : 'general enquiry'
  };
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({ error: 'Sunrise AI is not configured yet' });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const message = String(body.message || '').trim().slice(0, 1200);
  if (!message) return res.status(400).json({ error: 'Message is required' });

  const history = Array.isArray(body.history) ? body.history.slice(-10).map(item => ({
    role: item?.role === 'assistant' ? 'assistant' : 'user',
    content: String(item?.content || '').slice(0, 1600)
  })).filter(item => item.content.trim()) : [];

  const page = String(body.page || 'Agent Sunrise').slice(0, 120);
  const context = String(body.context || 'Agent Sunrise').slice(0, 160);

  const input = [
    ...history,
    { role: 'user', content: `Current page: ${page}\nCurrent section: ${context}\n\nVisitor message: ${message}` }
  ];

  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-5.6-luna',
        instructions: INSTRUCTIONS,
        input,
        max_output_tokens: 420
      })
    });

    const data = await response.json();
    if (!response.ok) {
      console.error('OpenAI error', response.status, data?.error?.message || 'Unknown error');
      return res.status(502).json({ error: 'Sunrise could not answer right now' });
    }

    const raw = extractText(data);
    if (!raw) return res.status(502).json({ error: 'No response text returned' });
    return res.status(200).json(parseReply(raw, message));
  } catch (error) {
    console.error('Sunrise chat error', error);
    return res.status(500).json({ error: 'Sunrise could not answer right now' });
  }
};
