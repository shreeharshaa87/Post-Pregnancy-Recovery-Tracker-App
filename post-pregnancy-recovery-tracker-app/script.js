/* ============================================
   POST-PREGNANCY RECOVERY TRACKER - JAVASCRIPT
   ============================================ */

// ============================================
// GLOBAL VARIABLES
// ============================================

let currentSection = 'home';
let progressChart = null;
let mlModelsReady = false;

// Default assessment data structure
const defaultAssessmentData = {
    mother: null,
    newborn: null,
    workout: null,
    menstrual: null,
    recoveryLevel: null,
    lastUpdated: null
};

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

async function initializeApp() {
    // Set current date in checklist
    updateCurrentDate();
    
    // Initialize navigation
    initializeNavigation();
    
    // Initialize tabs
    initializeTabs();
    
    // Initialize forms
    initializeForms();
    
    // Initialize checklist
    initializeChecklist();
    
    // Load saved data
    loadSavedData();
    
    // Initialize progress chart
    initializeProgressChart();
    
    // Show/hide menstrual form fields based on selections
    initializeMenstrualForm();
    
    // Load notification settings
    loadNotificationSettings();
    
    // Initialize ML Models
    await initializeMLModels();
    
    // Register Service Worker for PWA
    registerServiceWorker();
    
    // Setup PWA install prompt
    setupPWAInstallPrompt();
}

// ============================================
// ML MODELS INITIALIZATION
// ============================================

async function initializeMLModels() {
    console.log('Initializing ML Models...');
    
    const mlStatus = document.getElementById('ml-status');
    if (mlStatus) {
        mlStatus.textContent = 'Loading ML models...';
    }
    
    try {
        // Check if MLModels is already loaded
        if (typeof MLModels !== 'undefined') {
            const success = await MLModels.initialize();
            if (success) {
                mlModelsReady = true;
                console.log('ML Models ready!');
                if (mlStatus) {
                    mlStatus.innerHTML = '<span class="ml-ready">✓ ML Powered</span>';
                }
            } else {
                if (mlStatus) {
                    mlStatus.textContent = 'ML loading...';
                }
            }
        } else {
            console.log('Loading ml-model.js...');
            // Load ML models script dynamically
            const script = document.createElement('script');
            script.src = 'ml-model.js';
            script.onload = async () => {
                if (typeof MLModels !== 'undefined') {
                    const success = await MLModels.initialize();
                    mlModelsReady = success;
                    if (mlStatus) {
                        mlStatus.innerHTML = success ? '<span class="ml-ready">✓ ML Powered</span>' : 'ML loading...';
                    }
                }
            };
            script.onerror = () => {
                console.error('Failed to load ML models');
                if (mlStatus) {
                    mlStatus.textContent = 'ML unavailable';
                }
            };
            document.head.appendChild(script);
        }
    } catch (error) {
        console.error('Error initializing ML:', error);
        if (mlStatus) {
            mlStatus.textContent = 'ML unavailable';
        }
    }
}

// ============================================
// PWA SERVICE WORKER
// ============================================

function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./service-worker.js')
            .then((registration) => {
                console.log('Service Worker registered:', registration.scope);
                
                // Check for updates
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            // New content available
                            if (confirm('New version available! Refresh to update?')) {
                                window.location.reload();
                            }
                        }
                    });
                });
            })
            .catch((error) => {
                console.log('Service Worker registration failed:', error);
            });
    }
}

function setupPWAInstallPrompt() {
    let deferredPrompt;
    
    // Hide install button by default
    const installBtn = document.getElementById('pwa-install-btn');
    if (installBtn) {
        installBtn.style.display = 'none';
    }
    
    // Listen for beforeinstallprompt
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        
        // Show install button
        if (installBtn) {
            installBtn.style.display = 'inline-block';
            
            installBtn.addEventListener('click', async () => {
                if (deferredPrompt) {
                    deferredPrompt.prompt();
                    const { outcome } = await deferredPrompt.userChoice;
                    console.log('Install prompt outcome:', outcome);
                    deferredPrompt = null;
                    installBtn.style.display = 'none';
                }
            });
        }
    });
    
    // Check if already installed
    window.addEventListener('appinstalled', () => {
        console.log('PWA installed successfully');
        if (installBtn) {
            installBtn.style.display = 'none';
        }
    });
}

// ============================================
// NAVIGATION
// ============================================

function initializeNavigation() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Toggle mobile menu
    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });

    // Navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.getAttribute('data-section');
            navigateTo(section);
            
            // Close mobile menu
            navMenu.classList.remove('active');
        });
    });
}

function navigateTo(sectionId) {
    // Update nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-section') === sectionId) {
            link.classList.add('active');
        }
    });

    // Update sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active-section');
    });
    document.getElementById(sectionId).classList.add('active-section');

    // Scroll to top
    window.scrollTo(0, 0);
    
    currentSection = sectionId;
}

// ============================================
// TABS
// ============================================

function initializeTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.getAttribute('data-tab');

            // Update active tab button
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Update active tab content
            tabContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === `${tabName}-tab`) {
                    content.classList.add('active');
                }
            });
        });
    });
}

// ============================================
// FORMS
// ============================================

