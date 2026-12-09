export function trimUrl(url: any): string {
  const urlString = String(url);

  const index = urlString.indexOf("?");
  if (index !== -1) {
    return urlString.substring(0, index);
  }

  return urlString;
}
