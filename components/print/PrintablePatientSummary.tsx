
interface PrintablePatientSummaryProps {
    patient: any
    vitals: any[]
    medications: any[]
    conditions: any[] // derived from encounters or passed directly
    notes: any[]
    date: string
}

export function PrintablePatientSummary({ patient, vitals, medications, conditions, notes, date }: PrintablePatientSummaryProps) {
    const latestVitals = vitals && vitals.length > 0 ? vitals[0] : null

    return (
        <div className="hidden print:block fixed inset-0 bg-white z-[9999] p-12 overflow-y-auto">
            {/* Letterhead */}
            <div className="border-b-2 border-black pb-6 mb-8 flex justify-between items-start">
                <div>
                    <h1 className="text-2xl font-serif font-black text-black leading-none mb-2">KOGNITH CLINICAL OS</h1>
                    <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">Patient Summary Record</p>
                </div>
                <div className="text-right">
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-bold">Generated: {date}</p>
                </div>
            </div>

            {/* Patient Header */}
            <div className="bg-gray-50 p-6 rounded-xl border border-gray-100 mb-8 flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-black mb-1">{patient?.full_name}</h2>
                    <div className="flex gap-4 text-sm font-medium text-gray-600">
                        <span>DOB: {patient?.dob}</span>
                        <span>Gender: {patient?.gender}</span>
                        <span>Blood: {patient?.blood_group || "N/A"}</span>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Digital ID</p>
                    <p className="font-mono font-bold text-black">{patient?.id?.split('-')[0].toUpperCase()}</p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-12">
                {/* Left Column */}
                <div className="space-y-8">

                    {/* Latest Vitals */}
                    <section>
                        <h3 className="text-sm font-black text-black uppercase tracking-widest border-b border-black pb-2 mb-4">Latest Vitals</h3>
                        {latestVitals ? (
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-3 bg-gray-50 rounded border border-gray-100">
                                    <span className="text-[10px] uppercase font-bold text-gray-500 block">BP</span>
                                    <span className="text-lg font-bold text-black">{latestVitals.bp_systolic}/{latestVitals.bp_diastolic}</span>
                                </div>
                                <div className="p-3 bg-gray-50 rounded border border-gray-100">
                                    <span className="text-[10px] uppercase font-bold text-gray-500 block">Pulse</span>
                                    <span className="text-lg font-bold text-black">{latestVitals.pulse} bpm</span>
                                </div>
                                <div className="p-3 bg-gray-50 rounded border border-gray-100">
                                    <span className="text-[10px] uppercase font-bold text-gray-500 block">Temp</span>
                                    <span className="text-lg font-bold text-black">{latestVitals.temp}°F</span>
                                </div>
                                <div className="p-3 bg-gray-50 rounded border border-gray-100">
                                    <span className="text-[10px] uppercase font-bold text-gray-500 block">SpO2</span>
                                    <span className="text-lg font-bold text-black">{latestVitals.spo2}%</span>
                                </div>
                            </div>
                        ) : (
                            <p className="text-gray-400 italic text-sm">No recent vitals recorded.</p>
                        )}
                    </section>

                    {/* Active Medications */}
                    <section>
                        <h3 className="text-sm font-black text-black uppercase tracking-widest border-b border-black pb-2 mb-4">Active Medications</h3>
                        {medications && medications.length > 0 ? (
                            <ul className="space-y-3">
                                {medications.map((med, i) => (
                                    <li key={i} className="pb-3 border-b border-gray-100 last:border-0 pl-2 border-l-2 border-black">
                                        <p className="font-bold text-black text-sm">{med.drug_name} {med.strength}</p>
                                        <p className="text-xs text-gray-600">{med.frequency} • {med.route}</p>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-gray-400 italic text-sm">No active medications.</p>
                        )}
                    </section>

                </div>

                {/* Right Column */}
                <div className="space-y-8">

                    {/* Problem List (derived from Encounters for now) */}
                    <section>
                        <h3 className="text-sm font-black text-black uppercase tracking-widest border-b border-black pb-2 mb-4">Clinical Problems</h3>
                        {conditions && conditions.length > 0 ? (
                            <ul className="space-y-2">
                                {conditions.map((cond, i) => (
                                    <li key={i} className="flex justify-between items-baseline">
                                        <span className="font-bold text-black text-sm">{cond.diagnosis || "Undiagnosed Encounter"}</span>
                                        <span className="text-xs text-gray-500">{new Date(cond.encounter_date).toLocaleDateString()}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-gray-400 italic text-sm">No recorded problems.</p>
                        )}
                    </section>

                    {/* Recent Notes */}
                    <section>
                        <h3 className="text-sm font-black text-black uppercase tracking-widest border-b border-black pb-2 mb-4">Recent Notes</h3>
                        {notes && notes.length > 0 ? (
                            <div className="space-y-4">
                                {notes.slice(0, 3).map((note, i) => (
                                    <div key={i} className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                        <div className="flex justify-between mb-2">
                                            <span className="text-xs font-black text-black uppercase">{note.type}</span>
                                            <span className="text-[10px] text-gray-500">{new Date(note.created_at).toLocaleDateString()}</span>
                                        </div>
                                        <p className="text-xs text-gray-600 line-clamp-3 whitespace-pre-wrap font-mono">
                                            {note.content}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-400 italic text-sm">No clinical notes available.</p>
                        )}
                    </section>

                </div>
            </div>

            {/* Footer */}
            <div className="mt-12 pt-8 border-t border-black text-center">
                <p className="text-[10px] text-gray-400 uppercase tracking-widest">Confidential Medical Record • Kognith Hospital System</p>
            </div>
        </div>
    )
}
