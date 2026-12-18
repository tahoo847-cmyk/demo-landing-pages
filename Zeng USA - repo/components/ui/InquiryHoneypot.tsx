export default function InquiryHoneypot() {
  return (
    <div className="absolute left-[-10000px] h-px w-px overflow-hidden" aria-hidden="true">
      <label htmlFor="inquiry-website">Leave this field empty</label>
      <input id="inquiry-website" name="website" tabIndex={-1} autoComplete="off" />
    </div>
  );
}
