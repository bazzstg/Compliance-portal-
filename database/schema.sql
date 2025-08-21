-- SEZA Compliance Portal Database Schema
-- Run this in your Supabase SQL Editor

-- Note: Row Level Security is automatically enabled in Supabase
-- The JWT secret is managed by Supabase automatically

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
DROP POLICY IF EXISTS "Users can view own submissions" ON public.compliance_submissions;
DROP POLICY IF EXISTS "Users can insert own submissions" ON public.compliance_submissions;
DROP POLICY IF EXISTS "Users can update own submissions" ON public.compliance_submissions;
DROP POLICY IF EXISTS "Admins can view all submissions" ON public.compliance_submissions;
DROP POLICY IF EXISTS "Users can manage own submission data" ON public.general_information;
DROP POLICY IF EXISTS "Admins can view all general information" ON public.general_information;
DROP POLICY IF EXISTS "Users can manage own quarterly reports" ON public.quarterly_reporting;
DROP POLICY IF EXISTS "Admins can view all quarterly reports" ON public.quarterly_reporting;
DROP POLICY IF EXISTS "Users can manage own operational compliance" ON public.operational_compliance;
DROP POLICY IF EXISTS "Users can manage own infrastructure development" ON public.infrastructure_development;
DROP POLICY IF EXISTS "Users can manage own ESG compliance" ON public.esg_compliance;
DROP POLICY IF EXISTS "Users can manage own quarterly comments" ON public.quarterly_comments;
DROP POLICY IF EXISTS "Users can manage own submission details" ON public.submission_details;
DROP POLICY IF EXISTS "Users can manage own employment totals" ON public.employment_totals;
DROP POLICY IF EXISTS "Users can manage own business activities" ON public.business_activities;
DROP POLICY IF EXISTS "Admins can view all business activities" ON public.business_activities;
DROP POLICY IF EXISTS "Users can manage own investment values" ON public.investment_values;
DROP POLICY IF EXISTS "Users can manage own employment data" ON public.employment_opportunities;
DROP POLICY IF EXISTS "Users can manage own export sales" ON public.export_sales;
DROP POLICY IF EXISTS "Users can manage own domestic sales" ON public.domestic_sales;
DROP POLICY IF EXISTS "Users can manage own import purchases" ON public.import_purchases;
DROP POLICY IF EXISTS "Users can manage own local purchases" ON public.local_purchases;
DROP POLICY IF EXISTS "Users can manage own utilities data" ON public.utilities_consumption;
DROP POLICY IF EXISTS "Users can manage own quarterly totals" ON public.quarterly_totals;
DROP POLICY IF EXISTS "Users can manage own SEZ developer info" ON public.sez_developer_info;
DROP POLICY IF EXISTS "Users can manage own annual reporting" ON public.annual_reporting;
DROP POLICY IF EXISTS "Users can manage own supplementary reporting" ON public.supplementary_reporting;
DROP POLICY IF EXISTS "Users can view own documents" ON public.documents;
DROP POLICY IF EXISTS "Users can insert own documents" ON public.documents;
DROP POLICY IF EXISTS "Users can update own documents" ON public.documents;
DROP POLICY IF EXISTS "Users can delete own documents" ON public.documents;
DROP POLICY IF EXISTS "Admins can view all documents" ON public.documents;
DROP POLICY IF EXISTS "Admins can view all audit logs" ON public.audit_logs;

-- Create users table
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY, -- This will be the Supabase Auth user ID
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    company_name VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create compliance_submissions table (main submission record)
CREATE TABLE IF NOT EXISTS public.compliance_submissions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    
    -- Metadata
    period VARCHAR(20) NOT NULL, -- Q1 2024, Q2 2024, etc.
    financial_year VARCHAR(10) NOT NULL,
    quarter VARCHAR(2) NOT NULL CHECK (quarter IN ('Q1', 'Q2', 'Q3', 'Q4')),
    submission_type VARCHAR(50) DEFAULT 'quarterly',
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'pending', 'approved', 'rejected')),
    priority VARCHAR(10) DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high')),
    
    -- Review information
    reviewed_by UUID REFERENCES public.users(id),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    review_comments TEXT,
    
    -- Timestamps
    submitted_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create general_information table (Part 1 of form)
