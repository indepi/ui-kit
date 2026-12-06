import { format, add, parse, differenceInCalendarDays, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

const QUERY_DATE_FORMAT = "yyyy-MM-dd'T'HH:mm:ss";
const STRING_DATE_FORMAT = 'dd/MM/yyyy';
const STRING_DATE_FORMAT_WITH_DAYNAME = 'eeee dd/MM/yyyy';
const STRING_DATE_FORMAT_ONLY_MONTH = 'MMMM';
const STRING_HOURS_FORMAT = "HH:mm 'hs'";
const QDATE_DATE_FORMAT = 'yyyy/MM/dd';

// Soporte para convertir fechas JSON: Ver https://medium.com/@vladkens/automatic-parsing-of-date-strings-in-rest-protocol-with-typescript-cf43554bd157
const ISODateFormat =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d*)?(?:[-+]\d{2}:?\d{2}|Z)?$/;
// FIN Soporte para convertir fechas JSON!

export class DateUtils {
  toQueryDate(aDate: Date): string | undefined {
    try {
      return format(aDate, QUERY_DATE_FORMAT);
    } catch (e) {
      console.error('unable to format to query date', aDate, e);
    }
  }

  toStringDate(
    aDate: Date,
    includeDayName: boolean,
    includeHour: boolean,
  ): string | undefined {
    try {
      let formatStr = STRING_DATE_FORMAT;
      if (includeDayName) {
        formatStr = STRING_DATE_FORMAT_WITH_DAYNAME;
      }

      if (includeHour) {
        formatStr += ' (' + STRING_HOURS_FORMAT + ')';
      }

      return format(aDate, formatStr, { locale: es });
    } catch (e) {
      console.debug('unable to format to string date', aDate, e);
    }
  }

  toStringMonth(aDate: Date): string | undefined {
    try {
      let formatStr = STRING_DATE_FORMAT_ONLY_MONTH;
      return format(aDate, formatStr, { locale: es });
    } catch (e) {
      console.debug('unable to format to string date', aDate, e);
    }
  }

  toQDateString(aDate: Date): string | undefined {
    try {
      return format(aDate, QDATE_DATE_FORMAT);
    } catch (e) {
      console.error('unable to format to q-date string', aDate, e);
    }
  }

  convertToSinceDate(aDate: Date): Date {
    const newDate = new Date(aDate);
    newDate.setHours(0, 0, 0, 0);
    return newDate;
  }

  convertToUntilDate(aDate: Date): Date {
    const newDate = new Date(aDate);
    newDate.setHours(23, 59, 59, 0);
    return newDate;
  }

  countDaysInclusive(since: Date, until: Date): number {
    return differenceInCalendarDays(until, since) + 1;
  }

  joinDateAndHour(aDate: Date, anHour: Date): Date {
    aDate.setHours(anHour.getHours(), anHour.getMinutes(), 0, 0);
    return aDate;
  }

  parseQDate(aDate: string): Date {
    return parse(aDate, QDATE_DATE_FORMAT, new Date());
  }

  addToDate(
    aDate: Date,
    years: number | undefined,
    months: number | undefined,
    days: number | undefined,
  ): Date {
    const r = add(aDate, {
      years: years,
      months: months,
      days: days,
    });

    return r;
  }

  getShortMonth(aDate: Date): string {
    const monthsShort = this.getDateLocale().monthsShort;
    return monthsShort[aDate.getMonth()];
  }

  getDateLocale() {
    return {
      /* starting with Sunday */
      days: 'Domingo_Lunes_Martes_Miércoles_Jueves_Viernes_Sábado'.split('_'),
      daysShort: 'Dom_Lun_Mar_Mié_Jue_Vie_Sáb'.split('_'),
      months:
        'Enero_Febrero_Marzo_Abril_Mayo_Junio_Julio_Agosto_Septiembre_Octubre_Noviembre_Diciembre'.split(
          '_',
        ),
      monthsShort: 'Ene_Feb_Mar_Abr_May_Jun_Jul_Ago_Sep_Oct_Nov_Dic'.split('_'),
      firstDayOfWeek: 1, // 0-6, 0 - Sunday, 1 Monday, ...
      format24h: true,
      pluralDay: 'días',
    };
  }

  processJSONDates(data: string) {
    if (this.isIsoDateString(data)) return parseISO(data);
    if (data === null || data === undefined || typeof data !== 'object')
      return data;

    for (const [key, val] of Object.entries(data)) {
      // @ts-expect-error this is a hack to make the type checker happy
      if (this.isIsoDateString(val)) data[key] = parseISO(val);
      // @ts-expect-error this is a hack to make the type checker happy
      else if (typeof val === 'object') this.processJSONDates(val);
    }

    return data;
  }

  private isIsoDateString(value: unknown): boolean {
    return typeof value === 'string' && ISODateFormat.test(value);
  }
}
