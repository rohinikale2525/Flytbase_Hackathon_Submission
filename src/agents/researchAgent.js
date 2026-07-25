const { callAI } = require('../utils/ai');

async function researchAccounts(apiKey, brief, accounts) {
  if (!accounts || !accounts.length) return [];

  const researchResults = [];

  for (const account of accounts) {
    let research = {
      company: account.name,
      operationalFootprint: buildOperationalFootprint(account),
      recentDevelopments: account.recentNews || [],
      technologySignals: account.icpFit?.techSignals || '',
      strategicContext: account.flytbaseAngle || '',
      expansionSignals: extractExpansionSignals(account),
      safetyProfile: buildSafetyProfile(account)
    };

    // Use AI to enrich research with deeper analysis
    if (apiKey) {
      try {
        const prompt = `You are a B2B account research analyst for FlytBase, a Physical AI company that provides autonomous drone inspection for industrial sites. Write a concise research brief for this mining company.

COMPANY: ${account.fullName || account.name}
HQ: ${account.hq}
REVENUE: ${account.revenue}
COMMODITIES: ${account.commodities.join(', ')}
KEY SITES: ${account.keySites.join(', ')}
RECENT NEWS: ${(account.recentNews || []).join('; ')}
TECH SIGNALS: ${account.icpFit?.techSignals || 'N/A'}
SAFETY CONTEXT: ${account.icpFit?.hazards || 'N/A'}

Return a JSON object with:
- "executiveSummary": 3-4 sentences on why this is a strong prospect for autonomous drone inspection
- "painPoints": array of 3 specific operational pain points that FlytBase solves
- "competitiveIntelligence": what inspection methods they likely use now and why drones are better
- "triggerEvents": array of recent events that create urgency for this conversation
- "talkingPoints": array of 3 specific talking points for the first call

Return ONLY valid JSON.`;

        const response = await callAI(apiKey, prompt);
        const aiResearch = JSON.parse(response);
        research = { ...research, ...aiResearch };
      } catch (e) {
        console.log(`AI research fallback for ${account.name}:`, e.message);
        research.executiveSummary = generateExecutiveSummary(account);
        research.painPoints = generatePainPoints(account);
        research.triggerEvents = account.recentNews?.slice(0, 3) || [];
        research.talkingPoints = generateTalkingPoints(account);
      }
    } else {
      research.executiveSummary = generateExecutiveSummary(account);
      research.painPoints = generatePainPoints(account);
      research.triggerEvents = account.recentNews?.slice(0, 3) || [];
      research.talkingPoints = generateTalkingPoints(account);
    }

    researchResults.push(research);
  }

  return researchResults;
}

function buildOperationalFootprint(account) {
  return {
    country: account.country,
    sites: account.keySites,
    siteCount: account.keySites.length,
    operationType: account.commodities.map(c => `${c} extraction`).join(', '),
    scale: account.revenue,
    workforce: account.employees
  };
}

function extractExpansionSignals(account) {
  const signals = [];
  const news = (account.recentNews || []).join(' ').toLowerCase();
  if (news.includes('expansion') || news.includes('ramp-up') || news.includes('investment')) signals.push('Active expansion/investment phase');
  if (news.includes('new ceo') || news.includes('appointed')) signals.push('Recent leadership change');
  if (news.includes('safety') || news.includes('incident') || news.includes('accident')) signals.push('Safety event driving tech adoption');
  if (news.includes('autonomous') || news.includes('ai') || news.includes('digital')) signals.push('Existing digital transformation initiatives');
  return signals;
}

function buildSafetyProfile(account) {
  return {
    hazards: account.icpFit?.hazards || 'Standard mining hazards',
    contractedCrews: account.icpFit?.contractedCrews || 'Uses contracted inspection crews',
    complianceFrameworks: account.icpFit?.techSignals?.includes('ISO') ? 'ISO 45001 certified' : 'Industry standard safety protocols'
  };
}

function generateExecutiveSummary(account) {
  return `${account.name} is a ${account.revenue} mining operation in ${account.country} producing ${account.commodities.join(', ')}. With ${account.keySites.length > 1 ? 'multiple' : 'a major'} extraction site${account.keySites.length > 1 ? 's' : ''} operating 24/7, they face significant inspection costs and safety risks. ${account.icpFit?.contractedCrews || 'They currently rely on contracted crews for site inspections'}. FlytBase's autonomous drone-in-a-box solution directly addresses their need for continuous, hazard-free monitoring across ${account.icpFit?.hazards?.includes('altitude') ? 'high-altitude' : 'remote'} operations.`;
}

function generatePainPoints(account) {
  return [
    `High cost of contracted inspection crews across ${account.keySites.length > 1 ? 'multiple remote sites' : 'remote operations'} in ${account.country}`,
    `Worker safety exposure during ${account.icpFit?.hazards?.split(',')[0] || 'hazardous mining'} inspections`,
    `Inconsistent inspection frequency and data quality from manual crew-based monitoring`
  ];
}

function generateTalkingPoints(account) {
  return [
    `FlytBase powers autonomous drone operations at 300+ enterprise sites globally, including mining operations similar to ${account.name}'s ${account.commodities[0].toLowerCase()} extraction`,
    `Our drone-in-a-box solution enables 24/7 autonomous inspection at sites like ${account.keySites[0]} without deploying human crews to hazardous areas`,
    `Customers like Shell and Anglo American have replaced contracted inspection crews with FlytBase, reducing costs while improving inspection frequency and data quality`
  ];
}

module.exports = { researchAccounts };