function initializeForms() {
    // Mother Assessment Form
    document.getElementById('mother-form').addEventListener('submit', handleMotherAssessment);
    
    // Newborn Assessment Form
    document.getElementById('newborn-form').addEventListener('submit', handleNewbornAssessment);
    
    // Workout Form
    document.getElementById('workout-form').addEventListener('submit', handleWorkoutAssessment);
    
    // Menstrual Form
    document.getElementById('menstrual-form').addEventListener('submit', handleMenstrualAssessment);
}

function initializeMenstrualForm() {
    const periodReturned = document.getElementById('period-returned');
    const bleedingGroup = document.getElementById('bleeding-pattern-group');
    const painGroup = document.getElementById('menstrual-pain-group');

    periodReturned.addEventListener('change', () => {
        if (periodReturned.value === 'yes') {
            bleedingGroup.style.display = 'block';
            painGroup.style.display = 'block';
        } else {
            bleedingGroup.style.display = 'none';
            painGroup.style.display = 'none';
        }
    });
}

function updateSliderValue(inputId, displayId) {
    const input = document.getElementById(inputId);
    const display = document.getElementById(displayId);
    display.textContent = input.value + (inputId.includes('hours') ? ' hours' : 
                                          inputId.includes('frequency') || inputId.includes('urination') ? ' times' : 
                                          inputId.includes('weeks') ? ' weeks' : '');
}

// ============================================
// MOTHER ASSESSMENT
// ============================================

function handleMotherAssessment(e) {
    e.preventDefault();
    
    const formData = {
        sleepHours: parseInt(document.getElementById('sleep-hours').value),
        painLevel: parseInt(document.getElementById('pain-level').value),
        energyLevel: document.getElementById('energy-level').value,
        nutrition: document.getElementById('nutrition').value,
        woundHealing: document.getElementById('wound-healing').value,
        moodStability: document.getElementById('mood-stability').value,
        stressLevel: document.getElementById('stress-level').value,
        supportAvailability: document.getElementById('support-availability').value,
        walkComfort: document.getElementById('walk-comfort').value,
        babyCare: document.getElementById('baby-care').value,
        medication: document.getElementById('medication').value
    };

    // Save to localStorage
    saveAssessmentData('mother', formData);
    
    // Calculate recovery score
    const score = calculateMotherScore(formData);
    
    // Display results
    displayResults(formData, null, null, null);
    
    // Navigate to results
    setTimeout(() => navigateTo('results'), 500);
}

function calculateMotherScore(data) {
    let score = 0;
    let maxScore = 100;

    // Sleep (0-20 points)
    if (data.sleepHours >= 7) score += 20;
    else if (data.sleepHours >= 5) score += 10;
    else score += 0;

    // Pain (0-20 points, inverse)
    score += (10 - data.painLevel) * 2;

    // Energy (0-15 points)
    const energyScores = { high: 15, medium: 10, low: 5 };
    score += energyScores[data.energyLevel];

    // Nutrition (0-15 points)
    const nutritionScores = { good: 15, moderate: 10, poor: 5 };
    score += nutritionScores[data.nutrition];

    // Wound healing (0-10 points)
    score += data.woundHealing === 'normal' ? 10 : 0;

    // Mood (0-10 points)
    const moodScores = { stable: 10, fluctuating: 5, low: 0 };
    score += moodScores[data.moodStability];

    // Stress (0-10 points, inverse)
    const stressScores = { low: 10, moderate: 5, high: 0 };
    score += stressScores[data.stressLevel];

    // Support (0-10 points)
    score += data.supportAvailability === 'yes' ? 10 : 0;

    // Functional abilities (0-10 points)
    if (data.walkComfort === 'yes') score += 3;
    else if (data.walkComfort === 'somewhat') score += 1;

    if (data.babyCare === 'yes') score += 4;
    else if (data.babyCare === 'somewhat') score += 2;

    if (data.medication === 'yes') score += 3;
    else if (data.medication === 'partial') score += 1;

    return Math.max(0, Math.min(100, score));
}

// ============================================
// NEWBORN ASSESSMENT
// ============================================

function handleNewbornAssessment(e) {
    e.preventDefault();
    
    const formData = {
        feedingFrequency: parseInt(document.getElementById('feeding-frequency').value),
        feedingComfort: document.getElementById('feeding-comfort').value,
        cryingFrequency: document.getElementById('crying-frequency').value,
        sleepPattern: document.getElementById('sleep-pattern').value,
        urinationFrequency: parseInt(document.getElementById('urination-frequency').value),
        temperature: document.getElementById('temperature').value,
        activityLevel: document.getElementById('activity-level').value
    };

    // Save to localStorage
    saveAssessmentData('newborn', formData);
    
    // Get existing mother data
    const savedData = loadAssessmentData();
    
    // Display results
    displayResults(savedData.mother, formData, savedData.workout, savedData.menstrual);
    
    // Navigate to results
    setTimeout(() => navigateTo('results'), 500);
}

// ============================================
// WORKOUT ASSESSMENT
// ============================================

