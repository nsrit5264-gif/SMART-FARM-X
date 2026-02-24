const mainContent = document.getElementById('main-content');
const dashboard = document.getElementById('dashboard');
const featureContent = document.getElementById('feature-content');
const navLinksContainer = document.getElementById('main-nav-links');

// *** FIX: Global variables to store the last generated report data for reliable PDF generation ***
let currentCropReport = null;
let currentDiseaseReport = null;
// **********************************************************************************************

// List of all landing page sections to hide upon login
const landingSections = [
    document.getElementById('home'),
    document.getElementById('flowcharts'),
    document.getElementById('gallery'),
    document.getElementById('aboutus'),
    document.getElementById('contactus')
];

/**
 * MODAL HANDLERS
 */

function showModal(modalId) {
    document.getElementById(modalId).classList.remove('hidden');
    mainContent.classList.add('blur-background');
}

function hideModal(modalId) {
    document.getElementById(modalId).classList.add('hidden');
    mainContent.classList.remove('blur-background');
}

function switchModal(hideId, showId) {
    hideModal(hideId);
    showModal(showId);
}

/**
 * UTILITY: Displays user-friendly messages in the feature area (Replaces alert())
 * @param {string} featureId - 'crop_suggestion' or 'disease_detection'
 * @param {string} message - The message to display.
 * @param {boolean} isError - If true, styles the message as an error.
 */
function displayFeatureMessage(featureId, message, isError = false) {
    const outputDivId = featureId === 'crop_suggestion' ? 'ai-report-output' : 'ai-disease-report-output';
    const outputDiv = document.getElementById(outputDivId);
    
    // Ensure the other report is hidden
    const otherDivId = featureId === 'crop_suggestion' ? 'ai-disease-report-output' : 'ai-report-output';
    const otherDiv = document.getElementById(otherDivId);
    
    // Added check to ensure the element exists before accessing classList
    if (otherDiv) { 
        otherDiv.classList.add('hidden');
    }

    if (!outputDiv) {
        console.error(`Output div for ${featureId} not found.`);
        return; 
    }

    outputDiv.innerHTML = `
        <div style="padding: 15px; border-radius: 8px; margin-top: 20px; text-align: center; 
                    background-color: ${isError ? '#fceaea' : '#e8f5e9'}; 
                    border: 1px solid ${isError ? '#ef9a9a' : '#a5d6a7'}; 
                    color: ${isError ? '#c62828' : '#2e7d32'};">
            ${message}
        </div>
    `;
    outputDiv.classList.remove('hidden');
    outputDiv.scrollIntoView({ behavior: 'smooth' });
}


/**
 * LOGIN/LOGOUT LOGIC
 */

function handleLogin(event) {
    event.preventDefault(); // Prevents form submission

    // Store login status in localStorage
    localStorage.setItem('isLoggedIn', 'true');

    // If we're on index.html (dashboard exists), switch view directly
    if (dashboard) {
        // Hide all main landing sections
        landingSections.forEach(section => {
            if (section) {
                section.classList.add('hidden');
            }
        });

        // Show the dashboard
        dashboard.classList.remove('hidden');
        if (featureContent) featureContent.classList.add('hidden');

        // Update navbar links
        if (navLinksContainer) {
            navLinksContainer.innerHTML = `
                <a href="#" onclick="showDashboard()">Dashboard</a>
                <button class="nav-button" onclick="logout()">Logout</button>
            `;
        }

        dashboard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
        // If called from login.html, redirect to index.html
        window.location.href = 'index.html';
    }
}

