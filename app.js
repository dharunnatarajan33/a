/* app.js - Sales Analytics Dashboard Application Logic */

// Application State
let rawData = [];
let filteredData = [];
let chartInstances = {};
let printChartInstances = {};
let activeTab = 'dashboard';
let isDarkMode = true;
let geminiApiKey = '';

// Dom Elements
const elements = {
    sidebar: document.getElementById('sidebar'),
    menuToggle: document.getElementById('menu-toggle'),
    uploadScreen: document.getElementById('upload-screen'),
    dashboardContent: document.getElementById('dashboard-content'),
    sidebarUploadBtn: document.getElementById('sidebar-upload-btn'),
    sidebarUploadInput: document.getElementById('sidebar-upload-input'),
    welcomeUploadInput: document.getElementById('welcome-upload-input'),
    demoDataBtn: document.getElementById('demo-data-btn'),
    dropzone: document.getElementById('dropzone'),
    datasetStatus: document.getElementById('dataset-status'),
    datasetStatusText: document.getElementById('dataset-status-text'),
    exportPdfBtn: document.getElementById('export-pdf-btn'),
    themeToggle: document.getElementById('theme-toggle'),
    
    // Tabs
    tabDashboard: document.getElementById('tab-dashboard'),
    tabCharts: document.getElementById('tab-charts'),
    tabInsights: document.getElementById('tab-insights'),
    tabTable: document.getElementById('tab-table'),
    tabSettings: document.getElementById('tab-settings'),
    
    // View sections
    secDashboard: document.getElementById('sec-dashboard'),
    secCharts: document.getElementById('sec-charts'),
    secInsights: document.getElementById('sec-insights'),
    secTable: document.getElementById('sec-table'),
    secSettings: document.getElementById('sec-settings'),
    
    // Filters
    filterStartDate: document.getElementById('filter-start-date'),
    filterEndDate: document.getElementById('filter-end-date'),
    filterRegion: document.getElementById('filter-region'),
    filterCategory: document.getElementById('filter-category'),
    filterProduct: document.getElementById('filter-product'),
    
    // KPIs
    kpiSales: document.getElementById('kpi-sales'),
    kpiProfit: document.getElementById('kpi-profit'),
    kpiOrders: document.getElementById('kpi-orders'),
    kpiAov: document.getElementById('kpi-aov'),
    kpiCustomers: document.getElementById('kpi-customers'),
    
    kpiSalesTrend: document.getElementById('kpi-sales-trend'),
    kpiProfitTrend: document.getElementById('kpi-profit-trend'),
    kpiOrdersTrend: document.getElementById('kpi-orders-trend'),
    kpiAovTrend: document.getElementById('kpi-aov-trend'),
    kpiCustomersTrend: document.getElementById('kpi-customers-trend'),
    
    // Insights Content
    insightExecutiveSummary: document.getElementById('insight-executive-summary'),
    insightPerformanceList: document.getElementById('insight-performance-list'),
    insightAnomalyList: document.getElementById('insight-anomaly-list'),
    insightRecommendations: document.getElementById('insight-recommendations'),
    
    // Gemini Settings
    settingsApiKey: document.getElementById('settings-api-key'),
    sidebarApiKey: document.getElementById('sidebar-api-key'),
    apiKeyStatus: document.getElementById('api-key-status'),
    btnGenerateAi: document.getElementById('btn-generate-ai'),
    btnSaveSettings: document.getElementById('btn-save-settings'),
    
    // Data Table
    tableSearch: document.getElementById('table-search'),
    salesTableBody: document.getElementById('sales-table-body'),
    tableInfo: document.getElementById('table-info'),
    btnPrevPage: document.getElementById('btn-prev-page'),
    btnNextPage: document.getElementById('btn-next-page'),
    
    // Notification Toast Container
    toastContainer: document.getElementById('toast-container')
};

// Table Pagination state
let currentPage = 1;
const recordsPerPage = 15;

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    loadPreferences();
    showToast('Welcome to Sales Analytics Dashboard. Please upload a CSV file.', 'info');
});

// Settings & Preferences Setup
function loadPreferences() {
    // Theme Preference
    const storedTheme = localStorage.getItem('theme');
    if (storedTheme === 'light') {
        isDarkMode = false;
        document.body.classList.add('light-theme');
        elements.themeToggle.checked = true;
    } else {
        isDarkMode = true;
        document.body.classList.remove('light-theme');
        elements.themeToggle.checked = false;
    }
    
    // API Key Preference
    const storedKey = localStorage.getItem('geminiApiKey');
    if (storedKey) {
        geminiApiKey = storedKey;
        if (elements.settingsApiKey) elements.settingsApiKey.value = storedKey;
        if (elements.sidebarApiKey) elements.sidebarApiKey.value = storedKey;
        updateApiStatus(true);
    }
}

function updateApiStatus(connected) {
    if (elements.apiKeyStatus) {
        if (connected) {
            elements.apiKeyStatus.classList.add('connected');
            elements.apiKeyStatus.innerHTML = '<span class="gemini-status-dot"></span>Gemini AI: Ready';
        } else {
            elements.apiKeyStatus.classList.remove('connected');
            elements.apiKeyStatus.innerHTML = '<span class="gemini-status-dot"></span>Gemini AI: Disconnected';
        }
    }
}

