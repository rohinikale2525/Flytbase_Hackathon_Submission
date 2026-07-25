// FlytBase BDR Agent — Frontend Logic
(function() {
  'use strict';

  // State
  let pipelineData = { accounts: null, contacts: null, research: null, emails: null };
  let isRunning = false;

  // DOM References
  const $ = id => document.getElementById(id);
  const btnRun = $('btn-run-pipeline');
  const apiKeyInput = $('api-key-input');
  const progressFill = $('progress-fill');
  const progressText = $('progress-text');

  // Initialize
  document.addEventListener('DOMContentLoaded', () => {
    btnRun.addEventListener('click', runFullPipeline);
    $('btn-export').addEventListener('click', exportResults);

    // Stage-specific run buttons
    for (let i = 1; i <= 4; i++) {
      $(`btn-run-stage-${i}`).addEventListener('click', e => {
        e.stopPropagation();
        runSingleStage(i);
      });
    }

    // Toggle stage bodies
    document.querySelectorAll('[data-stage-toggle]').forEach(el => {
      el.addEventListener('click', () => {
        const stage = el.dataset.stageToggle;
        const card = $(`stage-${stage}`);
        if (card.classList.contains('complete') || card.classList.contains('active')) {
          card.classList.toggle('collapsed');
        }
      });
    });
  });

  // Run Full Pipeline
  async function runFullPipeline() {
    if (isRunning) return;
    isRunning = true;
    btnRun.disabled = true;
    btnRun.querySelector('span:last-child').textContent = 'Running...';

    const apiKey = apiKeyInput.value.trim();

    try {
      // Stage 1
      await executeStage(1, 'accounts', async () => {
        const res = await fetch('/api/run-stage/1', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ apiKey })
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error);
        return data.data;
      });

      // Stage 2
      await executeStage(2, 'contacts', async () => {
        const res = await fetch('/api/run-stage/2', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ apiKey, previousData: pipelineData })
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error);
        return data.data;
      });

      // Stage 3
      await executeStage(3, 'research', async () => {
        const res = await fetch('/api/run-stage/3', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ apiKey, previousData: pipelineData })
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error);
        return data.data;
      });

      // Stage 4
      await executeStage(4, 'emails', async () => {
        const res = await fetch('/api/run-stage/4', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ apiKey, previousData: pipelineData })
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error);
        return data.data;
      });

      progressText.textContent = 'Pipeline complete ✓';
      progressFill.style.width = '100%';
    } catch (error) {
      console.error('Pipeline error:', error);
      progressText.textContent = 'Error: ' + error.message;
    } finally {
      isRunning = false;
      btnRun.disabled = false;
      btnRun.querySelector('span:last-child').textContent = 'Run Full Pipeline';
    }
  }

  // Execute Single Stage
  async function executeStage(stageNum, dataKey, fetchFn) {
    const card = $(`stage-${stageNum}`);
    const loading = $(`stage-${stageNum}-loading`);
    const results = $(`stage-${stageNum}-results`);
    const status = $(`stage-${stageNum}-status`);

    card.className = 'stage-card active';
    loading.style.display = 'flex';
    results.innerHTML = '';
    status.textContent = '⏳';

    progressFill.style.width = `${(stageNum - 1) * 25 + 12}%`;
    progressText.textContent = `Running Stage ${stageNum}...`;

    try {
      const data = await fetchFn();
      pipelineData[dataKey] = data;

      loading.style.display = 'none';
      card.className = 'stage-card complete';
      status.textContent = '✅';
      progressFill.style.width = `${stageNum * 25}%`;

      renderStageResults(stageNum, data);
    } catch (error) {
      loading.style.display = 'none';
      card.className = 'stage-card error';
      status.textContent = '❌';
      results.innerHTML = `<div class="result-text" style="color: var(--accent-red);">Error: ${error.message}</div>`;
      throw error;
    }
  }

  // Run Single Stage
  async function runSingleStage(stageNum) {
    if (isRunning) return;
    isRunning = true;
    const apiKey = apiKeyInput.value.trim();
    const dataKeys = { 1: 'accounts', 2: 'contacts', 3: 'research', 4: 'emails' };

    try {
      await executeStage(stageNum, dataKeys[stageNum], async () => {
        const res = await fetch(`/api/run-stage/${stageNum}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ apiKey, previousData: pipelineData })
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error);
        return data.data;
      });
    } catch (e) {
      console.error(e);
    } finally {
      isRunning = false;
    }
  }

  // Render Results
  function renderStageResults(stageNum, data) {
    const container = $(`stage-${stageNum}-results`);
    if (!data || (Array.isArray(data) && data.length === 0)) {
      container.innerHTML = '<div class="result-text">No results found.</div>';
      return;
    }

    switch (stageNum) {
      case 1: renderAccounts(container, data); break;
      case 2: renderContacts(container, data); break;
      case 3: renderResearch(container, data); break;
      case 4: renderEmails(container, data); break;
    }
  }

  // Stage 1: Accounts
  function renderAccounts(container, accounts) {
    const sorted = [...accounts].sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
    container.innerHTML = `
      <div class="result-grid">
        ${sorted.map(a => `
          <div class="result-card fade-in">
            <div class="result-card-header">
              <div>
                <div class="result-card-title">${a.name}</div>
                <div class="result-card-subtitle">${a.hq} • ${a.revenue}</div>
              </div>
              <div class="score-ring ${(a.matchScore || 0) >= 80 ? 'high' : 'medium'}">${a.matchScore || '—'}</div>
            </div>
            <div class="result-meta">
              ${(a.commodities || []).map(c => `<span class="meta-tag">${c}</span>`).join('')}
              <span class="meta-tag">${a.employees} employees</span>
            </div>
            <div class="result-text">${a.reasoning || ''}</div>
            <div class="result-signals">
              ${(a.keySignals || []).map(s => `
                <div class="signal-item">
                  <span class="signal-icon">◆</span>
                  <span>${s}</span>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
      <div style="margin-top: 1rem; font-size: 0.75rem; color: var(--text-muted);">
        ${sorted.length} accounts identified matching SQM ICP profile
      </div>
    `;
  }

  // Stage 2: Contacts
  function renderContacts(container, contacts) {
    container.innerHTML = `
      <div class="result-grid">
        ${contacts.map(c => `
          <div class="result-card contact-card fade-in">
            <div class="priority-indicator priority-${c.priority || 'low'}"></div>
            <div class="result-card-header" style="padding-left: 0.5rem;">
              <div>
                <div class="result-card-title">${c.name}</div>
                <div class="contact-role">${c.title}</div>
                <div class="result-card-subtitle">${c.company}</div>
              </div>
              <span class="badge badge-${c.priority === 'high' ? 'emerald' : c.priority === 'medium' ? 'amber' : 'purple'}">${c.priority || 'low'}</span>
            </div>
            <div class="contact-details">
              ${c.email ? `<div class="contact-detail-item">📧 ${c.email}</div>` : ''}
              ${c.linkedinHint ? `<div class="contact-detail-item">🔗 ${c.linkedinHint}</div>` : ''}
              <div class="contact-detail-item">📋 Source: ${c.source || 'Public data'}</div>
            </div>
            ${c.outreachAngle ? `<div class="result-text" style="margin-top: 0.5rem; font-style: italic;">"${c.outreachAngle}"</div>` : ''}
          </div>
        `).join('')}
      </div>
      <div style="margin-top: 1rem; font-size: 0.75rem; color: var(--text-muted);">
        ${contacts.length} contacts discovered • ${contacts.filter(c => c.priority === 'high').length} high priority
      </div>
    `;
  }

  // Stage 3: Research
  function renderResearch(container, research) {
    container.innerHTML = research.map(r => `
      <div class="research-card fade-in">
        <div class="research-header">
          <div>
            <div class="research-title">${r.company}</div>
            <div class="research-subtitle">${r.operationalFootprint?.country || ''} • ${r.operationalFootprint?.sites?.length || 0} sites • ${r.operationalFootprint?.scale || ''}</div>
          </div>
          <span class="badge badge-blue">Research Brief</span>
        </div>
        
        <div class="research-section">
          <div class="research-section-title">Executive Summary</div>
          <div class="research-section-content">${r.executiveSummary || ''}</div>
        </div>

        ${r.painPoints ? `
        <div class="research-section">
          <div class="research-section-title">Pain Points</div>
          <ul class="research-list">
            ${(Array.isArray(r.painPoints) ? r.painPoints : []).map(p => `<li>${p}</li>`).join('')}
          </ul>
        </div>` : ''}

        ${r.triggerEvents ? `
        <div class="research-section">
          <div class="research-section-title">Trigger Events</div>
          <ul class="research-list">
            ${(Array.isArray(r.triggerEvents) ? r.triggerEvents : []).map(t => `<li>${t}</li>`).join('')}
          </ul>
        </div>` : ''}

        ${r.talkingPoints ? `
        <div class="research-section">
          <div class="research-section-title">Talking Points for First Call</div>
          <ul class="research-list">
            ${(Array.isArray(r.talkingPoints) ? r.talkingPoints : []).map(t => `<li>${t}</li>`).join('')}
          </ul>
        </div>` : ''}

        <div class="research-section">
          <div class="research-section-title">Strategic Context</div>
          <div class="research-section-content">${r.strategicContext || ''}</div>
        </div>
      </div>
    `).join('');
  }

  // Stage 4: Emails
  function renderEmails(container, emails) {
    container.innerHTML = emails.map((e, i) => `
      <div class="email-card fade-in">
        <div class="email-card-header">
          <div>
            <div class="email-to">To: ${e.contactName} — ${e.contactTitle}</div>
            <div class="email-company">${e.company}</div>
            <div class="email-subject">Subject: ${e.subject}</div>
          </div>
          <span class="badge badge-${e.priority === 'high' ? 'emerald' : e.priority === 'medium' ? 'amber' : 'purple'}">${e.priority || 'standard'}</span>
        </div>
        <div class="email-body-content">${escapeHtml(e.body)}</div>
        <div class="email-footer">
          <div class="email-personalization">${e.personalizationNotes || ''}</div>
          <button class="btn-copy" onclick="copyEmail(${i})">📋 Copy Email</button>
        </div>
      </div>
    `).join('');

    // Store emails for copy
    window._emailData = emails;
  }

  // Copy email
  window.copyEmail = function(index) {
    const email = window._emailData?.[index];
    if (!email) return;
    const text = `Subject: ${email.subject}\n\n${email.body}`;
    navigator.clipboard.writeText(text).then(() => {
      const btn = document.querySelectorAll('.btn-copy')[index];
      if (btn) { btn.textContent = '✓ Copied!'; setTimeout(() => btn.textContent = '📋 Copy Email', 2000); }
    });
  };

  // Export
  function exportResults() {
    if (!pipelineData.accounts && !pipelineData.contacts && !pipelineData.emails) {
      alert('Run the pipeline first to generate results.');
      return;
    }

    const output = {
      generatedAt: new Date().toISOString(),
      campaign: {
        vertical: 'Latin American Mining - Lithium, Copper, Iron Ore',
        referenceAccount: 'SQM (Sociedad Química y Minera de Chile)',
        flytbaseAngle: 'Autonomous drone inspection replacing contracted crews'
      },
      ...pipelineData
    };

    const blob = new Blob([JSON.stringify(output, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flytbase-bdr-output-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text || '';
    return div.innerHTML;
  }

})();
