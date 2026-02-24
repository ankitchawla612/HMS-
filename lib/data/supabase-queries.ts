
import { supabase } from '../supabase';
import { Database } from '../database.types';
import { logError } from '../logger';

// Type helpers
type Tables = Database['public']['Tables'];

// Generic fetcher
// We export specific functions for clarity and type safety

/**
 * Fetch all patients
 */
export async function getPatients(hospitalId?: string) {
    let query = supabase
        .from('patients')
        .select('*')
        .order('full_name', { ascending: true });

    if (hospitalId) {
        query = query.eq('hospital_id', hospitalId);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }
    return data;
}

/**
 * Fetch all doctors
 */
export async function getDoctors(hospitalId?: string) {
    let query = supabase
        .from('doctors')
        .select('*')
        .order('name', { ascending: true });

    if (hospitalId) {
        query = query.eq('hospital_id', hospitalId);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }
    return data;
}

/**
 * Fetch all nurses
 */
export async function getNurses(hospitalId?: string) {
    let query = supabase
        .from('nurses')
        .select('*')
        .order('name', { ascending: true });

    if (hospitalId) {
        query = query.eq('hospital_id', hospitalId);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }
    return data;
}

/**
 * Fetch all staff
 */
export async function getStaff(hospitalId?: string) {
    let query = supabase
        .from('staff')
        .select('*')
        .order('name', { ascending: true });

    if (hospitalId) {
        query = query.eq('hospital_id', hospitalId);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }
    return data;
}

/**
 * Fetch all appointments
 */
export async function getAppointments(hospitalId?: string) {
    let query = supabase
        .from('appointments')
        .select('*')
        .order('date', { ascending: false }) // Most recent first
        .order('time', { ascending: false });

    if (hospitalId) {
        query = query.eq('hospital_id', hospitalId);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }
    return data;
}

/**
 * Fetch patient vitals
 */
export async function getVitals(hospitalId?: string, patientId?: string) {
    let query = supabase
        .from('patient_vitals')
        .select('*')
        .order('recorded_at', { ascending: false });

    if (hospitalId) {
        query = query.eq('hospital_id', hospitalId);
    }
    if (patientId) {
        query = query.eq('patient_id', patientId);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }
    return data;
}

/**
 * Fetch lab results
 */
export async function getLabResults(hospitalId?: string) {
    let query = supabase
        .from('lab_results')
        .select('*')
        .order('created_at', { ascending: false });

    if (hospitalId) {
        query = query.eq('hospital_id', hospitalId);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }
    return data;
}

/**
 * Fetch imaging orders
 */
export async function getImagingOrders(hospitalId?: string) {
    let query = supabase
        .from('imaging_orders')
        .select('*')
        .order('ordered_date', { ascending: false });

    if (hospitalId) {
        query = query.eq('hospital_id', hospitalId);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }
    return data;
}

/**
 * Fetch nursing tasks
 */
export async function getNursingTasks(hospitalId?: string, patientId?: string, status?: string) {
    let query = supabase
        .from('nursing_tasks')
        .select('*')
        .order('due_at', { ascending: true }); // Soonest first

    if (hospitalId) {
        query = query.eq('hospital_id', hospitalId);
    }
    if (patientId) {
        query = query.eq('patient_id', patientId);
    }
    if (status) {
        query = query.eq('status', status);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }
    return data;
}

/**
 * Fetch invoices
 */
export async function getInvoices(hospitalId?: string) {
    let query = supabase
        .from('invoices')
        .select('*')
        .order('date', { ascending: false });

    if (hospitalId) {
        query = query.eq('hospital_id', hospitalId);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }
    return data;
}

/**
 * Fetch inventory
 */
export async function getInventory(hospitalId?: string) {
    let query = supabase
        .from('inventory')
        .select('*')
        .order('name', { ascending: true });

    if (hospitalId) {
        query = query.eq('hospital_id', hospitalId);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }
    return data;
}

/**
 * Fetch inventory transactions
 */
export async function getInventoryTransactions(hospitalId?: string, itemId?: string) {
    let query = supabase
        .from('inventory_transactions')
        .select(`
            *,
            item:inventory(name, generic_name)
        `)
        .order('created_at', { ascending: false });

    if (hospitalId) {
        query = query.eq('hospital_id', hospitalId);
    }
    if (itemId) {
        query = query.eq('item_id', itemId);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }
    return data;
}

