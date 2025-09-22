import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { AnalysisResult } from './resumeAnalyzer';

export class PDFGenerator {
  static async generateResumeReport(
    analysis: AnalysisResult,
    candidateName: string = 'Candidate'
  ): Promise<void> {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let currentY = 20;

    // Helper function to add a new page if needed
    const checkPageBreak = (neededHeight: number) => {
      if (currentY + neededHeight > pageHeight - 20) {
        doc.addPage();
        currentY = 20;
      }
    };

    // Helper function to add text with word wrapping
    const addWrappedText = (text: string, x: number, y: number, maxWidth: number, fontSize: number = 12) => {
      doc.setFontSize(fontSize);
      const lines = doc.splitTextToSize(text, maxWidth);
      doc.text(lines, x, y);
      return lines.length * (fontSize * 0.35); // Return height used
    };

    // Header
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(59, 130, 246); // Primary blue
    doc.text('Resume Analysis Report', pageWidth / 2, currentY, { align: 'center' });
    currentY += 15;

    doc.setFontSize(16);
    doc.setTextColor(100, 100, 100);
    doc.text(`Prepared for: ${candidateName}`, pageWidth / 2, currentY, { align: 'center' });
    currentY += 10;

    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, pageWidth / 2, currentY, { align: 'center' });
    currentY += 25;

    // Overall Score Section
    checkPageBreak(40);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('Overall Performance', 20, currentY);
    currentY += 15;

    // Score circle representation
    const scoreColor = analysis.overallScore >= 85 ? [34, 197, 94] : 
                      analysis.overallScore >= 70 ? [251, 146, 60] : [239, 68, 68];
    
    doc.setDrawColor(scoreColor[0], scoreColor[1], scoreColor[2]);
    doc.setFillColor(scoreColor[0], scoreColor[1], scoreColor[2]);
    doc.circle(40, currentY + 5, 15, 'S');
    
    doc.setFontSize(20);
    doc.setTextColor(255, 255, 255);
    doc.text(analysis.overallScore.toString(), 40, currentY + 8, { align: 'center' });
    
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text(`Your resume scored ${analysis.overallScore}/100`, 70, currentY + 5);
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`ATS Compatibility: ${analysis.atsScore}/100`, 70, currentY + 15);
    currentY += 35;

    // Section Scores
    checkPageBreak(60);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('Section Analysis', 20, currentY);
    currentY += 15;

    Object.entries(analysis.sections).forEach(([section, score]) => {
      checkPageBreak(12);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text(`${section.charAt(0).toUpperCase() + section.slice(1)}:`, 25, currentY);
      
      // Progress bar
      const barWidth = 100;
      const barHeight = 4;
      const barX = 80;
      const barY = currentY - 3;
      
      // Background
      doc.setFillColor(200, 200, 200);
      doc.rect(barX, barY, barWidth, barHeight, 'F');
      
      // Progress
      const progressWidth = (score / 100) * barWidth;
      doc.setFillColor(scoreColor[0], scoreColor[1], scoreColor[2]);
      doc.rect(barX, barY, progressWidth, barHeight, 'F');
      
      // Score text
      doc.text(`${score}%`, barX + barWidth + 5, currentY);
      currentY += 12;
    });

    currentY += 10;

    // Recommended Roles
    checkPageBreak(40);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Recommended Job Roles', 20, currentY);
    currentY += 15;

    analysis.recommendedRoles.forEach((role, index) => {
      checkPageBreak(10);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text(`• ${role}`, 25, currentY);
      currentY += 8;
    });

    currentY += 10;

    // Strengths
    checkPageBreak(40);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(34, 197, 94); // Success green
    doc.text('Key Strengths', 20, currentY);
    currentY += 15;

    analysis.strengths.forEach((strength) => {
      checkPageBreak(15);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
      const height = addWrappedText(`✓ ${strength}`, 25, currentY, pageWidth - 50);
      currentY += height + 5;
    });

    currentY += 10;

    // Priority Improvements
    checkPageBreak(40);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(251, 146, 60); // Warning orange
    doc.text('Priority Improvements', 20, currentY);
    currentY += 15;

    analysis.improvements.forEach((improvement) => {
      checkPageBreak(15);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
      const height = addWrappedText(`! ${improvement}`, 25, currentY, pageWidth - 50);
      currentY += height + 5;
    });

    // Footer
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(10);
      doc.setTextColor(150, 150, 150);
      doc.text(
        `Resume Analysis Report - Page ${i} of ${totalPages}`,
        pageWidth / 2,
        pageHeight - 10,
        { align: 'center' }
      );
    }

    // Save the PDF
    const filename = `${candidateName.replace(/\s+/g, '_')}_Resume_Analysis_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(filename);
  }

  static async generateFromHTML(elementId: string, filename: string = 'resume_analysis.pdf'): Promise<void> {
    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error('Element not found');
    }

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#1e1e2e'
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF();
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(filename);
    } catch (error) {
      console.error('Error generating PDF:', error);
      throw new Error('Failed to generate PDF');
    }
  }
}