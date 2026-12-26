import globals from 'globals';
export default [{ignores:['dist/**','node_modules/**']},{files:['server/**/*.js','tests/**/*.js'],languageOptions:{globals:globals.node},rules:{'no-undef':'error','no-unused-vars':['error',{argsIgnorePattern:'^_'}]}},{files:['client/**/*.{js,jsx}'],languageOptions:{globals:globals.browser,parserOptions:{ecmaFeatures:{jsx:true}}},rules:{'no-undef':'error'}}];
