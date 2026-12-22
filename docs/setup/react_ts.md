# Setting up react (Typescript)

To quickly setup vite with react we've used one of vite's templates

```bash
# npm 7+, extra double-dash is needed:
npm create vite@latest web -- --template react-ts
```

We've then selected the option to ignore existing files, so they can be merged with react.

After the template has been downloaded into the web folder we've used npm to install all the required dependencies

```bash
npm install
```

> Note that node.js version 20.6.0 has a bug that causes CJS to run repeatedly when there are circular dependencies loaded by ESM

After that a development server can be started with

```bash
npm run dev
```

And a production build can be made with

```bash
npm run build
```

## Using a different package manager
If you are interested in using a different package manager than npm, you can follow the instructions at [https://vitejs.dev/guide/](https://vitejs.dev/guide/)
