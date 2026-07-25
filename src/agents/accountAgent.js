const { TARGET_ACCOUNTS, SQM_PROFILE } = require('../data/knowledgeBase');
const { callAI } = require('../utils/ai');

async function identifyAccounts(apiKey, brief) {
  const prompt = `You are an expert BDR agent specializing in the mining sector. Given this campaign brief and reference account profile, analyze why each of the following companies matches the ICP (Ideal Customer Profile).

CAMPAIGN BRIEF:
Target Vertical: Large-scale lithium, copper, and iron ore mining operations in Latin America
Reference Account: SQM - ${SQM_PROFILE.name}
SQM Profile: Revenue ${SQM_PROFILE.revenue}, ${SQM_PROFILE.employees} employees, operations in ${SQM_PROFILE.keySites.join(', ')}
FlytBase Angle: Autonomous drone inspection replacing contracted crews at hazardous, 24/7 extraction sites

For each company below, provide a JSON array with objects containing:
- "name": company name
- "matchScore": 1-100 score based on ICP fit
- "reasoning": 2-3 sentence explanation of why this company matches the SQM ICP
- "keySignals": array of 3 specific, verifiable signals that make this a good target

COMPANIES TO ANALYZE:
${TARGET_ACCOUNTS.map(a => `${a.name} (${a.country}) - ${a.commodities.join(', ')} - ${a.revenue}`).join('\n')}

Return ONLY valid JSON array, no markdown.`;

  let aiAnalysis = null;
  if (apiKey) {
    try {
      const response = await callAI(apiKey, prompt);
      aiAnalysis = JSON.parse(response);
    } catch (e) {
      console.log('AI analysis fallback - using knowledge base:', e.message);
    }
  }

  // Merge AI analysis with knowledge base
  return TARGET_ACCOUNTS.map((account, i) => {
    const ai = aiAnalysis?.find(a => a.name?.includes(account.name)) || {};
    return {
      ...account,
      matchScore: ai.matchScore || calculateMatchScore(account),
      reasoning: ai.reasoning || generateReasoning(account),
      keySignals: ai.keySignals || [
        account.icpFit.scale,
        account.icpFit.hazards,
        account.icpFit.techSignals
      ]
    };
  });
}

function calculateMatchScore(account) {
  let score = 60;
  if (account.country === 'Chile') score += 15;
  if (account.commodities.includes('Copper') || account.commodities.includes('Lithium')) score += 10;
  if (account.icpFit.techSignals.toLowerCase().includes('autonomous') || account.icpFit.techSignals.toLowerCase().includes('drone')) score += 10;
  if (account.icpFit.contractedCrews.toLowerCase().includes('contracted')) score += 5;
  return Math.min(score, 98);
}

function generateReasoning(account) {
  return `${account.name} operates ${account.keySites.length > 1 ? 'multiple' : 'a major'} ${account.commodities[0].toLowerCase()} extraction site${account.keySites.length > 1 ? 's' : ''} in ${account.country}, matching SQM's profile as a large-scale Latin American mining operation with 24/7 hazardous extraction. ${account.icpFit.scale}. Their reliance on ${account.icpFit.contractedCrews.toLowerCase()} creates a direct use case for FlytBase's autonomous drone inspection platform.`;
}

module.exports = { identifyAccounts };