function handleWorkoutAssessment(e) {
    e.preventDefault();
    
    const formData = {
        deliveryType: document.getElementById('delivery-type').value,
        weeksSinceDelivery: parseInt(document.getElementById('weeks-since-delivery').value),
        movementPain: document.getElementById('movement-pain').value,
        doctorClearance: document.getElementById('doctor-clearance').value,
        energyLevel: document.getElementById('workout-energy').value
    };

    // Save to localStorage
    saveAssessmentData('workout', formData);
    
    // Get workout recommendation
    const recommendation = getWorkoutRecommendation(formData);
    
    // Get existing data
    const savedData = loadAssessmentData();
    
    // Display results with workout
    displayResults(savedData.mother, savedData.newborn, formData, savedData.menstrual, recommendation);
    
    // Navigate to results
    setTimeout(() => navigateTo('results'), 500);
}

function getWorkoutRecommendation(data) {
    let level = 1;
    let exercises = [];
    let message = '';

    // Level 1 - Gentle Recovery Movement
    // Conditions: Early recovery OR pain present OR no clearance
    if (data.weeksSinceDelivery < 6 || 
        data.movementPain !== 'none' || 
        data.doctorClearance === 'no' ||
        data.energyLevel === 'low') {
        level = 1;
        exercises = [
            'Deep breathing exercises (5-10 minutes)',
            'Pelvic floor exercises (Kegels)',
            'Short slow walking (5-10 minutes)',
            'Posture correction exercises',
            'Gentle stretching'
        ];
        message = 'Your body is in early recovery. Start with gentle movements only.';
    }
    // Level 2 - Light Strength Recovery
    // Conditions: 6+ weeks AND stable condition
    else if (data.weeksSinceDelivery >= 6 && 
             data.movementPain === 'none' && 
             data.doctorClearance !== 'no' &&
             data.energyLevel !== 'high') {
        level = 2;
        exercises = [
            'Pelvic floor strengthening',
            'Light stretching routine',
            'Core activation exercises',
            'Mobility exercises',
            'Walking (15-20 minutes)'
        ];
        message = 'You\'re ready for light strengthening. Listen to your body and rest when needed.';
    }
    // Level 3 - Strength Restoration
    // Conditions: Doctor clearance AND stable recovery AND good energy
    else if (data.doctorClearance === 'yes' && 
             data.weeksSinceDelivery >= 8 &&
             data.movementPain === 'none') {
        level = 3;
        exercises = [
            'Low-impact workouts',
            'Core strengthening progression',
            'Endurance building exercises',
            'Full body light exercises',
            'Walking (30+ minutes)'
        ];
        message = 'You\'re cleared for more intensive exercise. Progress gradually!';
    }
    else {
        // Default to Level 2
        level = 2;
        exercises = [
            'Pelvic floor strengthening',
            'Light stretching routine',
            'Core activation exercises',
            'Mobility exercises',
            'Walking (15-20 minutes)'
        ];
        message = 'Based on your condition, light exercises are recommended.';
    }

    return {
        level: level,
        exercises: exercises,
        message: message,
        deliveryType: data.deliveryType,
        weeksSinceDelivery: data.weeksSinceDelivery
    };
}

// ============================================
// MENSTRUAL RECOVERY
// ============================================

function handleMenstrualAssessment(e) {
    e.preventDefault();
    
    const formData = {
        breastfeeding: document.getElementById('breastfeeding').value,
        weeksSinceDelivery: parseInt(document.getElementById('postpartum-weeks').value),
        periodReturned: document.getElementById('period-returned').value,
        bleedingPattern: document.getElementById('bleeding-pattern').value,
        menstrualPain: document.getElementById('menstrual-pain').value
    };

    // Save to localStorage
    saveAssessmentData('menstrual', formData);
    
    // Get menstrual guidance
    const guidance = getMenstrualGuidance(formData);
    
    // Get existing data
    const savedData = loadAssessmentData();
    
    // Display results
    displayResults(savedData.mother, savedData.newborn, savedData.workout, formData, null, guidance);
    
    // Navigate to results
    setTimeout(() => navigateTo('results'), 500);
}

function getMenstrualGuidance(data) {
    let info = {
        status: '',
        recommendations: [],
        warnings: []
    };

    if (data.periodReturned === 'no') {
        info.status = 'Period has not returned yet';
        
        if (data.breastfeeding === 'yes') {
            info.recommendations = [
                'Breastfeeding can delay the return of your period (lactational amenorrhea)',
                'This is normal and can last several months',
                'You can still become pregnant even without a period while breastfeeding',
                'Continue tracking your recovery regardless'
            ];
        } else {
            info.recommendations = [
                'Period typically returns 6-8 weeks postpartum for non-breastfeeding mothers',
                'It may take longer depending on individual factors',
                'Continue your recovery routine'
            ];
        }
    } else {
        info.status = 'Period has returned';
        
        if (data.bleedingPattern === 'heavy') {
            info.warnings = [
                'Heavy bleeding should be monitored',
                'Consult your healthcare provider if soaking more than one pad per hour',
                'Watch for large clots (larger than a quarter)'
            ];
        }
        
        if (data.bleedingPattern === 'irregular') {
            info.warnings = [
                'Irregular periods are common in the first few months',
                'Hormones are still stabilizing',
                'Track patterns for your next checkup'
            ];
        }
        
        info.recommendations = [
            'First few periods may be heavier or lighter than normal',
            'Cramping may be different from before pregnancy',
            'Continue taking iron supplements if prescribed',
            'Use appropriate menstrual products'
        ];
        
        if (data.menstrualPain === 'severe') {
            info.warnings.push('Severe pain should be discussed with your healthcare provider');
        }
    }

    // General recommendations
    info.recommendations.unshift(
        'Hormonal changes continue for several months postpartum',
        'Your body needs time to recover from pregnancy and childbirth'
    );

    return info;
}

