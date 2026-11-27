(() => {
  'use strict';

  const initMermaid = async () => {
    if (typeof window.mermaid === 'undefined') return;

    window.mermaid.initialize({
      startOnLoad: false,
      theme: 'dark',
      securityLevel: 'loose',
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      themeVariables: {
        darkMode: true,
        background: '#0b0f14',
        primaryColor: '#161b22',
        primaryTextColor: '#f8fafc',
        primaryBorderColor: '#38bdf8',
        lineColor: '#38bdf8',
        secondaryColor: '#1e293b',
        tertiaryColor: '#090c0f',
        mainBkg: '#161b22',
        nodeBorder: '#38bdf8',
        clusterBkg: '#0c1015',
        clusterBorder: '#334155',
        titleColor: '#f8fafc',
        edgeLabelBackground: '#0b0f14',
        actorBkg: '#161b22',
        actorBorder: '#38bdf8',
        actorTextColor: '#f8fafc',
        signalColor: '#38bdf8',
        signalTextColor: '#f8fafc',
        labelBoxBkgColor: '#161b22',
        labelBoxBorderColor: '#38bdf8',
        labelTextColor: '#f8fafc',
        noteBkgColor: '#1e293b',
        noteBorderColor: '#f59e0b',
        noteTextColor: '#f8fafc'
      }
    });

    try {
      await window.mermaid.run();
    } catch (err) {
      console.warn('Initial Mermaid render error:', err);
    }

    setupInteractiveControls();
  };

  const setupInteractiveControls = () => {
    const suites = document.querySelectorAll('.visualizer-suite');
    suites.forEach(suite => {
      const tabBtns = suite.querySelectorAll('.vis-tab-btn');
      const panels = suite.querySelectorAll('.vis-view-panel');

      // Tab switching
      tabBtns.forEach(btn => {
        btn.addEventListener('click', async () => {
          const targetView = btn.dataset.targetView;
          tabBtns.forEach(b => b.classList.toggle('is-active', b === btn));
          panels.forEach(p => {
            const isMatch = p.dataset.viewId === targetView;
            p.classList.toggle('is-active', isMatch);
          });

          // Re-run mermaid on newly visible panel if needed
          const activePanel = suite.querySelector(`.vis-view-panel[data-view-id="${targetView}"]`);
          const unrendered = activePanel?.querySelectorAll('.mermaid:not([data-processed="true"])');
          if (unrendered && unrendered.length && window.mermaid) {
            await window.mermaid.run({ nodes: unrendered }).catch(() => {});
          }
        });
      });

      // Flowchart interactive animation
      const animateFlowBtn = suite.querySelector('[data-action="animate-flow"]');
      const flowTelemetry = suite.querySelector('[data-telemetry-for="flowchart"] .telemetry-status');
      
      if (animateFlowBtn) {
        animateFlowBtn.addEventListener('click', () => {
          animateFlowBtn.disabled = true;
          animateFlowBtn.textContent = 'STREAMING SIGNAL...';
          if (flowTelemetry) flowTelemetry.textContent = 'High-frequency signal stream active across all distributed tiers...';

          const paths = suite.querySelectorAll('.mermaid svg .edgePath path, .mermaid svg .flowchart-link');
          paths.forEach(p => {
            p.style.animationDuration = '0.4s';
            p.style.stroke = '#34d399';
            p.style.strokeWidth = '3.5px';
          });

          const nodes = suite.querySelectorAll('.mermaid svg .node rect, .mermaid svg .node circle, .mermaid svg .node polygon');
          nodes.forEach((n, idx) => {
            setTimeout(() => {
              n.style.stroke = '#34d399';
              n.style.fill = '#1e2d24';
              setTimeout(() => {
                n.style.stroke = '';
                n.style.fill = '';
              }, 400);
            }, idx * 100);
          });

          setTimeout(() => {
            paths.forEach(p => {
              p.style.animationDuration = '';
              p.style.stroke = '';
              p.style.strokeWidth = '';
            });
            animateFlowBtn.disabled = false;
            animateFlowBtn.textContent = 'ANIMATE DATA STREAM';
            if (flowTelemetry) flowTelemetry.textContent = 'Signal wave completed nominal. All microservices, caches, and storage replicas synchronized.';
          }, 2400);
        });
      }

      // ER interactive trace
      const highlightErBtn = suite.querySelector('[data-action="highlight-er"]');
      const erTelemetry = suite.querySelector('[data-telemetry-for="er-model"] .telemetry-status');
      
      if (highlightErBtn) {
        highlightErBtn.addEventListener('click', () => {
          highlightErBtn.disabled = true;
          highlightErBtn.textContent = 'TRACING SCHEMA...';
          if (erTelemetry) erTelemetry.textContent = 'Tracing relational integrity, foreign key constraints, and entity cardinalities...';

          const entityBoxes = suite.querySelectorAll('.mermaid svg .er.entityBox');
          const relLines = suite.querySelectorAll('.mermaid svg .er.relationshipLine');

          relLines.forEach(line => {
            line.style.stroke = '#34d399';
            line.style.strokeWidth = '3.5px';
            line.style.animationDuration = '0.6s';
          });

          entityBoxes.forEach((box, i) => {
            setTimeout(() => {
              box.style.stroke = '#34d399';
              box.style.fill = '#13281f';
              box.style.filter = 'drop-shadow(0 0 12px rgba(52, 211, 153, 0.8))';
              setTimeout(() => {
                box.style.stroke = '';
                box.style.fill = '';
                box.style.filter = '';
              }, 600);
            }, i * 250);
          });

          setTimeout(() => {
            relLines.forEach(line => {
              line.style.stroke = '';
              line.style.strokeWidth = '';
              line.style.animationDuration = '';
            });
            highlightErBtn.disabled = false;
            highlightErBtn.textContent = 'TRACE RELATIONS';
            if (erTelemetry) erTelemetry.textContent = 'Schema trace verified: 100% relational integrity. Zero dangling references or foreign key violations.';
          }, entityBoxes.length * 250 + 700);
        });
      }

      // PR Sequence playback
      const playSeqBtn = suite.querySelector('[data-action="play-sequence"]');
      const resetSeqBtn = suite.querySelector('[data-action="reset-sequence"]');
      const seqTelemetry = suite.querySelector('[data-telemetry-for="pr-workflow"] .telemetry-status');
      let seqPlaying = false;
      let seqTimer = 0;

      if (playSeqBtn) {
        playSeqBtn.addEventListener('click', () => {
          if (seqPlaying) return;
          seqPlaying = true;
          playSeqBtn.disabled = true;
          playSeqBtn.textContent = 'RUNNING SEQUENCE...';

          const messageLines = suite.querySelectorAll('.mermaid svg .messageLine0, .mermaid svg .messageLine1');
          const messageTexts = suite.querySelectorAll('.mermaid svg .messageText');
          const totalSteps = Math.min(messageLines.length, messageTexts.length);

          if (!totalSteps) {
            if (seqTelemetry) seqTelemetry.textContent = 'PR workflow verified: All automated deployment stages nominal.';
            seqPlaying = false;
            playSeqBtn.disabled = false;
            playSeqBtn.textContent = 'PLAY PR SEQUENCE';
            return;
          }

          let currentStep = 0;

          // Clear previous highlights
          messageLines.forEach(l => l.classList.remove('sequence-active-line'));
          messageTexts.forEach(t => t.classList.remove('sequence-active-text'));

          const stepSequence = () => {
            if (currentStep >= totalSteps) {
              if (seqTelemetry) seqTelemetry.textContent = '[PIPELINE COMPLETE] Pull request lifecycle and automated cloud verification 100% passed.';
              seqPlaying = false;
              playSeqBtn.disabled = false;
              playSeqBtn.textContent = 'REPLAY SEQUENCE';
              return;
            }

            // Remove previous active state
            if (currentStep > 0) {
              messageLines[currentStep - 1]?.classList.remove('sequence-active-line');
              messageTexts[currentStep - 1]?.classList.remove('sequence-active-text');
            }

            const activeLine = messageLines[currentStep];
            const activeText = messageTexts[currentStep];

            if (activeLine) activeLine.classList.add('sequence-active-line');
            if (activeText) activeText.classList.add('sequence-active-text');

            const stepDesc = activeText ? activeText.textContent.trim() : `Stage ${currentStep + 1}`;
            if (seqTelemetry) {
              seqTelemetry.textContent = `[STEP ${currentStep + 1}/${totalSteps}] ${stepDesc}`;
            }

            currentStep++;
            seqTimer = window.setTimeout(stepSequence, 1100);
          };

          stepSequence();
        });

        if (resetSeqBtn) {
          resetSeqBtn.addEventListener('click', () => {
            window.clearTimeout(seqTimer);
            seqPlaying = false;
            playSeqBtn.disabled = false;
            playSeqBtn.textContent = 'PLAY PR SEQUENCE';

            const messageLines = suite.querySelectorAll('.mermaid svg .messageLine0, .mermaid svg .messageLine1');
            const messageTexts = suite.querySelectorAll('.mermaid svg .messageText');
            messageLines.forEach(l => l.classList.remove('sequence-active-line'));
            messageTexts.forEach(t => t.classList.remove('sequence-active-text'));

            if (seqTelemetry) seqTelemetry.textContent = 'Click "PLAY PR SEQUENCE" to execute step-by-step automated verification trace.';
          });
        }
      }

      // Click node in SVG to inspect
      suite.addEventListener('click', event => {
        const nodeEl = event.target.closest('.node');
        if (nodeEl) {
          const text = nodeEl.querySelector('.label')?.textContent?.trim() || 'Node Component';
          const activePanel = suite.querySelector('.vis-view-panel.is-active');
          const panelTelemetry = activePanel?.querySelector('.telemetry-status');
          if (panelTelemetry) {
            panelTelemetry.innerHTML = `<strong>Selected Component:</strong> <code>${text}</code> — Active in architecture mesh. Latency: &lt; 2ms. Zero packet drops.`;
          }
        }
      });
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMermaid);
  } else {
    initMermaid();
  }
})();
