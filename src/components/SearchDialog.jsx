import { useEffect, useState } from "react";
import {
  Box,
  Dialog,
  DialogTitle,
  InputBase,
  Typography,
} from "@mui/material";
import { searchUsers } from "api";
import UserRow from "./UserRow";

const SEARCH_DELAY_MS = 300;

const SearchDialog = ({ onClose }) => {
  const [text, setText] = useState("");
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState("");
  const query = text.trim();

  useEffect(() => {
    setResults([]);
    setStatus(query ? "Searching..." : "Find people by name");
    if (!query) return undefined;

    let isCurrent = true;
    const timer = setTimeout(async () => {
      try {
        const users = await searchUsers(query);
        if (!isCurrent) return;
        setResults(users);
        setStatus(users.length === 0 ? "No people found" : "");
      } catch (err) {
        if (isCurrent) setStatus(err.message);
      }
    }, SEARCH_DELAY_MS);

    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [query]);

  return (
    <Dialog open fullWidth maxWidth="xs" onClose={onClose}>
      <DialogTitle fontWeight={600}>Search</DialogTitle>
      <Box px={3} pb={3} minHeight={320}>
        <InputBase
          autoFocus
          fullWidth
          placeholder="Search"
          inputProps={{ "aria-label": "Search people" }}
          value={text}
          onChange={(event) => setText(event.target.value)}
          sx={{ bgcolor: "field", borderRadius: 1, px: 2, py: 0.75, mb: 2 }}
        />
        {status && <Typography color="text.secondary">{status}</Typography>}
        <Box display="flex" flexDirection="column" gap={2}>
          {results.map((user) => (
            <UserRow
              key={user._id}
              userId={user._id}
              name={`${user.firstName} ${user.lastName}`}
              subtitle={user.occupation}
              picturePath={user.picturePath}
              size={44}
              onClick={onClose}
            />
          ))}
        </Box>
      </Box>
    </Dialog>
  );
};

export default SearchDialog;
