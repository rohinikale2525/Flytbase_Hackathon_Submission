const { CONTACTS_DATABASE } = require('../data/knowledgeBase');
const { callAI } = require('../utils/ai');

async function discoverContacts(apiKey, brief, accounts) {
  const accountNames = (accounts || []).map(a => a.name);
  
  // Filter contacts for matched accounts
  let contacts = CONTACTS_DATABASE.filter(c => 
    accountNames.some(name => c.company.includes(name) || name.includes(c.company.split(' ')[0]))
  );

  // If no accounts provided, return all contacts
  if (!accountNames.length) contacts = CONTACTS_DATABASE;

  // Use AI to prioritize and enrich contacts
  if (apiKey && contacts.length > 0) {
    try {
      const prompt = `You are a BDR contact prioritization agent. Given these contacts at Latin American mining companies, rank them by relevance for booking discovery calls about autonomous drone inspection for mining operations.

Target personas: Head of Operations, VP of HSE, Site Directors
FlytBase sells: Autonomous drone-in-a-box inspection systems for hazardous mining sites

CONTACTS:
${contacts.map(c => `${c.name} - ${c.title} at ${c.company}`).join('\n')}

For each contact, return a JSON array with objects containing:
- "name": contact name
- "priority": "high", "medium", or "low"
- "outreachAngle": one sentence on how to approach this specific person based on their role
- "reasoning": why this person is the right contact

Return ONLY valid JSON array.`;

      const response = await callAI(apiKey, prompt);
      const aiPriorities = JSON.parse(response);
      
      contacts = contacts.map(contact => {
        const ai = aiPriorities.find(a => a.name === contact.name) || {};
        return {
          ...contact,
          priority: ai.priority || assignPriority(contact.title),
          outreachAngle: ai.outreachAngle || generateOutreachAngle(contact),
          reasoning: ai.reasoning || `${contact.title} is a key decision-maker for operational technology at ${contact.company}`
        };
      });
    } catch (e) {
      console.log('AI contact enrichment fallback:', e.message);
      contacts = contacts.map(c => ({
        ...c,
        priority: assignPriority(c.title),
        outreachAngle: generateOutreachAngle(c),
        reasoning: `${c.title} is a key decision-maker for operational technology at ${c.company}`
      }));
    }
  } else {
    contacts = contacts.map(c => ({
      ...c,
      priority: assignPriority(c.title),
      outreachAngle: generateOutreachAngle(c),
      reasoning: `${c.title} is a key decision-maker for operational technology at ${c.company}`
    }));
  }

  return contacts.sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return (order[a.priority] || 2) - (order[b.priority] || 2);
  });
}

function assignPriority(title) {
  const t = title.toLowerCase();
  if (t.includes('vp of operations') || t.includes('vp of health') || t.includes('vp of hse') || t.includes('site director') || t.includes('general manager') || t.includes('director of health')) return 'high';
  if (t.includes('vp') || t.includes('director') || t.includes('head of')) return 'medium';
  return 'low';
}

function generateOutreachAngle(contact) {
  const t = contact.title.toLowerCase();
  if (t.includes('operations')) return `Reference how FlytBase autonomous drones reduce inspection downtime at sites similar to ${contact.company}'s operations.`;
  if (t.includes('safety') || t.includes('hse') || t.includes('health')) return `Lead with worker safety impact—FlytBase drones eliminate human exposure during hazardous inspections at sites like ${contact.company}.`;
  if (t.includes('site director') || t.includes('general manager')) return `Position FlytBase as a force multiplier for ${contact.company}'s site management—24/7 autonomous inspection coverage without additional headcount.`;
  return `Highlight FlytBase's proven track record with enterprises like Shell and Anglo American to establish credibility with ${contact.name} at ${contact.company}.`;
}

module.exports = { discoverContacts };
