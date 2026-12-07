// Files imported with ?raw are their text. See the rules in next.config.ts.
declare module "*?raw" {
  const text: string;
  export default text;
}
