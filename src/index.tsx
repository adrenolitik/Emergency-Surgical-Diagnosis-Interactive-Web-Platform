import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { renderer } from './renderer'

type MedicalCondition = {
  id: string
  name: string
  description: string
  severity: 'high' | 'medium' | 'low'
  symptoms: string[]
  vitals: {
    heartRate: number
    bloodPressure: string
    temperature: number
    respiratoryRate: number
    oxygenSat: number
    pain: number
  }
  diagnostics: string[]
  treatment: string[]
  complications: string[]
}

const medicalConditions: MedicalCondition[] = [
  {
    id: 'acute-appendicitis',
    name: 'Acute Appendicitis',
    description: 'Inflammation of the vermiform appendix requiring emergency surgical intervention',
    severity: 'high',
    symptoms: ['Right lower quadrant pain', 'Nausea and vomiting', 'Fever', 'Loss of appetite', 'Rebound tenderness', 'McBurney\'s point tenderness'],
    vitals: {
      heartRate: 105,
      bloodPressure: '135/85',
      temperature: 38.2,
      respiratoryRate: 22,
      oxygenSat: 98,
      pain: 8
    },
    diagnostics: ['CT scan showing appendix inflammation', 'Elevated white blood cell count', 'Positive Rovsing sign', 'Ultrasound showing appendiceal wall thickening'],
    treatment: ['Laparoscopic appendectomy', 'IV antibiotics', 'Pain management', 'Fluid resuscitation'],
    complications: ['Perforation', 'Peritonitis', 'Abscess formation', 'Sepsis']
  },
  {
    id: 'acute-cholecystitis',
    name: 'Acute Cholecystitis',
    description: 'Acute inflammation of the gallbladder, often due to gallstones',
    severity: 'high',
    symptoms: ['Right upper quadrant pain', 'Murphy\'s sign positive', 'Nausea and vomiting', 'Fever and chills', 'Jaundice (if complicated)'],
    vitals: {
      heartRate: 98,
      bloodPressure: '140/90',
      temperature: 38.8,
      respiratoryRate: 20,
      oxygenSat: 99,
      pain: 9
    },
    diagnostics: ['HIDA scan showing non-filling gallbladder', 'Ultrasound showing gallstones and wall thickening', 'Elevated bilirubin and alkaline phosphatase', 'CT showing gallbladder distension'],
    treatment: ['Laparoscopic cholecystectomy', 'IV antibiotics', 'Pain management', 'Anti-emetics'],
    complications: ['Gangrenous cholecystitis', 'Gallbladder perforation', 'Empyema', 'Sepsis']
  },
  {
    id: 'acute-pancreatitis',
    name: 'Acute Pancreatitis',
    description: 'Sudden inflammation of the pancreas causing severe abdominal pain',
    severity: 'high',
    symptoms: ['Severe epigastric pain radiating to back', 'Nausea and vomiting', 'Abdominal distension', 'Fever', 'Cullen\'s sign (in severe cases)'],
    vitals: {
      heartRate: 115,
      bloodPressure: '110/70',
      temperature: 37.9,
      respiratoryRate: 24,
      oxygenSat: 96,
      pain: 10
    },
    diagnostics: ['Elevated lipase and amylase', 'CT showing pancreatic inflammation', 'Elevated triglycerides', 'APACHE II score assessment'],
    treatment: ['Conservative management', 'IV fluid resuscitation', 'Pain control', 'Nutritional support', 'ERCP if biliary cause'],
    complications: ['Necrotizing pancreatitis', 'Pancreatic pseudocyst', 'ARDS', 'Multi-organ failure']
  },
  {
    id: 'strangulated-hernia',
    name: 'Strangulated Hernia',
    description: 'Hernia with compromised blood supply requiring immediate surgical intervention',
    severity: 'high',
    symptoms: ['Severe abdominal pain', 'Nausea and vomiting', 'Inability to reduce hernia', 'Abdominal distension', 'Signs of bowel obstruction'],
    vitals: {
      heartRate: 120,
      bloodPressure: '125/80',
      temperature: 38.5,
      respiratoryRate: 26,
      oxygenSat: 97,
      pain: 9
    },
    diagnostics: ['CT showing hernia with bowel wall thickening', 'X-ray showing bowel obstruction', 'Elevated lactate', 'Clinical examination showing irreducible hernia'],
    treatment: ['Emergency hernia repair', 'Bowel resection if necrotic', 'IV antibiotics', 'Fluid resuscitation'],
    complications: ['Bowel necrosis', 'Perforation', 'Peritonitis', 'Sepsis']
  },
  {
    id: 'perforated-peptic-ulcer',
    name: 'Perforated Peptic Ulcer',
    description: 'Full-thickness gastric or duodenal ulcer causing peritonitis',
    severity: 'high',
    symptoms: ['Sudden severe abdominal pain', 'Rigid abdomen', 'Nausea and vomiting', 'Signs of peritonitis', 'Shoulder tip pain'],
    vitals: {
      heartRate: 110,
      bloodPressure: '100/65',
      temperature: 37.8,
      respiratoryRate: 28,
      oxygenSat: 95,
      pain: 10
    },
    diagnostics: ['CT showing free air under diaphragm', 'X-ray showing pneumoperitoneum', 'Elevated white blood cell count', 'H. pylori testing'],
    treatment: ['Emergency laparotomy', 'Omental patch repair', 'Peritoneal lavage', 'H. pylori eradication', 'PPI therapy'],
    complications: ['Peritonitis', 'Sepsis', 'Bleeding', 'Gastric outlet obstruction']
  },
  {
    id: 'bleeding-peptic-ulcer',
    name: 'Bleeding Peptic Ulcer',
    description: 'Peptic ulcer with active bleeding requiring urgent intervention',
    severity: 'high',
    symptoms: ['Hematemesis', 'Melena', 'Abdominal pain', 'Weakness and dizziness', 'Signs of hypovolemic shock'],
    vitals: {
      heartRate: 125,
      bloodPressure: '85/55',
      temperature: 36.8,
      respiratoryRate: 22,
      oxygenSat: 94,
      pain: 7
    },
    diagnostics: ['Decreased hemoglobin and hematocrit', 'Upper endoscopy showing bleeding ulcer', 'Positive nasogastric aspirate', 'Coagulation studies'],
    treatment: ['Endoscopic intervention', 'IV fluid resuscitation', 'Blood transfusion', 'PPI infusion', 'Surgery if endoscopy fails'],
    complications: ['Rebleeding', 'Hypovolemic shock', 'Perforation', 'Gastric outlet obstruction']
  },
  {
    id: 'acute-intestinal-obstruction',
    name: 'Acute Intestinal Obstruction',
    description: 'Mechanical blockage of the intestinal tract requiring urgent decompression',
    severity: 'high',
    symptoms: ['Severe cramping abdominal pain', 'Nausea and vomiting', 'Abdominal distension', 'Inability to pass gas or stool', 'High-pitched bowel sounds'],
    vitals: {
      heartRate: 108,
      bloodPressure: '120/75',
      temperature: 37.5,
      respiratoryRate: 24,
      oxygenSat: 98,
      pain: 8
    },
    diagnostics: ['CT showing bowel dilation and transition point', 'X-ray showing air-fluid levels', 'Elevated lactate (if ischemic)', 'Electrolyte imbalances'],
    treatment: ['Nasogastric decompression', 'IV fluid resuscitation', 'Electrolyte correction', 'Surgical intervention', 'Adhesiolysis or bowel resection'],
    complications: ['Bowel perforation', 'Ischemia and necrosis', 'Sepsis', 'Electrolyte imbalances']
  }
]

