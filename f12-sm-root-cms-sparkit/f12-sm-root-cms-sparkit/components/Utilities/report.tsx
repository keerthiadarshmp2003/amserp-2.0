export const convertKey = (key: string): string => {
  return key
    .replace(/([A-Z])/g, " $1")
    .trim()
    .replace(/^\w/, (c) => c.toUpperCase());
};

export const transformDataKeys = <T extends Record<string, any>>(
  data: T[]
): any => {
  return data.map((item) => {
    const newItem: Record<string, any> = {};
    for (const key in item) {
      if (item.hasOwnProperty(key)) {
        newItem[convertKey(key)] = item[key];
      }
    }
    return newItem;
  });
};

const now = new Date();
const formattedDate = now.toLocaleDateString().replace(/\//g, "-");
const formattedTime = now.toLocaleTimeString().replace(/:/g, "-");
export const timestamp = `${formattedDate}_${formattedTime}`;
