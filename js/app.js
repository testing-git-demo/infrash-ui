/* InfraSH Application Bootloader & Controller */

document.addEventListener("DOMContentLoaded", () => {
  // Initialize Core Services
  window.workflowCanvas = new WorkflowCanvas("view-studio");
  window.nodeLibrary = new NodeLibrary("studio-node-library");
  window.nodeInspector = new NodeInspector("studio-node-inspector");
  window.executionEngine = new ExecutionEngine();
  window.integratedTerminal = new IntegratedTerminal("terminal-panel-content");
  window.viewManager = new ViewManager();

  // Navigation Links in Sidebar and Header
  document.querySelectorAll("[data-view]").forEach(el => {
    el.addEventListener("click", () => {
      const view = el.dataset.view;
      store.setView(view);
    });
  });

  // Project Switcher Dropdown
  const projectSelector = document.getElementById("header-project-selector");
  const projectModal = document.getElementById("project-modal");
  const projectListContainer = document.getElementById("modal-project-list");

  if (projectSelector && projectModal) {
    projectSelector.addEventListener("click", () => {
      renderProjectModal();
      projectModal.style.display = "flex";
    });

    const closeBtn = projectModal.querySelector(".modal-close-btn");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        projectModal.style.display = "none";
      });
    }

    projectModal.addEventListener("click", (e) => {
      if (e.target === projectModal) {
        projectModal.style.display = "none";
      }
    });
  }

  function renderProjectModal() {
    if (!projectListContainer) return;
    projectListContainer.innerHTML = INFRASH_DATA.projects.map(p => `
      <div class="project-option ${p.id === store.activeProjectId ? 'active' : ''}" 
           style="display:flex; justify-content:space-between; align-items:center; padding:10px 12px; background:var(--bg-surface-2); border:1px solid var(--border-default); border-radius:var(--radius-sm); cursor:pointer;"
           onclick="store.setActiveProject('${p.id}'); document.getElementById('project-modal').style.display='none';">
        <div>
          <div style="font-weight:600; color:var(--text-primary);">${p.name}</div>
          <div style="font-size:11px; color:var(--text-muted); font-family:var(--font-mono);">${p.path}</div>
        </div>
        <div>
          ${p.id === store.activeProjectId ? '<span class="badge badge-success">ACTIVE</span>' : '<button class="btn btn-secondary btn-sm">Switch</button>'}
        </div>
      </div>
    `).join("");
  }

  // Update Header Project Label on Project Change
  store.subscribe("project:changed", (proj) => {
    const nameEl = document.getElementById("header-project-name");
    if (nameEl) nameEl.textContent = proj.name;

    const statusPath = document.getElementById("status-project-path");
    if (statusPath) statusPath.textContent = proj.path;
  });

  // Toolbar Actions: Auto-Layout, Zoom, Save
  const autoLayoutBtn = document.getElementById("studio-autolayout-btn");
  if (autoLayoutBtn) {
    autoLayoutBtn.addEventListener("click", () => {
      window.workflowCanvas.autoLayout();
    });
  }

  const zoomInBtn = document.getElementById("btn-zoom-in");
  if (zoomInBtn) {
    zoomInBtn.addEventListener("click", () => {
      store.canvasTransform.scale = Math.min(2.0, store.canvasTransform.scale * 1.15);
      window.workflowCanvas.applyTransform();
      updateZoomLabel();
    });
  }

  const zoomOutBtn = document.getElementById("btn-zoom-out");
  if (zoomOutBtn) {
    zoomOutBtn.addEventListener("click", () => {
      store.canvasTransform.scale = Math.max(0.4, store.canvasTransform.scale / 1.15);
      window.workflowCanvas.applyTransform();
      updateZoomLabel();
    });
  }

  const zoomFitBtn = document.getElementById("btn-zoom-fit");
  if (zoomFitBtn) {
    zoomFitBtn.addEventListener("click", () => {
      window.workflowCanvas.fitToScreen();
    });
  }

  function updateZoomLabel() {
    const zoomDisplay = document.getElementById("canvas-zoom-level");
    if (zoomDisplay) zoomDisplay.textContent = `${Math.round(store.canvasTransform.scale * 100)}%`;
  }

  const saveBtn = document.getElementById("studio-save-btn");
  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      const originalText = saveBtn.innerHTML;
      saveBtn.innerHTML = `<span>✓</span> Saved`;
      setTimeout(() => {
        saveBtn.innerHTML = originalText;
      }, 1500);
    });
  }

  // Bottom Drawer Tabs & Collapse
  const drawer = document.getElementById("bottom-drawer");
  const drawerToggle = document.getElementById("drawer-toggle-btn");
  if (drawer && drawerToggle) {
    drawerToggle.addEventListener("click", () => {
      drawer.classList.toggle("collapsed");
      drawerToggle.textContent = drawer.classList.contains("collapsed") ? "▲" : "▼";
    });
  }

  document.querySelectorAll("[data-drawer-tab]").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll("[data-drawer-tab]").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      const tabName = tab.dataset.drawerTab;

      // Uncollapse if collapsed
      if (drawer && drawer.classList.contains("collapsed")) {
        drawer.classList.remove("collapsed");
        if (drawerToggle) drawerToggle.textContent = "▼";
      }

      // Toggle tab views in drawer
      const views = {
        "execution": document.getElementById("drawer-execution-view"),
        "logs": document.getElementById("drawer-logs-stream"),
        "outputs": document.getElementById("drawer-outputs-view"),
        "variables": document.getElementById("drawer-variables-view")
      };

      Object.entries(views).forEach(([key, viewEl]) => {
        if (!viewEl) return;
        if (key === tabName) {
          viewEl.style.display = "flex";
        } else {
          viewEl.style.display = "none";
        }
      });
    });
  });

  // Global Keyboard Shortcuts
  window.addEventListener("keydown", (e) => {
    // Delete key to delete selected node or edge
    if ((e.key === "Delete" || e.key === "Backspace") && !isInputFocused()) {
      if (store.selectedNodeId) {
        store.deleteNode(store.selectedNodeId);
      } else if (store.selectedEdgeId) {
        store.deleteEdge(store.selectedEdgeId);
      }
    }

    // Ctrl+S to save
    if ((e.ctrlKey || e.metaKey) && e.key === "s") {
      e.preventDefault();
      if (saveBtn) saveBtn.click();
    }

    // Ctrl+Enter to run
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      if (window.executionEngine) window.executionEngine.startExecution(false);
    }
  });

  function isInputFocused() {
    const tag = document.activeElement ? document.activeElement.tagName.toLowerCase() : "";
    return tag === "input" || tag === "textarea" || tag === "select";
  }

  // Set initial zoom display
  updateZoomLabel();
});
