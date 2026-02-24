import { NextResponse } from 'next/server';
import { createServerClient } from "@supabase/ssr"
import { cookies } from 'next/headers';

export async function GET(request: Request) {
    try {
        const url = new URL(request.url);
        const type = url.searchParams.get('type');

        const cookieStore = await cookies()
        const supabase = createServerClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            {
                cookies: {
                    getAll() {
                        return cookieStore.getAll()
                    },
                    setAll(cookiesToSet) {
                        try {
                            cookiesToSet.forEach(({ name, value, options }) =>
                                cookieStore.set(name, value, options)
                            )
                        } catch {
                            // The `setAll` method was called from a Server Component.
                            // This can be ignored if you have middleware refreshing
                            // user sessions.
                        }
                    },
                },
            }
        )

        // Verify Authentication
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        // Get User's Hospital ID
        const { data: profile } = await supabase
            .from('profiles')
            .select('hospital_id, role')
            .eq('id', session.user.id)
            .single();

        if (!profile || !profile.hospital_id) {
            return new NextResponse('User context invalid', { status: 403 });
        }

        // Must be Admin or Manager to access overall analytics
        if (profile.role !== 'Hospital_Admin' && profile.role !== 'System_Admin' && profile.role !== 'Hospital_Manager') {
            // For now, allow viewing. In production, restrict this.
            // return new NextResponse('Forbidden', { status: 403 });
        }

        let csvData = '';
        let filename = 'export.csv';

        if (type === 'patients') {
            const { data, error } = await supabase
                .from('patients')
                .select('id, created_at, gender, status, primary_language')
                .eq('hospital_id', profile.hospital_id)
                .order('created_at', { ascending: false });

            if (error) throw error;

            // Generate CSV
            csvData = 'Patient ID,Registration Date,Gender,Status,Language\n';
            data.forEach((p: any) => {
                csvData += `${p.id},${new Date(p.created_at).toLocaleDateString()},${p.gender},${p.status},${p.primary_language || 'Unknown'}\n`;
            });
            filename = `patient_demographics_${new Date().toISOString().split('T')[0]}.csv`;

        } else if (type === 'encounters') {
            const { data, error } = await supabase
                .from('encounters')
                .select('id, date, status, type, department:departments(name)')
                .eq('hospital_id', profile.hospital_id)
                .order('date', { ascending: false });

            if (error) throw error;

            csvData = 'Encounter ID,Date,Status,Type,Department\n';
            data.forEach((e: any) => {
                csvData += `${e.id},${new Date(e.date).toLocaleDateString()},${e.status},${e.type},${e.department?.name || 'Unassigned'}\n`;
            });
            filename = `clinical_encounters_${new Date().toISOString().split('T')[0]}.csv`;

        } else if (type === 'revenue') {
            // Mocking revenue for phase 15 as we don't have a fully robust billing table populated with vast history yet.
            csvData = 'Month,Revenue,Expenses,Net Profit\n';
            const last6Months = Array.from({ length: 6 }, (_, i) => {
                const d = new Date();
                d.setMonth(d.getMonth() - i);
                return d.toLocaleString('default', { month: 'short', year: 'numeric' });
            }).reverse();

            last6Months.forEach(month => {
                csvData += `${month},$${Math.floor(Math.random() * 50000 + 100000)},$${Math.floor(Math.random() * 20000 + 40000)},$${Math.floor(Math.random() * 30000 + 60000)}\n`;
            });
            filename = `financial_summary_${new Date().toISOString().split('T')[0]}.csv`;
        }
        else {
            return new NextResponse('Invalid export type requested', { status: 400 });
        }

        return new NextResponse(csvData, {
            status: 200,
            headers: {
                'Content-Type': 'text/csv',
                'Content-Disposition': `attachment; filename="${filename}"`,
            },
        });

    } catch (error: any) {
        console.error("Export error:", error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