// Toast Notifications
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <p>${message}</p>
        </div>
    `;
    elements.toastContainer.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 4000);
}

// Setup Event Listeners
function setupEventListeners() {
    // Sidebar Navigation
    const navLinks = [
        { btn: elements.tabDashboard, section: elements.secDashboard, name: 'dashboard' },
        { btn: elements.tabCharts, section: elements.secCharts, name: 'charts' },
        { btn: elements.tabInsights, section: elements.secInsights, name: 'insights' },
        { btn: elements.tabTable, section: elements.secTable, name: 'table' },
        { btn: elements.tabSettings, section: elements.secSettings, name: 'settings' }
    ];
    
    navLinks.forEach(link => {
        if (link.btn) {
            link.btn.addEventListener('click', (e) => {
                e.preventDefault();
                switchView(link.name, navLinks);
            });
        }
    });
    
    // Sidebar toggle for responsiveness
    if (elements.menuToggle) {
        elements.menuToggle.addEventListener('click', () => {
            elements.sidebar.classList.toggle('collapsed');
            // If screen is mobile, open sidebar as overlay
            if (window.innerWidth <= 768) {
                elements.sidebar.classList.toggle('open');
            }
        });
    }
    
    // Theme toggle
    if (elements.themeToggle) {
        elements.themeToggle.addEventListener('change', () => {
            isDarkMode = !elements.themeToggle.checked;
            if (isDarkMode) {
                document.body.classList.remove('light-theme');
                localStorage.setItem('theme', 'dark');
            } else {
                document.body.classList.add('light-theme');
                localStorage.setItem('theme', 'light');
            }
            updateChartThemes();
            showToast(`Theme switched to ${isDarkMode ? 'Dark' : 'Light'} Mode`, 'info');
        });
    }
    
    // File Upload hooks
    if (elements.sidebarUploadBtn) {
        elements.sidebarUploadBtn.addEventListener('click', () => elements.sidebarUploadInput.click());
    }
    if (elements.sidebarUploadInput) {
        elements.sidebarUploadInput.addEventListener('change', handleFileUpload);
    }
    if (elements.welcomeUploadInput) {
        elements.welcomeUploadInput.addEventListener('change', handleFileUpload);
    }
    if (elements.demoDataBtn) {
        elements.demoDataBtn.addEventListener('click', loadDemoData);
    }
    
    // Drag & Drop
    if (elements.dropzone) {
        elements.dropzone.addEventListener('dragover', (e) => {
            e.preventDefault();
            elements.dropzone.classList.add('dragover');
        });
        
        elements.dropzone.addEventListener('dragleave', () => {
            elements.dropzone.classList.remove('dragover');
        });
        
        elements.dropzone.addEventListener('drop', (e) => {
            e.preventDefault();
            elements.dropzone.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                processCSVFile(files[0]);
            }
        });
        
        elements.dropzone.addEventListener('click', () => {
            elements.welcomeUploadInput.click();
        });
    }
    
    // Interactive Filters
    const filterElements = [elements.filterStartDate, elements.filterEndDate, elements.filterRegion, elements.filterCategory, elements.filterProduct];
    filterElements.forEach(el => {
        if (el) {
            el.addEventListener('change', applyFiltersAndRefresh);
        }
    });
    if (elements.filterProduct) {
        elements.filterProduct.addEventListener('input', debounce(applyFiltersAndRefresh, 300));
    }
    
    // AI Generate Insights Trigger
    if (elements.btnGenerateAi) {
        elements.btnGenerateAi.addEventListener('click', generateGeminiInsights);
    }
    
    // Settings Logic
    if (elements.btnSaveSettings) {
        elements.btnSaveSettings.addEventListener('click', () => {
            const key = elements.settingsApiKey.value.trim();
            geminiApiKey = key;
            localStorage.setItem('geminiApiKey', key);
            if (elements.sidebarApiKey) elements.sidebarApiKey.value = key;
            updateApiStatus(!!key);
            showToast('Settings saved successfully', 'success');
        });
    }
    if (elements.sidebarApiKey) {
        elements.sidebarApiKey.addEventListener('change', () => {
            const key = elements.sidebarApiKey.value.trim();
            geminiApiKey = key;
            localStorage.setItem('geminiApiKey', key);
            if (elements.settingsApiKey) elements.settingsApiKey.value = key;
            updateApiStatus(!!key);
            showToast('API Key updated', 'success');
        });
    }
    
    // Table Controls
    if (elements.tableSearch) {
        elements.tableSearch.addEventListener('input', debounce(() => {
            currentPage = 1;
            renderDataTable();
        }, 200));
    }
    if (elements.btnPrevPage) {
        elements.btnPrevPage.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                renderDataTable();
            }
        });
    }
    if (elements.btnNextPage) {
        elements.btnNextPage.addEventListener('click', () => {
            const maxPage = Math.ceil(getSearchedData().length / recordsPerPage);
            if (currentPage < maxPage) {
                currentPage++;
                renderDataTable();
            }
        });
    }
    
    // PDF Export Trigger
    if (elements.exportPdfBtn) {
        elements.exportPdfBtn.addEventListener('click', exportDashboardPDF);
    }
}

// Switch view tabs
function switchView(targetName, navLinks) {
    activeTab = targetName;
    navLinks.forEach(link => {
        if (link.name === targetName) {
            link.btn.classList.add('active');
            link.section.classList.remove('hidden');
        } else {
            link.btn.classList.remove('active');
            link.section.classList.add('hidden');
        }
    });
    
    // Close sidebar on mobile after selecting tab
    if (window.innerWidth <= 768) {
        elements.sidebar.classList.remove('open');
    }
}

// File Upload Handler
function handleFileUpload(event) {
    const file = event.target.files[0];
    if (file) {
        processCSVFile(file);
    }
}

// Load generated sample data automatically via fetch
function loadDemoData() {
    showToast('Loading sample dataset...', 'info');
    fetch('sample_sales_data.csv')
        .then(response => {
            if (!response.ok) {
                throw new Error('Sample dataset file not found.');
            }
            return response.text();
        })
        .then(csvText => {
            parseCSVData(csvText, 'sample_sales_data.csv');
        })
        .catch(err => {
            showToast(`Could not load sample data: ${err.message}. Please upload a file manually.`, 'error');
            console.error(err);
        });
}

// Core CSV Processing
function processCSVFile(file) {
    if (!file.name.endsWith('.csv')) {
        showToast('Invalid file format. Please upload a .csv file.', 'error');
        return;
    }
    
    showToast(`Parsing ${file.name}...`, 'info');
    const reader = new FileReader();
    reader.onload = (e) => {
        parseCSVData(e.target.result, file.name);
    };
    reader.readAsText(file);
}

function parseCSVData(csvText, filename) {
    Papa.parse(csvText, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: 'greedy',
        complete: (results) => {
            if (results.errors.length > 0) {
                console.warn('CSV parsing warning:', results.errors);
            }
            
            if (!results.data || results.data.length === 0) {
                showToast('No records found in CSV file.', 'error');
                return;
            }
            
            cleanAndLoadDataset(results.data, filename);
        },
        error: (err) => {
            showToast(`Error parsing CSV: ${err.message}`, 'error');
        }
    });
}

// Data Preprocessing and Cleaning
function cleanAndLoadDataset(parsedRows, filename) {
    rawData = [];
    
    // Expected column names (case-insensitive checks)
    const columnMap = {
        order_id: ['order_id', 'order id', 'orderid'],
        date: ['date', 'order_date', 'order date', 'time'],
        product: ['product', 'item', 'product_name', 'product name'],
        category: ['category', 'dept', 'department'],
        region: ['region', 'location', 'state', 'city'],
        quantity: ['quantity', 'qty', 'units'],
        sales: ['sales', 'revenue', 'amount', 'price'],
        profit: ['profit', 'gain', 'margin_amount', 'margin'],
        customer_id: ['customer_id', 'customer id', 'customerid', 'cust_id']
    };
    
    // Detect column indexes/names in parsed row keys
    const firstRowKeys = Object.keys(parsedRows[0]);
    const detectedHeaders = {};
    
    for (const key of firstRowKeys) {
        const lowerKey = key.trim().toLowerCase();
        for (const [standardKey, options] of Object.entries(columnMap)) {
            if (options.includes(lowerKey)) {
                detectedHeaders[standardKey] = key;
                break;
            }
        }
    }
    
    // Fallbacks if not detected exactly: map by loose match
    for (const standardKey of Object.keys(columnMap)) {
        if (!detectedHeaders[standardKey]) {
            // Find key that contains standard name
            const match = firstRowKeys.find(k => k.trim().toLowerCase().includes(standardKey));
            if (match) {
                detectedHeaders[standardKey] = match;
            }
        }
    }
    
    // Validate core columns are present
    const missing = ['order_id', 'date', 'sales', 'profit'].filter(k => !detectedHeaders[k]);
    if (missing.length > 0) {
        showToast(`Required columns missing: ${missing.join(', ')}. Please inspect your CSV format.`, 'error');
        return;
    }
    
    // Cleaning execution
    let emptyRowsRemoved = 0;
    let formatFixes = 0;
    
    parsedRows.forEach((row, idx) => {
        // Core values check
        const rawDate = row[detectedHeaders['date']];
        const rawSales = row[detectedHeaders['sales']];
        const rawProfit = row[detectedHeaders['profit']];
        
        if (rawDate === undefined || rawDate === null || rawSales === undefined || rawSales === null) {
            emptyRowsRemoved++;
            return; // skip empty or corrupt rows
        }
        
        // Clean Date
        let cleanDate = new Date(rawDate);
        if (isNaN(cleanDate.getTime())) {
            // Try formatting parse e.g. DD/MM/YYYY
            const strDate = String(rawDate).trim();
            const parts = strDate.split(/[-/]/);
            if (parts.length === 3) {
                // If it looks like DD/MM/YYYY, reconstruct
                if (parts[2].length === 4 && parts[0].length <= 2 && parts[1].length <= 2) {
                    // check if standard fits
                    cleanDate = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
                }
            }
        }
        
        if (isNaN(cleanDate.getTime())) {
            emptyRowsRemoved++;
            return; // skip rows with unparsable dates
        }
        
        // Clean Sales & Profit
        let cleanSales = parseFloat(String(rawSales).replace(/[$,]/g, ''));
        let cleanProfit = parseFloat(String(rawProfit).replace(/[$,]/g, ''));
        
        if (isNaN(cleanSales)) {
            cleanSales = 0;
            formatFixes++;
        }
        if (isNaN(cleanProfit)) {
            cleanProfit = 0;
            formatFixes++;
        }
        
        // Clean quantity
        let cleanQty = parseInt(row[detectedHeaders['quantity']]);
        if (isNaN(cleanQty) || cleanQty <= 0) {
            cleanQty = 1;
            formatFixes++;
        }
        
        // Category, Product, Region, Customer_ID defaults
        const cleanProduct = row[detectedHeaders['product']] ? String(row[detectedHeaders['product']]).trim() : 'Unknown Product';
        const cleanCategory = row[detectedHeaders['category']] ? String(row[detectedHeaders['category']]).trim() : 'Uncategorized';
        const cleanRegion = row[detectedHeaders['region']] ? String(row[detectedHeaders['region']]).trim() : 'General';
        const cleanCustomerId = row[detectedHeaders['customer_id']] ? String(row[detectedHeaders['customer_id']]).trim() : 'CUST-TEMP';
        const cleanOrderId = row[detectedHeaders['order_id']] ? String(row[detectedHeaders['order_id']]).trim() : `ORD-${idx}`;
        
        rawData.push({
            Order_ID: cleanOrderId,
            Date: cleanDate,
            DateStr: cleanDate.toISOString().slice(0, 10),
            Product: cleanProduct,
            Category: cleanCategory,
            Region: cleanRegion,
            Quantity: cleanQty,
            Sales: cleanSales,
            Profit: cleanProfit,
            Customer_ID: cleanCustomerId
        });
    });
    
    // Sort chronologically
    rawData.sort((a, b) => a.Date - b.Date);
    
    // Setup Filter Limits and values
    populateFilters();
    
    // UI adjustment
    elements.uploadScreen.classList.add('hidden');
    elements.dashboardContent.classList.remove('hidden');
    elements.datasetStatus.classList.add('loaded');
    elements.datasetStatusText.innerText = filename;
    
    let msg = `Loaded ${rawData.length} records.`;
    if (emptyRowsRemoved > 0) msg += ` Cleaned ${emptyRowsRemoved} empty/invalid records.`;
    showToast(msg, 'success');
    
    // Apply defaults and render
    applyFiltersAndRefresh();
}

// Populate Filter Fields dynamically based on parsed data
function populateFilters() {
    if (rawData.length === 0) return;
    
    // Dates
    const minDate = rawData[0].DateStr;
    const maxDate = rawData[rawData.length - 1].DateStr;
    
    elements.filterStartDate.min = minDate;
    elements.filterStartDate.max = maxDate;
    elements.filterStartDate.value = minDate;
    
    elements.filterEndDate.min = minDate;
    elements.filterEndDate.max = maxDate;
    elements.filterEndDate.value = maxDate;
    
    // Regions
    const regions = ['All Regions', ...new Set(rawData.map(r => r.Region))];
    elements.filterRegion.innerHTML = '';
    regions.forEach(region => {
        const option = document.createElement('option');
        option.value = region === 'All Regions' ? 'all' : region;
        option.textContent = region;
        elements.filterRegion.appendChild(option);
    });
    
    // Categories
    const categories = ['All Categories', ...new Set(rawData.map(r => r.Category))];
    elements.filterCategory.innerHTML = '';
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat === 'All Categories' ? 'all' : cat;
        option.textContent = cat;
        elements.filterCategory.appendChild(option);
    });
    
    // Reset product input search
    elements.filterProduct.value = '';
}

// Debounce Utility for fast searches
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Filter calculations logic
function applyFiltersAndRefresh() {
    if (rawData.length === 0) return;
    
    const startDate = new Date(elements.filterStartDate.value + 'T00:00:00');
    const endDate = new Date(elements.filterEndDate.value + 'T23:59:59');
    const selRegion = elements.filterRegion.value;
    const selCategory = elements.filterCategory.value;
    const searchProduct = elements.filterProduct.value.toLowerCase().trim();
    
    filteredData = rawData.filter(row => {
        // Date match
        if (row.Date < startDate || row.Date > endDate) return false;
        
        // Region match
        if (selRegion !== 'all' && row.Region !== selRegion) return false;
        
        // Category match
        if (selCategory !== 'all' && row.Category !== selCategory) return false;
        
        // Product text search match
        if (searchProduct && !row.Product.toLowerCase().includes(searchProduct)) return false;
        
        return true;
    });
    
    // Update KPI calculations
    updateKPIs();
    
    // Render Dashboard Charts
    renderCharts();
    
    // Render Table Data
    currentPage = 1;
    renderDataTable();
    
    // Update active rows count in UI
    const totalRowsEl = document.getElementById('filtered-total-rows');
    if (totalRowsEl) {
        totalRowsEl.textContent = formatNumber(filteredData.length);
    }
    
    // Generate Text Insights
    generateStatisticalInsights();
}

// Dynamic KPI Calculation
function updateKPIs() {
    if (filteredData.length === 0) {
        elements.kpiSales.textContent = '$0.00';
        elements.kpiProfit.textContent = '$0.00';
        elements.kpiOrders.textContent = '0';
        elements.kpiAov.textContent = '$0.00';
        elements.kpiCustomers.textContent = '0';
        return;
    }
    
    // Aggregation
    const totalSales = filteredData.reduce((acc, row) => acc + row.Sales, 0);
    const totalProfit = filteredData.reduce((acc, row) => acc + row.Profit, 0);
    
    const uniqueOrders = new Set(filteredData.map(row => row.Order_ID));
    const totalOrders = uniqueOrders.size;
    
    const aov = totalOrders > 0 ? totalSales / totalOrders : 0;
    
    const uniqueCustomers = new Set(filteredData.map(row => row.Customer_ID));
    const totalCustomers = uniqueCustomers.size;
    
    // Display updates
    elements.kpiSales.textContent = formatCurrency(totalSales);
    elements.kpiProfit.textContent = formatCurrency(totalProfit);
    elements.kpiOrders.textContent = formatNumber(totalOrders);
    elements.kpiAov.textContent = formatCurrency(aov);
    elements.kpiCustomers.textContent = formatNumber(totalCustomers);
    
    // Set dynamic trend calculations relative to the entire period size
    // We compute prior-half of period as comparative baseline
    calculateTrends(startDateObj(), endDateObj());
}

// Helpers for date boundaries
function startDateObj() {
    return new Date(elements.filterStartDate.value + 'T00:00:00');
}
function endDateObj() {
    return new Date(elements.filterEndDate.value + 'T23:59:59');
}

function calculateTrends(startDate, endDate) {
    const diffTime = Math.abs(endDate - startDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    // Prior period start/end
    const priorEndDate = new Date(startDate.getTime() - 1000);
    const priorStartDate = new Date(startDate.getTime() - (diffDays * 24 * 60 * 60 * 1000));
    
    // Filter rawData for prior period (keeping category/region filters active)
    const selRegion = elements.filterRegion.value;
    const selCategory = elements.filterCategory.value;
    const searchProduct = elements.filterProduct.value.toLowerCase().trim();
    
    const priorData = rawData.filter(row => {
        if (row.Date < priorStartDate || row.Date > priorEndDate) return false;
        if (selRegion !== 'all' && row.Region !== selRegion) return false;
        if (selCategory !== 'all' && row.Category !== selCategory) return false;
        if (searchProduct && !row.Product.toLowerCase().includes(searchProduct)) return false;
        return true;
    });
    
    // Render Trend Arrows
    const getTrendHtml = (currVal, priorVal, isCurrency = false) => {
        if (priorVal <= 0) return `<span class="kpi-trend up">N/A (No prior data)</span>`;
        const pct = ((currVal - priorVal) / priorVal) * 100;
        const arrow = pct >= 0 ? '↑' : '↓';
        const className = pct >= 0 ? 'up' : 'down';
        return `<span class="kpi-trend ${className}">${arrow} ${Math.abs(pct).toFixed(1)}% vs last period</span>`;
    };
    
    // Current variables
    const currSales = filteredData.reduce((acc, row) => acc + row.Sales, 0);
    const currProfit = filteredData.reduce((acc, row) => acc + row.Profit, 0);
    const currOrders = new Set(filteredData.map(r => r.Order_ID)).size;
    const currAov = currOrders > 0 ? currSales / currOrders : 0;
    const currCustomers = new Set(filteredData.map(r => r.Customer_ID)).size;
    
    // Prior variables
    const priorSales = priorData.reduce((acc, row) => acc + row.Sales, 0);
    const priorProfit = priorData.reduce((acc, row) => acc + row.Profit, 0);
    const priorOrders = new Set(priorData.map(r => r.Order_ID)).size;
    const priorAov = priorOrders > 0 ? priorSales / priorOrders : 0;
    const priorCustomers = new Set(priorData.map(r => r.Customer_ID)).size;
    
    elements.kpiSalesTrend.innerHTML = getTrendHtml(currSales, priorSales);
    elements.kpiProfitTrend.innerHTML = getTrendHtml(currProfit, priorProfit);
    elements.kpiOrdersTrend.innerHTML = getTrendHtml(currOrders, priorOrders);
    elements.kpiAovTrend.innerHTML = getTrendHtml(currAov, priorAov);
    elements.kpiCustomersTrend.innerHTML = getTrendHtml(currCustomers, priorCustomers);
}

// Chart Helpers and Styles setup
function getChartThemeColors() {
    if (isDarkMode) {
        return {
            text: '#9ca3af',
            grid: '#1f2937',
            accent: '#6366f1',
            accentGlow: 'rgba(99, 102, 241, 0.25)',
            secondary: '#a855f7',
            tertiary: '#10b981',
            palette: ['#6366f1', '#a855f7', '#10b981', '#f59e0b', '#0ea5e9', '#ec4899', '#f43f5e']
        };
    } else {
        return {
            text: '#475569',
            grid: '#e2e8f0',
            accent: '#6366f1',
            accentGlow: 'rgba(99, 102, 241, 0.15)',
            secondary: '#a855f7',
            tertiary: '#10b981',
            palette: ['#4f46e5', '#9333ea', '#059669', '#d97706', '#0284c7', '#db2777', '#e11d48']
        };
    }
}

function updateChartThemes() {
    if (rawData.length === 0) return;
    renderCharts();
}

// Chart Rendering Management
function renderCharts() {
    const theme = getChartThemeColors();
    
    // 1. Monthly Sales Trend (Line Chart)
    renderLineChart(theme);
    
    // 2. Sales by Category (Bar Chart)
    renderCategoryChart(theme);
    
    // 3. Profit by Region (Bar Chart)
    renderRegionChart(theme);
    
    // 4. Top 10 Products (Horizontal Bar Chart)
    renderProductsChart(theme);
    
    // 5. Customer Segmentation (Doughnut Chart)
    renderSegmentationChart(theme);
    
    // 6. Sales Distribution (Histogram Bar Chart)
    renderDistributionChart(theme);
}

function destroyChart(name) {
    if (chartInstances[name]) {
        chartInstances[name].destroy();
    }
}

// Chart 1: Line Chart (Sales Trend)
function renderLineChart(theme) {
    destroyChart('salesTrend');
    
    // Aggregate by Year-Month
    const monthlyData = {};
    filteredData.forEach(row => {
        const month = row.DateStr.slice(0, 7); // YYYY-MM
        if (!monthlyData[month]) {
            monthlyData[month] = { sales: 0, profit: 0 };
        }
        monthlyData[month].sales += row.Sales;
        monthlyData[month].profit += row.Profit;
    });
    
    const months = Object.keys(monthlyData).sort();
    const salesValues = months.map(m => monthlyData[m].sales);
    const profitValues = months.map(m => monthlyData[m].profit);
    
    // Convert YYYY-MM to word readable
    const monthLabels = months.map(m => {
        const [year, month] = m.split('-');
        const dateObj = new Date(parseInt(year), parseInt(month) - 1, 1);
        return dateObj.toLocaleString('default', { month: 'short', year: '2-digit' });
    });
    
    const ctx = document.getElementById('chart-sales-trend').getContext('2d');
    chartInstances['salesTrend'] = new Chart(ctx, {
        type: 'line',
        data: {
            labels: monthLabels,
            datasets: [
                {
                    label: 'Total Sales',
                    data: salesValues,
                    borderColor: theme.accent,
                    backgroundColor: theme.accentGlow,
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointHoverRadius: 6
                },
                {
                    label: 'Total Profit',
                    data: profitValues,
                    borderColor: theme.tertiary,
                    backgroundColor: 'transparent',
                    borderWidth: 2.5,
                    borderDash: [5, 5],
                    fill: false,
                    tension: 0.4,
                    pointRadius: 3
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: theme.text, font: { family: 'Inter' } }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${formatCurrency(context.parsed.y)}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { color: theme.grid },
                    ticks: { color: theme.text }
                },
                y: {
                    grid: { color: theme.grid },
                    ticks: {
                        color: theme.text,
                        callback: value => formatCurrencyCompact(value)
                    }
                }
            }
        }
    });
}

// Chart 2: Category Sales (Vertical Bar Chart)
function renderCategoryChart(theme) {
    destroyChart('categorySales');
    
    const catSales = {};
    filteredData.forEach(row => {
        if (!catSales[row.Category]) catSales[row.Category] = 0;
        catSales[row.Category] += row.Sales;
    });
    
    const sortedCats = Object.keys(catSales).sort((a,b) => catSales[b] - catSales[a]);
    const values = sortedCats.map(c => catSales[c]);
    
    const ctx = document.getElementById('chart-sales-category').getContext('2d');
    chartInstances['categorySales'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: sortedCats,
            datasets: [{
                label: 'Sales',
                data: values,
                backgroundColor: theme.palette,
                borderRadius: 6,
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `Sales: ${formatCurrency(context.parsed.y)}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { color: theme.text }
                },
                y: {
                    grid: { color: theme.grid },
                    ticks: {
                        color: theme.text,
                        callback: value => formatCurrencyCompact(value)
                    }
                }
            }
        }
    });
}

