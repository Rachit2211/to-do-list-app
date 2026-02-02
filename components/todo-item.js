// Todo Item Web Component
// A reusable custom element for individual todo items with encapsulated styles

class TodoItem extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    static get observedAttributes() {
        return ['text', 'completed', 'priority', 'due-date', 'category'];
    }

    connectedCallback() {
        this.render();
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (oldValue !== newValue) {
            this.render();
        }
    }

    render() {
        const text = this.getAttribute('text') || '';
        const completed = this.hasAttribute('completed');
        const priority = this.getAttribute('priority') || 'medium';
        const dueDate = this.getAttribute('due-date') || '';
        const category = this.getAttribute('category') || 'other';

        const priorityColors = {
            high: '#ef4444',
            medium: '#f59e0b',
            low: '#10b981'
        };

        const categoryIcons = {
            personal: 'user',
            work: 'briefcase',
            shopping: 'shopping-cart',
            health: 'heart',
            other: 'tag'
        };

        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                    margin-bottom: 0.75rem;
                }
                
                .todo-card {
                    background: white;
                    border-radius: 0.5rem;
                    border: 1px solid #e5e7eb;
                    box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
                    padding: 1rem;
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    transition: all 0.2s;
                    border-left: 4px solid ${priorityColors[priority]};
                }
                
                .todo-card:hover {
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                    transform: translateY(-1px);
                }
                
                .checkbox-wrapper {
                    flex-shrink: 0;
                }
                
                input[type="checkbox"] {
                    width: 1.25rem;
                    height: 1.25rem;
                    cursor: pointer;
                    accent-color: #4f46e5;
                }
                
                .content {
                    flex: 1;
                    min-width: 0;
                }
                
                .text {
                    font-weight: 500;
                    color: #111827;
                    margin-bottom: 0.25rem;
                    ${completed ? 'text-decoration: line-through; color: #9ca3af;' : ''}
                }
                
                .meta {
                    display: flex;
                    gap: 0.75rem;
                    font-size: 0.75rem;
                    color: #6b7280;
                }
                
                .badge {
                    padding: 0.125rem 0.5rem;
                    border-radius: 9999px;
                    font-weight: 500;
                    text-transform: capitalize;
                }
                
                .badge.priority {
                    background: ${priorityColors[priority]}15;
                    color: ${priorityColors[priority]};
                }
                
                .badge.category {
                    display: flex;
                    align-items: center;
                    gap: 0.25rem;
                }
                
                .actions {
                    opacity: 0;
                    transition: opacity 0.2s;
                }
                
                .todo-card:hover .actions {
                    opacity: 1;
                }
                
                button {
                    background: none;
                    border: none;
                    cursor: pointer;
                    padding: 0.5rem;
                    border-radius: 0.375rem;
                    color: #9ca3af;
                    transition: all 0.2s;
                }
                
                button:hover {
                    background: #fee2e2;
                    color: #dc2626;
                }
                
                @media (max-width: 640px) {
                    .actions {
                        opacity: 1;
                    }
                }
            </style>
            
            <div class="todo-card">
                <div class="checkbox-wrapper">
                    <input type="checkbox" ${completed ? 'checked' : ''}>
                </div>
                
                <div class="content">
                    <div class="text">${text}</div>
                    <div class="meta">
                        <span class="badge priority">${priority}</span>
                        ${dueDate ? `<span class="badge">📅 ${dueDate}</span>` : ''}
                        <span class="badge category">
                            <span style="font-family: 'feather'; speak: none; font-style: normal; font-weight: normal; font-variant: normal; text-transform: none; line-height: 1;">${this.getIcon(categoryIcons[category])}</span>
                            ${category}
                        </span>
                    </div>
                </div>
                
                <div class="actions">
                    <button title="Delete">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                </div>
            </div>
        `;
        
        // Add event listeners
        const checkbox = this.shadowRoot.querySelector('input[type="checkbox"]');
        const deleteBtn = this.shadowRoot.querySelector('button');
        
        checkbox.addEventListener('change', (e) => {
            this.dispatchEvent(new CustomEvent('toggle', { 
                bubbles: true, 
                composed: true,
                detail: { completed: e.target.checked }
            }));
        });
        
        deleteBtn.addEventListener('click', () => {
            this.dispatchEvent(new CustomEvent('delete', { 
                bubbles: true, 
                composed: true 
            }));
        });
    }
    
    getIcon(name) {
        // Simplified icon mapping for shadow DOM
        const icons = {
            'user': '👤',
            'briefcase': '💼',
            'shopping-cart': '🛒',
            'heart': '❤️',
            'tag': '🏷️'
        };
        return icons[name] || '📋';
    }
}

customElements.define('todo-item', TodoItem);