const app = new Hono()

app.use('/api/*', cors())
app.use(renderer)

// API Routes
app.get('/api/conditions', (c) => {
  return c.json(medicalConditions)
})

app.get('/api/conditions/:id', (c) => {
  const id = c.req.param('id')
  const condition = medicalConditions.find(cond => cond.id === id)
  
  if (!condition) {
    return c.json({ error: 'Condition not found' }, 404)
  }
  
  return c.json(condition)
})

app.post('/api/simulation/start', async (c) => {
  const { conditionId, difficulty } = await c.req.json()
  const condition = medicalConditions.find(cond => cond.id === conditionId)
  
  if (!condition) {
    return c.json({ error: 'Condition not found' }, 404)
  }

  const simulationId = `sim_${Date.now()}_${Math.random().toString(36).substring(7)}`
  
  return c.json({
    simulationId,
    condition,
    startTime: new Date().toISOString(),
    difficulty: difficulty || 'medium',
    status: 'active'
  })
})

app.post('/api/simulation/:id/action', async (c) => {
  const simulationId = c.req.param('id')
  const { action, parameters } = await c.req.json()
  
  // Simulate medical intervention effects
  const effect = simulateIntervention(action, parameters)
  const vitals = generateUpdatedVitals(action, parameters)
  const score = calculateActionScore(action, parameters)
  
  const response = {
    simulationId,
    action,
    timestamp: new Date().toISOString(),
    effect,
    vitals,
    score,
    feedback: generateFeedback(action, score)
  }
  
  return c.json(response)
})