/**
 * Fetch wards
 */
export async function getWards(hospitalId?: string) {
    let query = supabase
        .from('wards')
        .select('*')
        .order('name', { ascending: true });

    if (hospitalId) {
        query = query.eq('hospital_id', hospitalId);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }
    return data;
}

/**
 * Fetch beds
 */
export async function getBeds(hospitalId?: string, wardId?: string) {
    let query = supabase
        .from('beds')
        .select(`
            *,
            patient:patients(full_name)
        `)
        .order('bed_number', { ascending: true });

    if (hospitalId) {
        query = query.eq('hospital_id', hospitalId);
    }
    if (wardId) {
        query = query.eq('ward_id', wardId);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }
    return data;
}

/**
 * Fetch encounters
 */
export async function getEncounters(hospitalId?: string) {
    let query = supabase
        .from('encounters')
        .select('*')
        .order('created_at', { ascending: false });

    if (hospitalId) {
        query = query.eq('hospital_id', hospitalId);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }
    return data;
}

/**
 * Fetch triage entries
 */
export async function getTriageEntries(hospitalId?: string) {
    let query = supabase
        .from('triage_entries')
        .select('*')
        .order('created_at', { ascending: false });

    if (hospitalId) {
        query = query.eq('hospital_id', hospitalId);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }
    return data;
}

/**
 * Fetch shifts
 */
export async function getShifts(hospitalId?: string) {
    let query = supabase
        .from('shifts')
        .select('*')
        .order('date', { ascending: false }); // Or upcoming? Assuming history + future

    if (hospitalId) {
        query = query.eq('hospital_id', hospitalId);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }
    return data;
}

/**
 * Fetch staff shifts
 */
export async function getStaffShifts(hospitalId: string) {
    const { data, error } = await supabase
        .from('staff_shifts')
        .select(`
            *,
            staff:profiles(full_name)
        `)
        .eq('hospital_id', hospitalId)
        .order('start_time', { ascending: true });

    if (error) {
        logError('Error fetching staff shifts:', error);
        throw error;
    }
    return data;
}

/**
 * Create a new staff shift
 */
export async function createStaffShift(shift: any) {
    const { data, error } = await supabase
        .from('staff_shifts')
        .insert(shift)
        .select()
        .single();

    if (error) {
        logError('Error creating staff shift:', error);
        throw error;
    }
    return data;
}

/**
 * Fetch appointment waitlist
 */
export async function getWaitlist(hospitalId: string) {
    const { data, error } = await supabase
        .from('appointment_waitlist')
        .select(`
            *,
            patient:patients(full_name),
            doctor:doctors(name)
        `)
        .eq('hospital_id', hospitalId)
        .order('created_at', { ascending: true });

    if (error) {
        logError('Error fetching waitlist:', error);
        throw error;
    }
    return data;
}

/**
 * Add a patient to the waitlist
 */
export async function addToWaitlist(entry: any) {
    const { data, error } = await supabase
        .from('appointment_waitlist')
        .insert(entry)
        .select()
        .single();

    if (error) {
        logError('Error adding to waitlist:', error);
        throw error;
    }
    return data;
}

/**
 * Update waitlist entry status
 */
export async function updateWaitlistStatus(id: string, status: string) {
    const { data, error } = await supabase
        .from('appointment_waitlist')
        .update({ status } as any)
        .eq('id', id)
        .select()
        .single();

    if (error) {
        logError('Error updating waitlist status:', error);
        throw error;
    }
    return data;
}

/**
 * Fetch prescriptions
 */
export async function getPrescriptions(hospitalId?: string) {
    let query = supabase
        .from('prescriptions')
        .select('*')
        .order('created_at', { ascending: false });

    if (hospitalId) {
        query = query.eq('hospital_id', hospitalId);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }
    return data;
}

/**
 * Fetch clinical notes
 */
export async function getClinicalNotes(hospitalId?: string) {
    let query = supabase
        .from('clinical_notes')
        .select('*')
        .order('created_at', { ascending: false });

    if (hospitalId) {
        query = query.eq('hospital_id', hospitalId);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }
    return data;
}

