
import { jsPDF } from 'jspdf';
export class ExportService { generate(data: any) { const doc = new jsPDF(); doc.text('Report', 10, 10); doc.save('report.pdf'); } }

