import io
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from sqlalchemy.orm import Session
from .. import models

def generate_pdf_report(db: Session, scan_id: int) -> io.BytesIO:
    scan = db.query(models.Scan).filter(models.Scan.id == scan_id).first()
    if not scan:
        raise ValueError("Scan not found")
        
    project = scan.project
    vulnerabilities = scan.vulnerabilities
    
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter,
                            rightMargin=54, leftMargin=54,
                            topMargin=54, bottomMargin=54)
    
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'CoverTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=28,
        leading=34,
        textColor=colors.HexColor('#09090b'),
        spaceAfter=15
    )
    
    subtitle_style = ParagraphStyle(
        'CoverSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=14,
        leading=18,
        textColor=colors.HexColor('#71717a'),
        spaceAfter=40
    )
    
    h1_style = ParagraphStyle(
        'SectionHeader',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=18,
        leading=22,
        textColor=colors.HexColor('#0f172a'),
        spaceBefore=15,
        spaceAfter=10,
        keepWithNext=True
    )

    h2_style = ParagraphStyle(
        'VulnerabilityTitle',
        parent=styles['Heading3'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=colors.HexColor('#1e293b'),
        spaceBefore=10,
        spaceAfter=5,
        keepWithNext=True
    )
    
    body_style = ParagraphStyle(
        'ReportBody',
        parent=styles['BodyText'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#334155'),
        spaceAfter=10
    )

    code_style = ParagraphStyle(
        'CodeStyle',
        parent=styles['Code'],
        fontName='Courier',
        fontSize=8.5,
        leading=11,
        textColor=colors.HexColor('#0f172a'),
        backColor=colors.HexColor('#f1f5f9'),
        borderColor=colors.HexColor('#e2e8f0'),
        borderWidth=0.5,
        borderPadding=6,
        spaceAfter=10
    )
    
    story = []
    
    # --- PAGE 1: COVER PAGE ---
    story.append(Spacer(1, 1.5 * inch))
    story.append(Paragraph("SecureComply AI", title_style))
    story.append(Paragraph("Security & Compliance Assessment Report", subtitle_style))
    
    # Metadata Table
    meta_data = [
        [Paragraph("<b>Target URL:</b>", body_style), Paragraph(project.url, body_style)],
        [Paragraph("<b>Project Name:</b>", body_style), Paragraph(project.name, body_style)],
        [Paragraph("<b>Scan Date:</b>", body_style), Paragraph(scan.created_at.strftime('%Y-%m-%d %H:%M:%S UTC'), body_style)],
        [Paragraph("<b>Overall Score:</b>", body_style), Paragraph(f"<b>{scan.score}/100</b>", body_style)],
        [Paragraph("<b>Overall Risk:</b>", body_style), Paragraph(scan.risk_level.upper(), body_style)]
    ]
    
    t_meta = Table(meta_data, colWidths=[120, 300])
    t_meta.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('LINEBELOW', (0,0), (-1,-1), 0.5, colors.HexColor('#e2e8f0')),
    ]))
    
    story.append(t_meta)
    story.append(Spacer(1, 2 * inch))
    story.append(Paragraph("Confidential - For Internal Use Only", ParagraphStyle('Conf', parent=body_style, alignment=1, textColor=colors.HexColor('#94a3b8'))))
    story.append(PageBreak())
    
    # --- PAGE 2: EXECUTIVE SUMMARY ---
    story.append(Paragraph("Executive Summary", h1_style))
    exec_summary_text = (
        f"SecureComply AI completed a continuous vulnerability scan on <b>{project.name}</b> ({project.url}) on {scan.created_at.strftime('%Y-%m-%d')}. "
        f"The system evaluated the site's network configuration, web headers, encryption status, and mock codebase vulnerability exposures. "
        f"The platform security score is evaluated at <b>{scan.score}/100</b>, signifying a <b>{scan.risk_level.upper()}</b> risk rating."
    )
    story.append(Paragraph(exec_summary_text, body_style))
    
    # Visual status card table
    status_bg = colors.HexColor('#f8fafc')
    if scan.risk_level.lower() == 'low':
        status_bg = colors.HexColor('#ecfdf5')
    elif scan.risk_level.lower() == 'medium':
        status_bg = colors.HexColor('#fffbeb')
    elif scan.risk_level.lower() == 'high':
        status_bg = colors.HexColor('#fff1f2')
    elif scan.risk_level.lower() == 'critical':
        status_bg = colors.HexColor('#fef2f2')

    status_data = [
        [Paragraph(f"<b>Vulnerability Summary for {project.name}</b>", ParagraphStyle('THead', parent=body_style, fontName='Helvetica-Bold'))],
        [Paragraph(f"Total Vulnerabilities Detected: <b>{len(vulnerabilities)}</b>", body_style)],
        [Paragraph(f"Critical Risk: <b>{len([v for v in vulnerabilities if v.risk_level.lower() == 'critical'])}</b>", body_style)],
        [Paragraph(f"High Risk: <b>{len([v for v in vulnerabilities if v.risk_level.lower() == 'high'])}</b>", body_style)],
        [Paragraph(f"Medium Risk: <b>{len([v for v in vulnerabilities if v.risk_level.lower() == 'medium'])}</b>", body_style)],
        [Paragraph(f"Low Risk: <b>{len([v for v in vulnerabilities if v.risk_level.lower() == 'low'])}</b>", body_style)]
    ]
    t_status = Table(status_data, colWidths=[420])
    t_status.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), status_bg),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#e2e8f0')),
        ('PADDING', (0,0), (-1,-1), 12),
        ('BOTTOMPADDING', (0,0), (-1,0), 6),
    ]))
    story.append(t_status)
    story.append(Spacer(1, 15))
    
    story.append(Paragraph("Technical Findings & Remediation Plan", h1_style))
    story.append(Paragraph("Below are the detailed findings from the latest scan along with specific remediations and code blocks to secure the platform:", body_style))
    
    # Loop vulnerabilities
    for i, v in enumerate(vulnerabilities, 1):
        # Color prefix based on risk
        risk_color = '#64748b' # Low
        if v.risk_level.lower() == 'critical':
            risk_color = '#e11d48'
        elif v.risk_level.lower() == 'high':
            risk_color = '#f97316'
        elif v.risk_level.lower() == 'medium':
            risk_color = '#d97706'
            
        story.append(Paragraph(f"<b>{i}. {v.title}</b> [<font color='{risk_color}'><b>{v.risk_level.upper()}</b></font>]", h2_style))
        story.append(Paragraph(f"<b>Category:</b> {v.category}", ParagraphStyle('Sub', parent=body_style, fontName='Helvetica-Oblique', fontSize=9, textColor=colors.HexColor('#64748b'))))
        story.append(Paragraph(f"<b>Description:</b> {v.description}", body_style))
        story.append(Paragraph(f"<b>Remediation:</b> {v.fix_guidance}", body_style))
        
        if v.code_example:
            story.append(Paragraph(v.code_example.replace('\n', '<br/>').replace(' ', '&nbsp;'), code_style))
            
        story.append(Spacer(1, 10))
        
    doc.build(story)
    buffer.seek(0)
    return buffer
