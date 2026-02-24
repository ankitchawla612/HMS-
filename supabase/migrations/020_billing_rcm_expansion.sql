-- Migration: 020_billing_rcm_expansion.sql
-- Description: Adds invoice_items, payments, and expands invoices for RCM.

-- 1. Expand Invoices Table
ALTER TABLE public.invoices 
ADD COLUMN IF NOT EXISTS due_date DATE,
ADD COLUMN IF NOT EXISTS tax_amount NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS discount_amount NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS insurance_covered_amount NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_amount NUMERIC DEFAULT 0;

-- 2. Create Invoice Items Table
CREATE TABLE IF NOT EXISTS public.invoice_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hospital_id UUID NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
    invoice_id UUID NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
    service_id UUID, -- Optional link to a services catalog if we add one later
    service_name TEXT NOT NULL,
    category TEXT, -- Consultation, Medication, Lab, Imaging, etc.
    quantity NUMERIC DEFAULT 1,
    unit_price NUMERIC NOT NULL,
    amount NUMERIC NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create Payments Table
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hospital_id UUID NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
    invoice_id UUID NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
    amount NUMERIC NOT NULL,
    payment_method TEXT NOT NULL, -- Cash, Card, Insurance, Transfer
    transaction_reference TEXT,
    status TEXT DEFAULT 'Completed', -- Completed, Failed, Refunded
    paid_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Enable RLS
ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies for Invoice Items
CREATE POLICY "Users can view invoice items in their hospital"
ON public.invoice_items FOR SELECT
USING (hospital_id = public.get_auth_hospital_id());

CREATE POLICY "Billing staff can manage invoice items"
ON public.invoice_items FOR ALL
USING (
    hospital_id = public.get_auth_hospital_id() AND
    (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'BILLING')
);

-- 6. RLS Policies for Payments
CREATE POLICY "Users can view payments in their hospital"
ON public.payments FOR SELECT
USING (hospital_id = public.get_auth_hospital_id());

CREATE POLICY "Billing staff can manage payments"
ON public.payments FOR ALL
USING (
    hospital_id = public.get_auth_hospital_id() AND
    (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'BILLING')
);

-- 7. Triggers for updated_at (using existing handle_updated_at if it exists)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'handle_updated_at') THEN
        CREATE TRIGGER set_timestamp_invoice_items
        BEFORE UPDATE ON public.invoice_items
        FOR EACH ROW
        EXECUTE FUNCTION public.handle_updated_at();

        CREATE TRIGGER set_timestamp_payments
        BEFORE UPDATE ON public.payments
        FOR EACH ROW
        EXECUTE FUNCTION public.handle_updated_at();
    END IF;
END $$;

-- 8. Indexes
CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice_id ON public.invoice_items(invoice_id);
CREATE INDEX IF NOT EXISTS idx_payments_invoice_id ON public.payments(invoice_id);
CREATE INDEX IF NOT EXISTS idx_invoice_items_hospital_id ON public.invoice_items(hospital_id);
CREATE INDEX IF NOT EXISTS idx_payments_hospital_id ON public.payments(hospital_id);
