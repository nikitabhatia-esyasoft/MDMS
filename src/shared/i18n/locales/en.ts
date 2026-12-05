import hi from "./hi";

const en: Record<string, string> =
  Object.fromEntries(
    Object.keys(hi).map((key) => [
      key,
      key,
    ]),
  );

export default en;