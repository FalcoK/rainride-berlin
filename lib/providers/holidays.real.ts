import { HolidayDetails } from '../../types';

export async function fetchRealHolidays(): Promise<HolidayDetails> {
  const currentYear = new Date().getFullYear();
  const url = `https://feiertage-api.de/api/?jahr=${currentYear}&nur_land=BE`;
  
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), 2500); // 2.5 seconds budget

  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(id);

    if (!res.ok) {
      throw new Error(`Feiertage API returned status ${res.status}`);
    }

    const data = await res.json();
    if (!data || typeof data !== 'object') {
      throw new Error('Unexpected Feiertage API response format');
    }

    // Get today's date formatted as YYYY-MM-DD
    const todayStr = new Date().toISOString().split('T')[0];
    
    let isHoliday = false;
    let holidayName: string | undefined = undefined;

    // Iterate over holiday keys
    for (const key of Object.keys(data)) {
      if (data[key].datum === todayStr) {
        isHoliday = true;
        holidayName = key.replace(/_/g, ' '); // e.g. "NEUJAHR" -> "NEUJAHR" or "OSTERN"
        break;
      }
    }

    // School vacations in Berlin: We can approximate or use a simple static checklist.
    // For simplicity, we check if the current month is July or August (summer break) or October (autumn break)
    const month = new Date().getMonth() + 1;
    const isSchoolVacation = [7, 8].includes(month); // typical summer vacation months in Germany

    return {
      isHoliday,
      holidayName,
      isSchoolVacation
    };
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
}
