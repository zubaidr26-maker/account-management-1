from docx import Document
from docx.shared import Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH

def create_document():
    doc = Document()

    # Title
    title = doc.add_heading('Project Documentation: AccuBooks', 0)
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER

    doc.add_paragraph('Enterprise Accounts Management System').alignment = WD_ALIGN_PARAGRAPH.CENTER
    doc.add_page_break

    # 1. Project Overview
    doc.add_heading('1. Project Overview', level=1)
    doc.add_paragraph(
        "AccuBooks is a premium, full-stack financial management platform designed for enterprises. "
        "It leverages modern web technologies to provide a secure, efficient, and user-friendly "
        "experience for managing financial transactions, vendors, and reporting."
    )

    # 2. Requirements Met
    doc.add_heading('2. Requirements Met', level=1)
    
    doc.add_heading('A. Core Functional Requirements', level=2)
    requirements = [
        ("Authentication & Authorization", "Secure login system with role-based access control (Admin, Accountant, Viewer) using Supabase Auth and Row Level Security (RLS)."),
        ("Dashboard", "Interactive dashboard featuring real-time financial KPIs, disbursement trends, and payment distribution charts."),
        ("Vendor Management", "Centralized database for vendors and service providers with tax & bank details."),
        ("Transaction Management", "Advanced form with auto-calculating tax (WHT, Income, Sales Tax) and smart payment mode fields."),
        ("Intelligence Reports", "Deep-filtered reports for Transaction Registers, Tax Summaries, and Vendor Balances."),
        ("Audit Logging", "Complete trail of every insertion, update, and deletion across the system.")
    ]
    for req_title, req_desc in requirements:
        p = doc.add_paragraph(style='List Bullet')
        run = p.add_run(f"{req_title}: ")
        run.bold = True
        p.add_run(req_desc)

    doc.add_heading('B. Technical Requirements', level=2)
    tech_reqs = [
        "Frontend: Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion.",
        "UI Components: shadcn/ui.",
        "Charts: Recharts.",
        "Backend/DB: Supabase (PostgreSQL, Auth, RLS).",
        "Validation: Zod + React Hook Form.",
        "Data Integrity: Enforced via PostgreSQL constraints and triggers."
    ]
    for req in tech_reqs:
        doc.add_paragraph(req, style='List Bullet')

    # 3. System Workflow
    doc.add_heading('3. System Workflow', level=1)
    doc.add_paragraph(
        "The system follows a structured workflow to ensure data integrity and financial accountability."
    )
    
    steps = [
        "Authentication: Users log in and are assigned roles (Admin, Accountant, Viewer).",
        "Vendor Setup: Admins or Accountants register vendors with necessary tax and banking details.",
        "Transaction Entry: Accountants enter transactions, selecting vendors and specifying amounts. Taxes are automatically calculated.",
        "Approval Flow: Transactions move through statuses: Draft -> Pending -> Approved/Rejected.",
        "Audit Trail: Every change is logged automatically for transparency.",
        "Reporting: Real-time data is reflected on the dashboard and in specialized reports."
    ]
    for step in steps:
        doc.add_paragraph(step, style='List Number')

    # 4. Workflow Diagram Description
    doc.add_heading('4. Workflow Diagram (Conceptual)', level=1)
    doc.add_paragraph(
        "Below is a textual representation of the system workflow:"
    )
    
    diagram_text = (
        "[User Login] --> [Role Check]\n"
        "   |--> Admin: Manage Users & Settings\n"
        "   |--> Accountant: Create/Edit Transactions\n"
        "   |--> Viewer: Access Reports\n\n"
        "[Accountant] --> [Create Transaction] --> [Select Vendor] --> [Input Amount]\n"
        "   |--> [Auto-Calculate Taxes] --> [Submit for Review]\n\n"
        "[Admin Review] --> [Approve] --> [Status: Approved] --> [Audit Log Updated]\n"
        "               --> [Reject] --> [Status: Rejected] --> [Audit Log Updated]\n\n"
        "[Reports/Dashboard] <--- [Database (RLS Protected)]"
    )
    
    p = doc.add_paragraph()
    p.add_run(diagram_text).font.name = 'Courier New'

    # Save the document
    doc_path = 'Project_Requirements_and_Workflow.docx'
    doc.save(doc_path)
    print(f"Document saved as {doc_path}")

if __name__ == "__main__":
    create_document()