// ============================================
// RECOVERY CLASSIFICATION
// ============================================

function classifyRecovery(motherData, newbornData) {
    if (!motherData) return { level: 'unknown', label: 'No Assessment', class: 'badge-basic' };

    let riskScore = 0;

    // Mother risk factors
    if (motherData.painLevel >= 7) riskScore += 3;
    if (motherData.painLevel >= 4 && motherData.painLevel < 7) riskScore += 1;
    
    if (motherData.moodStability === 'low') riskScore += 3;
    if (motherData.moodStability === 'fluctuating') riskScore += 1;
    
    if (motherData.woundHealing === 'concern') riskScore += 3;
    
    if (motherData.sleepHours < 4) riskScore += 2;
    
    if (motherData.stressLevel === 'high') riskScore += 2;
    
    if (motherData.nutrition === 'poor') riskScore += 2;
    
    if (motherData.supportAvailability === 'no') riskScore += 1;
    
    if (motherData.walkComfort === 'no') riskScore += 1;
    if (motherData.babyCare === 'no') riskScore += 1;

    // Baby risk factors
    if (newbornData) {
        if (newbornData.feedingComfort === 'refusing') riskScore += 3;
        if (newbornData.feedingComfort === 'difficult') riskScore += 1;
        
        if (newbornData.cryingFrequency === 'cessive') riskScore += 2;
        
        if (newbornData.temperature === 'fever') riskScore += 3;
        if (newbornData.temperature === 'elevated') riskScore += 1;
        
        if (newbornData.activityLevel === 'lethargic') riskScore += 3;
        
        if (newbornData.sleepPattern === 'disturbed') riskScore += 1;
    }

    // Classify based on score
    if (riskScore >= 8) {
        return { 
            level: 'advanced', 
            label: 'Advanced Attention Needed', 
            class: 'badge-advanced',
            score: riskScore
        };
    } else if (riskScore >= 4) {
        return { 
            level: 'moderate', 
            label: 'Moderate Support Needed', 
            class: 'badge-moderate',
            score: riskScore
        };
    } else {
        return { 
            level: 'basic', 
            label: 'Basic Recovery', 
            class: 'badge-basic',
            score: riskScore
        };
    }
}

// ============================================
// RESULTS DISPLAY
// ============================================