CREATE TABLE IF NOT EXISTS public.general_information (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES public.compliance_submissions(id) ON DELETE CASCADE,
    
    -- License Details
    licensee_name VARCHAR(255),
    license_no VARCHAR(100),
    date_licensed DATE,
    other_licenses TEXT,
    domiciled_zone VARCHAR(255),
    
    -- Financial Quarter
    quarter_q1 BOOLEAN DEFAULT FALSE,
    quarter_q2 BOOLEAN DEFAULT FALSE,
    quarter_q3 BOOLEAN DEFAULT FALSE,
    quarter_q4 BOOLEAN DEFAULT FALSE,
    
    -- Physical Address (Updated to match form)
    lr_no VARCHAR(100), -- LR No.
    zone VARCHAR(255),
    street_road VARCHAR(255),
    plot_number VARCHAR(100),
    floor_no VARCHAR(50), -- Floor No.
    room_no VARCHAR(50), -- Room No.
    building_name VARCHAR(255),
    post_office_town VARCHAR(255), -- Post Office Town
    postal_code VARCHAR(20),
    country VARCHAR(100),
    
    -- Contact Information (Updated to match form)
    tel_no VARCHAR(50), -- Tel No.
    mobile VARCHAR(50), -- Mobile No.
    fax VARCHAR(50),
    email_address VARCHAR(255), -- Email Address
    web_address VARCHAR(255), -- Web Address
    
    -- CEO Information (Added from form)
    ceo_name VARCHAR(255),
    ceo_title VARCHAR(255),
    
    -- Contact Person Details (Updated to match form)
    contact_person_name VARCHAR(255),
    contact_person_designation VARCHAR(255), -- Designation
    contact_person_phone VARCHAR(50),
    contact_person_email VARCHAR(255),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create quarterly_reporting table (Part A)
CREATE TABLE IF NOT EXISTS public.quarterly_reporting (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES public.compliance_submissions(id) ON DELETE CASCADE,
    
    -- Quarterly Report Narrative
    quarterly_report_narrative TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create operational_compliance table (Part A - Section 3)
CREATE TABLE IF NOT EXISTS public.operational_compliance (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES public.compliance_submissions(id) ON DELETE CASCADE,
    
    item_number INTEGER,
    evaluation_item TEXT,
    compliant VARCHAR(1) CHECK (compliant IN ('Y', 'N')), -- Yes/No
    document_required TEXT,
    comments TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create infrastructure_development table (Part B - Infrastructure tracking)
CREATE TABLE IF NOT EXISTS public.infrastructure_development (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES public.compliance_submissions(id) ON DELETE CASCADE,
    
    item_number INTEGER,
    infrastructure_item VARCHAR(255), -- Roads, Water supply, etc.
    status VARCHAR(50) CHECK (status IN ('Planning', 'Ongoing', 'Finalized')),
    percentage_ongoing DECIMAL(5,2), -- Percentage if ongoing
    cumulative_preceding_acres DECIMAL(10,2),
    current_quarter_development DECIMAL(10,2),
    cumulative_current_acres DECIMAL(10,2),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create esg_compliance table (Part A - Section 8)
CREATE TABLE IF NOT EXISTS public.esg_compliance (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES public.compliance_submissions(id) ON DELETE CASCADE,
    
    -- ESG Initiatives
    esg_initiatives TEXT,
    waste_management TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create quarterly_comments table (Part A - Section 9)
CREATE TABLE IF NOT EXISTS public.quarterly_comments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES public.compliance_submissions(id) ON DELETE CASCADE,
    
    comments_suggestions TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create submission_details table (Final submission information)
CREATE TABLE IF NOT EXISTS public.submission_details (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES public.compliance_submissions(id) ON DELETE CASCADE,
    
    -- Submission signature details
    signed_by VARCHAR(255),
    signatory_name VARCHAR(255),
    signatory_title VARCHAR(255),
    submission_date DATE,
    
    -- Company stamp file
    company_stamp_file VARCHAR(500),
    
    -- Official use section
    official_approved BOOLEAN DEFAULT FALSE,
    official_rejected BOOLEAN DEFAULT FALSE,
    official_checked_by VARCHAR(255),
    official_verified_by VARCHAR(255),
    official_approved_by_name VARCHAR(255),
    official_approved_by_title VARCHAR(255),
    official_comments TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create business_activities table (Part A - Section 2)
CREATE TABLE IF NOT EXISTS public.business_activities (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES public.compliance_submissions(id) ON DELETE CASCADE,
    
    serial_number INTEGER,
    goods_services_provided TEXT,
    brief_description TEXT,
    output_unit_measure TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create investment_values table (Part A - Cumulative Investment)
CREATE TABLE IF NOT EXISTS public.investment_values (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES public.compliance_submissions(id) ON DELETE CASCADE,
    
    -- Capital Expenditure (Capex)
    capex_preceding_quarter DECIMAL(15,2),
    capex_current_quarter DECIMAL(15,2),
    capex_cumulative DECIMAL(15,2),
    
    -- Operational Expenditure (Opex)
    opex_preceding_quarter DECIMAL(15,2),
    opex_current_quarter DECIMAL(15,2),
    opex_cumulative DECIMAL(15,2),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create employment_opportunities table (Part A - Employment - Detailed Structure)
CREATE TABLE IF NOT EXISTS public.employment_opportunities (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES public.compliance_submissions(id) ON DELETE CASCADE,
    
    -- Employment Category (Technical or Non-Technical)
    employment_category VARCHAR(50) NOT NULL CHECK (employment_category IN ('technical', 'non_technical')),
    
    -- Employment Type (Permanent, Term Contract, Casual)
    employment_type VARCHAR(50) NOT NULL CHECK (employment_type IN ('permanent', 'term', 'casual')),
    
    -- Cumulative jobs during last quarter (Local)
    local_male_cumulative INTEGER DEFAULT 0,
    local_female_cumulative INTEGER DEFAULT 0,
    
    -- New jobs during this quarter (Expatriate)
    expat_male_new INTEGER DEFAULT 0,
    expat_female_new INTEGER DEFAULT 0,
    
    -- Total jobs (Combined)
    total_male INTEGER DEFAULT 0,
    total_female INTEGER DEFAULT 0,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create employment_totals table for grand totals
CREATE TABLE IF NOT EXISTS public.employment_totals (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES public.compliance_submissions(id) ON DELETE CASCADE,
    
    -- Total employment figures across all categories
    total_local_male_cumulative INTEGER DEFAULT 0,
    total_local_female_cumulative INTEGER DEFAULT 0,
    total_expat_male_new INTEGER DEFAULT 0,
    total_expat_female_new INTEGER DEFAULT 0,
    total_all_male INTEGER DEFAULT 0,
    total_all_female INTEGER DEFAULT 0,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create export_sales table (Part A - Exports to Foreign Markets)
CREATE TABLE IF NOT EXISTS public.export_sales (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES public.compliance_submissions(id) ON DELETE CASCADE,
    
    serial_number INTEGER,
    goods_and_services TEXT, -- Updated field name to match form
    units DECIMAL(15,2), -- Updated field name to match form
    price DECIMAL(15,2), -- Updated field name to match form
    total DECIMAL(15,2), -- Updated field name to match form
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create domestic_sales table (Part A - Domestic Sales EAC Markets)
CREATE TABLE IF NOT EXISTS public.domestic_sales (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES public.compliance_submissions(id) ON DELETE CASCADE,
    
    serial_number INTEGER,
    goods_and_services TEXT, -- Updated field name to match form
    units DECIMAL(15,2), -- Updated field name to match form
    price DECIMAL(15,2), -- Updated field name to match form
    total DECIMAL(15,2), -- Updated field name to match form
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create import_purchases table (Part A - Imports from Foreign Markets)
CREATE TABLE IF NOT EXISTS public.import_purchases (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES public.compliance_submissions(id) ON DELETE CASCADE,
    
    serial_number INTEGER,
    goods_and_services TEXT, -- Updated field name to match form
    units DECIMAL(15,2), -- Updated field name to match form
    price DECIMAL(15,2), -- Updated field name to match form
    total DECIMAL(15,2), -- Updated field name to match form
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create local_purchases table (Part A - Local Purchases from Domestic Markets)
CREATE TABLE IF NOT EXISTS public.local_purchases (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES public.compliance_submissions(id) ON DELETE CASCADE,
    
    serial_number INTEGER,
    goods_and_services TEXT, -- Updated field name to match form
    units DECIMAL(15,2), -- Updated field name to match form
    price DECIMAL(15,2), -- Updated field name to match form
    total DECIMAL(15,2), -- Updated field name to match form
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create utilities_consumption table (Part A & D - Utilities)
CREATE TABLE IF NOT EXISTS public.utilities_consumption (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES public.compliance_submissions(id) ON DELETE CASCADE,
    
    utility_type VARCHAR(50) NOT NULL, -- Electricity, Water, Telecom, Others
    units_consumed DECIMAL(15,2), -- Units consumed (Updated field name)
    cost DECIMAL(15,2), -- Cost per unit
    total DECIMAL(15,2), -- Total cost (calculated)
    others_specify_name VARCHAR(255), -- For "Others" utility type
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create quarterly_totals table (Part A - Summary totals)
CREATE TABLE IF NOT EXISTS public.quarterly_totals (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES public.compliance_submissions(id) ON DELETE CASCADE,
    
    -- Export totals
    exports_subtotal DECIMAL(15,2),
    domestic_sales_subtotal DECIMAL(15,2),
    quarterly_turnover DECIMAL(15,2),
    
    -- Import totals
    imports_subtotal DECIMAL(15,2),
    local_purchases_subtotal DECIMAL(15,2),
    total_inputs DECIMAL(15,2),
    
    -- Utilities totals
    utilities_total DECIMAL(15,2),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create sez_developer_info table (Part B - For SEZ Developers/Operators)
CREATE TABLE IF NOT EXISTS public.sez_developer_info (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES public.compliance_submissions(id) ON DELETE CASCADE,
    
    -- Zone Development Information
    total_zone_area DECIMAL(10,2), -- in hectares or acres
    developed_area DECIMAL(10,2),
    undeveloped_area DECIMAL(10,2),
    
    -- Infrastructure Details
    roads_length DECIMAL(10,2), -- in km
    water_supply_capacity DECIMAL(10,2), -- in liters/day
    electricity_capacity DECIMAL(10,2), -- in MW
    sewerage_capacity DECIMAL(10,2), -- in cubic meters/day
    
    -- Occupancy Information
    total_plots INTEGER,
    occupied_plots INTEGER,
    vacant_plots INTEGER,
    
    -- Revenue Information
    plot_rental_income DECIMAL(15,2),
    service_charges_income DECIMAL(15,2),
    other_income DECIMAL(15,2),
    total_revenue DECIMAL(15,2),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create annual_reporting table (Part C - Annual Section)
CREATE TABLE IF NOT EXISTS public.annual_reporting (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES public.compliance_submissions(id) ON DELETE CASCADE,
    
    -- Section 5: Shareholding Information
    shareholding_certificate VARCHAR(500), -- File path to uploaded certificate
    
    -- Section 6: Financial Data (Audited Accounts)
    fiscal_year_start_date DATE,
    fiscal_year_end_date DATE,
    audited_accounts VARCHAR(500), -- File path to uploaded audited accounts
    
    -- Annual Financial Summary
    annual_turnover DECIMAL(15,2),
    annual_exports DECIMAL(15,2),
    annual_domestic_sales DECIMAL(15,2),
    annual_imports DECIMAL(15,2),
    annual_local_purchases DECIMAL(15,2),
    
    -- Annual Employment Summary
    total_annual_employment INTEGER,
    kenyan_employees INTEGER,
    expatriate_employees INTEGER,
    male_employees INTEGER,
    female_employees INTEGER,
    
    -- Annual Investment Summary
    total_annual_investment DECIMAL(15,2),
    capex_annual DECIMAL(15,2),
    opex_annual DECIMAL(15,2),
    
    -- Compliance Metrics
    export_percentage DECIMAL(5,2), -- Percentage of production exported
    local_content_percentage DECIMAL(5,2),
    capacity_utilization_percentage DECIMAL(5,2),
    
    -- Annual Challenges and Achievements
    key_achievements TEXT,
    challenges_faced TEXT,
    future_plans TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create supplementary_reporting table (Part D - Supplementary Annual)
CREATE TABLE IF NOT EXISTS public.supplementary_reporting (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    submission_id UUID REFERENCES public.compliance_submissions(id) ON DELETE CASCADE,
    
    -- Environmental Impact
    environmental_compliance BOOLEAN DEFAULT FALSE,
    waste_management_system TEXT,
    environmental_certifications TEXT,
    
    -- Social Impact
    community_development_programs TEXT,
    local_supplier_engagement TEXT,
    training_programs TEXT,
    
    -- Technology and Innovation
    technology_transfer_activities TEXT,
    research_development_initiatives TEXT,
    innovation_programs TEXT,
    
    -- Market Development
    new_markets_entered TEXT,
    market_expansion_plans TEXT,
    competitive_advantages TEXT,
    
    -- Additional Information
    additional_comments TEXT,
    supporting_documents_list TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create documents table (updated to link with submissions)
CREATE TABLE IF NOT EXISTS public.documents (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    submission_id UUID REFERENCES public.compliance_submissions(id) ON DELETE SET NULL,
    filename VARCHAR(255) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size INTEGER NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    category VARCHAR(50) DEFAULT 'other' CHECK (category IN ('compliance', 'certificates', 'financial', 'legal', 'supporting', 'other')),
    document_purpose VARCHAR(100), -- Export permit, Import license, Certificate, etc.
    expiry_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create audit_logs table for tracking changes
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id),
    action VARCHAR(50) NOT NULL,
    table_name VARCHAR(50) NOT NULL,
    record_id UUID NOT NULL,
    old_data JSONB,
    new_data JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_username ON public.users(username);
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);

-- Compliance Submissions indexes
CREATE INDEX IF NOT EXISTS idx_compliance_submissions_user_id ON public.compliance_submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_compliance_submissions_status ON public.compliance_submissions(status);
CREATE INDEX IF NOT EXISTS idx_compliance_submissions_period ON public.compliance_submissions(period);
CREATE INDEX IF NOT EXISTS idx_compliance_submissions_quarter ON public.compliance_submissions(quarter);
CREATE INDEX IF NOT EXISTS idx_compliance_submissions_created_at ON public.compliance_submissions(created_at);

-- General Information indexes
CREATE INDEX IF NOT EXISTS idx_general_information_submission_id ON public.general_information(submission_id);
CREATE INDEX IF NOT EXISTS idx_general_information_license_no ON public.general_information(license_no);

-- Quarterly Reporting indexes
CREATE INDEX IF NOT EXISTS idx_quarterly_reporting_submission_id ON public.quarterly_reporting(submission_id);

-- Operational Compliance indexes
CREATE INDEX IF NOT EXISTS idx_operational_compliance_submission_id ON public.operational_compliance(submission_id);

-- Infrastructure Development indexes
CREATE INDEX IF NOT EXISTS idx_infrastructure_development_submission_id ON public.infrastructure_development(submission_id);

-- ESG Compliance indexes
CREATE INDEX IF NOT EXISTS idx_esg_compliance_submission_id ON public.esg_compliance(submission_id);

-- Quarterly Comments indexes
CREATE INDEX IF NOT EXISTS idx_quarterly_comments_submission_id ON public.quarterly_comments(submission_id);

-- Submission Details indexes
CREATE INDEX IF NOT EXISTS idx_submission_details_submission_id ON public.submission_details(submission_id);

-- Employment Totals indexes
CREATE INDEX IF NOT EXISTS idx_employment_totals_submission_id ON public.employment_totals(submission_id);

-- Business Activities indexes
CREATE INDEX IF NOT EXISTS idx_business_activities_submission_id ON public.business_activities(submission_id);

-- Business Activities indexes
CREATE INDEX IF NOT EXISTS idx_business_activities_submission_id ON public.business_activities(submission_id);

-- Investment Values indexes
CREATE INDEX IF NOT EXISTS idx_investment_values_submission_id ON public.investment_values(submission_id);

-- Employment Opportunities indexes
CREATE INDEX IF NOT EXISTS idx_employment_opportunities_submission_id ON public.employment_opportunities(submission_id);

-- Trade tables indexes
CREATE INDEX IF NOT EXISTS idx_export_sales_submission_id ON public.export_sales(submission_id);
CREATE INDEX IF NOT EXISTS idx_domestic_sales_submission_id ON public.domestic_sales(submission_id);
CREATE INDEX IF NOT EXISTS idx_import_purchases_submission_id ON public.import_purchases(submission_id);
CREATE INDEX IF NOT EXISTS idx_local_purchases_submission_id ON public.local_purchases(submission_id);

-- Utilities indexes
CREATE INDEX IF NOT EXISTS idx_utilities_consumption_submission_id ON public.utilities_consumption(submission_id);

-- Quarterly Totals indexes
CREATE INDEX IF NOT EXISTS idx_quarterly_totals_submission_id ON public.quarterly_totals(submission_id);

-- SEZ Developer Info indexes
CREATE INDEX IF NOT EXISTS idx_sez_developer_info_submission_id ON public.sez_developer_info(submission_id);

-- Annual Reporting indexes
CREATE INDEX IF NOT EXISTS idx_annual_reporting_submission_id ON public.annual_reporting(submission_id);

-- Supplementary Reporting indexes
CREATE INDEX IF NOT EXISTS idx_supplementary_reporting_submission_id ON public.supplementary_reporting(submission_id);

-- Documents indexes
CREATE INDEX IF NOT EXISTS idx_documents_user_id ON public.documents(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_submission_id ON public.documents(submission_id);
CREATE INDEX IF NOT EXISTS idx_documents_category ON public.documents(category);
CREATE INDEX IF NOT EXISTS idx_documents_expiry_date ON public.documents(expiry_date);

-- Audit logs indexes
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_table_name ON public.audit_logs(table_name);

-- Enable Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compliance_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.general_information ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quarterly_reporting ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.operational_compliance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.infrastructure_development ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.esg_compliance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quarterly_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submission_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.investment_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employment_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employment_totals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.export_sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.domestic_sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.import_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.local_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.utilities_consumption ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quarterly_totals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sez_developer_info ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.annual_reporting ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supplementary_reporting ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view own profile" ON public.users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
    FOR UPDATE USING (auth.uid() = id);

-- RLS Policies for compliance_submissions table
CREATE POLICY "Users can view own submissions" ON public.compliance_submissions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own submissions" ON public.compliance_submissions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own submissions" ON public.compliance_submissions
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all submissions" ON public.compliance_submissions
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() 
            AND role = 'admin'
        )
    );

-- RLS Policies for general_information table
CREATE POLICY "Users can manage own submission data" ON public.general_information
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.compliance_submissions 
            WHERE id = submission_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Admins can view all general information" ON public.general_information
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() 
            AND role = 'admin'
        )
    );

-- RLS Policies for quarterly_reporting table
CREATE POLICY "Users can manage own quarterly reports" ON public.quarterly_reporting
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.compliance_submissions 
            WHERE id = submission_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Admins can view all quarterly reports" ON public.quarterly_reporting
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() 
            AND role = 'admin'
        )
    );

-- RLS Policies for operational_compliance table
CREATE POLICY "Users can manage own operational compliance" ON public.operational_compliance
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.compliance_submissions 
            WHERE id = submission_id 
            AND user_id = auth.uid()
        )
    );

-- RLS Policies for infrastructure_development table
CREATE POLICY "Users can manage own infrastructure development" ON public.infrastructure_development
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.compliance_submissions 
            WHERE id = submission_id 
            AND user_id = auth.uid()
        )
    );

-- RLS Policies for esg_compliance table
CREATE POLICY "Users can manage own ESG compliance" ON public.esg_compliance
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.compliance_submissions 
            WHERE id = submission_id 
            AND user_id = auth.uid()
        )
    );

-- RLS Policies for quarterly_comments table
CREATE POLICY "Users can manage own quarterly comments" ON public.quarterly_comments
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.compliance_submissions 
            WHERE id = submission_id 
            AND user_id = auth.uid()
        )
    );

-- RLS Policies for submission_details table
CREATE POLICY "Users can manage own submission details" ON public.submission_details
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.compliance_submissions 
            WHERE id = submission_id 
            AND user_id = auth.uid()
        )
    );

-- RLS Policies for employment_totals table
CREATE POLICY "Users can manage own employment totals" ON public.employment_totals
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.compliance_submissions 
            WHERE id = submission_id 
            AND user_id = auth.uid()
        )
    );

-- RLS Policies for business_activities table
CREATE POLICY "Users can manage own business activities" ON public.business_activities
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.compliance_submissions 
            WHERE id = submission_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Admins can view all business activities" ON public.business_activities
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() 
            AND role = 'admin'
        )
    );

