import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = [
  ...nextVitals,
  {
    ignores: [".next/**", "public/mf/**", "mf.config.cjs", "node_modules/**"],
  },
];

export default eslintConfig;
