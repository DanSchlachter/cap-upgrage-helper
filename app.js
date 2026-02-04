// Load migration data
let migrationData = null;
let currentMigrations = [];
let completedMigrations = new Set();

// Initialize the application
document.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await fetch('migration-data.json');
        migrationData = await response.json();
        loadCompletedMigrations();
        initializeVersionDropdowns();
        setupEventListeners();
    } catch (error) {
        console.error('Error loading migration data:', error);
        alert('Failed to load migration data. Please refresh the page.');
    }
});

// Initialize version dropdowns
function initializeVersionDropdowns() {
    const sourceSelect = document.getElementById('sourceVersion');
    const targetSelect = document.getElementById('targetVersion');
    
    migrationData.versions.forEach(version => {
        const sourceOption = new Option(version, version);
        const targetOption = new Option(version, version);
        sourceSelect.add(sourceOption);
        targetSelect.add(targetOption);
    });
}

// Setup event listeners
function setupEventListeners() {
    const showButton = document.getElementById('showMigrations');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const searchInput = document.getElementById('searchInput');
    const clearSearch = document.getElementById('clearSearch');
    const exportBtn = document.getElementById('exportBtn');
    
    showButton.addEventListener('click', showMigrations);
    
    filterButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterButtons.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            applyFilters();
        });
    });
    
    searchInput.addEventListener('input', (e) => {
        clearSearch.style.display = e.target.value ? 'flex' : 'none';
        applyFilters();
    });
    
    clearSearch.addEventListener('click', () => {
        searchInput.value = '';
        clearSearch.style.display = 'none';
        applyFilters();
    });
    
    exportBtn.addEventListener('click', exportToMarkdown);
}

// Show migrations based on selected versions
function showMigrations() {
    const sourceVersion = document.getElementById('sourceVersion').value;
    const targetVersion = document.getElementById('targetVersion').value;
    
    if (!sourceVersion || !targetVersion) {
        alert('Please select both source and target versions.');
        return;
    }
    
    if (parseFloat(sourceVersion) >= parseFloat(targetVersion)) {
        alert('Target version must be higher than source version.');
        return;
    }
    
    currentMigrations = filterMigrationsByVersionRange(sourceVersion, targetVersion);
    displayMigrations(currentMigrations);
}

// Filter migrations by version range
function filterMigrationsByVersionRange(sourceVersion, targetVersion) {
    const sourceNum = parseFloat(sourceVersion);
    const targetNum = parseFloat(targetVersion);
    
    return migrationData.migrations.filter(migration => {
        const migrationSource = parseFloat(migration.sourceVersion);
        const migrationTarget = parseFloat(migration.targetVersion);
        
        return migrationSource >= sourceNum && migrationTarget <= targetNum;
    });
}

