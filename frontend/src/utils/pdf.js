import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * generateActionPlanPDF
 * ----------------------
 * Builds and downloads a PDF "Action Plan & Recommendations" report for a
 * single completed check-in, using the result object returned by the backend.
 */
export function generateActionPlanPDF(result) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;

  // Header bar
  doc.setFillColor(31, 78, 121);
  doc.rect(0, 0, pageWidth, 70, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('NeuroCare - Action Plan & Recommendations', margin, 34);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text('Personal wellness check-in report', margin, 52);

  // Meta info block
  let y = 90;
  doc.setTextColor(40, 40, 40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Check-in Summary', margin, y);
  y += 6;

  autoTable(doc, {
    startY: y,
    head: [['', '']],
    body: [
      ['Check-In ID', result.id || '-'],
      ['Date & Time', result.timestamp ? new Date(result.timestamp).toLocaleString('en-GB') : '-'],
      ['Stress Level', result.stress_level || '-'],
      ['Health Risk', result.health_risk || '-'],
    ],
    theme: 'plain',
    styles: { fontSize: 10, cellPadding: 6 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 140, fillColor: [233, 236, 239] } },
    margin: { left: margin, right: margin },
  });

  y = doc.lastAutoTable.finalY + 18;

  const recommendations = result.recommendations || {};

  // Interpretation
  if (recommendations.interpretation) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('What This Means', margin, y);
    y += 14;
    const lines = doc.splitTextToSize(recommendations.interpretation, contentWidth);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(60, 60, 60);
    doc.text(lines, margin, y);
    y += lines.length * 14 + 16;
  }

  // Coping Strategies
  if (recommendations.coping_strategies && recommendations.coping_strategies.length) {
    doc.setTextColor(40, 40, 40);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Coping Strategies', margin, y);
    y += 8;
    autoTable(doc, {
      startY: y,
      head: [['Area', 'Strategy']],
      body: recommendations.coping_strategies.map((s) => [s.category || '-', s.text || '-']),
      styles: { fontSize: 9, cellPadding: 5, valign: 'top' },
      headStyles: { fillColor: [31, 78, 121], textColor: 255 },
      columnStyles: { 0: { cellWidth: (contentWidth * 30) / 100 }, 1: { cellWidth: (contentWidth * 70) / 100 } },
      margin: { left: margin, right: margin },
    });
    y = doc.lastAutoTable.finalY + 18;
  }

  // Action Plan
  if (recommendations.action_plan && recommendations.action_plan.length) {
    doc.setTextColor(40, 40, 40);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Your Action Plan', margin, y);
    y += 8;
    autoTable(doc, {
      startY: y,
      head: [['#', 'Focus', 'Action']],
      body: recommendations.action_plan.map((item, i) => [
        String(i + 1),
        item.focus || '-',
        item.action || '-',
      ]),
      styles: { fontSize: 9, cellPadding: 5, valign: 'top' },
      headStyles: { fillColor: [72, 125, 115], textColor: 255 },
      columnStyles: { 0: { cellWidth: 30 }, 1: { cellWidth: (contentWidth * 30) / 100 }, 2: { cellWidth: (contentWidth * 70) / 100 - 30 } },
      margin: { left: margin, right: margin },
    });
    y = doc.lastAutoTable.finalY + 18;
  }

  // Support notice
  if (recommendations.support_notice && recommendations.support_notice.show) {
    doc.setFillColor(255, 245, 230);
    doc.roundedRect(margin, y, contentWidth, 60, 6, 6, 'F');
    doc.setTextColor(140, 80, 20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(recommendations.support_notice.title || 'Consider seeking support', margin + 12, y + 20);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    const msgLines = doc.splitTextToSize(
      recommendations.support_notice.message || '',
      contentWidth - 24
    );
    doc.text(msgLines, margin + 12, y + 36);
    y += 70;
  }

  // Disclaimer footer
  const disclaimer = 'NeuroCare is a wellness screening tool, not a medical diagnostic device. ' +
    'This report provides supportive guidance and should not replace professional mental-health care.';
  const footerY = doc.internal.pageSize.getHeight() - 40;
  doc.setFontSize(8);
  doc.setTextColor(130, 130, 130);
  const disLines = doc.splitTextToSize(disclaimer, contentWidth);
  doc.text(disLines, margin, footerY - disLines.length * 10);

  const filename = `NeuroCare_Action_Plan_${result.id || 'checkin'}.pdf`;
  doc.save(filename);
}
