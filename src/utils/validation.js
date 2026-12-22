import * as yup from "yup";

export const requiredText = (label, max) =>
  yup
    .string()
    .trim()
    .required(`${label} is required`)
    .max(max, `Use at most ${max} characters`);

export const nameSchema = yup.object({
  firstName: requiredText("First name", 50),
  lastName: requiredText("Last name", 50),
});
