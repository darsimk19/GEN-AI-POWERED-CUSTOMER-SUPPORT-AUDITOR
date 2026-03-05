from reportlab.pdfgen import canvas

def create_report(path, data):
    pdf = canvas.Canvas(path)
    pdf.drawString(50, 800, "Quality Audit Report")
    pdf.drawString(50, 780, str(data))
    pdf.save()
