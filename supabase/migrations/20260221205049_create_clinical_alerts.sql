-- Create clinical_alerts table
CREATE TABLE public.clinical_alerts (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    hospital_id uuid NOT NULL,
    patient_id uuid NOT NULL,
    encounter_id uuid,
    alert_type text NOT NULL,
    severity text NOT NULL,
    message text NOT NULL,
    status text NOT NULL DEFAULT 'Active',
    created_at timestamp with time zone NULL DEFAULT now()
);

ALTER TABLE ONLY public.clinical_alerts
    ADD CONSTRAINT clinical_alerts_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.clinical_alerts
    ADD CONSTRAINT clinical_alerts_hospital_id_fkey FOREIGN KEY (hospital_id) REFERENCES public.hospitals(id);

ALTER TABLE ONLY public.clinical_alerts
    ADD CONSTRAINT clinical_alerts_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id);

ALTER TABLE ONLY public.clinical_alerts
    ADD CONSTRAINT clinical_alerts_encounter_id_fkey FOREIGN KEY (encounter_id) REFERENCES public.encounters(id);

-- Enable RLS
ALTER TABLE public.clinical_alerts ENABLE ROW LEVEL SECURITY;

-- Create RLS Policies for clinical_alerts

CREATE POLICY "Users can view clinical_alerts for their hospital" 
ON public.clinical_alerts 
FOR SELECT 
USING ((hospital_id = public.get_auth_hospital_id()));

CREATE POLICY "Users can insert clinical_alerts for their hospital" 
ON public.clinical_alerts 
FOR INSERT 
WITH CHECK ((hospital_id = public.get_auth_hospital_id()));

CREATE POLICY "Users can update clinical_alerts for their hospital" 
ON public.clinical_alerts 
FOR UPDATE 
USING ((hospital_id = public.get_auth_hospital_id()));
