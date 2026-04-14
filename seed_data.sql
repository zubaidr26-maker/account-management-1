-- =============================================
-- ACCUBOOKS: COMPLETE SEED DATA
-- Run this AFTER supabase_schema.sql
-- =============================================

-- 0. Fix RLS Infinite Recursion
CREATE OR REPLACE FUNCTION public.get_auth_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

DROP POLICY IF EXISTS "Admins can manage all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins and Accountants can manage vendors" ON public.vendors;
DROP POLICY IF EXISTS "Creators can update draft transactions" ON public.transactions;
DROP POLICY IF EXISTS "Admins can view audit logs" ON public.audit_logs;

CREATE POLICY "Admins can manage all profiles" ON public.profiles TO authenticated USING (public.get_auth_role() = 'admin');
CREATE POLICY "Admins and Accountants can manage vendors" ON public.vendors TO authenticated USING (public.get_auth_role() IN ('admin', 'accountant'));
CREATE POLICY "Admins can view audit logs" ON public.audit_logs FOR SELECT TO authenticated USING (public.get_auth_role() = 'admin');

-- Dev-mode open reads
DROP POLICY IF EXISTS "dev_read_transactions" ON public.transactions;
DROP POLICY IF EXISTS "dev_read_vendors" ON public.vendors;
DROP POLICY IF EXISTS "dev_read_profiles" ON public.profiles;
DROP POLICY IF EXISTS "dev_read_tax_categories" ON public.tax_categories;
DROP POLICY IF EXISTS "dev_read_org_settings" ON public.organization_settings;
DROP POLICY IF EXISTS "dev_read_audit_logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.transactions;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.vendors;
DROP POLICY IF EXISTS "Enable read for all" ON public.transactions;
DROP POLICY IF EXISTS "Enable read for all" ON public.vendors;
DROP POLICY IF EXISTS "Public read access for transactions" ON public.transactions;
DROP POLICY IF EXISTS "Public read access for vendors" ON public.vendors;
DROP POLICY IF EXISTS "Public read access for profiles" ON public.profiles;

CREATE POLICY "dev_read_transactions" ON public.transactions FOR SELECT USING (true);
CREATE POLICY "dev_read_vendors" ON public.vendors FOR SELECT USING (true);
CREATE POLICY "dev_read_profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "dev_read_tax_categories" ON public.tax_categories FOR SELECT USING (true);
CREATE POLICY "dev_read_org_settings" ON public.organization_settings FOR SELECT USING (true);
CREATE POLICY "dev_read_audit_logs" ON public.audit_logs FOR SELECT USING (true);

-- Dev-mode open inserts
DROP POLICY IF EXISTS "dev_insert_transactions" ON public.transactions;
DROP POLICY IF EXISTS "dev_insert_vendors" ON public.vendors;
CREATE POLICY "dev_insert_transactions" ON public.transactions FOR INSERT WITH CHECK (true);
CREATE POLICY "dev_insert_vendors" ON public.vendors FOR INSERT WITH CHECK (true);

-- 1. Tax Categories
INSERT INTO public.tax_categories (name, rate_percentage, tax_type, description) VALUES
('Income Tax (Filer - Company)', 10.00, 'income', 'Standard income tax rate applied to registered filers'),
('Income Tax (Non-Filer)', 20.00, 'income', 'Higher rate applied to non-filers as per FBR rules'),
('Withholding Tax (Services)', 3.00, 'withholding', 'WHT deducted on general service payments'),
('Withholding Tax (Supplies)', 4.50, 'withholding', 'WHT deducted on supply of goods'),
('Sales Tax (Federal - FBR)', 18.00, 'sales', 'Standard Federal Board of Revenue sales tax'),
('Sales Tax (Provincial - SRB)', 13.00, 'sales', 'Sindh Revenue Board services tax rate')
ON CONFLICT DO NOTHING;

