const OPENMOJI_URLS = import.meta.glob("../../assets/images/openmoji/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

/** Url of an OpenMoji file of assets/images/openmoji. Throws when the file does not exist. */
export function englishImageUrl(file: string): string {
  const url = OPENMOJI_URLS[`../../assets/images/openmoji/${file}`];
  if (url === undefined) throw new Error(`Image OpenMoji introuvable : ${file}`);
  return url;
}
