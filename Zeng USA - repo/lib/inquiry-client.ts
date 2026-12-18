export async function sendInquiry(fields: Record<string, string>, form: HTMLFormElement) {
  const website = new FormData(form).get("website");
  try {
    const response = await fetch("/api/inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...fields, website }),
    });
    if (response.status === 503) return "unconfigured";
    if (response.ok && (await response.json()).delivered === true) return "sent";
  } catch {
    // Keep the form data available for a retry.
  }
  return "error";
}