// Chart 3: Regional Profits (Vertical Bar Chart)
function renderRegionChart(theme) {
    destroyChart('regionProfit');
    
    const regProfit = {};
    filteredData.forEach(row => {
        if (!regProfit[row.Region]) regProfit[row.Region] = 0;
        regProfit[row.Region] += row.Profit;
    });
    
    const regions = Object.keys(regProfit).sort((a,b) => regProfit[b] - regProfit[a]);
    const values = regions.map(r => regProfit[r]);
    
    // Choose appropriate colors representing profit margins (emerald gradient bases)
    const backgroundColors = values.map(val => val >= 0 ? 'rgba(16, 185, 129, 0.85)' : 'rgba(239, 68, 68, 0.85)');
    
    const ctx = document.getElementById('chart-profit-region').getContext('2d');
    chartInstances['regionProfit'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: regions,
            datasets: [{
                label: 'Net Profit',
                data: values,
                backgroundColor: backgroundColors,
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `Profit: ${formatCurrency(context.parsed.y)}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { color: theme.text }
                },
                y: {
                    grid: { color: theme.grid },
                    ticks: {
                        color: theme.text,
                        callback: value => formatCurrencyCompact(value)
                    }
                }
            }
        }
    });
}

// Chart 4: Top 10 Products (Horizontal Bar Chart)
function renderProductsChart(theme) {
    destroyChart('topProducts');
    
    const prodSales = {};
    filteredData.forEach(row => {
        if (!prodSales[row.Product]) prodSales[row.Product] = 0;
        prodSales[row.Product] += row.Sales;
    });
    
    const products = Object.keys(prodSales).sort((a,b) => prodSales[b] - prodSales[a]).slice(0, 10);
    const values = products.map(p => prodSales[p]);
    
    const ctx = document.getElementById('chart-top-products').getContext('2d');
    chartInstances['topProducts'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: products,
            datasets: [{
                label: 'Sales',
                data: values,
                backgroundColor: theme.accent,
                hoverBackgroundColor: theme.secondary,
                borderRadius: 6,
                indexAxis: 'y' // Makes it horizontal
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `Sales: ${formatCurrency(context.parsed.x)}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { color: theme.grid },
                    ticks: {
                        color: theme.text,
                        callback: value => formatCurrencyCompact(value)
                    }
                },
                y: {
                    grid: { display: false },
                    ticks: {
                        color: theme.text,
                        autoSkip: false
                    }
                }
            }
        }
    });
}

