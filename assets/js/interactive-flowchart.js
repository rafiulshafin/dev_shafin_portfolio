/**
 * Interactive Moving Flowchart Engine
 * Provides live node inspection, step trace simulation, and animated traffic streams.
 */
document.addEventListener("DOMContentLoaded", () => {
  const stages = document.querySelectorAll("[data-flowchart-stage]");
  
  stages.forEach(stage => {
    const nodes = stage.querySelectorAll(".flow-node-card");
    const inspector = stage.querySelector(".flowchart-inspector");
    const stepLabel = inspector?.querySelector(".inspector-step-title");
    const stepDesc = inspector?.querySelector(".inspector-step-desc");
    const stepProtocol = inspector?.querySelector(".inspector-step-protocol");
    const stepGuarantee = inspector?.querySelector(".inspector-step-guarantee");
    const traceBtn = stage.querySelector("[data-trace-btn]");
    const pauseBtn = stage.querySelector("[data-pause-btn]");
    const wires = stage.querySelectorAll(".flow-wire-pulse");

    let isPaused = false;
    let traceInterval = null;
    let currentStep = 0;

    // Node selection
    function selectNode(node) {
      nodes.forEach(n => n.classList.remove("is-active"));
      node.classList.add("is-active");

      if (stepLabel && node.dataset.title) {
        stepLabel.textContent = node.dataset.title;
      }
      if (stepDesc && node.dataset.desc) {
        stepDesc.textContent = node.dataset.desc;
      }
      if (stepProtocol && node.dataset.protocol) {
        stepProtocol.textContent = node.dataset.protocol;
      }
      if (stepGuarantee && node.dataset.guarantee) {
        stepGuarantee.textContent = node.dataset.guarantee;
      }
    }

    nodes.forEach((node, index) => {
      node.addEventListener("click", () => {
        if (traceInterval) {
          clearInterval(traceInterval);
          traceInterval = null;
          if (traceBtn) traceBtn.classList.remove("is-active");
        }
        currentStep = index;
        selectNode(node);
      });
    });

    // Trace Simulation
    if (traceBtn) {
      traceBtn.addEventListener("click", () => {
        if (traceInterval) {
          clearInterval(traceInterval);
          traceInterval = null;
          traceBtn.classList.remove("is-active");
          traceBtn.textContent = "▶ RUN TRACE";
          return;
        }

        traceBtn.classList.add("is-active");
        traceBtn.textContent = "■ STOP TRACE";

        currentStep = 0;
        selectNode(nodes[currentStep]);

        traceInterval = setInterval(() => {
          currentStep = (currentStep + 1) % nodes.length;
          selectNode(nodes[currentStep]);
        }, 1800);
      });
    }

    // Pause/Resume traffic animation
    if (pauseBtn) {
      pauseBtn.addEventListener("click", () => {
        isPaused = !isPaused;
        wires.forEach(w => {
          w.style.animationPlayState = isPaused ? "paused" : "running";
        });
        pauseBtn.textContent = isPaused ? "▶ RESUME" : "⏸ PAUSE";
        pauseBtn.classList.toggle("is-active", isPaused);
      });
    }
  });

  // Code Copy Buttons
  document.querySelectorAll(".readme-code-block").forEach(block => {
    const copyBtn = block.querySelector(".copy-code-btn");
    const pre = block.querySelector("pre");
    if (copyBtn && pre) {
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(pre.textContent.trim());
          const original = copyBtn.textContent;
          copyBtn.textContent = "COPIED ✓";
          setTimeout(() => { copyBtn.textContent = original; }, 2000);
        } catch(e) {}
      });
    }
  });
});
