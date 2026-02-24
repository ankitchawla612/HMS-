import EncounterForm from "@/components/clinical/EncounterForm"

export default async function EncounterPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Clinical Encounter</h1>
                    <p className="text-gray-500 dark:text-gray-400">Patient ID: {id}</p>
                </div>
            </div>

            <EncounterForm appointmentId={id} />
        </div>
    )
}