/**
 * Fetch credentials
 */
export async function getCredentials(hospitalId?: string) {
    let query = supabase
        .from('credentials')
        .select('*')
        .order('expiry_date', { ascending: true });

    if (hospitalId) {
        query = query.eq('hospital_id', hospitalId);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }
    return data;
}

/**
 * Fetch departments
 */
export async function getDepartments(hospitalId?: string) {
    let query = supabase
        .from('departments')
        .select('*')
        .order('title', { ascending: true });

    if (hospitalId) {
        query = query.eq('hospital_id', hospitalId);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }
    return data;
}

/**
 * Fetch all audit logs for a hospital
 */
export async function getAuditLogs(hospitalId?: string) {
    let query = supabase
        .from('audit_logs')
        .select(`
            *,
            actor:profiles(full_name)
        `)
        .order('timestamp', { ascending: false });

    if (hospitalId) {
        query = query.eq('hospital_id', hospitalId);
    }

    const { data, error } = await query;

    if (error) {
        logError('Error fetching audit logs:', error);
        throw error;
    }
    return data;
}

/**
 * Update appointment status
 */
export async function updateAppointmentStatus(id: string, status: string) {
    const { data, error } = await supabase
        .from('appointments')
        // @ts-ignore
        .update({ status } as any)
        .eq('id', id)
        .select()
        .single();

    if (error) {
        // If we are in mock mode (using seed data IDs), update operations will fail with 404 or 400.
        // We log it but don't crash the UI flow if the user is just demoing.
        logError('Error updating appointment status:', error, { id, status });

        // For development/demo: if it's a "Not Found" error or "Invalid UUID" error, we might be using mock data.
        if ((error as any).code === 'PGRST116' || (error as any).status === 404 || (error as any).code === '22P02') {
            console.warn("Appointment update failed. This is expected if you are using mock data (ID mismatch or UUID strictly required).");
        }
        throw error;
    }
    return data;
}


export async function createPrescription(prescription: any) {
    const { data, error } = await supabase
        .from('prescriptions')
        .insert(prescription)
        .select()
        .single();

    if (error) {
        logError('Error creating prescription:', error);
        throw error;
    }
    return data;
}

export async function createLabOrder(labOrder: any) {
    const { data, error } = await supabase
        .from('lab_results')
        .insert(labOrder)
        .select()
        .single();

    if (error) {
        logError('Error creating lab order:', error);
        throw error;
    }
    return data;
}

export async function createImagingOrder(imagingOrder: any) {
    const { data, error } = await supabase
        .from('imaging_orders')
        .insert(imagingOrder)
        .select()
        .single();

    if (error) {
        logError('Error creating imaging order:', error);
        throw error;
    }
    return data;
}

export async function createDischargeSummary(summary: any) {
    // 1. Create the clinical note (Discharge Summary)
    const { data, error } = await supabase
        .from('clinical_notes')
        .insert({
            ...summary,
            type: 'Discharge Summary',
            created_at: new Date().toISOString()
        })
        .select()
        .single();

    if (error) {
        logError('Error creating discharge summary:', error);
        throw error;
    }
    return data;
}

export async function dischargePatient(patientId: string) {
    // 2. Update patient status to Discharged
    const { data, error } = await supabase
        .from('patients')
        // @ts-ignore
        .update({ status: 'Discharged', room_number: null, admission_date: null } as any)
        .eq('id', patientId)
        .select()
        .single();

    if (error) {
        logError('Error discharging patient:', error);
        throw error;
    }
    return data;
}

export async function registerPatient(patient: any) {
    const { data, error } = await supabase
        .from('patients')
        .insert({
            status: 'Active', // Default
            admission_date: new Date().toISOString(), // Default
            ...patient, // Override with passed values
        })
        .select()
        .single();

    if (error) {
        logError('Error registering patient:', error);
        throw error;
    }
    return data;
}

