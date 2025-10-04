// Medical Simulation Frontend JavaScript
class MedicalSimulation {
    constructor() {
        this.currentSimulation = null;
        this.currentCondition = null;
        this.actionHistory = [];
        this.vitalsUpdateInterval = null;
        this.simulationStartTime = null;
        
        this.init();
    }
    
    init() {
        this.attachEventListeners();
        this.loadConditions();
    }
    
    attachEventListeners() {
        // Condition selection
        document.addEventListener('click', (e) => {
            if (e.target.closest('[data-condition-id]')) {
                const conditionId = e.target.closest('[data-condition-id]').dataset.conditionId;
                this.selectCondition(conditionId);
            }
        });
        
        // Intervention buttons
        const interventionButtons = document.querySelectorAll('#intervention-buttons button');
        interventionButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const buttonElement = e.currentTarget;
                const intervention = this.getInterventionFromButton(buttonElement);
                if (intervention && this.currentSimulation) {
                    this.performIntervention(intervention);
                }
            });
        });
        
        // Start simulation button
        const startButton = document.querySelector('button:has(.fa-play)');
        if (startButton) {
            startButton.addEventListener('click', () => {
                if (this.currentCondition) {
                    this.startSimulation();
                } else {
                    this.showAlert('Please select a patient case first', 'warning');
                }
            });
        }
    }
    
    async loadConditions() {
        try {
            const response = await fetch('/api/conditions');
            const conditions = await response.json();
            this.conditions = conditions;
        } catch (error) {
            console.error('Error loading conditions:', error);
            this.showAlert('Error loading patient cases', 'error');
        }
    }
    
    async selectCondition(conditionId) {
        try {
            const response = await fetch(`/api/conditions/${conditionId}`);
            const condition = await response.json();
            
            this.currentCondition = condition;
            this.displayPatientInfo(condition);
            this.highlightSelectedCondition(conditionId);
            
            // Enable start button
            const startButton = document.querySelector('button:has(.fa-play)');
            if (startButton) {
                startButton.disabled = false;
                startButton.classList.remove('opacity-50');
            }
            
        } catch (error) {
            console.error('Error selecting condition:', error);
            this.showAlert('Error loading patient information', 'error');
        }
    }
    
    displayPatientInfo(condition) {
        const patientDisplay = document.getElementById('patient-display');
        if (!patientDisplay) return;
        
        patientDisplay.innerHTML = `
            <div class="text-left w-full max-w-md mx-auto">
                <div class="flex items-center justify-center w-24 h-24 mx-auto mb-4 bg-white rounded-full shadow-lg">
                    <i class="fas fa-user-injured text-3xl ${this.getSeverityColor(condition.severity)}"></i>
                </div>
                <h3 class="text-xl font-bold text-gray-800 mb-2 text-center">${condition.name}</h3>
                <p class="text-gray-600 mb-4 text-center">${condition.description}</p>
                
                <div class="bg-white rounded-lg p-4 shadow-sm">
                    <h4 class="font-semibold text-gray-800 mb-2">
                        <i class="fas fa-exclamation-triangle mr-1 text-yellow-600"></i>
                        Key Symptoms
                    </h4>
                    <ul class="text-sm text-gray-600 space-y-1">
                        ${condition.symptoms.slice(0, 4).map(symptom => `<li>• ${symptom}</li>`).join('')}
                    </ul>
                </div>
            </div>
        `;
        
        this.displayVitals(condition.vitals);
    }
    
    displayVitals(vitals) {
        document.getElementById('heart-rate').textContent = `${vitals.heartRate} bpm`;
        document.getElementById('blood-pressure').textContent = vitals.bloodPressure;
        document.getElementById('temperature').textContent = `${vitals.temperature}°C`;
        document.getElementById('resp-rate').textContent = `${vitals.respiratoryRate} /min`;
        document.getElementById('oxygen-sat').textContent = `${vitals.oxygenSat}%`;
        document.getElementById('pain-level').textContent = `${vitals.pain}/10`;
        
        // Color-code vitals based on severity
        this.colorCodeVitals(vitals);
    }
    
    colorCodeVitals(vitals) {
        const heartRateEl = document.getElementById('heart-rate');
        const oxygenEl = document.getElementById('oxygen-sat');
        const painEl = document.getElementById('pain-level');
        
        // Heart rate color coding
        if (vitals.heartRate > 120) {
            heartRateEl.className = 'text-lg font-mono text-red-400';
        } else if (vitals.heartRate > 100) {
            heartRateEl.className = 'text-lg font-mono text-yellow-400';
        } else {
            heartRateEl.className = 'text-lg font-mono text-green-400';
        }
        
        // Oxygen saturation color coding
        if (vitals.oxygenSat < 90) {
            oxygenEl.className = 'text-lg font-mono text-red-400';
        } else if (vitals.oxygenSat < 95) {
            oxygenEl.className = 'text-lg font-mono text-yellow-400';
        } else {
            oxygenEl.className = 'text-lg font-mono text-green-400';
        }
        
        // Pain level color coding
        if (vitals.pain >= 8) {
            painEl.className = 'text-lg font-mono text-red-400';
        } else if (vitals.pain >= 5) {
            painEl.className = 'text-lg font-mono text-yellow-400';
        } else {
            painEl.className = 'text-lg font-mono text-green-400';
        }
    }
    
    highlightSelectedCondition(conditionId) {
        // Remove previous selection
        document.querySelectorAll('[data-condition-id]').forEach(el => {
            el.classList.remove('ring-2', 'ring-medical-blue', 'bg-blue-50');
        });
        
        // Highlight selected condition
        const selectedElement = document.querySelector(`[data-condition-id="${conditionId}"]`);
        if (selectedElement) {
            selectedElement.classList.add('ring-2', 'ring-medical-blue', 'bg-blue-50');
        }
    }
    
    async startSimulation() {
        if (!this.currentCondition) {
            this.showAlert('Please select a patient case first', 'warning');
            return;
        }
        
        try {
            const response = await fetch('/api/simulation/start', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    conditionId: this.currentCondition.id,
                    difficulty: 'medium'
                })
            });
            
            const simulation = await response.json();
            this.currentSimulation = simulation;
            this.simulationStartTime = new Date();
            this.actionHistory = [];
            
            this.updateSimulationStatus('Active - In Progress');
            this.enableInterventionButtons();
            this.addTimelineEntry('Simulation started', 'info');
            this.startVitalsUpdates();
            
            this.showAlert('Simulation started successfully!', 'success');
            
        } catch (error) {
            console.error('Error starting simulation:', error);
            this.showAlert('Error starting simulation', 'error');
        }
    }
    
    enableInterventionButtons() {
        const buttons = document.querySelectorAll('#intervention-buttons button');
        buttons.forEach(button => {
            button.disabled = false;
            button.classList.remove('opacity-50');
        });
    }
    
    getInterventionFromButton(button) {
        const icon = button.querySelector('i');
        if (!icon) return null;
        
        if (icon.classList.contains('fa-syringe')) return 'iv_access';
        if (icon.classList.contains('fa-lungs')) return 'oxygen';
        if (icon.classList.contains('fa-pills')) return 'medication';
        if (icon.classList.contains('fa-user-md')) return 'surgery';
        
        return null;
    }
    
    async performIntervention(intervention) {
        if (!this.currentSimulation) return;
        
        try {
            const response = await fetch(`/api/simulation/${this.currentSimulation.simulationId}/action`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    action: intervention,
                    parameters: {}
                })
            });
            
            const result = await response.json();
            
            this.actionHistory.push(result);
            this.displayVitals(result.vitals);
            this.addTimelineEntry(result.effect.message, 'action');
            
            this.showAlert(result.effect.message, 'success');
            
        } catch (error) {
            console.error('Error performing intervention:', error);
            this.showAlert('Error performing intervention', 'error');
        }
    }
    
    updateSimulationStatus(status) {
        const statusElement = document.getElementById('simulation-status');
        if (statusElement) {
            statusElement.textContent = status;
            
            if (status.includes('Active')) {
                statusElement.className = 'px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800';
            } else {
                statusElement.className = 'px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800';
            }
        }
    }
    
    addTimelineEntry(message, type = 'info') {
        const timeline = document.getElementById('action-timeline');
        if (!timeline) return;
        
        // Remove the "no actions" message if it exists
        const noActions = timeline.querySelector('.italic');
        if (noActions) {
            noActions.remove();
        }
        
        const timeElapsed = this.simulationStartTime 
            ? Math.floor((new Date() - this.simulationStartTime) / 1000)
            : 0;
            
        const minutes = Math.floor(timeElapsed / 60);
        const seconds = timeElapsed % 60;
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        const iconMap = {
            'info': 'fa-info-circle text-blue-500',
            'action': 'fa-hand-paper text-green-500',
            'warning': 'fa-exclamation-triangle text-yellow-500',
            'error': 'fa-times-circle text-red-500'
        };
        
        const entry = document.createElement('div');
        entry.className = 'flex items-start space-x-2 py-2 border-b border-gray-100';
        entry.innerHTML = `
            <i class="fas ${iconMap[type]} mt-1 text-xs"></i>
            <div class="flex-1">
                <div class="text-sm text-gray-800">${message}</div>
                <div class="text-xs text-gray-500">${timeString}</div>
            </div>
        `;
        
        timeline.insertBefore(entry, timeline.firstChild);
        
        // Limit timeline to 20 entries
        const entries = timeline.querySelectorAll('div.flex');
        if (entries.length > 20) {
            entries[entries.length - 1].remove();
        }
    }
    
    startVitalsUpdates() {
        // Clear any existing interval
        if (this.vitalsUpdateInterval) {
            clearInterval(this.vitalsUpdateInterval);
        }
        
        // Update vitals every 5 seconds with slight variations
        this.vitalsUpdateInterval = setInterval(() => {
            if (this.currentCondition && this.currentSimulation) {
                this.simulateVitalSigns();
            }
        }, 5000);
    }
    
    simulateVitalSigns() {
        const baseVitals = this.currentCondition.vitals;
        
        // Add small random variations to make it more realistic
        const variatedVitals = {
            heartRate: this.addVariation(baseVitals.heartRate, 5),
            bloodPressure: baseVitals.bloodPressure,
            temperature: this.addVariation(baseVitals.temperature, 0.2),
            respiratoryRate: this.addVariation(baseVitals.respiratoryRate, 2),
            oxygenSat: Math.max(85, Math.min(100, this.addVariation(baseVitals.oxygenSat, 2))),
            pain: Math.max(0, Math.min(10, this.addVariation(baseVitals.pain, 1)))
        };
        
        this.displayVitals(variatedVitals);
    }
    
    addVariation(baseValue, maxVariation) {
        const variation = (Math.random() - 0.5) * 2 * maxVariation;
        return Math.round((baseValue + variation) * 10) / 10;
    }
    
    getSeverityColor(severity) {
        switch (severity) {
            case 'high': return 'text-red-600';
            case 'medium': return 'text-yellow-600';
            case 'low': return 'text-green-600';
            default: return 'text-gray-600';
        }
    }
    
    showAlert(message, type = 'info') {
        // Create alert element
        const alert = document.createElement('div');
        const colors = {
            success: 'bg-green-100 border-green-400 text-green-700',
            error: 'bg-red-100 border-red-400 text-red-700',
            warning: 'bg-yellow-100 border-yellow-400 text-yellow-700',
            info: 'bg-blue-100 border-blue-400 text-blue-700'
        };
        
        alert.className = `fixed top-4 right-4 z-50 border-l-4 p-4 rounded shadow-lg ${colors[type]} max-w-sm`;
        alert.innerHTML = `
            <div class="flex items-center">
                <div class="flex-1">
                    <p class="text-sm font-medium">${message}</p>
                </div>
                <button class="ml-3 text-sm font-medium hover:opacity-75" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        document.body.appendChild(alert);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (alert.parentNode) {
                alert.remove();
            }
        }, 5000);
    }
}

// Initialize the medical simulation when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.medicalSimulation = new MedicalSimulation();
});

// Add some global utility functions for the simulation
window.simulationUtils = {
    formatTime: (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    },
    
    getVitalStatus: (vital, value, type) => {
        const ranges = {
            heartRate: { normal: [60, 100], concerning: [100, 120] },
            oxygenSat: { normal: [95, 100], concerning: [90, 95] },
            pain: { normal: [0, 3], concerning: [3, 7] }
        };
        
        const range = ranges[type];
        if (!range) return 'normal';
        
        if (value >= range.normal[0] && value <= range.normal[1]) return 'normal';
        if (value >= range.concerning[0] && value <= range.concerning[1]) return 'concerning';
        return 'critical';
    }
};