function logout() {
    // 1. Clear login status from localStorage
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userEmail');

    // 2. Show all landing sections
    landingSections.forEach(section => {
        if (section) {
            section.classList.remove('hidden');
        }
    });

    // 3. Hide the dashboard
    if (dashboard) dashboard.classList.add('hidden');
    if (featureContent) featureContent.classList.add('hidden');

    // 4. Reset navbar links (point to separate pages)
    if (navLinksContainer) {
        navLinksContainer.innerHTML = `
            <a href="#home">Home</a>
            <a href="#flowcharts">Workflow</a>
            <a href="#gallery">Gallery</a>
            <a href="#aboutus">About Us</a>
            <a href="#contactus">Contact Us</a>
            <a href="login.html" class="nav-button" style="text-decoration: none;">Login</a>
            <a href="register.html" class="nav-button" style="text-decoration: none;">Register</a>
        `;
    }
    
    // Scroll to the top of the page (Home)
    const homeSection = document.getElementById('home');
    if (homeSection) {
        homeSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function showDashboard() {
    // Hide all sub-feature content
    featureContent.classList.add('hidden');
    // Scroll to the top of the dashboard
    dashboard.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * FEATURE CONTENT LOADER
 */

function loadFeature(featureId) {
    featureContent.classList.remove('hidden');

    let title = '';
    let content = '';
    
    if (featureId === 'crop_suggestion') {
        title = '🌱 Smart Crop Suggestion & Task Management';
        content = `
            <p style="color: #4CAF50; text-align: center;">Enter your farm details to get a customized, AI-powered plan from our Ollama AI model.</p>
            <form id="crop-suggestion-form" class="auth-form" style="max-width: 700px; padding: 0; margin-bottom: 20px;" onsubmit="handleCropSuggestion(event)">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                    <div class="feature-form-group">
                        <label for="soilType"><i class="fas fa-layer-group"></i> Soil Type</label>
                        <select id="soilType" required>
                            <option value="">Select...</option>
                            <option value="Loam">Loam (Balanced)</option>
                            <option value="Clay">Clay (Heavy, Water-Retentive)</option>
                            <option value="Sandy">Sandy (Light, Drainage)</option>
                            <option value="Silt">Silt (Rich, Fine)</option>
                            <option value="Peaty">Peaty (Organic, Moist)</option>
                            <option value="Red">Red Soil</option>
                            <option value="Black">Black Soil (Cotton Soil)</option>
                            <option value="Alluvial">Alluvial Soil</option>
                        </select>
                    </div>
                    <div class="feature-form-group">
                        <label for="location"><i class="fas fa-map-marker-alt"></i> Location (City/State)</label>
                        <input type="text" id="location" placeholder="e.g., Nashik, Maharashtra" required>
                    </div>
                    <div class="feature-form-group">
                        <label for="farmSize"><i class="fas fa-chart-area"></i> Land Size (Acres)</label>
                        <input type="number" id="farmSize" placeholder="e.g., 5" min="0.1" step="0.1" required>
                    </div>
                    <div class="feature-form-group">
                        <label for="waterSource"><i class="fas fa-water"></i> Water Availability</label>
                        <select id="waterSource" required>
                            <option value="">Select...</option>
                            <option value="Fully Irrigated">Fully Irrigated (Tubewell/Canal)</option>
                            <option value="Rainfed">Rainfed (Monsoon Dependent)</option>
                            <option value="Partial Irrigation">Partial Irrigation</option>
                            <option value="Drip Irrigation">Drip Irrigation</option>
                            <option value="Sprinkler">Sprinkler System</option>
                        </select>
                    </div>
                </div>
                <div class="feature-form-group">
                    <label for="cropHistory"><i class="fas fa-history"></i> Previous Crop (Last 1-2 Seasons)</label>
                    <textarea id="cropHistory" placeholder="e.g., Last year: Sugarcane. Before that: Wheat." rows="2" required></textarea>
                </div>
                <button type="submit" id="crop-submit-btn" class="submit-button smart-crop-btn">
                    <i class="fas fa-magic"></i> Get Smart Recommendation
                </button>
            </form>

            <!-- Loading Indicator -->
            <div id="crop-loading" class="smart-crop-loading hidden">
                <div class="loading-spinner"></div>
                <p>🤖 AI is analyzing your farm data... This may take a moment.</p>
            </div>
            
            <div id="ai-report-output" class="hidden">
                <!-- Report will be injected here -->
            </div>
        `;
    } else if (featureId === 'organic_guidance') {
        title = '🌿 Organic Farming Guidance';
        content = `
            <p style="color: #4CAF50; text-align: center;">This feature is under development. It will provide AI-generated video and voice guidance on organic pest control and farming techniques.</p>
            <div class="dashboard-cards-grid" style="grid-template-columns: 1fr 1fr;">
                <div class="dashboard-card" style="cursor: default; background-color: #8e8a8aff;">
                    <i class="fas fa-video fa-3x" style="color: #cf1818ff; margin-bottom: 10px;"></i>
                    <h6 style="margin-top: 5px;">AI Video Guidance (English)</h6>
                    <p style="font-size: 0.9em; color: #e01212ff;">Visual step-by-step instructions for organic pest control.</p>
                </div>
                <div class="dashboard-card" style="cursor: default; background-color: #5f5d5dff;">
                    <i class="fas fa-hands-helping fa-3x" style="color: #2196F3; margin-bottom: 10px;"></i>
                    <h6 style="margin-top: 5px;">Community Q&A Forum</h6>
                    <p style="font-size: 0.9em; color: #e00b0bff;">Connect with local organic farmers for real-time tips.</p>
                </div>
            </div>
            <!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Choose Your Crop</title>
  <style>
    body {
      font-family: 'Poppins', sans-serif;
      background: linear-gradient(to bottom right, #a8e063, #56ab2f);
      text-align: center;
      padding: 40px;
      color: white;
    }
    h1 {
      font-size: 2.5rem;
      margin-bottom: 20px;
    }
    .crop-container {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 15px;
    }
    .crop-btn {
      background: white;
      color: #13e510ff;
      border: none;
      padding: 15px 25px;
      font-size: 1rem;
      border-radius: 10px;
      cursor: pointer;
      transition: 0.3s;
    }
    .crop-btn:hover {
      background: #2d572c;
      color: white;
      transform: scale(1.05);
    }
  </style>
</head>
<body>
  <h1 style="color: #386641;">🌾 Choose Your Crop 🌾</h1>
  <div class="crop-container">
    <button class="crop-btn" onclick="window.location.href='tomato.html'">Tomato</button>
    <button class="crop-btn" onclick="window.location.href='potato.html'">Potato</button>
    <button class="crop-btn" onclick="window.location.href='cotton.html'">Cotton</button>
    <button class="crop-btn" onclick="window.location.href='paddy.html'">paddy</button>
    <button class="crop-btn" onclick="window.location.href='maize.html'">Maize</button>
    <button class="crop-btn" onclick="window.location.href='wheat.html'">wheat</button>
  </div>
</body>
</html>
        `;
    } else if (featureId === 'disease_detection') {
        title = '🤖 AI-Powered Disease Detection';
        content = `
            <p style="color: #FFC107; text-align: center;">Upload an image and select your crop for instant AI diagnosis and organic remedies.</p>
            <form id="disease-detection-form" class="auth-form" style="max-width: 600px; padding: 0;" onsubmit="handleDiseaseDetection(event)">
                <div class="feature-form-group">
                    <label for="cropNameDetect"><i class="fas fa-leaf"></i> Step 1: Select Crop Name</label>
                    <select id="cropNameDetect" required>
                        <option value="">Select Crop...</option>
                        <option value="Paddy">Paddy (Rice)</option>
                        <option value="Tomato">Tomato</option>
                        <option value="Cotton">Cotton</option>
                        <option value="Wheat">Wheat</option>
                        <option value="Chili">Chili</option>
                        <option value="Other">Other / General</option>
                    </select>
                </div>
                <div class="feature-form-group">
                    <label for="cropImageDetect"><i class="fas fa-camera"></i> Step 1: Upload Image of Affected Part</label>
                    <input type="file" id="cropImageDetect" accept="image/*" required>
                </div>
                <button type="submit" id="analyze-button" class="submit-button" style="background-color: #FFC107;"><i class="fas fa-search"></i> Step 2: Analyze Image</button>
            </form>
            
            <div id="ai-disease-report-output" class="hidden">
                <!-- Disease Report will be injected here -->
            </div>
        `;
    }

    featureContent.innerHTML = `<h3 style="text-align: center; color: #2e7d32; border-bottom: 2px solid #a5d6a7; padding-bottom: 10px; margin-bottom: 20px;">${title}</h3>${content}`;
    
    // Smoothly scroll down to the feature content
    featureContent.scrollIntoView({ behavior: 'smooth' });
}

// ---------------------------------------------------------------------------
// CORE FEATURE LOGIC: SMART CROP SUGGESTION (Ollama AI Backend)
// ---------------------------------------------------------------------------

/**
 * Handles the crop suggestion form submission.
 * Sends data to Flask /predict_crop endpoint and displays the AI response.
 */
async function handleCropSuggestion(event) {
    event.preventDefault();

    const submitBtn = document.getElementById('crop-submit-btn');
    const loadingDiv = document.getElementById('crop-loading');
    const outputDiv = document.getElementById('ai-report-output');

    // Gather form data
    const formData = {
        soil_type: document.getElementById('soilType').value,
        land_size: document.getElementById('farmSize').value,
        location: document.getElementById('location').value,
        past_crop: document.getElementById('cropHistory').value.trim(),
        water_availability: document.getElementById('waterSource').value
    };

    // Validate
    if (!formData.soil_type || !formData.location || !formData.land_size || !formData.water_availability || !formData.past_crop) {
        displayFeatureMessage('crop_suggestion', 'Please fill in all required fields to generate the AI plan.', true);
        return;
    }

    // --- Show loading state ---
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';
    loadingDiv.classList.remove('hidden');
    outputDiv.classList.add('hidden');

    try {
        // --- Call Flask backend ---
        const response = await fetch('/predict_crop', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.error || 'Server returned an error. Please try again.');
        }

        // --- Parse and display the AI response ---
        const reportData = parseAIResponse(result.response, result.input_summary);
        displayCropReport(reportData);

    } catch (error) {
        console.error('Crop suggestion error:', error);
        displayFeatureMessage(
            'crop_suggestion',
            `<i class="fas fa-exclamation-circle"></i> <strong>Error:</strong> ${error.message}<br><small>Make sure the Flask server and Ollama are running.</small>`,
            true
        );
    } finally {
        // --- Reset button state ---
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-magic"></i> Get Smart Recommendation';
        loadingDiv.classList.add('hidden');
    }
}


/**
 * Parses the raw AI text response into structured sections.
 * Extracts: Input Summary, Best Crop, 7 Day Plan (as task items), Monitoring Alerts.
 * @param {string} aiText - Raw text from Ollama.
 * @param {object} inputSummary - The original farmer input data.
 * @returns {object} Structured report data.
 */
function parseAIResponse(aiText, inputSummary) {
    // Helper: extract text between two section headings
    const extractSection = (text, startPatterns, endPatterns) => {
        let startIdx = -1;
        for (const pat of startPatterns) {
            const regex = new RegExp(pat, 'im');
            const match = regex.exec(text);
            if (match) {
                startIdx = match.index + match[0].length;
                break;
            }
        }
        if (startIdx === -1) return '';

        let endIdx = text.length;
        for (const pat of endPatterns) {
            const regex = new RegExp(pat, 'im');
            const match = regex.exec(text.substring(startIdx));
            if (match) {
                endIdx = startIdx + match.index;
                break;
            }
        }
        return text.substring(startIdx, endIdx).trim();
    };

    // --- Extract each section ---
    const inputSummaryText = extractSection(
        aiText,
        ['^##?\\s*1\\.?\\s*Input\\s*Summary', 'Input\\s*Summary'],
        ['^##?\\s*2\\.?', 'Best\\s*Crop']
    );

    const bestCropText = extractSection(
        aiText,
        ['^##?\\s*2\\.?\\s*Best\\s*Crop', 'Best\\s*Crop\\s*\\+?\\s*Reason'],
        ['^##?\\s*3\\.?', '7\\s*Day\\s*Plan']
    );

    const dayPlanText = extractSection(
        aiText,
        ['^##?\\s*3\\.?\\s*7\\s*Day\\s*Plan', '7\\s*Day\\s*Plan', 'Day-by-Day', 'Weekly\\s*Plan'],
        ['^##?\\s*4\\.?', 'Monitoring\\s*Alert']
    );

    const alertsText = extractSection(
        aiText,
        ['^##?\\s*4\\.?\\s*Monitoring\\s*Alert', 'Monitoring\\s*Alert'],
        ['$']  // until end
    );

    // --- Parse 7 Day Plan into individual task items ---
    const tasks = [];
    const dayRegex = /[-*•]?\s*(?:Day\s*(\d)\s*[:\-–]?|\*\*Day\s*(\d)\*\*\s*[:\-–]?)\s*(.*)/gi;
    let dayMatch;
    while ((dayMatch = dayRegex.exec(dayPlanText)) !== null) {
        const dayNum = dayMatch[1] || dayMatch[2];
        const taskText = dayMatch[3].replace(/^\s*[-–:]+\s*/, '').trim();
        if (taskText) {
            tasks.push({ day: parseInt(dayNum), task: taskText, completed: false });
        }
    }

    // Fallback: if regex didn't find day tasks, split by lines
    if (tasks.length === 0) {
        const lines = dayPlanText.split('\n').filter(l => l.trim().length > 5);
        lines.forEach((line, idx) => {
            const cleaned = line.replace(/^[-*•\d.]+\s*/, '').replace(/^\*\*.*?\*\*\s*/, '').trim();
            if (cleaned) {
                tasks.push({ day: idx + 1, task: cleaned, completed: false });
            }
        });
    }

    // --- Parse alerts into array ---
    // Split by lines, preserve bold labels like **Pest Risk:**, clean up bullets
    let alerts = alertsText
        .split('\n')
        .map(l => l.replace(/^\s*[-*•]\s*/, '').trim())    // strip leading bullet only
        .filter(l => l.length > 10);                         // keep meaningful lines

    // Merge continuation lines (lines that don't start with **Label:**) into previous alert
    const mergedAlerts = [];
    for (const line of alerts) {
        if (/^\*\*[A-Za-z\s]+:?\*\*/.test(line) || /^(Pest|Disease|Weather|Irrigation|Soil)/i.test(line)) {
            mergedAlerts.push(line);
        } else if (mergedAlerts.length > 0) {
            mergedAlerts[mergedAlerts.length - 1] += ' ' + line;
        } else {
            mergedAlerts.push(line);
        }
    }
    alerts = mergedAlerts;

    // Fallback: if parsing still found nothing, create alerts from the raw section text
    if (alerts.length === 0 && alertsText.trim().length > 20) {
        alerts = [alertsText.trim()];
    }

    // Final safety fallback — should never hit with improved prompt
    if (alerts.length === 0) {
        alerts = [
            'Pest Risk: Monitor crops regularly for common regional pests.',
            'Disease Risk: Watch for early signs of fungal or bacterial infection.',
            'Weather Risk: Track local forecasts for extreme heat or unexpected rain.',
            'Irrigation Warning: Adjust watering based on soil moisture levels.',
            'Soil Nutrient Issue: Test soil periodically and apply balanced fertilizers.'
        ];
    }

    return {
        farmerData: inputSummary,
        inputSummaryText: inputSummaryText || 'See input details below.',
        bestCropText: bestCropText || 'See AI recommendation below.',
        tasks: tasks,
        alerts: alerts,
        rawResponse: aiText,
        generatedDate: new Date().toLocaleDateString('en-IN')
    };
}

/**
 * Displays the generated AI crop suggestion report with task management checklist.
 * @param {object} reportData - Parsed report data from parseAIResponse().
 */
function displayCropReport(reportData) {
    // Store globally for PDF generation
    currentCropReport = reportData;

    // Hide disease report output if visible
    const diseaseReportDiv = document.getElementById('ai-disease-report-output');
    if (diseaseReportDiv) diseaseReportDiv.classList.add('hidden');

    const outputDiv = document.getElementById('ai-report-output');
    if (!outputDiv) { console.error('Crop report output div not found.'); return; }
    outputDiv.classList.remove('hidden');

    // --- Section 1: Input Summary Card ---
    const inputSummaryHtml = `
        <div class="report-section smart-card">
            <h4><i class="fas fa-clipboard-list"></i> 1. Input Summary</h4>
            <div class="smart-card-body">
                <div class="smart-input-grid">
                    <div class="smart-input-item"><i class="fas fa-layer-group"></i><span><strong>Soil Type:</strong> ${reportData.farmerData.soil_type}</span></div>
                    <div class="smart-input-item"><i class="fas fa-chart-area"></i><span><strong>Land Size:</strong> ${reportData.farmerData.land_size} Acres</span></div>
                    <div class="smart-input-item"><i class="fas fa-map-marker-alt"></i><span><strong>Location:</strong> ${reportData.farmerData.location}</span></div>
                    <div class="smart-input-item"><i class="fas fa-history"></i><span><strong>Previous Crop:</strong> ${reportData.farmerData.past_crop}</span></div>
                    <div class="smart-input-item"><i class="fas fa-water"></i><span><strong>Water:</strong> ${reportData.farmerData.water_availability}</span></div>
                </div>
            </div>
        </div>
    `;

    // --- Section 2: Best Crop + Reason Card ---
    const bestCropHtml = `
        <div class="report-section smart-card" style="border-left-color: #2196F3;">
            <h4><i class="fas fa-seedling"></i> 2. Best Crop + Reason</h4>
            <div class="smart-card-body">
                <div class="smart-crop-result">${formatAIText(reportData.bestCropText)}</div>
            </div>
        </div>
    `;

    // --- Section 3: 7 Day Plan as Task Checklist ---
    const completedCount = reportData.tasks.filter(t => t.completed).length;
    const totalCount = reportData.tasks.length;
    const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    const taskListHtml = reportData.tasks.map((task, idx) => `
        <div class="task-item ${task.completed ? 'task-completed' : ''}" id="task-${idx}">
            <label class="task-checkbox-label">
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}
                       onchange="toggleTask(${idx})">
                <span class="task-checkmark"></span>
            </label>
            <div class="task-content">
                <span class="task-day-badge">Day ${task.day}</span>
                <span class="task-text">${task.task}</span>
            </div>
        </div>
    `).join('');

    const taskManagementHtml = `
        <div class="report-section smart-card smart-task-card">
            <h4><i class="fas fa-tasks"></i> 3. 7-Day Action Plan (Task Management)</h4>
            <div class="smart-card-body">
                <div class="task-progress-bar-container">
                    <div class="task-progress-info">
                        <span>${completedCount} of ${totalCount} tasks completed</span>
                        <span class="task-progress-pct">${progressPct}%</span>
                    </div>
                    <div class="task-progress-bar">
                        <div class="task-progress-fill" style="width: ${progressPct}%"></div>
                    </div>
                </div>
                <div class="task-list" id="task-list">
                    ${taskListHtml}
                </div>
            </div>
        </div>
    `;

    // --- Section 4: Monitoring Alerts ---
    const alertsHtml = `
        <div class="report-section smart-card report-alert" style="border-left-color: #FF9800;">
            <h4><i class="fas fa-bell"></i> 4. Monitoring Alerts</h4>
            <div class="smart-card-body">
                <ul class="smart-alerts-list">
                    ${reportData.alerts.map(alert => `
                        <li>
                            <i class="fas fa-exclamation-triangle" style="color:#FF9800; margin-right: 8px;"></i>
                            ${alert}
                        </li>
                    `).join('')}
                </ul>
            </div>
        </div>
    `;

    // --- Download Button ---
    const downloadButtonHtml = `
        <div class="download-btn-container">
            <button class="download-pdf-button" onclick="generatePDFCropReport()">
                <i class="fas fa-file-pdf"></i> Download Full AI Report (PDF)
            </button>
        </div>
    `;

    outputDiv.innerHTML = `
        <h3 style="text-align: center; color: #2e7d32; margin-bottom: 25px;">
            🌱 AI Crop Advisory Report — ${reportData.generatedDate}
        </h3>
        <div class="ai-report-container">
            ${inputSummaryHtml}
            ${bestCropHtml}
            ${taskManagementHtml}
            ${alertsHtml}
        </div>
        ${downloadButtonHtml}
    `;

    outputDiv.scrollIntoView({ behavior: 'smooth' });
}


/**
 * Converts basic markdown-style text to HTML.
 * Handles bold (**text**), bullet points, and line breaks.
 */
function formatAIText(text) {
    if (!text) return '<p>No data available.</p>';
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')  // bold
        .replace(/^[-*•]\s+(.+)$/gm, '<li>$1</li>')         // list items
        .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')          // wrap in ul
        .replace(/\n{2,}/g, '</p><p>')                       // paragraphs
        .replace(/\n/g, '<br>')                               // line breaks
        .replace(/^/, '<p>').replace(/$/, '</p>');            // wrap
}


/**
 * Toggles a task's completed status and re-renders the task list UI.
 * @param {number} taskIndex - Index of the task in currentCropReport.tasks.
 */
function toggleTask(taskIndex) {
    if (!currentCropReport || !currentCropReport.tasks[taskIndex]) return;

    // Toggle completed state
    currentCropReport.tasks[taskIndex].completed = !currentCropReport.tasks[taskIndex].completed;

    // Re-render only the task card (not the entire report)
    const taskCard = document.querySelector('.smart-task-card');
    if (!taskCard) return;

    const completedCount = currentCropReport.tasks.filter(t => t.completed).length;
    const totalCount = currentCropReport.tasks.length;
    const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    // Update progress bar
    const progressInfo = taskCard.querySelector('.task-progress-info');
    const progressFill = taskCard.querySelector('.task-progress-fill');
    const progressPctEl = taskCard.querySelector('.task-progress-pct');
    if (progressInfo) progressInfo.querySelector('span').textContent = `${completedCount} of ${totalCount} tasks completed`;
    if (progressPctEl) progressPctEl.textContent = `${progressPct}%`;
    if (progressFill) progressFill.style.width = `${progressPct}%`;

    // Update task item styling
    const taskItem = document.getElementById(`task-${taskIndex}`);
    if (taskItem) {
        taskItem.classList.toggle('task-completed', currentCropReport.tasks[taskIndex].completed);
    }

    // Show completion celebration
    if (completedCount === totalCount && totalCount > 0) {
        const taskList = document.getElementById('task-list');
        if (taskList && !document.getElementById('all-tasks-done')) {
            taskList.insertAdjacentHTML('afterend',
                `<div id="all-tasks-done" class="task-celebration">
                    <i class="fas fa-trophy"></i> All tasks completed! Great work, farmer! 🎉
                </div>`);
        }
    } else {
        const celebration = document.getElementById('all-tasks-done');
        if (celebration) celebration.remove();
    }
}


/**
 * Generates a PDF report using jsPDF based on the AI-generated report data.
 * Uses the global currentCropReport variable.
 */
function generatePDFCropReport() {
    const reportData = currentCropReport;
    if (!reportData) {
        console.error("No crop report data available for PDF generation.");
        return;
    }

    if (typeof window.jspdf === 'undefined' || typeof window.jspdf.jsPDF === 'undefined') {
        console.error("PDF generation library (jsPDF) is not loaded.");
        alert("PDF library not loaded. Please try again.");
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    let y = 15;
    const margin = 15;
    const lineHeight = 7;

    // --- Title ---
    doc.setFontSize(22);
    doc.setTextColor(46, 125, 50);
    doc.text("AI FARMING: Crop Advisory Report", margin, y);
    y += lineHeight;

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${reportData.generatedDate}`, margin, y);
    y += lineHeight * 2;

    // --- Helper: add a section with auto page-break ---
    const addSection = (title, contentLines, color = [0, 0, 0]) => {
        if (y > 260) { doc.addPage(); y = 15; }
        doc.setFontSize(14);
        doc.setTextColor(color[0], color[1], color[2]);
        doc.text(title, margin, y);
        y += lineHeight;

        doc.setFontSize(10);
        doc.setTextColor(50);
        contentLines.forEach(line => {
            if (y > 275) { doc.addPage(); y = 15; }
            // Strip markdown bold
            const cleanLine = line.replace(/\*\*(.*?)\*\*/g, '$1');
            const splitText = doc.splitTextToSize(cleanLine, 180);
            doc.text(splitText, margin + 5, y);
            y += splitText.length * lineHeight;
        });
        y += lineHeight;
    };

    // 1. Input Summary
    const dataLines = [
        `Soil Type: ${reportData.farmerData.soil_type}`,
        `Land Size: ${reportData.farmerData.land_size} Acres`,
        `Location: ${reportData.farmerData.location}`,
        `Previous Crop: ${reportData.farmerData.past_crop}`,
        `Water Availability: ${reportData.farmerData.water_availability}`
    ];
    addSection("1. Input Summary", dataLines, [76, 175, 80]);

    // 2. Best Crop + Reason
    const bestCropLines = reportData.bestCropText.split('\n').filter(l => l.trim());
    addSection("2. Best Crop + Reason", bestCropLines, [33, 150, 243]);

    // 3. 7 Day Plan
    const taskLines = reportData.tasks.map(t => {
        const status = t.completed ? '[DONE]' : '[    ]';
        return `${status} Day ${t.day}: ${t.task}`;
    });
    addSection("3. 7-Day Action Plan", taskLines, [255, 152, 0]);

    // 4. Monitoring Alerts
    const alertLines = reportData.alerts.map((a, i) => `Alert ${i + 1}: ${a}`);
    addSection("4. Monitoring Alerts", alertLines, [244, 67, 54]);

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150);
    const footerY = Math.min(y + 10, 290);
    doc.text("Generated by AI FARMING. Always verify with local agricultural experts.", margin, footerY);

    // Save
    const dateStr = reportData.generatedDate.replace(/\//g, '-');
    doc.save(`AI_Crop_Report_${dateStr}.pdf`);
}


// --- CORE FEATURE LOGIC: DISEASE DETECTION ---

async function handleDiseaseDetection(event) {
    event.preventDefault(); 
    
    const analyzeButton = document.getElementById('analyze-button');
    // Set loading state
    analyzeButton.disabled = true;
    analyzeButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Analyzing...';

    const cropName = document.getElementById('cropNameDetect').value;
    const imageInput = document.getElementById('cropImageDetect');
    const imageFile = imageInput.files[0];

    if (!cropName || !imageFile) {
        displayFeatureMessage('disease_detection', 'Please select a crop and upload an image to start detection.', true);
        // Reset button state
        analyzeButton.disabled = false;
        analyzeButton.innerHTML = '<i class="fas fa-search"></i> Step 2: Analyze Image';
        return;
    }

    try {
        // Use FileReader to convert image to Base64 URL (Async operation)
        const imageDataUrl = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (error) => reject(error);
            reader.readAsDataURL(imageFile);
        });

        // Try backend prediction first
        let backendResult = null;
        try {
            const formData = new FormData();
            formData.append('file', imageFile);
            const resp = await fetch('http://127.0.0.1:8000/predict', {
                method: 'POST',
                body: formData
            });
            if (resp.ok) {
                backendResult = await resp.json();
            } else {
                console.warn('Backend prediction returned status', resp.status);
            }
        } catch (e) {
            console.warn('Could not reach backend for prediction, falling back to local simulation.', e);
        }

        let reportData;
        if (backendResult) {
            const label = backendResult.label || 'unknown';
            const conf = Math.round((backendResult.confidence || 0) * 100);
            const diseaseName = label === 'diseased' ? 'Likely disease (visual signs detected)' : 'No obvious disease detected';
            reportData = {
                cropName,
                disease: `${diseaseName} (${conf}% confidence)` ,
                symptoms: label === 'diseased' ? 'Visible spots, lesions or discoloration' : 'No notable symptoms detected',
                remedy: label === 'diseased' ? [
                    'Remove and isolate affected leaves to limit spread.',
                    'Apply organic copper or neem-based spray as per instructions.',
                    'Improve air circulation and avoid overhead watering.'
                ] : [
                    'Monitor plants closely for any changes.',
                    'Maintain regular irrigation and nutrient schedule.'
                ],
                prevention: [
                    'Use certified disease-free seed or seedlings.',
                    'Practice crop rotation and field sanitation.'
                ],
                imageDataUrl,
                generatedDate: new Date().toLocaleDateString('en-IN')
            };
        } else {
            // Fallback to existing local simulation
            reportData = await simulateAIDetection(cropName, imageDataUrl);
        }

        displayDiseaseReport(reportData);

    } catch (error) {
        console.error('CRITICAL ERROR during file processing or AI simulation:', error);
        displayFeatureMessage('disease_detection', 'Analysis failed. An internal error occurred during file reading or report generation.', true);
    } finally {
        // Always reset button state after the process finishes (success or failure)
        analyzeButton.disabled = false;
        analyzeButton.innerHTML = '<i class="fas fa-search"></i> Step 2: Analyze Image';
    }
}

/**
 * Simulates the AI detection model and suggests organic remedies.
 * @param {string} cropName - The name of the crop.
 * @param {string} imageDataUrl - Base64 Data URL of the uploaded image.
 * @returns {object} - Structured disease report data.
 */
async function simulateAIDetection(cropName, imageDataUrl) {    
	// --- Mock AI Database ---
	// This simulates a database of potential AI responses. In a real-world scenario,
	// an AI model would generate this data dynamically.
	const mockAIDatabase = [
		{
			disease: "Late Blight (Phytophthora infestans)",
			symptoms: "Dark, greasy spots on leaves and stems, often with a pale green halo. Fruit develops firm, brown lesions.",
			remedy: [
				"Apply **Copper-based Fungicides** (Organic Certified) as per package instructions.",
				"Remove and destroy all infected plant material immediately to prevent spread.",
				"Spray diluted **Buttermilk/Curd** solution (1 part curd to 10 parts water) to encourage beneficial microbes."
			],
			prevention: ["Ensure good air circulation.", "Water at the base of the plant.", "Use disease-resistant varieties."]
		},
		{
			disease: "Rice Blast (Magnaporthe oryzae)",
			symptoms: "Diamond-shaped lesions on leaves with a grey center and dark red or brown border. Can affect neck nodes, causing 'neck rot'.",
			remedy: [
				"Control nitrogen fertilizer use; excessive N makes plants susceptible.",
				"Apply **Potassium Silicate** or use silicon-rich compost to strengthen plant tissues.",
				"Maintain standing water (puddling) correctly, but avoid excessive water stress."
			],
			prevention: ["Plant resistant varieties.", "Manage water levels carefully.", "Avoid excessive nitrogen."]
		},
		{
			disease: "Bacterial Blight (Xanthomonas)",
			symptoms: "Water-soaked lesions on leaves that eventually turn black and angular (limited by veins). Black streaks on stems ('Black Arm').",
			remedy: [
				"Use **Hot Water Seed Treatment** (56°C for 10 minutes) before planting.",
				"Apply sprays of **Garlic and Chili extract** mixed with soap water as a natural antibacterial.",
				"Avoid working in the field when plants are wet to prevent pathogen spread."
			],
			prevention: ["Use certified disease-free seeds.", "Practice crop rotation.", "Remove and burn infected crop debris."]
		}
	];

	// Simulate the AI's response by picking a random result from our database.
	const detectedResult = mockAIDatabase[Math.floor(Math.random() * mockAIDatabase.length)];

	// Simulate a network delay to make it feel like a real API call
	await new Promise(resolve => setTimeout(resolve, 1500));

	// Construct the report from the simulated AI response.
	return {
		cropName,
		disease: detectedResult.disease,
		symptoms: detectedResult.symptoms,
		remedy: detectedResult.remedy,
		prevention: detectedResult.prevention,
		imageDataUrl,
		generatedDate: new Date().toLocaleDateString('en-IN')
	};
}

/**
 * Displays the generated disease detection report in the UI.
 * @param {object} reportData - The structured report data.
 */
function displayDiseaseReport(reportData) {
    // *** FIX: Store the report data globally ***
    currentDiseaseReport = reportData;

    // Hide crop suggestion output if it was visible
    const cropReportDiv = document.getElementById('ai-report-output');
    if (cropReportDiv) {
        cropReportDiv.classList.add('hidden');
    }
    
    const outputDiv = document.getElementById('ai-disease-report-output');
     if (!outputDiv) {
        console.error("Disease report output div not found.");
        return;
    }

    outputDiv.classList.remove('hidden');

    const imagePreviewHtml = `
        <div class="report-section" style="border-left-color: #FFC107; text-align: center;">
            <h4><i class="fas fa-camera"></i> Step 1: Uploaded Image</h4>
            <img src="${reportData.imageDataUrl}" style="max-width: 100%; height: auto; border-radius: 6px; margin: 10px 0; max-height: 250px; object-fit: contain; border: 2px solid #ddd;" alt="Affected Crop Image">
            <p><strong>Crop Name:</strong> ${reportData.cropName}</p>
        </div>
    `;

    const detectionHtml = `
        <div class="report-section" style="border-left-color: #F44336;">
            <h4><i class="fas fa-robot"></i> Step 2: AI Disease Detection</h4>
            <h3 style="color: #F44336; margin-top: 5px;">Disease Detected: ${reportData.disease}</h3>
            <p><strong>Symptoms Observed:</strong> ${reportData.symptoms}</p>
        </div>
    `;

    const remedyHtml = `
        <div class="report-section">
            <h4><i class="fas fa-leaf"></i> Step 3: Suggested Organic Remedy</h4>
            <ul>
                ${reportData.remedy.map(r => `<li><i class="fas fa-magic" style="color:#4CAF50; margin-right: 5px;"></i> ${r}</li>`).join('')}
            </ul>
        </div>
    `;

    const preventionHtml = `
        <div class="report-section report-alert" style="border-left-color: #2196F3;">
            <h4><i class="fas fa-shield-alt"></i> Step 4: Long-Term Preventive Measures</h4>
            <ul>
                ${reportData.prevention.map(p => `<li><i class="fas fa-check-circle" style="color:#2196F3; margin-right: 5px;"></i> ${p}</li>`).join('')}
            </ul>
        </div>
    `;

    const downloadButtonHtml = `
        <div class="download-btn-container">
            <!-- FIX: Removed JSON.stringify from onclick, referencing the fixed function now -->
            <button class="download-pdf-button" onclick='generatePDFDiseaseReport()' style="background-color: #F44336;"><i class="fas fa-file-pdf"></i> Download Full Disease Report (PDF)</button>
        </div>
    `;

    outputDiv.innerHTML = `
        <h3 style="text-align: center; color: #f44336; margin-bottom: 20px;">AI Disease Detection Report - ${reportData.generatedDate}</h3>
        <div class="ai-report-container">
            ${imagePreviewHtml}
            ${detectionHtml}
            ${remedyHtml}
            ${preventionHtml}
        </div>
        ${downloadButtonHtml}
    `;

    outputDiv.scrollIntoView({ behavior: 'smooth' });
}

/**
 * Generates a PDF report for disease detection, including the image.
 * @param {object} [reportData] - The structured disease report data. Now optional, uses global variable.
 */
function generatePDFDiseaseReport() {
    // *** FIX: Retrieve data from the global variable instead of arguments ***
    const reportData = currentDiseaseReport;
    if (!reportData) {
        console.error("No disease report data available for PDF generation.");
        return;
    }
    
    if (typeof window.jspdf.jsPDF === 'undefined') {
        console.error("PDF generation library (jsPDF) is not loaded.");
        return;
    }
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    let y = 15;
    const margin = 15;
    const lineHeight = 7;

    // --- Title Section ---
    doc.setFontSize(20);
    doc.setTextColor(244, 67, 54); // Red/Orange
    doc.text("AI DISEASE DETECTION REPORT", margin, y);
    y += lineHeight;

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Crop: ${reportData.cropName}`, margin, y);
    y += lineHeight;
    doc.text(`Generated on: ${reportData.generatedDate}`, margin, y);
    y += lineHeight * 2;

    // --- Image Preview (Step 1) ---
    doc.setFontSize(14);
    doc.setTextColor(255, 193, 7); // Amber
    doc.text("Step 1: Affected Crop Image Uploaded", margin, y);
    y += lineHeight;
    
    // Add image (scaled to fit)
    const imgWidth = 60; 
    const imgHeight = 60;
    // jsPDF uses image type from the base64 URL mimeType
    doc.addImage(reportData.imageDataUrl, 'JPEG', margin, y, imgWidth, imgHeight); 
    y += imgHeight + lineHeight; 

    // --- Helper function for Sections ---
    const addSection = (title, contentLines, color = [0, 0, 0]) => {
        if (y > 270) {
            doc.addPage();
            y = 15;
        }
        doc.setFontSize(14);
        doc.setTextColor(color[0], color[1], color[2]);
        doc.text(title, margin, y);
        y += lineHeight;

        doc.setFontSize(10);
        doc.setTextColor(50);
        contentLines.forEach(line => {
            const splitText = doc.splitTextToSize(`• ${line}`, 180); // 180mm width
            doc.text(splitText, margin + 5, y);
            y += splitText.length * lineHeight;
        });
        y += lineHeight;
    };

    // --- Step 2: AI Detection ---
    const detectionLines = [
        `Disease Detected: ${reportData.disease}`,
        `Symptoms Observed: ${reportData.symptoms}`
    ];
    addSection("Step 2: AI Disease Detection", detectionLines, [244, 67, 54]); 
    
    // --- Step 3: Organic Remedy ---
    addSection("Step 3: Suggested Organic Remedies", reportData.remedy, [76, 175, 80]); 
    
    // --- Step 4: Prevention ---
    addSection("Step 4: Preventive Measures for Future", reportData.prevention, [33, 150, 243]); 
    
    // --- Footer ---
    if (y < 280) y = 280;
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text("Generated by AI FARMING - Providing sustainable solutions for agriculture.", margin, 290);


    // Save the PDF
    doc.save(`AIDiseaseReport_${reportData.cropName.replace(/\s/g, '')}_${reportData.generatedDate.replace(/\//g, '-')}.pdf`);
}


// Expose functions to the global scope (required since they are called from inline onclick attributes in HTML)
window.showModal = showModal;
window.hideModal = hideModal;
window.switchModal = switchModal;
window.handleLogin = handleLogin;
window.logout = logout;
window.showDashboard = showDashboard;
window.loadFeature = loadFeature;
window.handleCropSuggestion = handleCropSuggestion;
window.generatePDFCropReport = generatePDFCropReport;
window.toggleTask = toggleTask;

// Expose new disease detection functions
window.handleDiseaseDetection = handleDiseaseDetection;
window.generatePDFDiseaseReport = generatePDFDiseaseReport;
function handleRegister(event) {
    event.preventDefault(); // Prevent the form from submitting the traditional way

    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;

    if (password !== confirmPassword) {
        alert("Passwords do not match. Please try again.");
        return;
    }

    // Here you would typically send the registration data to your backend server
    // For now, we'll just simulate a successful registration
    console.log('Registration submitted for:', { name, email });
    alert('Registration successful! Please login.');

    // Optionally, switch to the login modal
    switchModal('register-modal', 'login-modal');
}
