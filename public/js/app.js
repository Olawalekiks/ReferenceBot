const API_BASE_URL = window.location.origin + '/api';

let currentReferences = [];

// DOM Elements
const referenceInput = document.getElementById('referenceInput');
const queryBtn = document.getElementById('queryBtn');
const resultsSection = document.getElementById('resultsSection');
const resultsContainer = document.getElementById('resultsContainer');
const exportSection = document.getElementById('exportSection');
const exportExcelBtn = document.getElementById('exportExcelBtn');
const exportCsvBtn = document.getElementById('exportCsvBtn');
const loadingOverlay = document.getElementById('loadingOverlay');
const loadingText = document.getElementById('loadingText');

// --- Event Listeners ---
queryBtn.addEventListener('click', handleQuery);
referenceInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleQuery();
    }
});
exportExcelBtn.addEventListener('click', () => handleExport('excel'));
exportCsvBtn.addEventListener('click', () => handleExport('csv'));


// --- Core Functions ---

function showLoading(message = 'Loading...') {
    loadingText.textContent = message;
    loadingOverlay.style.display = 'flex';
}

function hideLoading() {
    loadingOverlay.style.display = 'none';
}

function showAlert(message, type = 'error') {
    const existingAlert = document.querySelector('.alert');
    if(existingAlert) existingAlert.remove();

    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    
    const firstCard = document.querySelector('.card');
    firstCard.insertAdjacentElement('beforebegin', alertDiv);
    
    setTimeout(() => alertDiv.remove(), 5000);
}

async function handleQuery() {
    const input = referenceInput.value.trim();
    if (!input) {
        showAlert('Please enter at least one reference number.');
        return;
    }
    
    const ids = input.split(/[\n,]+/).map(id => id.trim()).filter(id => id);
    if (ids.length === 0) {
        showAlert('Please enter valid reference number(s).');
        return;
    }
    
    showLoading('Fetching references...');
    
    try {
        const response = await fetch(`${API_BASE_URL}/references/batch`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ referenceIds: ids })
        });
        
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Failed to fetch references');
        
        currentReferences = result;
        displayResultsAsTable(currentReferences);
        showAlert(`Found ${currentReferences.length} reference(s).`, 'success');
        
    } catch (error) {
        showAlert(error.message);
        resultsSection.style.display = 'none';
        exportSection.style.display = 'none';
    } finally {
        hideLoading();
    }
}

function displayResultsAsTable(references) {
    if (references.length === 0) {
        resultsContainer.innerHTML = '<p>No matching references found.</p>';
        resultsSection.style.display = 'block';
        exportSection.style.display = 'none';
        return;
    }

    const headers = Object.keys(references[0]);
    let tableHTML = '<div class="table-wrapper"><table><thead><tr>';

    headers.forEach(header => {
        const formattedHeader = header.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
        tableHTML += `<th>${formattedHeader}</th>`;
    });
    tableHTML += '</tr></thead><tbody>';

    references.forEach(ref => {
        tableHTML += '<tr>';
        headers.forEach(header => {
            const value = ref[header] !== null && ref[header] !== undefined ? ref[header] : 'N/A';
            tableHTML += `<td>${value}</td>`;
        });
        tableHTML += '</tr>';
    });

    tableHTML += '</tbody></table></div>';
    resultsContainer.innerHTML = tableHTML;
    resultsSection.style.display = 'block';
    exportSection.style.display = 'block';
}

async function handleExport(format) {
    if (currentReferences.length === 0) {
        showAlert('No references to export.');
        return;
    }
    
    const ids = currentReferences.map(ref => ref.reference);
    
    showLoading(`Generating ${format.toUpperCase()} file...`);
    
    try {
        const response = await fetch(`${API_BASE_URL}/references/export`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ format, ids })
        });
        
        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.error || 'Export failed');
        }
        
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `references_export_${Date.now()}.${format === 'excel' ? 'xlsx' : 'csv'}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        showAlert('Export successful!', 'success');
        
    } catch (error) {
        showAlert(error.message);
    } finally {
        hideLoading();
    }
}