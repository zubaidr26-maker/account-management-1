-- ACCOUNTS MANAGEMENT SYSTEM - SUPABASE SCHEMA
-- TABLE DEFINITIONS, RLS POLICIES, AND AUDIT TRIGGERS

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Profiles Table (Linked to Auth.Users)
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'accountant', 'viewer')),
    department TEXT,
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Vendors / Service Providers Table
CREATE TABLE public.vendors (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('vendor', 'service_provider')),
    nic_number TEXT,
    ntn_number TEXT,
    bank_name TEXT,
    account_number TEXT,
    contact_person TEXT,
    phone TEXT,
    email TEXT,
    address TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Transactions Table
CREATE TABLE public.transactions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
    transaction_no TEXT UNIQUE NOT NULL,
    payment_mode TEXT NOT NULL CHECK (payment_mode IN ('cash', 'cheque', 'online', 'bank_transfer', 'draft')),
    amount NUMERIC(15, 2) NOT NULL DEFAULT 0,
    tax_amount NUMERIC(15, 2) NOT NULL DEFAULT 0,
    net_payment NUMERIC(15, 2) NOT NULL DEFAULT 0,
    vendor_id UUID REFERENCES public.vendors(id) ON DELETE RESTRICT NOT NULL,
    purpose TEXT NOT NULL,
    description TEXT,
    cheque_no TEXT,
    cheque_date DATE,
    bank_name TEXT,
    reference_no TEXT,
    withholding_tax_rate NUMERIC(5, 2) DEFAULT 0,
    income_tax NUMERIC(15, 2) DEFAULT 0, -- Store actual calculated amount
    sales_tax NUMERIC(15, 2) DEFAULT 0, -- Store actual calculated amount
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending', 'approved', 'rejected')),
    approved_by UUID REFERENCES public.profiles(id),
    approved_at TIMESTAMPTZ,
    remarks TEXT,
    document_url TEXT,
    created_by UUID REFERENCES public.profiles(id) DEFAULT auth.uid(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Tax Categories Table
CREATE TABLE public.tax_categories (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    rate_percentage NUMERIC(5, 2) NOT NULL,
    tax_type TEXT NOT NULL CHECK (tax_type IN ('withholding', 'income', 'sales', 'custom')),
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Audit Logs Table
CREATE TABLE public.audit_logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    table_name TEXT NOT NULL,
    record_id TEXT NOT NULL,
    action TEXT NOT NULL,
    old_data JSONB,
    new_data JSONB,
    performed_by UUID REFERENCES public.profiles(id),
    performed_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Organization Settings
CREATE TABLE public.organization_settings (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    logo_url TEXT,
    address TEXT,
    phone TEXT,
    email TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. ROW LEVEL SECURITY (RLS) POLICIES

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tax_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_settings ENABLE ROW LEVEL SECURITY;

-- 8.1 Profiles Policies
CREATE POLICY "Profiles are viewable by all authenticated users" ON public.profiles
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users can update their own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can manage all profiles" ON public.profiles
    TO authenticated
    USING ((SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

-- 8.2 Vendors Policies
CREATE POLICY "Vendors viewable by all staff" ON public.vendors
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Admins and Accountants can manage vendors" ON public.vendors
    TO authenticated
    USING ((SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('admin', 'accountant'));

-- 8.3 Transactions Policies
CREATE POLICY "Transactions viewable by all staff" ON public.transactions
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users can create transactions" ON public.transactions
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Creators can update draft transactions" ON public.transactions
    FOR UPDATE USING (
        (auth.uid() = created_by AND status IN ('draft', 'rejected'))
        OR
        ((SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin')
    );

-- 8.4 Audit logs (Read only for Admins)
CREATE POLICY "Admins can view audit logs" ON public.audit_logs
    FOR SELECT USING ((SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

-- 9. FUNCTIONS & TRIGGERS

-- Function to handle profile creation on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', COALESCE(new.raw_user_meta_data->>'role', 'viewer'));
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Generic audit logging function
CREATE OR REPLACE FUNCTION public.log_audit_action()
RETURNS TRIGGER AS $$
DECLARE
    curr_user UUID;
BEGIN
    curr_user := auth.uid();
    
    INSERT INTO public.audit_logs (
        table_name,
        record_id,
        action,
        old_data,
        new_data,
        performed_by
    ) VALUES (
        TG_TABLE_NAME,
        CASE WHEN TG_OP = 'DELETE' THEN OLD.id::TEXT ELSE NEW.id::TEXT END,
        TG_OP,
        CASE WHEN TG_OP = 'INSERT' THEN NULL ELSE to_jsonb(OLD) END,
        CASE WHEN TG_OP = 'DELETE' THEN NULL ELSE to_jsonb(NEW) END,
        curr_user
    );
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply Audit Trigger to Transactions
CREATE TRIGGER audit_transactions_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.transactions
FOR EACH ROW EXECUTE PROCEDURE public.log_audit_action();

-- 10. TRANSACTION NUMBER GENERATION

-- Sequence for TXN numbers
CREATE SEQUENCE IF NOT EXISTS txn_no_seq START 10001;

-- Function to auto-generate TXN number
CREATE OR REPLACE FUNCTION public.generate_txn_no()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.transaction_no IS NULL THEN
        NEW.transaction_no := 'TXN-' || TO_CHAR(CURRENT_DATE, 'YYYY') || '-' || NEXTVAL('txn_no_seq');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_txn_no
BEFORE INSERT ON public.transactions
FOR EACH ROW EXECUTE PROCEDURE public.generate_txn_no();

-- 11. INITIAL SEED COMMANDS (Instructions only)
-- INSERT INTO public.tax_categories (name, rate_percentage, tax_type) VALUES ('Income Tax Filer', 10.00, 'income');
-- INSERT INTO public.tax_categories (name, rate_percentage, tax_type) VALUES ('WHT on Services', 3.00, 'withholding');
