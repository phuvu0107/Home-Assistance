// Optional extras, each off unless a copy of the app turns it on. The core app needs none of them.
// Deploy (.github/workflows/pages.yml) writes this file:
// - energy: the PG&E Energy page. Only for PG&E customers; needs the ENERGY_ON repository variable
//   set to true and the PG&E secrets (see README).
// - email: the summary email row in Settings. Needs the email job's secrets (see README).
export default { energy: false, email: false };
