export type ParsedMessage = {
  fullName: {
    lastName: string;
    firstName: string;
    middleName: string | null;
  };
  dateOfBirth: string;
  primaryCondition: string;
};
