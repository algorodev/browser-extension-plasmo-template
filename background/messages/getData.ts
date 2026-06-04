import type { PlasmoMessaging } from "@plasmohq/messaging"

async function fetchSomeData(url: string): Promise<unknown> {
  const response = await fetch(url)
  return response.json()
}

const handler: PlasmoMessaging.MessageHandler = async (req, res) => {
  const data = await fetchSomeData(req.body.url)
  res.send({ data })
}

export default handler