-- 2. Vendors (10 realistic Pakistani businesses)
INSERT INTO public.vendors (name, type, nic_number, ntn_number, bank_name, account_number, contact_person, phone, email, address, is_active) VALUES
('TechSolutions Pakistan Ltd', 'vendor', '42101-1234567-1', 'NTN-7788990-1', 'Habib Bank Limited', 'PK36HABB0001234567890100', 'Ahmed Raza', '+92 321 2345678', 'ahmed@techsolutions.pk', 'Floor 5, I.T Tower, Shahrah-e-Faisal, Karachi', true),
('Office Depot & Furniture Co', 'vendor', '42201-9876543-2', 'NTN-1122334-5', 'Bank Alfalah', 'PK09ALFA0001987654321000', 'Sara Khan', '+92 300 1112233', 'sara@officedepot.pk', 'Plot 22, Sector F-7, Blue Area, Islamabad', true),
('Secure Systems Security', 'service_provider', NULL, 'NTN-5566778-9', 'Meezan Bank', 'PK21MEZN0001112233445500', 'Bilal Qureshi', '+92 333 4445566', 'bilal@securesystems.pk', 'Office 8, Askari Corporate Tower, Lahore', true),
('Creative Marketing Agency', 'service_provider', '42301-5556667-3', 'NTN-4433221-0', 'Standard Chartered', 'PK55SCBL0001555666777800', 'Ayesha Malik', '+92 312 7778899', 'ayesha@creativeagency.pk', 'Suite 210, Dolmen Mall, Clifton, Karachi', true),
('K-Electric Utility Corp', 'vendor', NULL, 'NTN-9900112-3', 'Habib Bank Limited', 'PK78HABB0009900112233400', NULL, '+92 21 99000111', 'billing@ke.com.pk', 'KE Head Office, Shahrah-e-Faisal, Karachi', true),
('Blue Sky Logistics Pvt Ltd', 'service_provider', '42000-1111111-1', 'NTN-8877665-4', 'Bank Al-Habib', 'PK44BAHL0008877665544300', 'Usman Sheikh', '+92 345 6789012', 'usman@blueskylogistics.pk', 'Warehouse 14, Port Qasim, Karachi', true),
('Global Travels International', 'vendor', NULL, 'NTN-5544332-1', 'United Bank Limited', 'PK66UNIL0005544332211000', 'Fatima Noor', '+92 311 2223344', 'fatima@globaltravels.pk', 'Shop 3, Centaurus Mall, Islamabad', true),
('Starlight Events Management', 'service_provider', '42101-0000000-0', 'NTN-1212121-2', 'Meezan Bank', 'PK33MEZN0001212121212100', 'Hassan Ali', '+92 322 5556677', 'hassan@starlightevents.pk', 'Hall 2, Expo Centre, Lahore', true),
('Fast Print Solutions', 'vendor', '42201-2222222-2', 'NTN-3434343-4', 'Standard Chartered', 'PK11SCBL0003434343434300', 'Zainab Iqbal', '+92 300 8889900', 'zainab@fastprint.pk', 'Press Market, Urdu Bazar, Lahore', true),
('CleanPro Janitorial Services', 'service_provider', NULL, 'NTN-5656565-6', 'Habib Bank Limited', 'PK99HABB0005656565656500', 'Imran Syed', '+92 334 1112233', 'imran@cleanpro.pk', 'Office 12, Gulshan-e-Iqbal, Karachi', false)
ON CONFLICT DO NOTHING;

-- 3. Organization Settings
INSERT INTO public.organization_settings (name, address, phone, email) VALUES
('AccuBooks Enterprise System', 'Suite 102, Finance Tower, I.I Chundrigar Road, Karachi 74000, Pakistan', '+92 21 34567890', 'finance@accubooks.com')
ON CONFLICT DO NOTHING;

-- 4. Transactions (20+ spanning 6 months)
DO $$
DECLARE
    v_tech UUID; v_office UUID; v_secure UUID; v_creative UUID;
    v_ke UUID; v_blue UUID; v_global UUID; v_star UUID; v_fast UUID; v_clean UUID;