function displayResults(motherData, newbornData, workoutData, menstrualData, workoutRecommendation, menstrualGuidance) {
    const resultsContent = document.getElementById('results-content');
    
    // Get recovery classification
    const recovery = classifyRecovery(motherData, newbornData);
    
    // Get workout recommendation if not provided
    if (!workoutRecommendation && workoutData) {
        workoutRecommendation = getWorkoutRecommendation(workoutData);
    }
    
    // Get menstrual guidance if not provided
    if (!menstrualGuidance && menstrualData) {
        menstrualGuidance = getMenstrualGuidance(menstrualData);
    }
    
    // Build results HTML
    let html = `
        <div class="results-container">
            <!-- Recovery Level Card -->
            <div class="result-card">
                <div class="result-header">
                    <div class="result-icon">📊</div>
                    <div>
                        <div class="result-title">Your Recovery Level</div>
                        <span class="result-badge ${recovery.class}">${recovery.label}</span>
                    </div>
                </div>
                <div class="result-content">
                    <p>Based on your assessment, ${getRecoveryMessage(recovery.level)}</p>
                </div>
            </div>
    `;

    // Mother Care Guidance
    if (motherData) {
        html += `
            <div class="result-card">
                <div class="result-header">
                    <div class="result-icon">👩</div>
                    <div class="result-title">Mother Care Guidance</div>
                </div>
                <div class="result-content">
                    ${generateMotherGuidance(motherData, recovery.level)}
                </div>
            </div>
        `;
    }

    // Baby Care Guidance
    if (newbornData) {
        html += `
            <div class="result-card">
                <div class="result-header">
                    <div class="result-icon">👶</div>
                    <div class="result-title">Baby Care Guidance</div>
                </div>
                <div class="result-content">
                    ${generateBabyGuidance(newbornData)}
                </div>
            </div>
        `;
    }

    // Workout Recommendation
    if (workoutRecommendation) {
        html += `
            <div class="result-card">
                <div class="result-header">
                    <div class="result-icon">💪</div>
                    <div class="result-title">Workout Recommendation - Level ${workoutRecommendation.level}</div>
                </div>
                <div class="result-content">
                    <p>${workoutRecommendation.message}</p>
                    <h4>Recommended Exercises:</h4>
                    <ul>
                        ${workoutRecommendation.exercises.map(ex => `<li>${ex}</li>`).join('')}
                    </ul>
                </div>
            </div>
        `;
    }

    // Menstrual Recovery
    if (menstrualGuidance) {
        html += `
            <div class="result-card">
                <div class="result-header">
                    <div class="result-icon">📅</div>
                    <div class="result-title">Menstrual Recovery</div>
                </div>
                <div class="result-content">
                    <h4>Status: ${menstrualGuidance.status}</h4>
                    ${menstrualGuidance.warnings.length > 0 ? `
                        <h4>⚠️ Important Warnings:</h4>
                        <ul>
                            ${menstrualGuidance.warnings.map(w => `<li>${w}</li>`).join('')}
                        </ul>
                    ` : ''}
                    <h4>Recommendations:</h4>
                    <ul>
                        ${menstrualGuidance.recommendations.map(r => `<li>${r}</li>`).join('')}
                    </ul>
                </div>
            </div>
        `;
    }

    // Daily Action Plan with Interactive Checklist
    html += `
        <div class="result-card">
            <div class="result-header">
                <div class="result-icon">✅</div>
                <div class="result-title">Daily Action Plan</div>
            </div>
            <div class="result-content">
                <h4>For Your Recovery:</h4>
                <ul class="results-checklist">
                    <li class="checklist-item">
                        <label>
                            <input type="checkbox" data-task="result-rest" onchange="saveResultChecklistState()">
                            <span class="checkmark"></span>
                            Get adequate rest - aim for 7-8 hours sleep
                        </label>
                    </li>
                    <li class="checklist-item">
                        <label>
                            <input type="checkbox" data-task="result-hydration" onchange="saveResultChecklistState()">
                            <span class="checkmark"></span>
                            Stay hydrated - drink 8+ glasses of water daily
                        </label>
                    </li>
                    <li class="checklist-item">
                        <label>
                            <input type="checkbox" data-task="result-nutrition" onchange="saveResultChecklistState()">
                            <span class="checkmark"></span>
                            Eat nutritious meals with protein and iron
                        </label>
                    </li>
                    <li class="checklist-item">
                        <label>
                            <input type="checkbox" data-task="result-medication" onchange="saveResultChecklistState()">
                            <span class="checkmark"></span>
                            Take medications as prescribed
                        </label>
                    </li>
                    <li class="checklist-item">
                        <label>
                            <input type="checkbox" data-task="result-exercise" onchange="saveResultChecklistState()">
                            <span class="checkmark"></span>
                            Do your recommended exercises daily
                        </label>
                    </li>
                    <li class="checklist-item">
                        <label>
                            <input type="checkbox" data-task="result-support" onchange="saveResultChecklistState()">
                            <span class="checkmark"></span>
                            Accept help from family and friends
                        </label>
                    </li>
                </ul>
                <h4>For Baby Care:</h4>
                <ul class="results-checklist">
                    <li class="checklist-item">
                        <label>
                            <input type="checkbox" data-task="result-feeding" onchange="saveResultChecklistState()">
                            <span class="checkmark"></span>
                            Feed baby on demand (every 2-3 hours)
                        </label>
                    </li>
                    <li class="checklist-item">
                        <label>
                            <input type="checkbox" data-task="result-diaper" onchange="saveResultChecklistState()">
                            <span class="checkmark"></span>
                            Monitor diaper changes
                        </label>
                    </li>
                    <li class="checklist-item">
                        <label>
                            <input type="checkbox" data-task="result-hygiene" onchange="saveResultChecklistState()">
                            <span class="checkmark"></span>
                            Keep baby clean and comfortable
                        </label>
                    </li>
                    <li class="checklist-item">
                        <label>
                            <input type="checkbox" data-task="result-sleep" onchange="saveResultChecklistState()">
                            <span class="checkmark"></span>
                            Track sleep patterns
                        </label>
                    </li>
                    <li class="checklist-item">
                        <label>
                            <input type="checkbox" data-task="result-temperature" onchange="saveResultChecklistState()">
                            <span class="checkmark"></span>
                            Monitor temperature regularly
                        </label>
                    </li>
                    <li class="checklist-item">
                        <label>
                            <input type="checkbox" data-task="result-bonding" onchange="saveResultChecklistState()">
                            <span class="checkmark"></span>
                            Cuddle and bond with your baby
                        </label>
                    </li>
                </ul>
                <div class="results-checklist-progress">
                    <div class="progress-bar-container">
                        <div class="progress-bar" id="results-checklist-progress"></div>
                    </div>
                    <span class="progress-text" id="results-checklist-progress-text">0% Complete</span>
                </div>
            </div>
        </div>
    `;

    // Health Monitoring Advice
    html += `
        <div class="result-card">
            <div class="result-header">
                <div class="result-icon">🏥</div>
                <div class="result-title">Health Monitoring Advice</div>
            </div>
            <div class="result-content">
                <h4>When to Contact Healthcare Provider:</h4>
                <ul>
                    <li>Heavy vaginal bleeding (soaking more than one pad/hour)</li>
                    <li>Fever above 101°F (38.3°C)</li>
                    <li>Severe headache or vision changes</li>
                    <li>Chest pain or difficulty breathing</li>
                    <li>Signs of infection at incision site</li>
                    <li>Baby not feeding well or showing signs of illness</li>
                    <li>Persistent sadness or depression symptoms</li>
                </ul>
                <h4>Regular Check-ups:</h4>
                <ul>
                    <li>Schedule 6-week postpartum checkup</li>
                    <li>Keep all baby well-visits</li>
                    <li>Track your recovery progress</li>
                    <li>Don't skip your own health checkups</li>
                </ul>
            </div>
        </div>
    `;

    html += '</div>';
    
    resultsContent.innerHTML = html;
    
    // Load results checklist state after rendering
    setTimeout(() => loadResultsChecklistState(), 100);
}

