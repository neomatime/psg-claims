export const registrationSteps=["setup","incident","people","evidence","review"] as const;
export type RegistrationStep=(typeof registrationSteps)[number];