-- Apply similar policies to all submission-related tables
CREATE POLICY "Users can manage own investment values" ON public.investment_values
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.compliance_submissions 
            WHERE id = submission_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Users can manage own employment data" ON public.employment_opportunities
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.compliance_submissions 
            WHERE id = submission_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Users can manage own export sales" ON public.export_sales
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.compliance_submissions 
            WHERE id = submission_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Users can manage own domestic sales" ON public.domestic_sales
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.compliance_submissions 
            WHERE id = submission_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Users can manage own import purchases" ON public.import_purchases
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.compliance_submissions 
            WHERE id = submission_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Users can manage own local purchases" ON public.local_purchases
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.compliance_submissions 
            WHERE id = submission_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Users can manage own utilities data" ON public.utilities_consumption
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.compliance_submissions 
            WHERE id = submission_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Users can manage own quarterly totals" ON public.quarterly_totals
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.compliance_submissions 
            WHERE id = submission_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Users can manage own SEZ developer info" ON public.sez_developer_info
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.compliance_submissions 
            WHERE id = submission_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Users can manage own annual reporting" ON public.annual_reporting
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.compliance_submissions 
            WHERE id = submission_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Users can manage own supplementary reporting" ON public.supplementary_reporting
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.compliance_submissions 
            WHERE id = submission_id 
            AND user_id = auth.uid()
        )
    );