// Chart 5: Customer Segmentation (Doughnut Chart)
function renderSegmentationChart(theme) {
    destroyChart('customerSeg');
    
    // Segment customers by purchase behavior
    // VIP: >= $1000 spend
    // Repeat: 2-5 orders and < $1000 spend
    // New/One-time: 1 order
    
    const customerStats = {};
    filteredData.forEach(row => {
        if (!customerStats[row.Customer_ID]) {
            customerStats[row.Customer_ID] = { spend: 0, orders: new Set() };
        }
        customerStats[row.Customer_ID].spend += row.Sales;
        customerStats[row.Customer_ID].orders.add(row.Order_ID);
    });
    
    let vipCount = 0;
    let repeatCount = 0;
    let singleCount = 0;
    
    Object.values(customerStats).forEach(stat => {
        const orderCount = stat.orders.size;
        if (stat.spend >= 1000) {
            vipCount++;
        } else if (orderCount >= 2) {
            repeatCount++;
        } else {
            singleCount++;
        }
    });
    
    const ctx = document.getElementById('chart-customer-segment').getContext('2d');
    chartInstances['customerSeg'] = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['VIP Core (>= $1k)', 'Repeat Shoppers (2-5 orders)', 'One-time Buyers'],
            datasets: [{
                data: [vipCount, repeatCount, singleCount],
                backgroundColor: [theme.palette[1], theme.palette[4], theme.palette[3]],
                borderWidth: isDarkMode ? 2 : 1,
                borderColor: isDarkMode ? '#1e293b' : '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: theme.text, font: { family: 'Inter', size: 11 } }
                }
            },
            cutout: '65%'
        }
    });
}

