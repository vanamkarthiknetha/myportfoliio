import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en" className="dark">
      <Head>
        {/* Waveform favicon. The PNG is a fallback for browsers without SVG favicons. */}
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* Public Sans (body), Geist (display headlines), Geist Mono (fallback mono) */}
        <link
          href="https://fonts.googleapis.com/css2?family=Geist:wght@300..600&family=Geist+Mono:wght@400..600&family=Public+Sans:wght@400..700&display=swap"
          rel="stylesheet"
        />
        {/* Commit Mono: LiveKit's code and label face (OFL, via Fontsource). */}
        <link
          href="https://cdn.jsdelivr.net/npm/@fontsource/commit-mono@5/index.css"
          rel="stylesheet"
        />
        <link
          href="https://cdn.jsdelivr.net/npm/@fontsource/commit-mono@5/700.css"
          rel="stylesheet"
        />
      </Head>
      <body className="bg-lk-bg0 font-sans text-lk-fg1 antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
