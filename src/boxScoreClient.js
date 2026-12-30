import { auth } from "./firebase";
export async function boxScoreRequest(query = {}, body, signedIn = true) {
  const headers = {};
  if (signedIn && auth.currentUser) headers.Authorization = "Bearer " + await auth.currentUser.getIdToken();
  if (body) headers["Content-Type"] = "application/json";
  const response = await fetch("/api/box-scores?" + new URLSearchParams(query), {
    method:body?"POST":"GET", headers, body:body?JSON.stringify(body):undefined, cache:"no-store",
  });
  let data;
  try { data=await response.json(); } catch { throw new Error("Box scores temporarily unavailable."); }
  if (!response.ok) throw Object.assign(new Error(data.error || "Box scores temporarily unavailable."),{status:response.status});
  return data;
}
