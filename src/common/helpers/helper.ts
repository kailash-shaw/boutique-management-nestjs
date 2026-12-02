import { Injectable } from '@nestjs/common';
@Injectable()
export class helper {
  constructor() {}

  getFinancialYearRange(date: any = Date.now()) {
    // Ensure the date is a valid Date object
    const givenDate = new Date(date);
    const currentDate = `${givenDate.getFullYear()}-${givenDate.getMonth() + 1}-${givenDate.getDate()}`;
    // Get the year of the given date
    const year = givenDate.getFullYear();

    // Define financial year start and end dates based on April 1st to March 31st
    let startYear = year;
    let endYear = year + 1;

    // If the current month is before April, adjust the start year to the previous year
    if (givenDate.getMonth() < 3) {
      // (3 = April is month 3 in 0-based indexing)
      startYear = year - 1;
      endYear = year;
    }

    // Set the start and end dates for the financial year
    const startDate = new Date(startYear, 3, 1); // April 1st
    const endDate = new Date(endYear, 2, 31); // March 31st

    // Function to format dates as 'YYYY-MM-DD'
    function formatDate(date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based, so add 1
      const day = String(date.getDate()).padStart(2, '0'); // Pad day to always show two digits
      return `${year}-${month}-${day}`;
    }

    // Format the start and end dates
    const formattedStartDate = formatDate(startDate);
    const formattedEndDate = formatDate(endDate);

    // Format the year for the full and short format
    const fullYear = `${startYear}`;
    const shortYear = `${String(endYear).slice(-2)}`;

    return {
      currentDate,
      startDate: formattedStartDate, // 'YYYY-MM-DD' format
      endDate: formattedEndDate, // 'YYYY-MM-DD' format
      fullStartYear: fullYear, // Full year range (e.g., "2024-2025")
      shortEndYear: shortYear, // Short year range (e.g., "24-25")
    };
  }

  async generateNo(type: any, itemCount: number, date: any=new Date()): Promise<string> {
    const range = this.getFinancialYearRange(date);

    const orderNumber = `${type}/${range.fullStartYear}-${range.shortEndYear}/${itemCount}`;
    return orderNumber;
  }

  async generateAccountingYearList() {
    const accountingStartDate = new Date('2024-04-01');
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const startYear = accountingStartDate.getFullYear();

    const accountingYears = [];

    // Add accounting years from 2024 up to the current year
    for (let year = startYear; year <= currentYear; year++) {
      const startDate = new Date(year, 3, 1); // April 1st of the given year
      const endDate = new Date(year + 1, 2, 31); // March 31st of the following year
      const yearLabel = `${year}-${String(year + 1).slice(-2)}`;

      // Add the accounting year to the array
      const start_date = `${startDate.getFullYear()}-${startDate.getMonth() + 1}-${startDate.getDate()}`;
      const end_date = `${endDate.getFullYear()}-${endDate.getMonth() + 1}-${endDate.getDate()}`;
      accountingYears.push({
        ['startDate']: `${start_date}`,
        ['endDate']: `${end_date}`,
        ['values']: `${start_date}to${end_date}`,
        ['label']: `${yearLabel}`,
      });
    }

    // Add the next two future years
    for (
      let futureYear = currentYear + 1;
      futureYear <= currentYear + 2;
      futureYear++
    ) {
      const startDate = new Date(futureYear, 3, 1); // April 1st of the future year
      const endDate = new Date(futureYear + 1, 2, 31); // March 31st of the following year
      const yearLabel = `${futureYear}-${futureYear + 1}`;

      // Add the future accounting year to the array
      const start_date = `${startDate.getFullYear()}-${startDate.getMonth() + 1}-${startDate.getDate()}`;
      const end_date = `${endDate.getFullYear()}-${endDate.getMonth() + 1}-${endDate.getDate()}`;
      accountingYears.push({
        ['startDate']: `${start_date}`,
        ['endDate']: `${end_date}`,
        ['values']: `${start_date}to${end_date}`,
        ['label']: `${yearLabel}`,
      });
    }

    return accountingYears;
  }
}
