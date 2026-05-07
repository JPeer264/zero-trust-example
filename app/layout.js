export const metadata = {
  title: 'React2Shell Demo',
  description: 'CVE-2025-55182 demonstration for zero-trust research',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui', padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
        {children}
      </body>
    </html>
  )
}