// Display migrations
function displayMigrations(migrations) {
    const resultsSection = document.getElementById('results');
    const migrationList = document.getElementById('migrationList');
    const noResults = document.getElementById('noResults');
    
    migrationList.innerHTML = '';
    
    if (migrations.length === 0) {
        noResults.style.display = 'block';
        migrationList.style.display = 'none';
    } else {
        noResults.style.display = 'none';
        migrationList.style.display = 'block';
        
        migrations.forEach(migration => {
            const migrationCard = createMigrationCard(migration);
            migrationList.appendChild(migrationCard);
        });
    }
    
    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

// Create migration card
function createMigrationCard(migration) {
    const card = document.createElement('div');
    card.className = `migration-card severity-${migration.severity}`;
    card.dataset.category = migration.category;
    card.dataset.id = migration.id;
    
    if (completedMigrations.has(migration.id)) {
        card.classList.add('completed');
    }
    
    const severityBadge = getSeverityBadge(migration.severity);
    const categoryBadge = `<span class="badge category-badge">${migration.category}</span>`;
    const actionBadge = migration.actionRequired 
        ? '<span class="badge action-required">Action Required</span>' 
        : '';
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'progress-checkbox';
    checkbox.checked = completedMigrations.has(migration.id);
    checkbox.addEventListener('change', (e) => {
        toggleMigrationComplete(migration.id, e.target.checked);
    });
    
    card.innerHTML = `
        <div class="card-header">
            <h4>${migration.title}</h4>
            <div class="badges">
                ${severityBadge}
                ${categoryBadge}
                ${actionBadge}
            </div>
        </div>
        <div class="version-info">
            <span class="version-tag">${migration.sourceVersion}</span>
            <span class="arrow">→</span>
            <span class="version-tag">${migration.targetVersion}</span>
        </div>
        <p class="description">${migration.description}</p>
        ${migration.steps.length > 0 ? `
            <div class="steps">
                <h5>Migration Steps:</h5>
                <ol>
                    ${migration.steps.map(step => `<li>${step}</li>`).join('')}
                </ol>
            </div>
        ` : ''}
        ${migration.references.length > 0 ? `
            <div class="references">
                <h5>References:</h5>
                <ul>
                    ${migration.references.map(ref => 
                        `<li><a href="${ref}" target="_blank">${ref}</a></li>`
                    ).join('')}
                </ul>
            </div>
        ` : ''}
    `;
    
    card.appendChild(checkbox);
    return card;
}

// Get severity badge
function getSeverityBadge(severity) {
    const badges = {
        'high': '<span class="badge severity-high">High Priority</span>',
        'medium': '<span class="badge severity-medium">Medium Priority</span>',
        'low': '<span class="badge severity-low">Low Priority</span>'
    };
    return badges[severity] || '';
}

// Filter migrations by category
function filterMigrations(category) {
    const cards = document.querySelectorAll('.migration-card');
    
    cards.forEach(card => {
        if (category === 'all' || card.dataset.category === category) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Apply all filters (category + search)
function applyFilters() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;
    const cards = document.querySelectorAll('.migration-card');
    
    let visibleCount = 0;
    
    cards.forEach(card => {
        const category = card.dataset.category;
        const text = card.textContent.toLowerCase();
        
        const matchesCategory = activeFilter === 'all' || category === activeFilter;
        const matchesSearch = !searchTerm || text.includes(searchTerm);
        
        if (matchesCategory && matchesSearch) {
            card.style.display = 'block';
            visibleCount++;
        } else {
            card.style.display = 'none';
        }
    });
    
    const noResults = document.getElementById('noResults');
    const migrationList = document.getElementById('migrationList');
    
    if (visibleCount === 0 && cards.length > 0) {
        noResults.style.display = 'block';
        noResults.innerHTML = '<p>No migrations found matching your search.</p>';
    } else {
        noResults.style.display = 'none';
    }
}

// Progress tracking functions
function loadCompletedMigrations() {
    const saved = localStorage.getItem('completedMigrations');
    if (saved) {
        completedMigrations = new Set(JSON.parse(saved));
    }
}

function saveCompletedMigrations() {
    localStorage.setItem('completedMigrations', JSON.stringify([...completedMigrations]));
}

function toggleMigrationComplete(id, completed) {
    const card = document.querySelector(`.migration-card[data-id="${id}"]`);
    
    if (completed) {
        completedMigrations.add(id);
        card.classList.add('completed');
    } else {
        completedMigrations.delete(id);
        card.classList.remove('completed');
    }
    
    saveCompletedMigrations();
}

// Export to Markdown
function exportToMarkdown() {
    const sourceVersion = document.getElementById('sourceVersion').value;
    const targetVersion = document.getElementById('targetVersion').value;
    
    if (!sourceVersion || !targetVersion || currentMigrations.length === 0) {
        alert('Please select versions and show migrations first.');
        return;
    }
    
    let markdown = `# CAP Migration Checklist\n\n`;
    markdown += `## Migration: ${sourceVersion} → ${targetVersion}\n\n`;
    markdown += `Generated: ${new Date().toLocaleDateString()}\n\n`;
    markdown += `---\n\n`;
    
    const categories = ['Breaking Change', 'Requirement', 'Enhancement'];
    
    categories.forEach(category => {
        const migrations = currentMigrations.filter(m => m.category === category);
        
        if (migrations.length > 0) {
            markdown += `## ${category}s\n\n`;
            
            migrations.forEach(migration => {
                const completed = completedMigrations.has(migration.id) ? 'x' : ' ';
                markdown += `### [${completed}] ${migration.title}\n\n`;
                markdown += `**Versions:** ${migration.sourceVersion} → ${migration.targetVersion}  \n`;
                markdown += `**Severity:** ${migration.severity}  \n`;
                markdown += `**Action Required:** ${migration.actionRequired ? 'Yes' : 'No'}  \n\n`;
                markdown += `${migration.description}\n\n`;
                
                if (migration.steps.length > 0) {
                    markdown += `**Migration Steps:**\n\n`;
                    migration.steps.forEach((step, index) => {
                        markdown += `${index + 1}. ${step}\n`;
                    });
                    markdown += `\n`;
                }
                
                if (migration.references.length > 0) {
                    markdown += `**References:**\n\n`;
                    migration.references.forEach(ref => {
                        markdown += `- ${ref}\n`;
                    });
                    markdown += `\n`;
                }
                
                markdown += `---\n\n`;
            });
        }
    });
    
    markdown += `## Progress Summary\n\n`;
    markdown += `- Total migrations: ${currentMigrations.length}\n`;
    markdown += `- Completed: ${[...completedMigrations].filter(id => currentMigrations.some(m => m.id === id)).length}\n`;
    markdown += `- Remaining: ${currentMigrations.length - [...completedMigrations].filter(id => currentMigrations.some(m => m.id === id)).length}\n`;
    
    downloadMarkdown(markdown, `CAP-Migration-${sourceVersion}-to-${targetVersion}.md`);
}

function downloadMarkdown(content, filename) {
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