export async function createAppointment(appointment: any) {
    const { data: baseAppointment, error } = await supabase
        .from('appointments')
        .insert(appointment)
        .select()
        .single();

    if (error) {
        logError('Error creating appointment:', error);
        throw error;
    }

    // Handle recurring appointments
    if (appointment.is_recurring && appointment.recurrence_rule) {
        try {
            let rule: any = {};
            if (typeof appointment.recurrence_rule === 'string') {
                if (appointment.recurrence_rule.startsWith('{')) {
                    rule = JSON.parse(appointment.recurrence_rule);
                } else {
                    rule.freq = appointment.recurrence_rule; // simple string like 'Weekly'
                    rule.count = 4; // limit default
                }
            } else {
                rule = appointment.recurrence_rule;
            }

            const freq = rule.freq || 'Weekly';
            const count = rule.count || 10; // Max default iterations
            const endDateStr = rule.endDate;
            const endDate = endDateStr ? new Date(endDateStr) : null;

            const recurringInstances = [];
            const currentStr = baseAppointment.date;

            if (currentStr) {
                let currentDate = new Date(currentStr);

                // Remove id and created_at to allow DB to generate them
                const { id, created_at, ...baseData } = appointment;

                for (let i = 1; i < count; i++) {
                    if (freq === 'Daily') {
                        currentDate.setDate(currentDate.getDate() + 1);
                    } else if (freq === 'Weekly') {
                        currentDate.setDate(currentDate.getDate() + 7);
                    } else if (freq === 'Monthly') {
                        currentDate.setMonth(currentDate.getMonth() + 1);
                    } else {
                        break;
                    }

                    if (endDate && currentDate > endDate) {
                        break;
                    }

                    const nextDateStr = currentDate.toISOString().split('T')[0];

                    recurringInstances.push({
                        ...baseData,
                        date: nextDateStr,
                        is_recurring: false, // Child instances reflect individual bookings
                        parent_appointment_id: baseAppointment.id,
                        recurrence_rule: null
                    });
                }

                if (recurringInstances.length > 0) {
                    const { error: instancesError } = await supabase
                        .from('appointments')
                        .insert(recurringInstances);

                    if (instancesError) {
                        console.error("Failed to insert recurring instances", instancesError);
                    }
                }
            }
        } catch (e) {
            console.error("Error generating recurring appointments:", e);
        }
    }

    return baseAppointment;
}

export async function searchPatients(query: string) {
    const { data, error } = await supabase
        .from('patients')
        .select('id, full_name, age, gender, phone')
        .ilike('full_name', `%${query}%`)
        .limit(5);

    if (error) {
        logError('Error searching patients:', error);
        throw error;
    }
    return data;
}

export async function verifyInsurance(patientId: string) {
    // In a real app, this would call an external API.
    // For now, return simulated success.
    return { verified: true, verification_id: Math.random().toString(36).substr(2, 9) };
}

export async function createClinicalNote(note: any) {
    const { data, error } = await supabase
        .from('clinical_notes')
        .insert({
            ...note,
            created_at: new Date().toISOString()
        })
        .select()
        .single();

    if (error) {
        logError('Error creating clinical note:', error);
        throw error;
    }
    return data;
}

export async function recordVitals(vitals: any) {
    const { data, error } = await supabase
        .from('patient_vitals')
        .insert({
            ...vitals,
            recorded_at: new Date().toISOString()
        })
        .select()
        .single();

    if (error) {
        logError('Error recording vitals:', error);
        throw error;
    }
    return data;
}

export async function checkInPatient(appointmentId: string, checkInDetails: any) {
    const { data: appointment, error: appError } = await supabase
        .from('appointments')
        // @ts-ignore
        .update({ status: 'in-progress' } as any)
        .eq('id', appointmentId)
        .select()
        .single()

    if (appError) {
        logError('Error checking in patient:', appError)
        throw appError
    }

    return appointment
}

export async function getWaitingQueue() {
    const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .eq('status', 'in-progress')
        .order('time', { ascending: true })

    if (error) {
        logError('Error fetching waiting queue:', error)
        throw error
    }
    return data
}