// Chart 6: Sales Distribution (Histogram Bar Chart)
function renderDistributionChart(theme) {
    destroyChart('salesDist');
    
    // Group transaction values
    // Categories: Under $50, $50-100, $100-250, $250-500, $500-1000, $1000+
    const brackets = {
        '<$50': 0,
        '$50-$100': 0,
        '$100-$250': 0,
        '$250-$500': 0,
        '$500-$1000': 0,
        '$1000+': 0
    };
    
    filteredData.forEach(row => {
        const val = row.Sales;
        if (val < 50) brackets['<$50']++;
        else if (val < 100) brackets['$50-$100']++;
        else if (val < 250) brackets['$100-$250']++;
        else if (val < 500) brackets['$250-$500']++;
        else if (val < 1000) brackets['$500-$1000']++;
        else brackets['$1000+']++;
    });
    
    const labels = Object.keys(brackets);
    const values = Object.values(brackets);
    
    const ctx = document.getElementById('chart-sales-distribution').getContext('2d');
    chartInstances['salesDist'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Number of Transactions',
                data: values,
                backgroundColor: 'rgba(14, 165, 233, 0.75)',
                hoverBackgroundColor: theme.accent,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.parsed.y} orders`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { color: theme.text }
                },
                y: {
                    grid: { color: theme.grid },
                    ticks: { color: theme.text }
                }
            }
        }
    });
}

// Built-in statistical insights generator
function generateStatisticalInsights() {
    if (filteredData.length === 0) {
        elements.insightExecutiveSummary.textContent = "Please upload a dataset to view executive insights.";
        elements.insightPerformanceList.innerHTML = "<li>No active data.</li>";
        elements.insightAnomalyList.innerHTML = "<li>No active data.</li>";
        elements.insightRecommendations.innerHTML = "";
        return;
    }
    
    // Calculations
    const salesTotal = filteredData.reduce((a, r) => a + r.Sales, 0);
    const profitTotal = filteredData.reduce((a, r) => a + r.Profit, 0);
    const margin = (profitTotal / salesTotal) * 100;
    
    // Performance by Category
    const catSales = {};
    const catProfits = {};
    filteredData.forEach(r => {
        if (!catSales[r.Category]) {
            catSales[r.Category] = 0;
            catProfits[r.Category] = 0;
        }
        catSales[r.Category] += r.Sales;
        catProfits[r.Category] += r.Profit;
    });
    
    const topCat = Object.keys(catSales).sort((a,b) => catSales[b] - catSales[a])[0];
    const topCatShare = (catSales[topCat] / salesTotal) * 100;
    
    // Region check
    const regSales = {};
    const regProfits = {};
    filteredData.forEach(r => {
        if (!regSales[r.Region]) {
            regSales[r.Region] = 0;
            regProfits[r.Region] = 0;
        }
        regSales[r.Region] += r.Sales;
        regProfits[r.Region] += r.Profit;
    });
    const topRegion = Object.keys(regProfits).sort((a,b) => regProfits[b] - regProfits[a])[0];
    const topRegionMargin = (regProfits[topRegion] / regSales[topRegion]) * 100;
    
    // Unprofitable products (Anomalies)
    const productProfits = {};
    filteredData.forEach(r => {
        if (!productProfits[r.Product]) productProfits[r.Product] = 0;
        productProfits[r.Product] += r.Profit;
    });
    
    const moneyLosers = Object.entries(productProfits)
        .filter(([_, prof]) => prof < 0)
        .sort((a, b) => a[1] - b[1]); // most negative first
        
    // Executive summary text
    const summary = `Overall, the company generated ${formatCurrency(salesTotal)} in revenue with a total net profit of ${formatCurrency(profitTotal)}, reflecting a solid profit margin of ${margin.toFixed(1)}%. The primary revenue engine was ${topCat}, contributing ${topCatShare.toFixed(1)}% of total sales. Geographically, the ${topRegion} region led profitability with a margin of ${topRegionMargin.toFixed(1)}%.`;
    elements.insightExecutiveSummary.textContent = summary;
    
    // High performance bullet lists
    let perfHtml = `
        <li><strong>Category Leader</strong>: ${topCat} dominates operations with ${formatCurrency(catSales[topCat])} in sales.</li>
        <li><strong>Regional Anchor</strong>: ${topRegion} is the most profitable zone, bringing in net profits of ${formatCurrency(regProfits[topRegion])}.</li>
        <li><strong>AOV Benchmark</strong>: The Average Order Value holds steady at ${elements.kpiAov.textContent}, pointing to steady basket sizes.</li>
    `;
    elements.insightPerformanceList.innerHTML = perfHtml;
    
    // Anomalies
    let anomalyHtml = '';
    if (moneyLosers.length > 0) {
        anomalyHtml += `<li><strong>Margin Drains</strong>: The product <strong>${moneyLosers[0][0]}</strong> generated a negative profit of ${formatCurrency(moneyLosers[0][1])} under current filters, representing pricing misalignment or excessive promotional discounts.</li>`;
        if (moneyLosers.length > 1) {
            anomalyHtml += `<li><strong>Promotional Losses</strong>: ${moneyLosers.length} individual items are currently reporting net losses. Review discount matrices.</li>`;
        }
    } else {
        anomalyHtml += `<li><strong>Healthy Margins</strong>: No items are yielding net losses under current filters. All products show healthy revenue-to-profit conversion.</li>`;
    }
    
    // Check for high-volume VIP concentration
    const custSpend = {};
    filteredData.forEach(r => {
        custSpend[r.Customer_ID] = (custSpend[r.Customer_ID] || 0) + r.Sales;
    });
    const sortedSpends = Object.values(custSpend).sort((a,b) => b-a);
    const top10PercentCount = Math.max(1, Math.round(sortedSpends.length * 0.1));
    const top10PercentSpend = sortedSpends.slice(0, top10PercentCount).reduce((a,b) => a+b, 0);
    const paretoRatio = (top10PercentSpend / salesTotal) * 100;
    
    if (paretoRatio > 40) {
        anomalyHtml += `<li><strong>Customer Concentration Risk</strong>: The top 10% of customers account for ${paretoRatio.toFixed(1)}% of total sales, revealing a high reliance on key accounts.</li>`;
    }
    
    elements.insightAnomalyList.innerHTML = anomalyHtml;
    
    // Recommendations list
    let recsHtml = `
        <div class="insight-recommendation-item">
            <div class="insight-recommendation-title">Optimize Product Margin: ${moneyLosers.length > 0 ? moneyLosers[0][0] : topCat}</div>
            <div class="insight-recommendation-desc">
                ${moneyLosers.length > 0 
                    ? `Review discount caps on ${moneyLosers[0][0]}. Selling at negative margins is draining net profits. Consider a price bump or bundle adjustment.` 
                    : `Maximize technological up-selling. Leverage ${topCat}'s strong traction by creating cross-category promotional packages.`}
            </div>
        </div>
        <div class="insight-recommendation-item">
            <div class="insight-recommendation-title">Capitalize on Regional Efficiency</div>
            <div class="insight-recommendation-desc">
                Allocate 15-20% more marketing budget to the ${topRegion} region, which boasts a high profit conversion rate of ${topRegionMargin.toFixed(1)}%. It represents your highest return on investment.
            </div>
        </div>
    `;
    
    if (paretoRatio > 40) {
        recsHtml += `
            <div class="insight-recommendation-item warning">
                <div class="insight-recommendation-title">Mitigate Customer Concentration Risk</div>
                <div class="insight-recommendation-desc">
                    Since a small group of customers drives ${paretoRatio.toFixed(1)}% of sales, design dedicated customer loyalty incentives to bind these accounts long-term while initiating outreach to grow the mid-tier shopper base.
                </div>
            </div>
        `;
    }
    
    elements.insightRecommendations.innerHTML = recsHtml;
}

// Calling the Gemini API (optional key provided)
async function generateGeminiInsights() {
    if (!geminiApiKey) {
        showToast('Please set your Gemini API Key in Settings first.', 'error');
        switchView('settings', [
            { btn: elements.tabDashboard, section: elements.secDashboard, name: 'dashboard' },
            { btn: elements.tabCharts, section: elements.secCharts, name: 'charts' },
            { btn: elements.tabInsights, section: elements.secInsights, name: 'insights' },
            { btn: elements.tabTable, section: elements.secTable, name: 'table' },
            { btn: elements.tabSettings, section: elements.secSettings, name: 'settings' }
        ]);
        return;
    }
    
    if (filteredData.length === 0) {
        showToast('Please load sales data before requesting AI analysis.', 'error');
        return;
    }
    
    showToast('Analyzing metrics with Gemini AI...', 'info');
    elements.btnGenerateAi.disabled = true;
    elements.btnGenerateAi.textContent = 'Generating...';
    
    try {
        // Prepare dynamic summary variables to pass to Gemini API
        const salesTotal = filteredData.reduce((a, r) => a + r.Sales, 0);
        const profitTotal = filteredData.reduce((a, r) => a + r.Profit, 0);
        const margin = (profitTotal / salesTotal) * 100;
        
        // Category distribution
        const catSales = {};
        filteredData.forEach(r => {
            catSales[r.Category] = (catSales[r.Category] || 0) + r.Sales;
        });
        const categoriesStr = Object.entries(catSales)
            .map(([c, s]) => `${c}: ${formatCurrency(s)}`)
            .join(', ');
            
        // Regional distribution
        const regProfits = {};
        filteredData.forEach(r => {
            regProfits[r.Region] = (regProfits[r.Region] || 0) + r.Profit;
        });
        const regionsStr = Object.entries(regProfits)
            .map(([reg, prof]) => `${reg}: ${formatCurrency(prof)} net profit`)
            .join(', ');
            
        // Product anomalies (top losers)
        const productProfits = {};
        filteredData.forEach(r => {
            productProfits[r.Product] = (productProfits[r.Product] || 0) + r.Profit;
        });
        const losersStr = Object.entries(productProfits)
            .filter(([_, prof]) => prof < 0)
            .map(([name, prof]) => `${name} (${formatCurrency(prof)})`)
            .slice(0, 3)
            .join(', ') || 'None';
            
        const prompt = `You are a professional business intelligence advisor. Generate a short, highly professional, executive sales analytics report based on the following metrics:
- Total Sales: ${formatCurrency(salesTotal)}
- Total Profit: ${formatCurrency(profitTotal)} (Margin: ${margin.toFixed(1)}%)
- Total Orders: ${elements.kpiOrders.textContent}
- Average Order Value: ${elements.kpiAov.textContent}
- Total Unique Customers: ${elements.kpiCustomers.textContent}
- Sales by Category: ${categoriesStr}
- Net Profit by Region: ${regionsStr}
- Loss-making products to review: ${losersStr}

Generate a clear response containing:
1. Executive Summary: High-level trends and insights.
2. Operational Performance Highlights: Focus on what went well.
3. Critical Risk Areas & Anomalies: Identify bottlenecks, loss makers, or concentration risks.
4. Recommendations: 3 actionable steps to increase profit and scale sales.

Keep the formatting clean, using bold text and bullet points. Do not include markdown headers (# or ##) since this will go directly in an HTML box. Use bullet points (•) and structured text.`;

        const requestBody = {
            contents: [
                {
                    parts: [
                        { text: prompt }
                    ]
                }
            ]
        };
        
        // Fetch call
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });
        
        if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error?.message || 'Gemini API call failed');
        }
        
        const data = await response.json();
        const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (!generatedText) {
            throw new Error('Empty response from AI engine');
        }
        
        // Render generated insights in container
        renderAiInsights(generatedText);
        showToast('Insights successfully generated by Gemini!', 'success');
        
    } catch (error) {
        showToast(`Gemini Error: ${error.message}`, 'error');
        console.error(error);
    } finally {
        elements.btnGenerateAi.disabled = false;
        elements.btnGenerateAi.textContent = 'Regenerate with AI';
    }
}

