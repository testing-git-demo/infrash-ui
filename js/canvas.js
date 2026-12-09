/* InfraSH Workflow Studio - Interactive Canvas & SVG Connections */

class WorkflowCanvas {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.wrapper = this.container.querySelector(".canvas-wrapper");
    this.surface = this.container.querySelector(".canvas-surface");
    this.svgLayer = this.container.querySelector(".connections-svg");
    this.nodesContainer = this.container.querySelector(".nodes-layer");

    this.isPanning = false;
    this.startPan = { x: 0, y: 0 };
    this.activeDragNode = null;
    this.dragOffset = { x: 0, y: 0 };

    // Connecting Ports State
    this.connectingSourceNodeId = null;
    this.connectingSourcePort = null;
    this.tempConnectionPath = null;

    this.initEvents();
    this.render();

    // Subscribe to store updates
    store.subscribe("workflow:updated", () => this.render());
    store.subscribe("node:selected", () => this.updateSelectionStyles());
    store.subscribe("node:moved", () => this.renderEdges());
  }

  initEvents() {
    // Canvas Pan (Click on wrapper / background)
    this.wrapper.addEventListener("mousedown", (e) => {
      if (e.target === this.wrapper || e.target === this.surface || e.target === this.svgLayer) {
        this.isPanning = true;
        this.startPan = { x: e.clientX - store.canvasTransform.x, y: e.clientY - store.canvasTransform.y };
        this.wrapper.style.cursor = "grabbing";
        store.selectNode(null);
      }
    });

    window.addEventListener("mousemove", (e) => {
      if (this.isPanning) {
        store.canvasTransform.x = e.clientX - this.startPan.x;
        store.canvasTransform.y = e.clientY - this.startPan.y;
        this.applyTransform();
      } else if (this.activeDragNode) {
        const scale = store.canvasTransform.scale;
        const newX = (e.clientX - store.canvasTransform.x - this.dragOffset.x) / scale;
        const newY = (e.clientY - store.canvasTransform.y - this.dragOffset.y) / scale;
        
        // Technical grid snap (10px)
        const snappedX = Math.round(newX / 10) * 10;
        const snappedY = Math.round(newY / 10) * 10;

        store.updateNodePosition(this.activeDragNode, snappedX, snappedY);
        
        const nodeEl = document.getElementById(this.activeDragNode);
        if (nodeEl) {
          nodeEl.style.left = `${snappedX}px`;
          nodeEl.style.top = `${snappedY}px`;
        }
        this.renderEdges();
      } else if (this.connectingSourceNodeId && this.tempConnectionPath) {
        // Draw dynamic bezier to cursor
        const scale = store.canvasTransform.scale;
        const mouseCanvasX = (e.clientX - store.canvasTransform.x) / scale;
        const mouseCanvasY = (e.clientY - store.canvasTransform.y) / scale;

        const sourceNode = store.currentWorkflow.nodes.find(n => n.id === this.connectingSourceNodeId);
        if (sourceNode) {
          const srcX = sourceNode.x + 105;
          const srcY = sourceNode.y + 70;
          this.tempConnectionPath.setAttribute("d", this.createBezier(srcX, srcY, mouseCanvasX, mouseCanvasY));
        }
      }
    });

    window.addEventListener("mouseup", (e) => {
      if (this.isPanning) {
        this.isPanning = false;
        this.wrapper.style.cursor = "default";
      }
      if (this.activeDragNode) {
        this.activeDragNode = null;
      }
      if (this.connectingSourceNodeId) {
        if (this.tempConnectionPath) {
          this.tempConnectionPath.remove();
          this.tempConnectionPath = null;
        }
        this.connectingSourceNodeId = null;
      }
    });

    // Zoom via Wheel
    this.wrapper.addEventListener("wheel", (e) => {
      e.preventDefault();
      const zoomFactor = 1.1;
      let newScale = e.deltaY < 0 ? store.canvasTransform.scale * zoomFactor : store.canvasTransform.scale / zoomFactor;
      newScale = Math.min(Math.max(0.4, newScale), 2.2);

      store.canvasTransform.scale = newScale;
      this.applyTransform();
      const zoomDisplay = document.getElementById("canvas-zoom-level");
      if (zoomDisplay) zoomDisplay.textContent = `${Math.round(newScale * 100)}%`;
    });
  }

  applyTransform() {
    const { x, y, scale } = store.canvasTransform;
    this.surface.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    this.svgLayer.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  }

  render() {
    this.applyTransform();
    this.renderNodes();
    this.renderEdges();
  }

  renderNodes() {
    this.nodesContainer.innerHTML = "";
    store.currentWorkflow.nodes.forEach(node => {
      const nodeEl = document.createElement("div");
      nodeEl.className = `canvas-node ${node.id === store.selectedNodeId ? "selected" : ""} node-${node.status || "idle"}`;
      nodeEl.id = node.id;
      nodeEl.style.left = `${node.x}px`;
      nodeEl.style.top = `${node.y}px`;

      const categoryData = INFRASH_DATA.nodeCatalog.find(c => c.category === node.category) || { color: "var(--cat-system)" };

      nodeEl.innerHTML = `
        <div class="node-port port-in" data-port="in" title="Input Port"></div>
        <div class="node-header">
          <div class="node-type-label">
            <span class="node-badge" style="background-color: ${categoryData.color};"></span>
            ${node.category || "SYSTEM"}
          </div>
          <div class="node-state-indicator ${node.status || "idle"}"></div>
        </div>
        <div class="node-body">
          <div class="node-title">${this.escapeHtml(node.title)}</div>
          <div class="node-subtext">${this.escapeHtml(node.subtext || node.type)}</div>
        </div>
        <div class="node-footer">
          <span>${node.status === "running" ? "RUNNING..." : (node.status === "success" ? "✓ PASSED" : (node.status === "failed" ? "✕ FAILED" : "IDLE"))}</span>
          <span style="font-family: var(--font-mono); font-size: 9px;">${node.id}</span>
        </div>
        <div class="node-port port-out" data-port="out" title="Connect to Next Node (Success)"></div>
        <div class="node-port port-failure" data-port="failure" title="Failure / Rollback Path"></div>
      `;

      // Node Dragging
      nodeEl.addEventListener("mousedown", (e) => {
        if (e.target.classList.contains("node-port")) return;
        e.stopPropagation();
        store.selectNode(node.id);
        this.activeDragNode = node.id;

        const scale = store.canvasTransform.scale;
        this.dragOffset = {
          x: (e.clientX - store.canvasTransform.x) - (node.x * scale),
          y: (e.clientY - store.canvasTransform.y) - (node.y * scale)
        };
      });

      // Output Ports Connection Initiation
      const outPort = nodeEl.querySelector(".port-out");
      const failPort = nodeEl.querySelector(".port-failure");

      [outPort, failPort].forEach(port => {
        if (!port) return;
        port.addEventListener("mousedown", (e) => {
          e.stopPropagation();
          const portType = port.dataset.port === "failure" ? "failure" : "success";
          this.connectingSourceNodeId = node.id;
          this.connectingSourcePort = portType;

          this.tempConnectionPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
          this.tempConnectionPath.setAttribute("class", `connection-path ${portType} running`);
          this.svgLayer.appendChild(this.tempConnectionPath);
        });
      });

      // Input Port Connection Drop Target
      const inPort = nodeEl.querySelector(".port-in");
      if (inPort) {
        inPort.addEventListener("mouseup", (e) => {
          if (this.connectingSourceNodeId && this.connectingSourceNodeId !== node.id) {
            e.stopPropagation();
            store.addEdge(this.connectingSourceNodeId, node.id, this.connectingSourcePort || "success");
            if (this.tempConnectionPath) {
              this.tempConnectionPath.remove();
              this.tempConnectionPath = null;
            }
            this.connectingSourceNodeId = null;
          }
        });
      }

      this.nodesContainer.appendChild(nodeEl);
    });
  }

  renderEdges() {
    // Remove all existing paths except temp path
    const existing = this.svgLayer.querySelectorAll(".connection-path:not(.temp)");
    existing.forEach(el => el.remove());

    const nodesMap = new Map();
    store.currentWorkflow.nodes.forEach(n => nodesMap.set(n.id, n));

    store.currentWorkflow.edges.forEach(edge => {
      const srcNode = nodesMap.get(edge.from);
      const destNode = nodesMap.get(edge.to);
      if (!srcNode || !destNode) return;

      // Port offsets
      const srcX = edge.type === "failure" ? srcNode.x + 168 : srcNode.x + 105;
      const srcY = srcNode.y + 75; // bottom of node
      const destX = destNode.x + 105;
      const destY = destNode.y - 2; // top of node

      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", this.createBezier(srcX, srcY, destX, destY));
      
      let statusClass = edge.type || "success";
      if (srcNode.status === "running") statusClass += " running";
      path.setAttribute("class", `connection-path ${statusClass} ${edge.id === store.selectedEdgeId ? "selected" : ""}`);
      path.setAttribute("id", edge.id);

      // Edge click to select / delete
      path.addEventListener("click", (e) => {
        e.stopPropagation();
        store.selectedEdgeId = edge.id;
        this.renderEdges();
      });

      this.svgLayer.appendChild(path);
    });
  }

  createBezier(x1, y1, x2, y2) {
    const deltaY = Math.abs(y2 - y1);
    const controlOffsetY = Math.max(deltaY * 0.5, 40);
    return `M ${x1} ${y1} C ${x1} ${y1 + controlOffsetY}, ${x2} ${y2 - controlOffsetY}, ${x2} ${y2}`;
  }

  updateSelectionStyles() {
    const nodeEls = this.nodesContainer.querySelectorAll(".canvas-node");
    nodeEls.forEach(el => {
      if (el.id === store.selectedNodeId) {
        el.classList.add("selected");
      } else {
        el.classList.remove("selected");
      }
    });
  }

  autoLayout() {
    // Hierarchical top-down organization
    const nodes = store.currentWorkflow.nodes;
    const edges = store.currentWorkflow.edges;
    if (nodes.length === 0) return;

    // Build dependency graph
    const inDegree = new Map();
    const adj = new Map();
    nodes.forEach(n => {
      inDegree.set(n.id, 0);
      adj.set(n.id, []);
    });

    edges.forEach(e => {
      if (adj.has(e.from)) adj.get(e.from).push(e.to);
      if (inDegree.has(e.to)) inDegree.set(e.to, inDegree.get(e.to) + 1);
    });

    // Layer assignment
    const layers = [];
    let currentLayer = nodes.filter(n => inDegree.get(n.id) === 0).map(n => n.id);
    if (currentLayer.length === 0) currentLayer = [nodes[0].id];

    const visited = new Set(currentLayer);
    layers.push(currentLayer);

    while (visited.size < nodes.length) {
      const nextLayer = [];
      const prevLayer = layers[layers.length - 1];
      prevLayer.forEach(nodeId => {
        (adj.get(nodeId) || []).forEach(childId => {
          if (!visited.has(childId)) {
            visited.add(childId);
            nextLayer.push(childId);
          }
        });
      });

      if (nextLayer.length === 0) {
        // disconnected nodes
        nodes.forEach(n => {
          if (!visited.has(n.id)) {
            visited.add(n.id);
            nextLayer.push(n.id);
          }
        });
      }
      layers.push(nextLayer);
    }

    // Position calculation
    const startX = 260;
    const startY = 40;
    const layerSpacingY = 140;
    const nodeSpacingX = 250;

    layers.forEach((layer, layerIdx) => {
      const totalWidth = (layer.length - 1) * nodeSpacingX;
      const layerStartX = startX - (totalWidth / 2);

      layer.forEach((nodeId, idx) => {
        const node = nodes.find(n => n.id === nodeId);
        if (node) {
          node.x = Math.round(layerStartX + (idx * nodeSpacingX));
          node.y = Math.round(startY + (layerIdx * layerSpacingY));
        }
      });
    });

    store.emit("workflow:updated", store.currentWorkflow);
  }

  fitToScreen() {
    store.canvasTransform = { x: 120, y: 30, scale: 0.85 };
    this.applyTransform();
    const zoomDisplay = document.getElementById("canvas-zoom-level");
    if (zoomDisplay) zoomDisplay.textContent = "85%";
  }

  escapeHtml(str) {
    if (!str) return "";
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
}
