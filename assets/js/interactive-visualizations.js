(() => {
  'use strict';

  // Initialize visualizer suites on page
  const initVisualizers = () => {
    const suites = document.querySelectorAll('.visualizer-suite');
    suites.forEach(suite => {
      // Tab switching
      const tabBtns = suite.querySelectorAll('.vis-tab-btn');
      const panels = suite.querySelectorAll('.vis-view-panel');

      tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const targetView = btn.dataset.targetView;
          tabBtns.forEach(b => b.classList.toggle('is-active', b === btn));
          panels.forEach(p => p.classList.toggle('is-active', p.dataset.viewId === targetView));
        });
      });

      // Flowchart node inspection
      const nodeCards = suite.querySelectorAll('.flow-node-card');
      const inspector = suite.querySelector('.node-inspector-drawer');
      
      if (nodeCards.length && inspector) {
        nodeCards.forEach(card => {
          card.addEventListener('click', () => {
            nodeCards.forEach(c => c.classList.toggle('is-active-node', c === card));
            
            const name = card.dataset.nodeName || card.querySelector('.node-label')?.textContent?.trim() || 'Node';
            const layer = card.dataset.nodeLayer || 'Architecture Layer';
            const proto = card.dataset.nodeProtocol || 'HTTP / In-Memory';
            const latency = card.dataset.nodeLatency || '< 2ms';
            const desc = card.dataset.nodeDesc || 'Core processing component within the system pipeline.';
            
            inspector.innerHTML = `
              <div class="inspector-field">
                <h5>Component / Node</h5>
                <p><strong>${name}</strong></p>
              </div>
              <div class="inspector-field">
                <h5>Subsystem Layer</h5>
                <p>${layer}</p>
              </div>
              <div class="inspector-field">
                <h5>Protocol / Interface</h5>
                <p><code>${proto}</code></p>
              </div>
              <div class="inspector-field">
                <h5>Latency / Telemetry</h5>
                <p style="color: #34d399;">${latency} // NOMINAL</p>
              </div>
              <div class="inspector-field" style="grid-column: 1 / -1;">
                <h5>Functional Specification</h5>
                <p style="color: #94a3b8; line-height: 1.45;">${desc}</p>
              </div>
            `;
          });
        });
      }

      // Flowchart stream trigger
      const triggerStreamBtn = suite.querySelector('[data-action="trigger-stream"]');
      if (triggerStreamBtn) {
        triggerStreamBtn.addEventListener('click', () => {
          triggerStreamBtn.disabled = true;
          triggerStreamBtn.textContent = 'STREAMING SIGNAL...';
          
          const layers = suite.querySelectorAll('.flow-layer');
          layers.forEach((layer, idx) => {
            setTimeout(() => {
              layer.style.transition = 'box-shadow 0.3s ease, border-color 0.3s ease';
              layer.style.boxShadow = '0 0 24px rgba(56, 189, 248, 0.4)';
              layer.style.borderColor = '#38bdf8';
              setTimeout(() => {
                layer.style.boxShadow = '';
                layer.style.borderColor = '';
              }, 600);
            }, idx * 350);
          });

          setTimeout(() => {
            triggerStreamBtn.disabled = false;
            triggerStreamBtn.textContent = 'TRIGGER DATA STREAM';
          }, layers.length * 350 + 400);
        });
      }

      // ER Model Interactive Highlighting
      const erCards = suite.querySelectorAll('.er-table-card');
      const erPills = suite.querySelectorAll('.er-relation-pill');

      if (erCards.length) {
        erCards.forEach(card => {
          card.addEventListener('click', () => {
            const tableName = card.dataset.tableName;
            const related = (card.dataset.relatedTables || '').split(',').map(s => s.trim()).filter(Boolean);
            
            const isCurrentlyActive = card.classList.contains('is-active-table');
            
            if (isCurrentlyActive) {
              erCards.forEach(c => {
                c.classList.remove('is-active-table');
                c.classList.remove('is-dimmed');
              });
              erPills.forEach(p => p.classList.remove('is-active-rel'));
              return;
            }

            erCards.forEach(c => {
              if (c === card) {
                c.classList.add('is-active-table');
                c.classList.remove('is-dimmed');
              } else if (related.includes(c.dataset.tableName)) {
                c.classList.remove('is-active-table');
                c.classList.remove('is-dimmed');
              } else {
                c.classList.remove('is-active-table');
                c.classList.add('is-dimmed');
              }
            });

            erPills.forEach(pill => {
              const relBetween = (pill.dataset.relBetween || '').split(',').map(s => s.trim());
              pill.classList.toggle('is-active-rel', relBetween.includes(tableName));
            });
          });
        });

        erPills.forEach(pill => {
          pill.addEventListener('click', () => {
            const relBetween = (pill.dataset.relBetween || '').split(',').map(s => s.trim());
            erCards.forEach(c => {
              if (relBetween.includes(c.dataset.tableName)) {
                c.classList.add('is-active-table');
                c.classList.remove('is-dimmed');
              } else {
                c.classList.remove('is-active-table');
                c.classList.add('is-dimmed');
              }
            });
            erPills.forEach(p => p.classList.toggle('is-active-rel', p === pill));
          });
        });
      }

      // PR Workflow Simulation
      const simulatePrBtn = suite.querySelector('[data-action="simulate-pr"]');
      const stages = suite.querySelectorAll('.pr-stage-card');
      const terminalBody = suite.querySelector('.terminal-body');

      if (simulatePrBtn && stages.length && terminalBody) {
        let isSimulating = false;

        const logLine = (text, type = '') => {
          const now = new Date();
          const timestamp = [
            String(now.getHours()).padStart(2, '0'),
            String(now.getMinutes()).padStart(2, '0'),
            String(now.getSeconds()).padStart(2, '0')
          ].join(':');

          const div = document.createElement('div');
          div.className = 'terminal-line';
          div.innerHTML = `<span class="terminal-time">[${timestamp}]</span> <span class="terminal-text ${type}">${text}</span>`;
          terminalBody.appendChild(div);
          terminalBody.scrollTop = terminalBody.scrollHeight;
        };

        simulatePrBtn.addEventListener('click', () => {
          if (isSimulating) return;
          isSimulating = true;
          simulatePrBtn.disabled = true;
          simulatePrBtn.textContent = 'PIPELINE RUNNING...';

          terminalBody.innerHTML = '';
          logLine('Initiating Automated PR & CI/CD Pipeline verification...', 'info');

          stages.forEach(s => {
            s.classList.remove('is-active-stage', 'is-running-stage', 'is-passed-stage');
            const badge = s.querySelector('.pr-stage-status-badge');
            if (badge) badge.textContent = 'PENDING';
          });

          let currentStep = 0;

          const runNextStage = () => {
            if (currentStep >= stages.length) {
              logLine('Deployment complete: Production health verified. All systems nominal.', 'success');
              isSimulating = false;
              simulatePrBtn.disabled = false;
              simulatePrBtn.textContent = 'RUN PR SIMULATION';
              return;
            }

            const stage = stages[currentStep];
            stage.classList.add('is-running-stage');
            const badge = stage.querySelector('.pr-stage-status-badge');
            if (badge) badge.textContent = 'RUNNING';

            const cmd = stage.dataset.simCommand || `Executing stage ${currentStep + 1}...`;
            logLine(`> ${cmd}`, 'warn');

            setTimeout(() => {
              stage.classList.remove('is-running-stage');
              stage.classList.add('is-passed-stage');
              if (badge) badge.textContent = 'PASSED';
              
              const passLog = stage.dataset.simOutput || `Stage ${currentStep + 1} passed successfully.`;
              logLine(`[PASS] ${passLog}`, 'success');

              currentStep++;
              setTimeout(runNextStage, 400);
            }, 800);
          };

          setTimeout(runNextStage, 300);
        });

        // Click individual stages to inspect
        stages.forEach((stage, idx) => {
          stage.addEventListener('click', () => {
            stages.forEach(s => s.classList.toggle('is-active-stage', s === stage));
            const name = stage.querySelector('.pr-stage-title')?.textContent?.trim();
            const cmd = stage.dataset.simCommand || 'N/A';
            const out = stage.dataset.simOutput || 'Ready for execution';
            
            logLine(`[INSPECT STAGE ${idx + 1}] ${name} | Command: ${cmd}`, 'info');
            logLine(`Expected Artifact: ${out}`, '');
          });
        });
      }
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initVisualizers);
  } else {
    initVisualizers();
  }
})();
