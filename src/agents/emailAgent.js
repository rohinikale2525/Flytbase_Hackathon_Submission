const { callAI } = require('../utils/ai');

async function generateEmails(apiKey, brief, accounts, contacts, research) {
  if (!contacts || !contacts.length) return [];

  const emails = [];

  for (const contact of contacts) {
    const account = (accounts || []).find(a => 
      contact.company.includes(a.name) || a.name.includes(contact.company.split(' ')[0])
    );
    const companyResearch = (research || []).find(r => 
      r.company === account?.name || contact.company.includes(r.company)
    );

    let email;

    if (apiKey) {
      try {
        const prompt = `You are writing a cold outbound email for FlytBase. FlytBase is the global category leader in Physical AI for large industrial sites, powering autonomous drone operations at 300+ enterprise sites in 40+ countries. Customers include Shell, CSX, UK Police, Airbus, Anglo American, Dole, and Statnett.

Write a personalized outbound email to this contact. The email must:
1. Sound like it came from a human BDR who did their homework
2. Be specific to the contact's company and role
3. Reference the research below
4. Reference FlytBase's customer base where it strengthens the pitch
5. Be concise (under 150 words)
6. Have a clear, low-friction CTA (discovery call)

CONTACT:
Name: ${contact.name}
Title: ${contact.title}
Company: ${contact.company}

COMPANY CONTEXT:
${companyResearch?.executiveSummary || account?.flytbaseAngle || 'Large-scale mining operation in Latin America'}

RECENT NEWS:
${(account?.recentNews || []).slice(0, 3).join('\n')}

PAIN POINTS:
${(companyResearch?.painPoints || []).join('\n')}

FLYTBASE ANGLE:
${account?.flytbaseAngle || 'Autonomous drone inspection replacing contracted crews at hazardous extraction sites'}

Return a JSON object with:
- "subject": email subject line (personalized, not generic)
- "body": the full email body (plain text, no HTML)
- "personalizationNotes": what makes this email specific to this contact

Return ONLY valid JSON.`;

        const response = await callAI(apiKey, prompt);
        email = JSON.parse(response);
      } catch (e) {
        console.log(`AI email fallback for ${contact.name}:`, e.message);
        email = generateFallbackEmail(contact, account, companyResearch);
      }
    } else {
      email = generateFallbackEmail(contact, account, companyResearch);
    }

    emails.push({
      contactName: contact.name,
      contactTitle: contact.title,
      company: contact.company,
      priority: contact.priority,
      ...email
    });
  }

  return emails;
}

function generateFallbackEmail(contact, account, research) {
  const firstName = contact.name.split(' ')[0];
  const companyShort = contact.company.split(' ')[0];
  const isOps = contact.title.toLowerCase().includes('operation');
  const isSafety = contact.title.toLowerCase().includes('safety') || contact.title.toLowerCase().includes('hse');
  const isSiteDir = contact.title.toLowerCase().includes('director') || contact.title.toLowerCase().includes('general manager');

  let hook, body, angle;

  if (isOps) {
    hook = `${companyShort}'s operations + autonomous inspection`;
    body = `Hi ${firstName},

I've been following ${account?.name || contact.company}'s operations${account?.recentNews?.[0] ? ` — particularly the ${account.recentNews[0].toLowerCase()}` : ' across Latin America'}. Given the scale of your ${account?.keySites?.[0] || 'extraction'} operations, I wanted to share something relevant.

FlytBase powers autonomous drone inspection at 300+ enterprise sites globally — companies like Anglo American and Shell use our platform to replace contracted inspection crews at hazardous extraction sites. The result: 24/7 coverage, faster turnaround on inspection data, and zero human exposure to high-risk zones.

${account?.icpFit?.contractedCrews ? `I understand ${account.name} ${account.icpFit.contractedCrews.toLowerCase()}. We've helped similar operations reduce inspection costs by 40-60% while improving data quality.` : 'We typically see 40-60% cost reduction versus contracted crews, with significantly better data quality.'}

Would a 15-minute call next week make sense to explore if this fits your current priorities?

Best,
[BDR Name]
FlytBase`;
  } else if (isSafety) {
    hook = `Worker safety at ${companyShort} — removing crews from hazardous zones`;
    body = `Hi ${firstName},

${account?.recentNews?.some(n => n.toLowerCase().includes('safety') || n.toLowerCase().includes('accident')) ? `I read about the recent safety developments at ${account.name}, and wanted to reach out with something directly relevant to your work.` : `As ${contact.title} at ${contact.company}, you're likely evaluating ways to reduce worker exposure during routine inspections at hazardous sites.`}

FlytBase is the leading Physical AI platform for autonomous drone operations — trusted by Shell, Anglo American, and the UK Police across 40+ countries. Our drone-in-a-box systems run scheduled inspections autonomously at sites like ${account?.keySites?.[0] || 'remote extraction operations'}, eliminating the need to send human crews into ${account?.icpFit?.hazards?.split(',')[0] || 'high-risk areas'}.

${account?.icpFit?.techSignals?.includes('ISO') ? `Given your ISO 45001 commitment, this aligns well with a continuous improvement approach to safety.` : 'This directly reduces recordable incidents while improving inspection coverage.'}

Worth a quick conversation to see if this fits your safety roadmap?

Best,
[BDR Name]
FlytBase`;
  } else if (isSiteDir) {
    hook = `Autonomous site monitoring for ${account?.keySites?.[0] || companyShort}`;
    body = `Hi ${firstName},

Running ${account?.keySites?.[0] || 'a large-scale extraction site'} means balancing production uptime with inspection coverage — especially when contracted crews are your primary monitoring method.

FlytBase has helped site leaders at companies like Anglo American and Shell deploy autonomous drone-in-a-box systems that run 24/7 inspection routines without additional headcount. The platform handles everything from ${account?.commodities?.[0]?.toLowerCase() || 'mineral'} stockpile volumetrics to infrastructure integrity checks, with data pushed directly to your operations center.

${account?.recentNews?.[0] ? `Given ${account.name}'s ${account.recentNews[0].toLowerCase()}, the timing seems right for this conversation.` : `Given the scale of operations at ${contact.company}, this could be worth exploring.`}

Open to a 15-minute discovery call this week?

Best,
[BDR Name]
FlytBase`;
  } else {
    hook = `FlytBase + ${companyShort} — autonomous drone inspection`;
    body = `Hi ${firstName},

I'm reaching out because ${account?.name || contact.company} fits the profile of enterprises where FlytBase typically delivers the most impact — large-scale, 24/7 extraction operations where inspection logistics are complex and costly.

We power autonomous drone operations at 300+ enterprise sites in 40+ countries, including mining operations similar to yours. Customers like Shell and Anglo American use our platform to replace contracted inspection crews with autonomous drone-in-a-box systems.

${account?.flytbaseAngle ? account.flytbaseAngle.split('.')[0] + '.' : 'The result: safer operations, lower costs, and better data quality.'}

Would a brief call make sense to explore this?

Best,
[BDR Name]
FlytBase`;
  }

  return {
    subject: hook,
    body: body,
    personalizationNotes: `Email tailored to ${contact.name}'s role as ${contact.title}. ${account?.recentNews?.[0] ? `References: ${account.recentNews[0]}.` : ''} ${account?.flytbaseAngle ? `FlytBase angle: ${account.flytbaseAngle.split('.')[0]}.` : ''}`
  };
}

module.exports = { generateEmails };