export async function assignBed(patientId: string, bedId: string, hospitalId: string) {
    // 1. Update bed status to Occupied and assign patient
    const { data: bed, error: bedError } = await supabase
        .from('beds')
        // @ts-ignore
        .update({
            status: 'Occupied',
            patient_id: patientId
        } as any)
        .eq('id', bedId)
        .select('*, ward:wards(name)')
        .single()

    if (bedError) {
        logError('Error assigning bed:', bedError)
        throw bedError
    }

    // 2. Update patient location and status
    const { data: patient, error: patError } = await supabase
        .from('patients')
        // @ts-ignore
        .update({
            status: 'Admitted',
            department: bed.ward.name,
            room_number: bed.bed_number
        } as any)
        .eq('id', patientId)
        .select()
        .single()

    if (patError) {
        logError('Error updating patient info:', patError)
        // Non-blocking but should be noted
    }

    // 3. Create admission encounter
    const { error: encError } = await supabase
        .from('encounters')
        // @ts-ignore
        .insert({
            hospital_id: hospitalId,
            patient_id: patientId,
            type: 'Admission',
            chief_complaint: `Admitted to ${bed.ward.name}, Bed ${bed.bed_number}`,
            status: 'Admitted',
            created_at: new Date().toISOString()
        })

    if (encError) {
        logError('Error creating admission encounter:', encError)
    }

    return bed
}

export async function getAvailableBeds(hospitalId: string, wardId?: string) {
    let query = supabase
        .from('beds')
        .select('*, ward:wards(id, name, type)')
        .eq('hospital_id', hospitalId)
        .eq('status', 'Available');

    if (wardId) {
        query = query.eq('ward_id', wardId);
    }

    const { data, error } = await query;

    if (error) {
        logError('Error fetching available beds:', error);
        throw error;
    }
    return data;
}

export async function createInventoryTransaction(transaction: any) {
    // 1. Insert transaction
    const { data: tx, error: txError } = await supabase
        .from('inventory_transactions')
        .insert(transaction)
        .select()
        .single();

    if (txError) {
        logError('Error creating inventory transaction:', txError);
        throw txError;
    }

    // 2. Adjust stock level in inventory
    const adjustment = transaction.type === 'Stock In' || transaction.type === 'Adjustment' ? transaction.quantity : -transaction.quantity;

    // Fetch current stock
    const { data: item, error: fetchError } = await supabase
        .from('inventory')
        .select('stock_level')
        .eq('id', transaction.item_id)
        .single();

    if (fetchError) throw fetchError;

    const { error: updateError } = await supabase
        .from('inventory')
        // @ts-ignore
        .update({ stock_level: (item.stock_level || 0) + adjustment } as any)
        .eq('id', transaction.item_id);

    if (updateError) {
        logError('Error updating inventory stock:', updateError);
    }

    return tx;
}

export async function updateNursingTaskStatus(taskId: string, status: string, notes?: string) {
    const { data, error } = await supabase
        .from('nursing_tasks')
        // @ts-ignore
        .update({ status, description: notes } as any)
        .eq('id', taskId)
        .select()
        .single();

    if (error) {
        logError('Error updating nursing task:', error);
        throw error;
    }
    return data;
}

/**
 * Record a payment and update invoice status
 */
export async function recordPayment(payment: any) {
    // 1. Insert payment
    const { data: paymentData, error: payError } = await supabase
        .from('payments')
        .insert(payment)
        .select()
        .single();

    if (payError) {
        logError('Error recording payment:', payError);
        throw payError;
    }

    // 2. Fetch current invoice to calculate new paid amount
    const { data: invoice, error: invFetchError } = await supabase
        .from('invoices')
        .select('paid, total_amount')
        .eq('id', payment.invoice_id)
        .single();

    if (invFetchError) {
        logError('Error fetching invoice for payment update:', invFetchError);
        return paymentData; // Still return payment data, but log error
    }

    const newPaidAmount = (invoice.paid || 0) + payment.amount;
    const isFullyPaid = newPaidAmount >= (invoice.total_amount || 0);

    // 3. Update invoice
    const { error: invUpdateError } = await supabase
        .from('invoices')
        .update({
            paid: newPaidAmount,
            status: isFullyPaid ? 'Paid' : 'Partial'
        } as any)
        .eq('id', payment.invoice_id);

    if (invUpdateError) {
        logError('Error updating invoice after payment:', invUpdateError);
    }

    return paymentData;
}

/**
 * Fetch invoice items
 */
export async function getInvoiceItems(invoiceId: string) {
    const { data, error } = await supabase
        .from('invoice_items')
        .select('*')
        .eq('invoice_id', invoiceId);

    if (error) {
        logError('Error fetching invoice items:', error);
        throw error;
    }
    return data;
}
