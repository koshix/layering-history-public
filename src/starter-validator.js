import { parsePublicEventsTsv } from "./public-events-tsv.js";

const input = document.getElementById("tsv-file");
const result = document.getElementById("result");

input.addEventListener("change", async () => {
  const file = input.files[0];
  if (!file) return;

  input.disabled = true;
  result.textContent = "検証中…";

  try {
    const text = await file.text();
    const events = parsePublicEventsTsv(text, {
      requireSourceOrder: true,
    });
    result.textContent = `OK: ${events.length}件の検証に成功`;
  } catch (error) {
    result.textContent = `ERROR: ${error.message}`;
  } finally {
    input.disabled = false;
  }
});