-- RLS Policies for documents table
CREATE POLICY "Users can view own documents" ON public.documents
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own documents" ON public.documents
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own documents" ON public.documents
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own documents" ON public.documents
    FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all documents" ON public.documents
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() 
            AND role = 'admin'
        )
    );

-- RLS Policies for audit_logs table
CREATE POLICY "Admins can view all audit logs" ON public.audit_logs
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() 
            AND role = 'admin'
        )
    );

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Drop existing triggers if they exist
DROP TRIGGER IF EXISTS update_users_updated_at ON public.users;
DROP TRIGGER IF EXISTS update_compliance_submissions_updated_at ON public.compliance_submissions;
DROP TRIGGER IF EXISTS update_general_information_updated_at ON public.general_information;
DROP TRIGGER IF EXISTS update_quarterly_reporting_updated_at ON public.quarterly_reporting;
DROP TRIGGER IF EXISTS update_infrastructure_development_updated_at ON public.infrastructure_development;
DROP TRIGGER IF EXISTS update_esg_compliance_updated_at ON public.esg_compliance;
DROP TRIGGER IF EXISTS update_quarterly_comments_updated_at ON public.quarterly_comments;
DROP TRIGGER IF EXISTS update_submission_details_updated_at ON public.submission_details;
DROP TRIGGER IF EXISTS update_investment_values_updated_at ON public.investment_values;
DROP TRIGGER IF EXISTS update_employment_opportunities_updated_at ON public.employment_opportunities;
DROP TRIGGER IF EXISTS update_employment_totals_updated_at ON public.employment_totals;
DROP TRIGGER IF EXISTS update_quarterly_totals_updated_at ON public.quarterly_totals;
DROP TRIGGER IF EXISTS update_sez_developer_info_updated_at ON public.sez_developer_info;
DROP TRIGGER IF EXISTS update_annual_reporting_updated_at ON public.annual_reporting;
DROP TRIGGER IF EXISTS update_supplementary_reporting_updated_at ON public.supplementary_reporting;
DROP TRIGGER IF EXISTS update_documents_updated_at ON public.documents;

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_compliance_submissions_updated_at BEFORE UPDATE ON public.compliance_submissions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_general_information_updated_at BEFORE UPDATE ON public.general_information
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_quarterly_reporting_updated_at BEFORE UPDATE ON public.quarterly_reporting
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_infrastructure_development_updated_at BEFORE UPDATE ON public.infrastructure_development
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_esg_compliance_updated_at BEFORE UPDATE ON public.esg_compliance
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_quarterly_comments_updated_at BEFORE UPDATE ON public.quarterly_comments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_submission_details_updated_at BEFORE UPDATE ON public.submission_details
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_investment_values_updated_at BEFORE UPDATE ON public.investment_values
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_employment_opportunities_updated_at BEFORE UPDATE ON public.employment_opportunities
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_employment_totals_updated_at BEFORE UPDATE ON public.employment_totals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_quarterly_totals_updated_at BEFORE UPDATE ON public.quarterly_totals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sez_developer_info_updated_at BEFORE UPDATE ON public.sez_developer_info
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_annual_reporting_updated_at BEFORE UPDATE ON public.annual_reporting
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_supplementary_reporting_updated_at BEFORE UPDATE ON public.supplementary_reporting
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_documents_updated_at BEFORE UPDATE ON public.documents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Note: For Supabase Auth integration, admin users should be created through Supabase Auth first
-- Insert default admin user (create this user in Supabase Auth dashboard first)
-- INSERT INTO public.users (id, username, email, role, company_name, email_verified) VALUES 
--     ('your-supabase-auth-admin-user-id', 'admin', 'admin@seza.gov', 'admin', 'SEZA Authority', true)
-- ON CONFLICT (username) DO NOTHING;

