const userRecords = [
  {
    userId: '1001',
    displayName: 'Aanya Sharma',
    department: 'Finance',
    location: 'Bengaluru',
    businessUnit: 'Global Finance',
    salary: 2200000,
    compensation: 2800000,
    employeeStatus: 'Active',
  },
  {
    userId: '1002',
    displayName: 'Kabir Verma',
    department: 'Engineering',
    location: 'Pune',
    businessUnit: 'Product Engineering',
    salary: 2400000,
    compensation: 3050000,
    employeeStatus: 'Active',
  },
  {
    userId: '1003',
    displayName: 'Meera Iyer',
    department: 'Human Resources',
    location: 'Hyderabad',
    businessUnit: 'People Operations',
    salary: 2100000,
    compensation: 2600000,
    employeeStatus: 'Active',
  },
  {
    userId: '1004',
    displayName: 'Rohan Mehta',
    department: 'Engineering',
    location: 'Bengaluru',
    businessUnit: 'Platform',
    salary: 3000000,
    compensation: 3900000,
    employeeStatus: 'Leave',
  },
  {
    userId: '1005',
    displayName: 'Sara Khan',
    department: 'Sales',
    location: 'Mumbai',
    businessUnit: 'APAC Sales',
    salary: 1800000,
    compensation: 2350000,
    employeeStatus: 'Active',
  },
  {
    userId: '1006',
    displayName: 'Arjun Nair',
    department: 'Operations',
    location: 'Chennai',
    businessUnit: 'Enterprise Operations',
    salary: 1950000,
    compensation: 2450000,
    employeeStatus: 'Active',
  },
];

const positionRecords = [
  {
    positionId: 'P-100',
    positionTitle: 'Senior Financial Analyst',
    department: 'Finance',
    location: 'Bengaluru',
    businessUnit: 'Global Finance',
    costCenter: 'FIN-10',
    headcount: 1,
    salaryBand: 2400000,
  },
  {
    positionId: 'P-101',
    positionTitle: 'Frontend Engineer',
    department: 'Engineering',
    location: 'Pune',
    businessUnit: 'Product Engineering',
    costCenter: 'ENG-21',
    headcount: 2,
    salaryBand: 3200000,
  },
  {
    positionId: 'P-102',
    positionTitle: 'HR Business Partner',
    department: 'Human Resources',
    location: 'Hyderabad',
    businessUnit: 'People Operations',
    costCenter: 'HR-05',
    headcount: 1,
    salaryBand: 2600000,
  },
  {
    positionId: 'P-103',
    positionTitle: 'Sales Manager',
    department: 'Sales',
    location: 'Mumbai',
    businessUnit: 'APAC Sales',
    costCenter: 'SLS-11',
    headcount: 3,
    salaryBand: 3000000,
  },
  {
    positionId: 'P-104',
    positionTitle: 'Operations Lead',
    department: 'Operations',
    location: 'Chennai',
    businessUnit: 'Enterprise Operations',
    costCenter: 'OPS-02',
    headcount: 1,
    salaryBand: 2750000,
  },
];

function getMockRecords(objectName) {
  if (objectName === 'Position') {
    return positionRecords;
  }

  if (objectName === 'User') {
    return userRecords;
  }

  return [
    {
      objectName,
      recordId: `${String(objectName || 'Object').toUpperCase()}-001`,
      displayName: `${objectName || 'Generic'} Sample 1`,
      department: 'Sample Department',
      location: 'Sample Location',
      status: 'Active',
      amount: 100000,
    },
    {
      objectName,
      recordId: `${String(objectName || 'Object').toUpperCase()}-002`,
      displayName: `${objectName || 'Generic'} Sample 2`,
      department: 'Sample Department',
      location: 'Sample Location',
      status: 'Active',
      amount: 140000,
    },
  ];
}

module.exports = {
  getMockRecords,
};