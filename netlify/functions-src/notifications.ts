import { processDueNotifications } from "../../api/notifications";

export default async function handler(): Promise<Response> {
  const results = await processDueNotifications(20);
  return Response.json({ processed: results.length }, { status: 200 });
}

// UTC. Netlify runs this automatically only on published production deploys;
// staging/preview retries must be invoked manually by an authorised operator.
export const config = {
  schedule: "*/5 * * * *",
};
