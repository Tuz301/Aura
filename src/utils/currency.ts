export const getCurrencySymbol = (currency: string = 'USD') => {
  switch (currency) {
    case 'EUR': return '€';
    case 'GBP': return '£';
    case 'JPY': return '¥';
    case 'CAD': return 'C$';
    case 'AUD': return 'A$';
    default: return '$';
  }
};
