export const appUrl = (): string => process.env.APP_URL ?? "http://localhost:3000";
export const appTimeZone = (): string => process.env.APP_TIMEZONE ?? "Europe/Dublin";
