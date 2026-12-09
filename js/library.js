/* InfraSH Searchable Node Library Component */

class NodeLibrary {
  constructor(panelId) {
    this.panel = document.getElementById(panelId);
    this.searchInput = this.panel.querySelector(".library-search-input");
    this.categoriesContainer = this.panel.querySelector(".library-categories");

    this.init();
  }

  init() {
    this.renderCategories(INFRASH_DATA.nodeCatalog);

    this.searchInput.addEventListener("input", (e) => {
      const query = e.target.value.toLowerCase().trim();
      this.filterNodes(query);
    });
  }

  renderCategories(catalog) {
    this.categoriesContainer.innerHTML = "";

    catalog.forEach(cat => {
      const groupEl = document.createElement("div");
      groupEl.className = "category-group";
      groupEl.dataset.category = cat.category;

      groupEl.innerHTML = `
        <div class="category-title">
          <span>${cat.category}</span>
          <span style="font-family: var(--font-mono); font-size: 10px; color: var(--text-muted);">${cat.nodes.length}</span>
        </div>
        <div class="category-nodes"></div>
      `;

      const nodesContainer = groupEl.querySelector(".category-nodes");

      cat.nodes.forEach(node => {
        const itemEl = document.createElement("div");
        itemEl.className = "library-node-item";
        itemEl.setAttribute("draggable", "true");
        itemEl.innerHTML = `
          <span class="node-badge" style="background-color: ${cat.color};"></span>
          <div style="flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
            <div style="font-weight: 600;">${node.label}</div>
            <div style="font-size: 10px; color: var(--text-muted);">${node.subtext}</div>
          </div>
          <span style="font-size: 11px; color: var(--text-muted);">+</span>
        `;

        // Click to add to canvas
        itemEl.addEventListener("click", () => {
          store.addNode({
            type: node.type,
            category: cat.category,
            label: node.label,
            subtext: node.subtext,
            defaultProps: node.defaultProps
          });
        });

        // HTML5 drag support
        itemEl.addEventListener("dragstart", (e) => {
          e.dataTransfer.setData("application/json", JSON.stringify({
            type: node.type,
            category: cat.category,
            label: node.label,
            subtext: node.subtext,
            defaultProps: node.defaultProps
          }));
        });

        nodesContainer.appendChild(itemEl);
      });

      this.categoriesContainer.appendChild(groupEl);
    });
  }

  filterNodes(query) {
    const groups = this.categoriesContainer.querySelectorAll(".category-group");
    
    groups.forEach(group => {
      const items = group.querySelectorAll(".library-node-item");
      let visibleCount = 0;

      items.forEach(item => {
        const text = item.textContent.toLowerCase();
        if (!query || text.includes(query)) {
          item.style.display = "flex";
          visibleCount++;
        } else {
          item.style.display = "none";
        }
      });

      group.style.display = visibleCount > 0 ? "block" : "none";
    });
  }
}
