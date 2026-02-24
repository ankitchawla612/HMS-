

interface PrintableRxProps {
    patient: {
        name: string
        id: string
        age?: number
        gender?: string
    } | null
    doctor: {
        name: string
        specialty: string
        license: string
    } | null
    medications: any[]
    date: string
}

export function PrintableRx({ patient, doctor, medications, date }: PrintableRxProps) {
    return (
        <div className="hidden print:block fixed inset-0 bg-white z-[9999] p-12">
            {/* Letterhead */}
            <div className="border-b-2 border-black pb-6 mb-8 flex justify-between items-start">
                <div>
                    <h1 className="text-2xl font-serif font-black text-black leading-none mb-2">KOGNITH CLINICAL OS</h1>
                    <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">248 Healthcare Blvd, San Francisco, CA 94107</p>
                </div>
                <div className="text-right">
                    <p className="text-sm font-black text-black">+1 800 244 901</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-bold">info@kognith.hospital</p>
                </div>
            </div>

            {/* Patient Details */}
            <div className="grid grid-cols-2 gap-8 mb-8 border-b border-gray-100 pb-8">
                <div className="space-y-1">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Patient Name</p>
                    <p className="text-lg font-bold text-black">{patient?.name}</p>
                </div>
                <div className="space-y-1 text-right">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Date</p>
                    <p className="text-lg font-bold text-black">{date}</p>
                </div>
                <div className="space-y-1">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">ID & Demographics</p>
                    <p className="text-sm font-medium text-black">
                        ID: {patient?.id?.substr(0, 8).toUpperCase()} • {patient?.gender} • {patient?.age} Years
                    </p>
                </div>
                <div className="space-y-1 text-right">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Prescribed By</p>
                    <p className="text-sm font-medium text-black">Dr. {doctor?.name}</p>
                </div>
            </div>

            {/* Rx Content */}
            <div className="mb-12">
                <div className="text-6xl font-serif font-black text-black mb-8 opacity-10">Rx</div>

                <div className="space-y-8">
                    {medications.map((med, i) => (
                        <div key={i} className="space-y-2">
                            <div className="flex items-baseline justify-between border-b border-gray-100 pb-2">
                                <h3 className="text-xl font-bold text-black">
                                    {i + 1}. {med.name} <span className="text-lg font-normal text-gray-600 ml-2">{med.strength}</span>
                                </h3>
                                <div className="text-sm font-bold text-black bg-gray-100 px-3 py-1 rounded-full">{med.frequency}</div>
                            </div>
                            <div className="flex gap-6 text-sm font-medium text-gray-600 pl-4">
                                <span>Duration: {med.duration}</span>
                                <span>Route: {med.route}</span>
                                <span>Instructions: {med.instructions}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Footer / Signature */}
            <div className="fixed bottom-12 left-12 right-12 pt-8 border-t border-black flex justify-between items-end">
                <div className="italic text-xs text-gray-400 max-w-sm">
                    This is a computer-generated prescription. Valid without signature if transmitted electronically via secure Kognith Health Network.
                </div>
                <div className="text-right space-y-2">
                    <div className="h-16 w-48 border-b border-black/20 mb-2"></div>
                    <p className="text-sm font-bold text-black">Dr. {doctor?.name}</p>
                    <p className="text-xs text-gray-500 uppercase tracking-widest">{doctor?.specialty}</p>
                    <p className="text-[10px] text-gray-400 uppercase">License: {doctor?.license}</p>
                </div>
            </div>
        </div>
    )
}
