import { jsxRenderer } from 'hono/jsx-renderer'

export const renderer = jsxRenderer(({ children }) => {
  return (
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Emergency Surgical Simulation - Medical Training Platform</title>
        <meta name="description" content="Interactive medical simulation for emergency surgical conditions including appendicitis, cholecystitis, pancreatitis, hernia, peptic ulcers, and intestinal obstruction." />
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet" />
        <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
        <script src="https://cdn.jsdelivr.net/npm/dayjs@1.11.10/dayjs.min.js"></script>
        <link href="/static/style.css" rel="stylesheet" />
      </head>
      <body class="bg-gray-100 font-sans antialiased">
        {children}
        <script src="/static/medical-simulation.js"></script>
      </body>
    </html>
  )
})
