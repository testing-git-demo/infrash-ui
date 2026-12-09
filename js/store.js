/* InfraSH Central State Store & Event Bus */

class InfraStore {
  constructor(initialData) {
    this.data = JSON.parse(JSON.stringify(initialData));
    this.listeners = {};

    // Current State
    this.activeView = "studio"; // default directly to the centerpiece Studio!
    this.activeProjectId = "p-infrash";
    this.currentWorkflow = JSON.parse(JSON.stringify(initialData.defaultWorkflow));
    this.selectedNodeId = "node-4"; // default select Docker Build so inspector is populated immediately
    this.selectedEdgeId = null;
    
    // Execution State
    this.executionState = {
      status: "idle", // idle, running, success, failed
      currentStep: 0,
      totalSteps: 0,
      elapsedSec: 0,
      logs: [],
      timerId: null
    };

    // Bottom Drawer State
    this.drawer = {
      isOpen: true,
      activeTab: "execution" // execution, logs, output, variables, history
    };

    // Zoom & Pan
    this.canvasTransform = {
      x: 80,
      y: 40,
      scale: 1.0
    };
  }

  // Event Pub/Sub
  subscribe(event, callback) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
    return () => {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    };
  }

  emit(event, payload) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(cb => cb(payload));
    }
  }

  // Navigation
  setView(viewName) {
    this.activeView = viewName;
    this.emit("view:changed", viewName);
  }

  // Project Management
  getActiveProject() {
    return this.data.projects.find(p => p.id === this.activeProjectId) || this.data.projects[0];
  }

  setActiveProject(projectId) {
    this.activeProjectId = projectId;
    const project = this.getActiveProject();
    this.emit("project:changed", project);
  }

  createProject(newProject) {
    this.data.projects.push(newProject);
    this.setActiveProject(newProject.id);
  }

  // Node Selection
  selectNode(nodeId) {
    this.selectedNodeId = nodeId;
    this.selectedEdgeId = null;
    const node = this.currentWorkflow.nodes.find(n => n.id === nodeId);
    this.emit("node:selected", node);
  }

  getSelectedNode() {
    return this.currentWorkflow.nodes.find(n => n.id === this.selectedNodeId) || null;
  }

  // Node Operations
  addNode(nodeData) {
    const id = "node-" + Date.now();
    const newNode = {
      id,
      type: nodeData.type,
      category: nodeData.category,
      title: nodeData.label,
      subtext: nodeData.subtext || "",
      x: -this.canvasTransform.x + 350 + (Math.random() * 80),
      y: -this.canvasTransform.y + 250 + (Math.random() * 80),
      status: "idle",
      props: JSON.parse(JSON.stringify(nodeData.defaultProps || {}))
    };

    this.currentWorkflow.nodes.push(newNode);
    this.selectNode(id);
    this.emit("workflow:updated", this.currentWorkflow);
    return newNode;
  }

  updateNodeProps(nodeId, newProps) {
    const node = this.currentWorkflow.nodes.find(n => n.id === nodeId);
    if (node) {
      node.props = { ...node.props, ...newProps };
      if (newProps.title) node.title = newProps.title;
      if (newProps.subtext) node.subtext = newProps.subtext;
      this.emit("workflow:updated", this.currentWorkflow);
      this.emit("node:selected", node);
    }
  }

  deleteNode(nodeId) {
    if (!nodeId) return;
    this.currentWorkflow.nodes = this.currentWorkflow.nodes.filter(n => n.id !== nodeId);
    this.currentWorkflow.edges = this.currentWorkflow.edges.filter(e => e.from !== nodeId && e.to !== nodeId);
    if (this.selectedNodeId === nodeId) {
      this.selectedNodeId = null;
      this.emit("node:selected", null);
    }
    this.emit("workflow:updated", this.currentWorkflow);
  }

  updateNodePosition(nodeId, x, y) {
    const node = this.currentWorkflow.nodes.find(n => n.id === nodeId);
    if (node) {
      node.x = Math.round(x);
      node.y = Math.round(y);
      this.emit("node:moved", { nodeId, x, y });
    }
  }

  // Edge Operations
  addEdge(fromNodeId, toNodeId, type = "success") {
    if (fromNodeId === toNodeId) return;
    const exists = this.currentWorkflow.edges.some(e => e.from === fromNodeId && e.to === toNodeId);
    if (exists) return;

    const newEdge = {
      id: `e-${fromNodeId}-${toNodeId}`,
      from: fromNodeId,
      to: toNodeId,
      type
    };
    this.currentWorkflow.edges.push(newEdge);
    this.emit("workflow:updated", this.currentWorkflow);
  }

  deleteEdge(edgeId) {
    this.currentWorkflow.edges = this.currentWorkflow.edges.filter(e => e.id !== edgeId);
    this.emit("workflow:updated", this.currentWorkflow);
  }

  // Workflow Reset / Open
  loadWorkflow(workflowId) {
    const wf = this.data.workflows.find(w => w.id === workflowId);
    if (wf) {
      // In a real app we'd fetch the full graph; here we load default or matching
      this.currentWorkflow.name = wf.name;
      this.currentWorkflow.id = wf.id;
      this.setView("studio");
      this.emit("workflow:updated", this.currentWorkflow);
    }
  }

  resetNodeStatuses() {
    this.currentWorkflow.nodes.forEach(n => {
      n.status = "idle";
    });
    this.currentWorkflow.edges.forEach(e => {
      e.status = "idle";
    });
    this.emit("workflow:updated", this.currentWorkflow);
  }
}

// Global Store Instance
const store = new InfraStore(INFRASH_DATA);
