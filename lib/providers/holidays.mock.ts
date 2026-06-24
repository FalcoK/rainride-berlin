import { HolidayDetails, ShowcaseScenario } from '../../types';

export function fetchMockHolidays(scenario?: ShowcaseScenario): HolidayDetails {
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0 is Sunday
  const month = today.getMonth() + 1;
  const day = today.getDate();

  // Basic German holidays (static checks for Berlin)
  let isHoliday = false;
  let holidayName: string | undefined = undefined;

  if (month === 1 && day === 1) {
    isHoliday = true;
    holidayName = 'Neujahr';
  } else if (month === 5 && day === 1) {
    isHoliday = true;
    holidayName = 'Tag der Arbeit';
  } else if (month === 10 && day === 3) {
    isHoliday = true;
    holidayName = 'Tag der Deutschen Einheit';
  } else if (month === 12 && (day === 25 || day === 26)) {
    isHoliday = true;
    holidayName = 'Weihnachten';
  } else if (month === 3 && day === 8) {
    isHoliday = true;
    holidayName = 'Internationaler Frauentag'; // Berlin holiday
  }

  // Showcase scenario overrides
  if (scenario === 'friday_night') {
    // Weekend/holiday demand profile
    return {
      isHoliday: false,
      isSchoolVacation: false
    };
  }

  return {
    isHoliday,
    holidayName,
    isSchoolVacation: [7, 8].includes(month) // Summer holiday approximation
  };
}
