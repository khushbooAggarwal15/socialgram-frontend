import { SvgIcon } from "@mui/material";

/** A round speech bubble, drawn as an outline. */
const CommentIcon = (props) => (
  <SvgIcon {...props}>
    <path
      d="M20.7 17.1a9.9 9.9 0 1 0-3.6 3.6l4.4 1-.8-4.6Z"
      fill="none"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeWidth="2"
    />
  </SvgIcon>
);

export default CommentIcon;
