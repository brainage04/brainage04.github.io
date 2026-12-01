export const headingLevels = { list: 3, nestedList: 4 } as const;
export type HeadingLevel = (typeof headingLevels)[keyof typeof headingLevels];
