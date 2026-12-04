// Waitlist → Google Form wiring.
// See README.md ("Connect the waitlist") for how to find these two values.
//
// 1. GOOGLE_FORM_ACTION: your form's public URL with "viewform" replaced by "formResponse".
//    e.g. https://docs.google.com/forms/d/e/1FAIpQLSc.../formResponse
// 2. EMAIL_ENTRY_ID: the field name of the email question, e.g. "entry.123456789".
window.CERES_CONFIG = {
  GOOGLE_FORM_ACTION: "https://docs.google.com/forms/d/e/1FAIpQLScN7ups51Z1rn_z0d1yb5JPF6qR4zPcxYS2eJ7WWmV2TPU8hQ/formResponse",
  EMAIL_ENTRY_ID: "entry.1403136667",
};