// Convert markdown-like response from Gemini into HTML blocks
function renderAiInsights(text) {
    // Basic text parsing
    // Split text into lines/paragraphs or detect headings and list items
    const lines = text.split('\n');
    let html = '';
    
    let inList = false;
    
    lines.forEach(line => {
        let trimmed = line.trim();
        if (!trimmed) {
            if (inList) {
                html += '</ul>';
                inList = false;
            }
            return;
        }
        
        // Convert markdown bold **text** to HTML <strong>
        trimmed = trimmed.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        
        // List items
        if (trimmed.startsWith('*') || trimmed.startsWith('-') || trimmed.startsWith('•')) {
            if (!inList) {
                html += '<ul class="insight-list">';
                inList = true;
            }
            html += `<li>${trimmed.substring(1).trim()}</li>`;
        } else {
            if (inList) {
                html += '</ul>';
                inList = false;
            }
            
            // Check if it's a section header (e.g. "1. Executive Summary")
            if (/^\d+\./.test(trimmed) || trimmed.endsWith(':')) {
                html += `<h4 style="margin-top: 20px; color: var(--color-primary-light); font-family: var(--font-heading);">${trimmed}</h4>`;
            } else {
                html += `<p style="margin-bottom: 12px; line-height: 1.6; font-size: 0.9rem; color: var(--text-secondary);">${trimmed}</p>`;
            }
        }
    });
    
    if (inList) {
        html += '</ul>';
    }
    
    // Inject custom CSS styling variables block as container
    elements.insightExecutiveSummary.innerHTML = `
        <div style="background-color: var(--bg-card); border: 1px solid var(--border); border-radius: var(--border-radius-lg); padding: 24px; box-shadow: var(--shadow-sm);">
            <div style="display: flex; align-items: center; gap: 8px; color: var(--color-purple); font-weight: 600; margin-bottom: 16px;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                Gemini AI Generated Strategic Analysis
            </div>
            ${html}
        </div>
    `;
    
    // Hide standard lists, showing only the AI generated text container
    document.querySelector('.insight-category-block').classList.add('hidden');
    elements.insightRecommendations.parentElement.classList.add('hidden');
}

