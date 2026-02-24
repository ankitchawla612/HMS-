import { NextResponse } from 'next/server'

// Simple mock AI triage engine
// In a real application, this would call out to OpenAI or a clinical rules engine
function analyzeTriageData(vitals: any, symptoms: string) {
    const alerts = []
    let priority = "Routine"
    let highestSeverity = 0

    const lowerSymptoms = symptoms.toLowerCase()

    // 1. Analyze Vitals
    if (vitals.spo2 && vitals.spo2 < 92) {
        alerts.push({ type: "Critical Hypoxia", severity: "Critical", message: `SpO2 is critically low at ${vitals.spo2}%. Immediate O2 needed.` })
        highestSeverity = Math.max(highestSeverity, 4)
    } else if (vitals.spo2 && vitals.spo2 < 95) {
        alerts.push({ type: "Mild Hypoxia", severity: "Medium", message: `SpO2 is slightly low at ${vitals.spo2}%. Monitor closely.` })
        highestSeverity = Math.max(highestSeverity, 2)
    }

    if (vitals.temp && vitals.temp > 39.5) {
        alerts.push({ type: "High Fever", severity: "High", message: `Temperature is critically high at ${vitals.temp}°C.` })
        highestSeverity = Math.max(highestSeverity, 3)
    } else if (vitals.temp && vitals.temp > 38.0) {
        alerts.push({ type: "Fever", severity: "Medium", message: `Patient is febrile (${vitals.temp}°C).` })
        highestSeverity = Math.max(highestSeverity, 2)
    }

    if (vitals.bp_systolic && vitals.bp_systolic > 180) {
        alerts.push({ type: "Hypertensive Crisis", severity: "Critical", message: `BP is dangerously high (${vitals.bp_systolic}/${vitals.bp_diastolic || '???'}). Risk of stroke/organ damage.` })
        highestSeverity = Math.max(highestSeverity, 4)
    }

    if (vitals.pulse && (vitals.pulse > 130 || vitals.pulse < 40)) {
        alerts.push({ type: "Abnormal Heart Rate", severity: "High", message: `Pulse is abnormal at ${vitals.pulse} bpm.` })
        highestSeverity = Math.max(highestSeverity, 3)
    }

    // 2. Analyze Symptoms (NLP Mock)
    const criticalKeywords = ['chest pain', 'shortness of breath', 'unconscious', 'stroke', 'bleeding heavily', 'suicide']
    const highKeywords = ['severe pain', 'fracture', 'head injury', 'dizziness']

    let symptomSeverity = 0;

    if (criticalKeywords.some(kw => lowerSymptoms.includes(kw))) {
        alerts.push({ type: "Critical Symptom Noted", severity: "Critical", message: `AI NLP detcted high-risk phrase in chief complaint.` })
        highestSeverity = Math.max(highestSeverity, 4)
    } else if (highKeywords.some(kw => lowerSymptoms.includes(kw))) {
        alerts.push({ type: "High Risk Symptom Noted", severity: "High", message: `AI NLP detcted concerning phrase in chief complaint.` })
        highestSeverity = Math.max(highestSeverity, 3)
    }

    // 3. Determine Final Priority
    if (highestSeverity === 4) {
        priority = "Emergency"
    } else if (highestSeverity === 3) {
        priority = "Urgent"
    }

    return { alerts, priority }
}

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { vitals, symptoms } = body

        if (!vitals && !symptoms) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
        }

        const evaluation = analyzeTriageData(vitals || {}, symptoms || "")

        return NextResponse.json({
            success: true,
            priority: evaluation.priority,
            suggested_alerts: evaluation.alerts,
            timestamp: new Date().toISOString()
        })

    } catch (error: any) {
        return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 })
    }
}