function getRecoveryMessage(level) {
    switch(level) {
        case 'basic':
            return 'your recovery is progressing well. Keep following your care plan and monitor your health.';
        case 'moderate':
            return 'you may need some additional support. Consider reaching out to healthcare providers.';
        case 'advanced':
            return 'we recommend consulting with your healthcare provider for specialized care.';
        default:
            return 'please complete the assessment for personalized recommendations.';
    }
}

function generateMotherGuidance(data, recoveryLevel) {
    let guidance = '<ul>';
    
    if (data.sleepHours < 5) {
        guidance += '<li>⚠️ Prioritize rest - try to sleep when baby sleeps</li>';
    }
    
    if (data.painLevel >= 5) {
        guidance += '<li>⚠️ Manage pain - discuss pain management with your doctor</li>';
    }
    
    if (data.moodStability === 'low' || data.moodStability === 'fluctuating') {
        guidance += '<li>💚 Consider talking to someone about your emotional health</li>';
    }
    
    if (data.nutrition === 'poor') {
        guidance += '<li>🍎 Focus on nutritious foods - protein, iron, and vitamins</li>';
    }
    
    if (data.stressLevel === 'high') {
        guidance += '<li>🧘 Practice stress-relief techniques</li>';
    }
    
    if (data.supportAvailability === 'no') {
        guidance += '<li>🤝 Consider reaching out to family, friends, or support groups</li>';
    }
    
    guidance += '<li>✓ Continue current medications as prescribed</li>';
    guidance += '<li>✓ Maintain good nutrition and hydration</li>';
    guidance += '<li>✓ Get gentle exercise as recommended</li>';
    guidance += '<li>✓ Monitor your recovery progress daily</li>';
    
    guidance += '</ul>';
    return guidance;
}

function generateBabyGuidance(data) {
    let guidance = '<ul>';
    
    if (data.feedingComfort === 'refusing') {
        guidance += '<li>⚠️ Urgent: Baby refusing feed - consult pediatrician</li>';
    } else if (data.feedingComfort === 'difficult') {
        guidance += '<li>⚠️ Consider lactation consultant for feeding support</li>';
    }
    
    if (data.cryingFrequency === 'cessive') {
        guidance += '<li>⚠️ Excessive crying - check for hunger, diaper, discomfort</li>';
    }
    
    if (data.temperature === 'fever') {
        guidance += '<li>⚠️ Baby has fever - seek medical attention immediately</li>';
    } else if (data.temperature === 'elevated') {
        guidance += '<li>⚠️ Monitor temperature closely</li>';
    }
    
    if (data.activityLevel === 'lethargic') {
        guidance += '<li>⚠️ Baby seems lethargic - consult doctor</li>';
    }
    
    guidance += '<li>✓ Feed baby every 2-3 hours or on demand</li>';
    guidance += '<li>✓ Change diapers regularly</li>';
    guidance += '<li>✓ Ensure baby is comfortable and warm</li>';
    guidance += '<li>✓ Track sleep patterns</li>';
    guidance += '<li>✓ Plenty of cuddles and bonding time</li>';
    
    guidance += '</ul>';
    return guidance;
}

// ============================================
// LOCAL STORAGE
// ============================================

function saveAssessmentData(type, data) {
    let allData = loadAssessmentData();
    allData[type] = data;
    allData.lastUpdated = new Date().toISOString();
    localStorage.setItem('postPregnancyRecoveryData', JSON.stringify(allData));
}

function loadAssessmentData() {
    const saved = localStorage.getItem('postPregnancyRecoveryData');
    if (saved) {
        return JSON.parse(saved);
    }
    return { ...defaultAssessmentData };
}

function loadSavedData() {
    const data = loadAssessmentData();
    
    // If there's saved data, show in results
    if (data.mother || data.newborn) {
        displayResults(data.mother, data.newborn, data.workout, data.menstrual);
    }
}

// ============================================
// CHECKLIST FUNCTIONALITY
// ============================================

// Results Checklist Functions
function saveResultChecklistState() {
    const checkboxes = document.querySelectorAll('.results-checklist input[type="checkbox"]');
    const states = {};
    
    checkboxes.forEach(checkbox => {
        states[checkbox.getAttribute('data-task')] = checkbox.checked;
    });
    
    const today = new Date().toDateString();
    localStorage.setItem('results_checklist_' + today, JSON.stringify(states));
    localStorage.setItem('results_checklist_date', today);
    
    updateResultsChecklistProgress();
}

function loadResultsChecklistState() {
    const savedDate = localStorage.getItem('results_checklist_date');
    const today = new Date().toDateString();
    
    // Load saved states
    const savedStates = localStorage.getItem('results_checklist_' + today);
    if (savedStates) {
        const states = JSON.parse(savedStates);
        const checkboxes = document.querySelectorAll('.results-checklist input[type="checkbox"]');
        
        checkboxes.forEach(checkbox => {
            const task = checkbox.getAttribute('data-task');
            if (states[task]) {
                checkbox.checked = true;
            }
        });
    }
    
    updateResultsChecklistProgress();
}

