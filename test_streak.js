const logs = [
  { date: '2023-10-01T10:00:00Z', page: 1, volId: 1 },
  { date: '2023-10-02T10:00:00Z', page: 2, volId: 1 },
  { date: '2023-10-03T10:00:00Z', from: 1, to: 5, volId: 1 }
];
const memPages = { 1: [2] }; // page 1 was unmarked

const validDates = new Set();
logs.forEach(log => {
  if (log.page !== undefined) {
    if (memPages[log.volId] && memPages[log.volId].includes(log.page)) {
      validDates.add(new Date(log.date).toDateString());
    }
  } else {
    validDates.add(new Date(log.date).toDateString());
  }
});
console.log(validDates);
