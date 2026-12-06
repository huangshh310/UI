/** @type {import('@builder.io/mitosis').MitosisConfig} */
module.exports = {
  files: "src/**",
  dest: "dist",
  targets: ["react", "vue", "svelte", "solid", "angular"],
  options: {
    react: { typescript: true, stylesType: "style-tag" },
    vue: { typescript: true, api: "composition" },
    svelte: { typescript: true },
    solid: { typescript: true },
    angular: { typescript: true },
  },
};