-- Insert sample compliance submission
INSERT INTO public.compliance_submissions (user_id, period, financial_year, quarter, submission_type, status, priority) VALUES 
    (
        (SELECT id FROM public.users WHERE username = 'john.doe'),
        'Q4 2024',
        '2024',
        'Q4',
        'quarterly',
        'approved',
        'normal'
    ),
    (
        (SELECT id FROM public.users WHERE username = 'john.doe'),
        'Q3 2024',
        '2024',
        'Q3',
        'quarterly',
        'pending',
        'high'
    )
ON CONFLICT DO NOTHING;

-- Insert sample general information
INSERT INTO public.general_information (
    submission_id, 
    licensee_name, 
    license_no, 
    date_licensed, 
    domiciled_zone,
    quarter_q4,
    zone,
    street_road,
    post_office_town,
    country,
    tel_no,
    email_address,
    contact_person_name,
    contact_person_designation
) VALUES 
    (
        (SELECT id FROM public.compliance_submissions WHERE period = 'Q4 2024' LIMIT 1),
        'ABC Manufacturing Ltd',
        'SEZ/2023/001',
        '2023-01-15',
        'Nairobi SEZ',
        TRUE,
        'Nairobi SEZ',
        'Industrial Road',
        'Nairobi',
        'Kenya',
        '+254-700-123456',
        'info@abcmanufacturing.co.ke',
        'John Doe',
        'Managing Director'
    )