function updateResultsChecklistProgress() {
    const checkboxes = document.querySelectorAll('.results-checklist input[type="checkbox"]');
    const total = checkboxes.length;
    let completed = 0;
    
    checkboxes.forEach(checkbox => {
        if (checkbox.checked) completed++;
    });
    
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    const progressBar = document.getElementById('results-checklist-progress');
    const progressText = document.getElementById('results-checklist-progress-text');
    
    if (progressBar && progressText) {
        progressBar.style.width = percentage + '%';
        progressText.textContent = percentage + '% Complete';
    }
}

function initializeChecklist() {
    const checkboxes = document.querySelectorAll('.checklist-item input[type="checkbox"]');
    
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', () => {
            saveChecklistState();
            updateChecklistProgress();
        });
    });
    
    // Load saved checklist state
    loadChecklistState();
    
    // Update progress display
    updateChecklistProgress();
}

function saveChecklistState() {
    const checkboxes = document.querySelectorAll('.checklist-item input[type="checkbox"]');
    const states = {};
    
    checkboxes.forEach(checkbox => {
        states[checkbox.getAttribute('data-task')] = checkbox.checked;
    });
    
    const today = new Date().toDateString();
    localStorage.setItem('checklist_' + today, JSON.stringify(states));
    localStorage.setItem('checklist_date', today);
}

function loadChecklistState() {
    const savedDate = localStorage.getItem('checklist_date');
    const today = new Date().toDateString();
    
    // Reset if it's a new day
    if (savedDate !== today) {
        const checkboxes = document.querySelectorAll('.checklist-item input[type="checkbox"]');
        checkboxes.forEach(checkbox => checkbox.checked = false);
        return;
    }
    
    // Load saved states
    const savedStates = localStorage.getItem('checklist_' + today);
    if (savedStates) {
        const states = JSON.parse(savedStates);
        const checkboxes = document.querySelectorAll('.checklist-item input[type="checkbox"]');
        
        checkboxes.forEach(checkbox => {
            const task = checkbox.getAttribute('data-task');
            if (states[task]) {
                checkbox.checked = true;
            }
        });
    }
}

function updateChecklistProgress() {
    const checkboxes = document.querySelectorAll('.checklist-item input[type="checkbox"]');
    const total = checkboxes.length;
    let completed = 0;
    
    checkboxes.forEach(checkbox => {
        if (checkbox.checked) completed++;
    });
    
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    const progressBar = document.getElementById('checklist-progress');
    const progressText = document.getElementById('checklist-progress-text');
    
    progressBar.style.width = percentage + '%';
    progressText.textContent = percentage + '% Complete';
}

function resetDailyChecklist() {
    const checkboxes = document.querySelectorAll('.checklist-item input[type="checkbox"]');
    
    checkboxes.forEach(checkbox => checkbox.checked = false);
    
    saveChecklistState();
    updateChecklistProgress();
}

function updateCurrentDate() {
    const dateElement = document.getElementById('current-date');
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateElement.textContent = new Date().toLocaleDateString('en-US', options);
}

// ============================================
// PROGRESS CHART
// ============================================

function initializeProgressChart() {
    const ctx = document.getElementById('progressChart').getContext('2d');
    
    // Load saved progress data
    const progressData = loadProgressData();
    
    // Create chart with default empty data or saved data
    const labels = getLast7Days();
    const sleepData = progressData.sleep || [6, 6, 6, 6, 6, 6, 6];
    const painData = progressData.pain || [3, 3, 3, 3, 3, 3, 3];
    
    progressChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Sleep (hours)',
                    data: sleepData,
                    borderColor: '#4fd1c5',
                    backgroundColor: 'rgba(79, 209, 197, 0.1)',
                    fill: true,
                    tension: 0.4
                },
                {
                    label: 'Pain Level',
                    data: painData,
                    borderColor: '#f5576c',
                    backgroundColor: 'rgba(245, 87, 108, 0.1)',
                    fill: true,
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'top',
                },
                title: {
                    display: true,
                    text: 'Weekly Recovery Trends'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 12,
                    title: {
                        display: true,
                        text: 'Value'
                    }
                }
            }
        }
    });
    
    // Update stats
    updateProgressStats();
}

function getLast7Days() {
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        days.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
    }
    return days;
}

function saveProgressData() {
    // Get today's data from mother assessment or use defaults
    const savedData = loadAssessmentData();
    const motherData = savedData.mother || { sleepHours: 6, painLevel: 3 };
    
    // Load existing progress
    let progressData = loadProgressData();
    
    // Get today index (0-6)
    const today = new Date().getDay();
    
    // Update arrays
    if (!progressData.sleep) progressData.sleep = [6, 6, 6, 6, 6, 6, 6];
    if (!progressData.pain) progressData.pain = [3, 3, 3, 3, 3, 3, 3];
    
    // Shift old data and add new
    progressData.sleep.shift();
    progressData.sleep.push(motherData.sleepHours);
    
    progressData.pain.shift();
    progressData.pain.push(motherData.painLevel);
    
    // Save
    localStorage.setItem('progressData', JSON.stringify(progressData));
    
    // Update chart
    updateChartData();
    
    // Update stats
    updateProgressStats();
    
    alert('Progress saved for today!');
}

