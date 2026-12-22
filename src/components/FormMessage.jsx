import { Typography } from "@mui/material";

/** A short centred line under a form; red unless "isError" is false. */
const FormMessage = ({ isError = true, children }) => (
  <Typography
    role={isError ? "alert" : "status"}
    color={isError ? "error" : "text.secondary"}
    textAlign="center"
    py={0.5}
  >
    {children}
  </Typography>
);

export default FormMessage;