ON CONFLICT DO NOTHING;

-- Insert sample business activities
INSERT INTO public.business_activities (submission_id, serial_number, goods_services_provided, brief_description, output_unit_measure) VALUES 
    (
        (SELECT id FROM public.compliance_submissions WHERE period = 'Q4 2024' LIMIT 1),
        1,
        'Manufacturing of Electronic Components',
        'Production of circuit boards and electronic assemblies for export',
        'Units per month'
    ),
    (
        (SELECT id FROM public.compliance_submissions WHERE period = 'Q4 2024' LIMIT 1),
        2,
        'Assembly Services',
        'Contract assembly services for international clients',
        'Hours of service'
    )
ON CONFLICT DO NOTHING;

-- Insert sample investment values
INSERT INTO public.investment_values (
    submission_id,
    capex_preceding_quarter,
    capex_current_quarter,
    capex_cumulative,
    opex_preceding_quarter,
    opex_current_quarter,
    opex_cumulative
) VALUES 
    (
        (SELECT id FROM public.compliance_submissions WHERE period = 'Q4 2024' LIMIT 1),
        500000.00,
        150000.00,
        650000.00,
        200000.00,
        75000.00,
        275000.00
    )
ON CONFLICT DO NOTHING;

-- Insert sample employment data
INSERT INTO public.employment_opportunities (
    submission_id,
    employment_category,
    employment_type,
    local_male_cumulative,
    local_female_cumulative,
    expat_male_new,
    expat_female_new,
    total_male,
    total_female
) VALUES 
    (
        (SELECT id FROM public.compliance_submissions WHERE period = 'Q4 2024' LIMIT 1),
        'technical',
        'permanent',
        3,
        2,
        1,
        0,
        4,
        3
    ),
    (
        (SELECT id FROM public.compliance_submissions WHERE period = 'Q4 2024' LIMIT 1),
        'technical',
        'permanent',
        25,
        20,
        3,
        2,
        28,
        22
    ),
    (
        (SELECT id FROM public.compliance_submissions WHERE period = 'Q4 2024' LIMIT 1),
        'non_technical',
        'permanent',
        12,
        13,
        2,
        3,
        15,
        15
    )
