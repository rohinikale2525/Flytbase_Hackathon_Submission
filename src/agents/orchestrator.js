const { identifyAccounts } = require('./accountAgent');
const { discoverContacts } = require('./contactAgent');
const { researchAccounts } = require('./researchAgent');
const { generateEmails } = require('./emailAgent');

async function runPipeline(apiKey, brief) {
  const results = { stages: {}, timestamps: {} };
  
  try {
    // Stage 1: Account Identification
    results.timestamps.stage1Start = Date.now();
    results.stages.accounts = await identifyAccounts(apiKey, brief);
    results.timestamps.stage1End = Date.now();

    // Stage 2: Contact Discovery
    results.timestamps.stage2Start = Date.now();
    results.stages.contacts = await discoverContacts(apiKey, brief, results.stages.accounts);
    results.timestamps.stage2End = Date.now();

    // Stage 3: Account Research
    results.timestamps.stage3Start = Date.now();
    results.stages.research = await researchAccounts(apiKey, brief, results.stages.accounts);
    results.timestamps.stage3End = Date.now();

    // Stage 4: Email Generation
    results.timestamps.stage4Start = Date.now();
    results.stages.emails = await generateEmails(apiKey, brief, results.stages.accounts, results.stages.contacts, results.stages.research);
    results.timestamps.stage4End = Date.now();

    results.success = true;
  } catch (error) {
    results.success = false;
    results.error = error.message;
    error.partial = results;
    throw error;
  }

  return results;
}

async function runStage(stage, apiKey, brief, previousData) {
  switch (stage) {
    case '1': return identifyAccounts(apiKey, brief);
    case '2': return discoverContacts(apiKey, brief, previousData?.accounts);
    case '3': return researchAccounts(apiKey, brief, previousData?.accounts);
    case '4': return generateEmails(apiKey, brief, previousData?.accounts, previousData?.contacts, previousData?.research);
    default: throw new Error(`Unknown stage: ${stage}`);
  }
}

module.exports = { runPipeline, runStage };