BEGIN
    SELECT id INTO v_tech FROM public.vendors WHERE name LIKE 'TechSolutions%' LIMIT 1;
    SELECT id INTO v_office FROM public.vendors WHERE name LIKE 'Office Depot%' LIMIT 1;
    SELECT id INTO v_secure FROM public.vendors WHERE name LIKE 'Secure Systems%' LIMIT 1;
    SELECT id INTO v_creative FROM public.vendors WHERE name LIKE 'Creative Marketing%' LIMIT 1;
    SELECT id INTO v_ke FROM public.vendors WHERE name LIKE 'K-Electric%' LIMIT 1;
    SELECT id INTO v_blue FROM public.vendors WHERE name LIKE 'Blue Sky%' LIMIT 1;
    SELECT id INTO v_global FROM public.vendors WHERE name LIKE 'Global Travels%' LIMIT 1;
    SELECT id INTO v_star FROM public.vendors WHERE name LIKE 'Starlight%' LIMIT 1;
    SELECT id INTO v_fast FROM public.vendors WHERE name LIKE 'Fast Print%' LIMIT 1;
    SELECT id INTO v_clean FROM public.vendors WHERE name LIKE 'CleanPro%' LIMIT 1;

    -- January transactions
    INSERT INTO public.transactions (vendor_id, purpose, amount, tax_amount, net_payment, status, payment_mode, transaction_date, withholding_tax_rate, income_tax, sales_tax) VALUES
    (v_tech, 'Server Infrastructure Upgrade Q1', 450000, 58500, 391500, 'approved', 'online', '2026-01-08', 3.0, 45000, 13500),
    (v_ke, 'Electricity Bill - January 2026', 185000, 0, 185000, 'approved', 'online', '2026-01-15', 0, 0, 0),
    (v_office, 'Office Furniture - New Wing', 320000, 41600, 278400, 'approved', 'cheque', '2026-01-22', 4.5, 32000, 9600);

    -- February transactions
    INSERT INTO public.transactions (vendor_id, purpose, amount, tax_amount, net_payment, status, payment_mode, transaction_date, withholding_tax_rate, income_tax, sales_tax) VALUES
    (v_creative, 'Digital Marketing Campaign Q1', 275000, 35750, 239250, 'approved', 'bank_transfer', '2026-02-05', 3.0, 27500, 8250),
    (v_secure, 'CCTV System Maintenance', 95000, 12350, 82650, 'approved', 'cheque', '2026-02-12', 3.0, 9500, 2850),
    (v_fast, 'Annual Report Printing (500 copies)', 180000, 23400, 156600, 'approved', 'cash', '2026-02-18', 4.5, 18000, 5400),
    (v_ke, 'Electricity Bill - February 2026', 192000, 0, 192000, 'approved', 'online', '2026-02-20', 0, 0, 0);

    -- March transactions
    INSERT INTO public.transactions (vendor_id, purpose, amount, tax_amount, net_payment, status, payment_mode, transaction_date, withholding_tax_rate, income_tax, sales_tax) VALUES
    (v_blue, 'Warehouse Logistics - March Shipment', 340000, 44200, 295800, 'approved', 'bank_transfer', '2026-03-03', 3.0, 34000, 10200),
    (v_tech, 'Laptop Procurement (10 units)', 850000, 110500, 739500, 'approved', 'online', '2026-03-10', 4.5, 85000, 25500),
    (v_global, 'Corporate Travel - Conf Islamabad', 125000, 16250, 108750, 'approved', 'online', '2026-03-15', 3.0, 12500, 3750),
    (v_clean, 'Quarterly Janitorial Contract', 75000, 9750, 65250, 'approved', 'cash', '2026-03-25', 3.0, 7500, 2250);

    -- April transactions
    INSERT INTO public.transactions (vendor_id, purpose, amount, tax_amount, net_payment, status, payment_mode, transaction_date, withholding_tax_rate, income_tax, sales_tax) VALUES
    (v_star, 'Annual Gala Event Management', 520000, 67600, 452400, 'approved', 'bank_transfer', '2026-04-01', 3.0, 52000, 15600),
    (v_tech, 'Cloud Hosting - Annual Renewal', 380000, 49400, 330600, 'approved', 'online', '2026-04-05', 3.0, 38000, 11400),
    (v_office, 'Stationery & Supplies Q2', 45000, 5850, 39150, 'approved', 'cash', '2026-04-07', 4.5, 4500, 1350),
    (v_ke, 'Electricity Bill - March 2026', 178000, 0, 178000, 'approved', 'online', '2026-04-08', 0, 0, 0),
    (v_secure, 'Access Control System Installation', 290000, 37700, 252300, 'pending', 'cheque', '2026-04-09', 3.0, 29000, 8700),
    (v_creative, 'Social Media Management - April', 150000, 19500, 130500, 'pending', 'bank_transfer', '2026-04-09', 3.0, 15000, 4500),
    (v_blue, 'Emergency Cargo Shipping', 210000, 27300, 182700, 'pending', 'online', '2026-04-09', 3.0, 21000, 6300),
    (v_fast, 'Business Cards & Letterheads', 35000, 4550, 30450, 'draft', 'cash', '2026-04-09', 4.5, 3500, 1050),
    (v_global, 'Staff Travel - Lahore Office', 88000, 11440, 76560, 'rejected', 'online', '2026-04-08', 3.0, 8800, 2640);
END $$;
