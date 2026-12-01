const SINGULAR_COUNT = 1;

export const pluralize = (count: number, noun: string) => `${count} ${noun}${count === SINGULAR_COUNT ? '' : 's'}`;