function loadProgressData() {
    const saved = localStorage.getItem('progressData');
    return saved ? JSON.parse(saved) : {};
}

function updateChartData() {
    const progressData = loadProgressData();
    
    progressChart.data.datasets[0].data = progressData.sleep || [6, 6, 6, 6, 6, 6, 6];
    progressChart.data.datasets[1].data = progressData.pain || [3, 3, 3, 3, 3, 3, 3];
    progressChart.update();
}

function updateProgressStats() {
    const progressData = loadProgressData();
    
    // Calculate averages
    const sleepData = progressData.sleep || [6, 6, 6, 6, 6, 6, 6];
    const painData = progressData.pain || [3, 3, 3, 3, 3, 3, 3];
    
    const avgSleep = sleepData.reduce((a, b) => a + b, 0) / sleepData.length;
    const avgPain = painData.reduce((a, b) => a + b, 0) / painData.length;
    
    // Get checklist completion
    const checkboxes = document.querySelectorAll('.checklist-item input[type="checkbox"]');
    const completed = Array.from(checkboxes).filter(cb => cb.checked).length;
    const completion = Math.round((completed / checkboxes.length) * 100);
    
    // Update display
    document.getElementById('avg-sleep').textContent = avgSleep.toFixed(1);
    document.getElementById('avg-pain').textContent = avgPain.toFixed(1);
    document.getElementById('checklist-completion').textContent = completion + '%';
}

function clearProgressData() {
    if (confirm('Are you sure you want to clear all progress data? This cannot be undone.')) {
        localStorage.removeItem('progressData');
        localStorage.removeItem('postPregnancyRecoveryData');
        localStorage.removeItem('checklist_date');
        
        // Reset chart
        progressChart.data.datasets[0].data = [6, 6, 6, 6, 6, 6, 6];
        progressChart.data.datasets[1].data = [3, 3, 3, 3, 3, 3, 3];
        progressChart.update();
        
        // Reset stats
        document.getElementById('avg-sleep').textContent = '--';
        document.getElementById('avg-pain').textContent = '--';
        document.getElementById('checklist-completion').textContent = '--';
        
        // Reset checklist
        resetDailyChecklist();
        
        alert('All data has been cleared.');
    }
}

// ============================================
// NOTIFICATION FUNCTIONS
// ============================================

function toggleNotificationSettings() {
    const enabled = document.getElementById('notification-enabled').value;
    const options = document.getElementById('notification-options');
    
    if (enabled === 'yes') {
        options.style.display = 'block';
    } else {
        options.style.display = 'none';
    }
}

function saveNotificationSettings() {
    const settings = {
        enabled: document.getElementById('notification-enabled').value,
        feedingReminder: document.getElementById('feeding-reminder').value,
        medicationReminder: document.getElementById('medication-reminder').value,
        vaccinationReminder: document.getElementById('vaccination-reminder').value
    };
    
    localStorage.setItem('notificationSettings', JSON.stringify(settings));
    
    // Request notification permission
    if (settings.enabled === 'yes' && 'Notification' in window) {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                startNotifications(settings);
                alert('Notification settings saved! You will receive reminders.');
            } else {
                alert('Notification permission denied. Please enable in browser settings.');
            }
        });
    } else {
        alert('Notification settings saved!');
    }
}

function loadNotificationSettings() {
    const saved = localStorage.getItem('notificationSettings');
    if (saved) {
        try {
            const settings = JSON.parse(saved);
            const enabledEl = document.getElementById('notification-enabled');
            if (enabledEl) {
                enabledEl.value = settings.enabled;
                toggleNotificationSettings();
                document.getElementById('feeding-reminder').value = settings.feedingReminder;
                document.getElementById('medication-reminder').value = settings.medicationReminder;
                document.getElementById('vaccination-reminder').value = settings.vaccinationReminder;
                
                // Start notifications if enabled
                if (settings.enabled === 'yes' && Notification.permission === 'granted') {
                    startNotifications(settings);
                }
            }
        } catch (e) {
            console.log('Error loading notification settings:', e);
        }
    }
}

function startNotifications(settings) {
    // Clear existing intervals
    if (window.notificationIntervals) {
        window.notificationIntervals.forEach(interval => clearInterval(interval));
    }
    
    window.notificationIntervals = [];
    
    // Feeding reminder (in milliseconds)
    const feedingInterval = parseInt(settings.feedingReminder) * 60 * 60 * 1000;
    const feedingTimer = setInterval(() => {
        showNotification('Feeding Time!', 'Time to feed your baby.');
    }, feedingInterval);
    window.notificationIntervals.push(feedingTimer);
}

function showNotification(title, body) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, {
            body: body,
            icon: '🌸'
        });
    }
}

// ============================================
// SERVICE WORKER FOR OFFLINE
// ============================================

// Register service worker for offline functionality
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Service worker registration would go here for full PWA
        console.log('App loaded - works offline after first visit');
    });
}