ON CONFLICT DO NOTHING;

-- Insert sample documents
INSERT INTO public.documents (user_id, submission_id, filename, original_name, file_path, file_size, file_type, category, document_purpose) VALUES 
    (
        (SELECT id FROM public.users WHERE username = 'john.doe'),
        (SELECT id FROM public.compliance_submissions WHERE period = 'Q4 2024' LIMIT 1),
        'compliance_q4_2024.pdf',
        'Q4 2024 Compliance Return.pdf',
        '/uploads/compliance_q4_2024.pdf',
        2048576,
        'application/pdf',
        'compliance',
        'Quarterly Compliance Report'
    ),
    (
        (SELECT id FROM public.users WHERE username = 'john.doe'),
        NULL,
        'sez_license.pdf',
        'SEZ License Certificate.pdf',
        '/uploads/sez_license.pdf',
        1048576,
        'application/pdf',
        'certificates',
        'SEZ Operating License'
    )
ON CONFLICT DO NOTHING;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON public.users TO anon, authenticated;
GRANT ALL ON public.compliance_submissions TO anon, authenticated;
GRANT ALL ON public.general_information TO anon, authenticated;
GRANT ALL ON public.quarterly_reporting TO anon, authenticated;
GRANT ALL ON public.operational_compliance TO anon, authenticated;
GRANT ALL ON public.infrastructure_development TO anon, authenticated;
GRANT ALL ON public.esg_compliance TO anon, authenticated;
GRANT ALL ON public.quarterly_comments TO anon, authenticated;
GRANT ALL ON public.submission_details TO anon, authenticated;
GRANT ALL ON public.business_activities TO anon, authenticated;
GRANT ALL ON public.investment_values TO anon, authenticated;
GRANT ALL ON public.employment_opportunities TO anon, authenticated;
GRANT ALL ON public.employment_totals TO anon, authenticated;
GRANT ALL ON public.export_sales TO anon, authenticated;
GRANT ALL ON public.domestic_sales TO anon, authenticated;
GRANT ALL ON public.import_purchases TO anon, authenticated;
GRANT ALL ON public.local_purchases TO anon, authenticated;
GRANT ALL ON public.utilities_consumption TO anon, authenticated;
GRANT ALL ON public.quarterly_totals TO anon, authenticated;
GRANT ALL ON public.sez_developer_info TO anon, authenticated;
GRANT ALL ON public.annual_reporting TO anon, authenticated;
GRANT ALL ON public.supplementary_reporting TO anon, authenticated;
GRANT ALL ON public.documents TO anon, authenticated;
GRANT ALL ON public.audit_logs TO anon, authenticated;
