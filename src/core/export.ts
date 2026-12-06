import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { exportFile } from 'quasar';

const getBase64FromUrl = async (url: string) => {
  const response = await fetch(url);
  const blob = await response.blob();
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
};

const wrapCsvValue = (val: any, formatFn: any, row: any) => {
  let formatted = formatFn !== void 0 ? formatFn(val, row) : val;

  formatted =
    formatted === void 0 || formatted === null ? '' : String(formatted);

  formatted = formatted.split('"').join('""');
  /**
   * Excel accepts \n and \r in strings, but some other CSV parsers do not
   * Uncomment the next two lines to escape new lines
   */
  // .split('\n').join('\\n')
  // .split('\r').join('\\r')

  return `"${formatted}"`;
};

export const export2CSV = (
  prefix: string,
  columns: any[],
  data: any[],
): boolean => {
  // naive encoding to csv format
  const content = [
    columns.map((col) => wrapCsvValue(col.label, undefined, undefined)),
  ]
    .concat(
      data.map((row) =>
        columns
          .map((col) =>
            wrapCsvValue(
              typeof col.field === 'function'
                ? col.field(row)
                : row[col.field === void 0 ? col.name : col.field],
              col.format,
              row,
            ),
          )
          .join(','),
      ),
    )
    .join('\r\n');

  const status = exportFile(prefix + '.csv', content, 'text/csv');
  return status == true;
};

export const export2PDF = async (
  prefix: string,
  exportTitle: string,
  exportLogo: string,
  providedBy: string,
  columns: any[],
  data: any[],
) => {
  const doc = new jsPDF();

  // Generate headers from columns
  const headers = columns.map((col) => col.label);

  // Generate body from rows
  const body = data.map((row) => columns.map((col) => row[col.field]));

  doc.setFontSize(16);
  doc.text(exportTitle, 14, 20);

  if (exportLogo) {
    const base64logo = await getBase64FromUrl(exportLogo);
    doc.addImage(base64logo as string, 'PNG', 150, 10, 40, 15);
  }

  autoTable(doc, {
    startY: 30,
    head: [headers],
    body: body,
    didDrawPage: (data) => {
      // Footer
      const pageHeight =
        doc.internal.pageSize.height || doc.internal.pageSize.getHeight();
      doc.setFontSize(10);
      doc.setTextColor(150);

      doc.text(
        `${doc.getNumberOfPages()}`,
        data.settings.margin.left,
        pageHeight - 10,
      );

      doc.text(
        providedBy,
        doc.internal.pageSize.getWidth() / 2,
        pageHeight - 10,
        {
          align: 'center',
        },
      );
    },
  });

  doc.save(prefix + '.pdf'); // or use doc.autoPrint() to open the print dialog
};
