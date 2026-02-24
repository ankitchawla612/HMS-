-- 016_rls_policies.sql
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_vitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinical_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE lab_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE imaging_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE nursing_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE triage_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE nurses ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Patients Policies
CREATE POLICY "admin_full_access_patients" ON patients
  FOR ALL USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('SUPER_ADMIN', 'HOSPITAL_ADMIN')
  );

CREATE POLICY "doctor_read_patients" ON patients
  FOR SELECT USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) = 'DOCTOR'
  );

CREATE POLICY "patient_self_access_patients" ON patients
  FOR SELECT USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) = 'PATIENT'
    AND id = auth.uid()
  );

-- Vitals Policies
CREATE POLICY "admin_full_access_vitals" ON patient_vitals FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('SUPER_ADMIN', 'HOSPITAL_ADMIN'));
CREATE POLICY "doctor_read_vitals" ON patient_vitals FOR SELECT USING ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('DOCTOR', 'NURSE'));
CREATE POLICY "nurse_write_vitals" ON patient_vitals FOR INSERT WITH CHECK ((SELECT role FROM profiles WHERE id = auth.uid()) = 'NURSE');
CREATE POLICY "patient_read_own_vitals" ON patient_vitals FOR SELECT USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'PATIENT' AND patient_id = auth.uid());

-- Clinical Notes Policies
CREATE POLICY "admin_full_access_notes" ON clinical_notes FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('SUPER_ADMIN', 'HOSPITAL_ADMIN'));
CREATE POLICY "doctor_write_notes" ON clinical_notes FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'DOCTOR');
CREATE POLICY "nurse_read_notes" ON clinical_notes FOR SELECT USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'NURSE');
CREATE POLICY "patient_read_own_notes" ON clinical_notes FOR SELECT USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'PATIENT' AND patient_id = auth.uid());

-- Lab Results Policies
CREATE POLICY "admin_full_access_labs" ON lab_results FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('SUPER_ADMIN', 'HOSPITAL_ADMIN'));
CREATE POLICY "doctor_nurse_read_labs" ON lab_results FOR SELECT USING ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('DOCTOR', 'NURSE'));
CREATE POLICY "lab_tech_write_labs" ON lab_results FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'LAB_TECH');
CREATE POLICY "patient_read_own_labs" ON lab_results FOR SELECT USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'PATIENT' AND patient_id = auth.uid());

-- Imaging Orders Policies
CREATE POLICY "admin_full_access_imaging" ON imaging_orders FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('SUPER_ADMIN', 'HOSPITAL_ADMIN'));
CREATE POLICY "doctor_write_imaging" ON imaging_orders FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'DOCTOR');
CREATE POLICY "radiologist_write_imaging" ON imaging_orders FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'RADIOLOGIST');
CREATE POLICY "patient_read_own_imaging" ON imaging_orders FOR SELECT USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'PATIENT' AND patient_id = auth.uid());

-- Nursing Tasks Policies
CREATE POLICY "admin_full_access_tasks" ON nursing_tasks FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('SUPER_ADMIN', 'HOSPITAL_ADMIN'));
CREATE POLICY "nurse_write_tasks" ON nursing_tasks FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'NURSE');
CREATE POLICY "doctor_read_tasks" ON nursing_tasks FOR SELECT USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'DOCTOR');

-- Invoices Policies
CREATE POLICY "admin_full_access_invoices" ON invoices FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('SUPER_ADMIN', 'HOSPITAL_ADMIN'));
CREATE POLICY "billing_write_invoices" ON invoices FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'BILLING');
CREATE POLICY "receptionist_read_invoices" ON invoices FOR SELECT USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'RECEPTIONIST');
CREATE POLICY "patient_read_own_invoices" ON invoices FOR SELECT USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'PATIENT' AND patient_id = auth.uid());

-- Inventory Policies
CREATE POLICY "admin_full_access_inventory" ON inventory FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('SUPER_ADMIN', 'HOSPITAL_ADMIN'));
CREATE POLICY "pharmacist_write_inventory" ON inventory FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'PHARMACIST');
CREATE POLICY "staff_read_inventory" ON inventory FOR SELECT USING ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('DOCTOR', 'NURSE', 'SUPPORT'));

-- Triage Policies
CREATE POLICY "admin_full_access_triage" ON triage_entries FOR ALL USING ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('SUPER_ADMIN', 'HOSPITAL_ADMIN'));
CREATE POLICY "nurse_doctor_read_triage" ON triage_entries FOR SELECT USING ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('DOCTOR', 'NURSE'));
CREATE POLICY "patient_read_own_triage" ON triage_entries FOR SELECT USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'PATIENT' AND patient_id = auth.uid());

-- Audit Logs Policies
CREATE POLICY "admin_read_audit" ON audit_logs FOR SELECT USING ((SELECT role FROM profiles WHERE id = auth.uid()) IN ('SUPER_ADMIN', 'HOSPITAL_ADMIN'));
CREATE POLICY "system_insert_audit" ON audit_logs FOR INSERT WITH CHECK (true); -- Allow all authenticated users to log actions (or restrict to server-side only if using service role)

-- Staff/Nurses Directory Policies (Read only for authenticated)
CREATE POLICY "authenticated_read_staff" ON staff FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "authenticated_read_nurses" ON nurses FOR SELECT USING (auth.role() = 'authenticated');