app.get('/api/simulation/:id/score', (c) => {
  const simulationId = c.req.param('id')
  
  // Calculate comprehensive score
  const finalScore = calculateFinalScore(simulationId)
  
  return c.json(finalScore)
})

app.post('/api/simulation/:id/complete', async (c) => {
  const simulationId = c.req.param('id')
  const { finalActions, timeElapsed } = await c.req.json()
  
  const completionData = {
    simulationId,
    completedAt: new Date().toISOString(),
    timeElapsed,
    finalScore: calculateFinalScore(simulationId),
    performance: generatePerformanceReport(finalActions, timeElapsed),
    recommendations: generateRecommendations(finalActions)
  }
  
  return c.json(completionData)
})

// Main Application Route
app.get('/', (c) => {
  return c.render(
    <div class="min-h-screen bg-gray-100">
      {/* Header */}
      <header class="bg-white shadow-lg border-b-4 border-medical-blue">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between items-center py-4">
            <div class="flex items-center">
              <i class="fas fa-user-md text-3xl text-medical-blue mr-3"></i>
              <h1 class="text-2xl font-bold text-gray-900">Emergency Surgical Simulation</h1>
            </div>
            <div class="flex items-center space-x-4">
              <button class="bg-medical-green text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors">
                <i class="fas fa-play mr-2"></i>Start Simulation
              </button>
              <button class="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors">
                <i class="fas fa-cog mr-2"></i>Settings
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Condition Selection Panel */}
          <div class="lg:col-span-1">
            <div class="bg-white rounded-lg shadow-md p-6">
              <h2 class="text-xl font-semibold text-gray-900 mb-4">
                <i class="fas fa-clipboard-list mr-2 text-medical-blue"></i>
                Patient Cases
              </h2>
              <div id="condition-list" class="space-y-3">
                {medicalConditions.map((condition) => (
                  <div 
                    class={`p-3 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md ${
                      condition.severity === 'high' 
                        ? 'border-medical-red bg-red-50 hover:bg-red-100' 
                        : 'border-gray-300 bg-gray-50 hover:bg-gray-100'
                    }`}
                    data-condition-id={condition.id}
                  >
                    <div class="flex items-center justify-between mb-2">
                      <h3 class="font-medium text-sm">{condition.name}</h3>
                      <span class={`px-2 py-1 rounded-full text-xs font-medium ${
                        condition.severity === 'high' 
                          ? 'bg-red-100 text-red-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {condition.severity.toUpperCase()}
                      </span>
                    </div>
                    <p class="text-xs text-gray-600">{condition.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Simulation Area */}
          <div class="lg:col-span-2">
            <div class="bg-white rounded-lg shadow-md p-6 mb-6">
              <div class="flex items-center justify-between mb-4">
                <h2 class="text-xl font-semibold text-gray-900">
                  <i class="fas fa-procedures mr-2 text-medical-blue"></i>
                  Patient Simulation
                </h2>
                <div class="flex items-center space-x-2">
                  <span class="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800" id="simulation-status">
                    Ready to Start
                  </span>
                </div>
              </div>
              
              {/* Patient View Area */}
              <div class="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg p-8 mb-6 min-h-96 flex items-center justify-center">
                <div id="patient-display" class="text-center">
                  <div class="w-32 h-32 mx-auto mb-4 bg-white rounded-full shadow-lg flex items-center justify-center">
                    <i class="fas fa-user-injured text-4xl text-gray-400"></i>
                  </div>
                  <h3 class="text-lg font-medium text-gray-700 mb-2">Select a Patient Case</h3>
                  <p class="text-gray-600">Choose a surgical emergency condition from the left panel to begin simulation</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div class="grid grid-cols-2 md:grid-cols-4 gap-3" id="intervention-buttons">
                <button class="bg-medical-red text-white p-3 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50" disabled>
                  <i class="fas fa-syringe mb-1"></i>
                  <div class="text-xs">IV Access</div>
                </button>
                <button class="bg-medical-blue text-white p-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50" disabled>
                  <i class="fas fa-lungs mb-1"></i>
                  <div class="text-xs">Oxygen</div>
                </button>
                <button class="bg-medical-green text-white p-3 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50" disabled>
                  <i class="fas fa-pills mb-1"></i>
                  <div class="text-xs">Medication</div>
                </button>
                <button class="bg-medical-orange text-white p-3 rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50" disabled>
                  <i class="fas fa-user-md mb-1"></i>
                  <div class="text-xs">Surgery</div>
                </button>
              </div>
            </div>
          </div>

          {/* Monitoring Panel */}
          <div class="lg:col-span-1">
            <div class="bg-monitor-bg text-white rounded-lg shadow-md p-6 mb-6">
              <h2 class="text-lg font-semibold mb-4">
                <i class="fas fa-heartbeat mr-2 text-red-400"></i>
                Vital Signs
              </h2>
              <div class="space-y-4" id="vitals-display">
                <div class="flex justify-between items-center">
                  <span class="text-sm">Heart Rate</span>
                  <span class="text-lg font-mono text-red-400" id="heart-rate">-- bpm</span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-sm">Blood Pressure</span>
                  <span class="text-lg font-mono text-blue-400" id="blood-pressure">--/--</span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-sm">Temperature</span>
                  <span class="text-lg font-mono text-yellow-400" id="temperature">--°C</span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-sm">Resp Rate</span>
                  <span class="text-lg font-mono text-green-400" id="resp-rate">-- /min</span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-sm">O2 Saturation</span>
                  <span class="text-lg font-mono text-cyan-400" id="oxygen-sat">--%</span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-sm">Pain Level</span>
                  <span class="text-lg font-mono text-orange-400" id="pain-level">--/10</span>
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div class="bg-white rounded-lg shadow-md p-6">
              <h2 class="text-lg font-semibold text-gray-900 mb-4">
                <i class="fas fa-clock mr-2 text-medical-blue"></i>
                Action Timeline
              </h2>
              <div id="action-timeline" class="space-y-2 max-h-64 overflow-y-auto">
                <div class="text-sm text-gray-500 italic">No actions recorded yet</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
})

// Simulation logic functions
function simulateIntervention(action: string, parameters: any) {
  const effects: Record<string, any> = {
    'iv_access': { message: 'IV line established', vitalsChange: { heartRate: -5 } },
    'oxygen': { message: 'Oxygen therapy initiated', vitalsChange: { oxygenSat: +3 } },
    'medication': { message: 'Medication administered', vitalsChange: { pain: -2, heartRate: -10 } },
    'surgery': { message: 'Surgical intervention performed', vitalsChange: { pain: -5, heartRate: -15 } }
  }
  
  return effects[action] || { message: 'Intervention performed', vitalsChange: {} }
}

function generateUpdatedVitals(action: string, parameters: any) {
  // Simulate realistic vital sign changes based on interventions
  const baseVitals = {
    heartRate: 100,
    bloodPressure: '120/80',
    temperature: 37.0,
    respiratoryRate: 18,
    oxygenSat: 98,
    pain: 5
  }
  
  const effect = simulateIntervention(action, parameters)
  const changes = effect.vitalsChange || {}
  
  return {
    heartRate: Math.max(60, Math.min(180, baseVitals.heartRate + (changes.heartRate || 0))),
    bloodPressure: baseVitals.bloodPressure,
    temperature: Math.max(35, Math.min(42, baseVitals.temperature + (changes.temperature || 0))),
    respiratoryRate: Math.max(12, Math.min(40, baseVitals.respiratoryRate + (changes.respiratoryRate || 0))),
    oxygenSat: Math.max(70, Math.min(100, baseVitals.oxygenSat + (changes.oxygenSat || 0))),
    pain: Math.max(0, Math.min(10, baseVitals.pain + (changes.pain || 0)))
  }
}

function calculateActionScore(action: string, parameters: any) {
  const baseScores: Record<string, number> = {
    'iv_access': 15,      // Essential first step
    'oxygen': 20,         // Critical for patient stability
    'medication': 25,     // Appropriate pain management
    'surgery': 40         // Definitive treatment
  }
  
  const timeBonus = parameters?.timely ? 10 : 0
  const appropriatenessBonus = parameters?.appropriate ? 15 : 0
  
  return {
    baseScore: baseScores[action] || 0,
    timeBonus,
    appropriatenessBonus,
    totalScore: (baseScores[action] || 0) + timeBonus + appropriatenessBonus,
    maxPossible: 50
  }
}

function generateFeedback(action: string, score: any) {
  const feedbackMap: Record<string, any> = {
    'iv_access': {
      excellent: "Excellent! IV access established quickly, ensuring medication and fluid administration pathway.",
      good: "Good work establishing IV access. This is essential for emergency care.",
      poor: "IV access should be established more promptly in emergency situations."
    },
    'oxygen': {
      excellent: "Perfect! Oxygen therapy initiated immediately to support patient's respiratory needs.",
      good: "Good decision to provide oxygen therapy for patient stability.",
      poor: "Consider oxygen therapy sooner to prevent hypoxemia in critical patients."
    },
    'medication': {
      excellent: "Excellent pain management approach! Appropriate analgesics improve patient comfort and cooperation.",
      good: "Good pain management decision. Patient comfort is important during treatment.",
      poor: "Consider appropriate pain management to improve patient experience."
    },
    'surgery': {
      excellent: "Outstanding! Surgical intervention is the definitive treatment for this emergency condition.",
      good: "Correct decision for surgical intervention. This addresses the root cause.",
      poor: "Surgical intervention may be needed sooner for better outcomes."
    }
  }
  
  const actionFeedback = feedbackMap[action]
  if (!actionFeedback) return { message: "Intervention performed", level: "neutral" }
  
  const scorePercentage = (score.totalScore / score.maxPossible) * 100
  
  if (scorePercentage >= 80) {
    return { message: actionFeedback.excellent, level: "excellent" }
  } else if (scorePercentage >= 60) {
    return { message: actionFeedback.good, level: "good" }
  } else {
    return { message: actionFeedback.poor, level: "poor" }
  }
}

function calculateFinalScore(simulationId: string) {
  // Simulate comprehensive scoring algorithm
  const performanceMetrics = {
    timeToTreatment: 85,      // How quickly definitive treatment started
    appropriateSequence: 90,   // Correct order of interventions
    patientSafety: 95,        // Avoiding harmful actions
    clinicalKnowledge: 80,     // Evidence-based decision making
    overallEfficiency: 87      // Resource utilization and workflow
  }
  
  const weightedScore = 
    (performanceMetrics.timeToTreatment * 0.25) +
    (performanceMetrics.appropriateSequence * 0.20) +
    (performanceMetrics.patientSafety * 0.25) +
    (performanceMetrics.clinicalKnowledge * 0.15) +
    (performanceMetrics.overallEfficiency * 0.15)
  
  return {
    finalScore: Math.round(weightedScore),
    breakdown: performanceMetrics,
    grade: getGrade(weightedScore),
    certification: weightedScore >= 85
  }
}

function generatePerformanceReport(actions: any[], timeElapsed: number) {
  const report = {
    totalActions: actions.length,
    timeToFirstAction: 45, // seconds
    timeToDefinitiveTreatment: timeElapsed,
    criticalMistakes: 0,
    bestPracticesFollowed: actions.length >= 3 ? 85 : 65,
    patientOutcome: timeElapsed < 300 ? "Excellent" : timeElapsed < 600 ? "Good" : "Needs improvement"
  }
  
  return report
}

function generateRecommendations(actions: any[]) {
  const recommendations = [
    "Consider establishing IV access as first priority in emergency situations",
    "Oxygen therapy should be initiated early to prevent hypoxemia",
    "Pain management improves patient cooperation during procedures",
    "Time to definitive treatment directly impacts patient outcomes"
  ]
  
  // Customize based on actions taken
  if (actions.length < 3) {
    recommendations.push("Take more comprehensive approach to patient assessment and treatment")
  }
  
  return recommendations.slice(0, 3) // Return top 3 recommendations
}

function getGrade(score: number): string {
  if (score >= 95) return "A+"
  if (score >= 90) return "A"
  if (score >= 85) return "A-"
  if (score >= 80) return "B+"
  if (score >= 75) return "B"
  if (score >= 70) return "B-"
  if (score >= 65) return "C+"
  if (score >= 60) return "C"
  return "F"
}

export default app
