import "./globals.css";

export const metadata = {
  title: {
    default: "Todo NS — Make room for what matters",
    template: "%s · Todo NS",
  },
  description: "A calmer place for your plans, priorities, and everyday progress.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