// Data Table logic (searching, sorting, pagination)
function getSearchedData() {
    const q = elements.tableSearch.value.toLowerCase().trim();
    if (!q) return filteredData;
    
    return filteredData.filter(row => {
        return row.Order_ID.toLowerCase().includes(q) ||
               row.Product.toLowerCase().includes(q) ||
               row.Category.toLowerCase().includes(q) ||
               row.Region.toLowerCase().includes(q) ||
               row.Customer_ID.toLowerCase().includes(q);
    });
}

function renderDataTable() {
    elements.salesTableBody.innerHTML = '';
    const records = getSearchedData();
    
    if (records.length === 0) {
        elements.salesTableBody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align: center; color: var(--text-muted); padding: 32px;">
                    No records match the current filters or search query.
                </td>
            </tr>
        `;
        elements.tableInfo.textContent = 'Showing 0 of 0 entries';
        elements.btnPrevPage.disabled = true;
        elements.btnNextPage.disabled = true;
        return;
    }
    
    const maxPage = Math.ceil(records.length / recordsPerPage);
    if (currentPage > maxPage) currentPage = maxPage || 1;
    
    const startIdx = (currentPage - 1) * recordsPerPage;
    const endIdx = Math.min(startIdx + recordsPerPage, records.length);
    const paginatedRecords = records.slice(startIdx, endIdx);
    
    paginatedRecords.forEach(row => {
        const tr = document.createElement('tr');
        
        const profitClass = row.Profit >= 0 ? 'positive' : 'negative';
        
        tr.innerHTML = `
            <td><strong>${row.Order_ID}</strong></td>
            <td>${row.DateStr}</td>
            <td>${row.Product}</td>
            <td><span style="font-size:0.75rem; background-color: var(--border); padding: 4px 8px; border-radius: 4px; color: var(--text-secondary);">${row.Category}</span></td>
            <td>${row.Region}</td>
            <td style="text-align: center;">${row.Quantity}</td>
            <td>${formatCurrency(row.Sales)}</td>
            <td class="cell-profit ${profitClass}">${formatCurrency(row.Profit)}</td>
        `;
        
        elements.salesTableBody.appendChild(tr);
    });
    
    elements.tableInfo.textContent = `Showing ${startIdx + 1} to ${endIdx} of ${records.length} entries`;
    
    elements.btnPrevPage.disabled = (currentPage === 1);
    elements.btnNextPage.disabled = (currentPage === maxPage);
}

// High-fidelity PDF Generation
function exportDashboardPDF() {
    if (filteredData.length === 0) {
        showToast('Please upload a dataset to export.', 'error');
        return;
    }
    
    showToast('Compiling PDF report...', 'info');
    
    // Grab the hidden template container
    const pdfContainer = document.getElementById('pdf-export-template');
    
    // Inject texts, statistics, dates into report
    document.getElementById('pdf-date-text').textContent = new Date().toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
    document.getElementById('pdf-filter-text').textContent = `Period: ${elements.filterStartDate.value} to ${elements.filterEndDate.value} | Region: ${elements.filterRegion.value.toUpperCase()} | Category: ${elements.filterCategory.value.toUpperCase()}`;
    
    // Load KPIs into PDF template
    document.getElementById('pdf-kpi-sales').textContent = elements.kpiSales.textContent;
    document.getElementById('pdf-kpi-profit').textContent = elements.kpiProfit.textContent;
    document.getElementById('pdf-kpi-orders').textContent = elements.kpiOrders.textContent;
    document.getElementById('pdf-kpi-aov').textContent = elements.kpiAov.textContent;
    document.getElementById('pdf-kpi-customers').textContent = elements.kpiCustomers.textContent;
    
    // Copy Executive Summary text
    document.getElementById('pdf-summary-text').innerHTML = elements.insightExecutiveSummary.innerHTML;
    
    // Copy Recommendations list
    document.getElementById('pdf-recs-list').innerHTML = elements.insightRecommendations.innerHTML;
    
    // Render static charts specifically for PDF report (ensuring high resolution, clean white theme)
    renderPdfCharts();
    
    // Wait for the charts to render completely, then execute html2pdf
    setTimeout(() => {
        const options = {
            margin:       15,
            filename:     `Sales_Analytics_Report_${elements.filterStartDate.value}_to_${elements.filterEndDate.value}.pdf`,
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2, useCORS: true, letterRendering: true, logging: false },
            jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        
        // Execute html2pdf
        html2pdf().from(pdfContainer).set(options).save()
            .then(() => {
                showToast('PDF report exported successfully.', 'success');
                // Clean up chart references
                Object.values(printChartInstances).forEach(c => c.destroy());
                printChartInstances = {};
            })
            .catch(err => {
                showToast(`PDF Export Failed: ${err.message}`, 'error');
                console.error(err);
            });
    }, 1500);
}

// Generate separate light-theme chart instances inside the PDF template wrapper
function renderPdfCharts() {
    const printTheme = {
        text: '#475569',
        grid: '#cbd5e1',
        accent: '#4f46e5',
        accentGlow: 'rgba(79, 70, 229, 0.15)',
        secondary: '#9333ea',
        tertiary: '#059669',
        palette: ['#4f46e5', '#9333ea', '#059669', '#d97706', '#0284c7', '#db2777', '#e11d48']
    };
    
    // Ensure clean destroys
    Object.values(printChartInstances).forEach(c => c.destroy());
    printChartInstances = {};
    
    // 1. Line Chart Trend
    const monthlyData = {};
    filteredData.forEach(row => {
        const month = row.DateStr.slice(0, 7);
        if (!monthlyData[month]) monthlyData[month] = { sales: 0, profit: 0 };
        monthlyData[month].sales += row.Sales;
        monthlyData[month].profit += row.Profit;
    });
    const months = Object.keys(monthlyData).sort();
    const monthLabels = months.map(m => {
        const [year, month] = m.split('-');
        return new Date(parseInt(year), parseInt(month)-1, 1).toLocaleString('default', { month: 'short', year: '2-digit' });
    });
    
    const ctx1 = document.getElementById('pdf-chart-sales-trend').getContext('2d');
    printChartInstances['salesTrend'] = new Chart(ctx1, {
        type: 'line',
        data: {
            labels: monthLabels,
            datasets: [
                {
                    label: 'Sales',
                    data: months.map(m => monthlyData[m].sales),
                    borderColor: printTheme.accent,
                    backgroundColor: printTheme.accentGlow,
                    borderWidth: 2.5,
                    fill: true,
                    tension: 0.4
                },
                {
                    label: 'Profit',
                    data: months.map(m => monthlyData[m].profit),
                    borderColor: printTheme.tertiary,
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    borderDash: [4, 4],
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            scales: {
                x: { ticks: { color: printTheme.text, font: { size: 9 } } },
                y: { ticks: { color: printTheme.text, font: { size: 9 }, callback: value => formatCurrencyCompact(value) } }
            }
        }
    });
    
    // 2. Sales by Category
    const catSales = {};
    filteredData.forEach(row => {
        catSales[row.Category] = (catSales[row.Category] || 0) + row.Sales;
    });
    const sortedCats = Object.keys(catSales).sort((a,b) => catSales[b] - catSales[a]);
    
    const ctx2 = document.getElementById('pdf-chart-category-sales').getContext('2d');
    printChartInstances['categorySales'] = new Chart(ctx2, {
        type: 'bar',
        data: {
            labels: sortedCats,
            datasets: [{
                data: sortedCats.map(c => catSales[c]),
                backgroundColor: printTheme.palette,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { ticks: { color: printTheme.text, font: { size: 9 } } },
                y: { ticks: { color: printTheme.text, font: { size: 9 }, callback: value => formatCurrencyCompact(value) } }
            }
        }
    });
    
    // 3. Profit by Region
    const regProfit = {};
    filteredData.forEach(row => {
        regProfit[row.Region] = (regProfit[row.Region] || 0) + row.Profit;
    });
    const regions = Object.keys(regProfit).sort((a,b) => regProfit[b] - regProfit[a]);
    const profitVals = regions.map(r => regProfit[r]);
    const bgColors = profitVals.map(val => val >= 0 ? 'rgba(5, 150, 105, 0.85)' : 'rgba(220, 38, 38, 0.85)');
    
    const ctx3 = document.getElementById('pdf-chart-region-profit').getContext('2d');
    printChartInstances['regionProfit'] = new Chart(ctx3, {
        type: 'bar',
        data: {
            labels: regions,
            datasets: [{
                data: profitVals,
                backgroundColor: bgColors,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { ticks: { color: printTheme.text, font: { size: 9 } } },
                y: { ticks: { color: printTheme.text, font: { size: 9 }, callback: value => formatCurrencyCompact(value) } }
            }
        }
    });
    
    // 4. Customer Segmentation
    const customerStats = {};
    filteredData.forEach(row => {
        if (!customerStats[row.Customer_ID]) customerStats[row.Customer_ID] = { spend: 0, orders: new Set() };
        customerStats[row.Customer_ID].spend += row.Sales;
        customerStats[row.Customer_ID].orders.add(row.Order_ID);
    });
    let vipCount = 0; let repeatCount = 0; let singleCount = 0;
    Object.values(customerStats).forEach(s => {
        if (s.spend >= 1000) vipCount++;
        else if (s.orders.size >= 2) repeatCount++;
        else singleCount++;
    });
    
    const ctx4 = document.getElementById('pdf-chart-customer-segment').getContext('2d');
    printChartInstances['customerSeg'] = new Chart(ctx4, {
        type: 'doughnut',
        data: {
            labels: ['VIP Core', 'Repeat Buyers', 'One-time Buyers'],
            datasets: [{
                data: [vipCount, repeatCount, singleCount],
                backgroundColor: [printTheme.palette[1], printTheme.palette[4], printTheme.palette[3]],
                borderWidth: 1,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            plugins: {
                legend: { position: 'bottom', labels: { color: printTheme.text, font: { size: 8 } } }
            }
        }
    });
}

// Formatting Helper Functions
function formatCurrency(num) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(num);
}

function formatCurrencyCompact(num) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        notation: 'compact',
        compactDisplay: 'short'
    }).format(num);
}

function formatNumber(num) {
    return new Intl.NumberFormat('en-US').format(num);
}
