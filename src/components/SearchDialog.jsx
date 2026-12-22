import { useEffect, useState } from "react";
import { Close } from "@mui/icons-material";
import {
  Box,
  Button,
  Drawer,
  IconButton,
  InputBase,
  Typography,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { searchUsers } from "api";
import {
  addRecentSearch,
  clearRecentSearches,
  removeRecentSearch,
} from "state";
import UserRow from "./UserRow";

const SEARCH_DELAY_MS = 300;

/** A panel that slides out next to the side bar, or over the page on phones. */
const SearchDialog = ({ onClose, offset }) => {
  const [text, setText] = useState("");
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState("");
  const dispatch = useDispatch();
  const recent = useSelector((state) => state.recentSearches);
  const query = text.trim();
  const people = query ? results : recent;

  useEffect(() => {
    setResults([]);
    setStatus(query ? "Searching..." : "");
    if (!query) return undefined;

    let isCurrent = true;
    const timer = setTimeout(async () => {
      try {
        const users = await searchUsers(query);
        if (!isCurrent) return;
        setResults(users);
        setStatus(users.length === 0 ? "No results found." : "");
      } catch (err) {
        if (isCurrent) setStatus(err.message);
      }
    }, SEARCH_DELAY_MS);

    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [query]);

  const handleOpen = (person) => {
    dispatch(addRecentSearch({ person }));
    onClose();
  };

  return (
    <Drawer
      open
      anchor="left"
      onClose={onClose}
      BackdropProps={{ invisible: true }}
      PaperProps={{
        "aria-label": "Search",
        sx: {
          left: offset,
          width: { xs: "100%", md: 400 },
          borderRadius: { md: "0 20px 20px 0" },
        },
      }}
    >
      <Box display="flex" alignItems="center" px={3} pt={3} pb={2}>
        <Typography component="h2" fontSize={24} fontWeight={600} flexGrow={1}>
          Search
        </Typography>
        <IconButton aria-label="Close search" edge="end" onClick={onClose}>
          <Close />
        </IconButton>
      </Box>
      <Box px={3} pb={2} borderBottom={1} borderColor="divider">
        <InputBase
          autoFocus
          fullWidth
          placeholder="Search"
          inputProps={{ "aria-label": "Search people" }}
          value={text}
          onChange={(event) => setText(event.target.value)}
          endAdornment={
            text && (
              <IconButton
                aria-label="Clear search"
                size="small"
                onClick={() => setText("")}
              >
                <Close fontSize="small" />
              </IconButton>
            )
          }
          sx={{ bgcolor: "action.hover", borderRadius: 1, px: 2, py: 0.75 }}
        />
      </Box>

      <Box px={3} py={2} overflow="auto">
        {!query && (
          <Box display="flex" alignItems="center" mb={1} minHeight={32}>
            <Typography fontSize={16} fontWeight={600} flexGrow={1}>
              Recent
            </Typography>
            {recent.length > 0 && (
              <Button size="small" onClick={() => dispatch(clearRecentSearches())}>
                Clear all
              </Button>
            )}
          </Box>
        )}
        {!query && recent.length === 0 && (
          <Typography color="text.secondary" textAlign="center" py={6}>
            No recent searches.
          </Typography>
        )}
        {query && status && (
          <Typography color="text.secondary" textAlign="center" py={6}>
            {status}
          </Typography>
        )}
        <Box display="flex" flexDirection="column" gap={2}>
          {people.map((person) => (
            <Box key={person._id} display="flex" alignItems="center" gap={1}>
              <UserRow
                userId={person._id}
                name={`${person.firstName} ${person.lastName}`}
                subtitle={person.occupation}
                picturePath={person.picturePath}
                size={44}
                onClick={() => handleOpen(person)}
              />
              {!query && (
                <IconButton
                  aria-label={`Remove ${person.firstName} ${person.lastName}`}
                  size="small"
                  onClick={() =>
                    dispatch(removeRecentSearch({ personId: person._id }))
                  }
                >
                  <Close fontSize="small" />
                </IconButton>
              )}
            </Box>
          ))}
        </Box>
      </Box>
    </Drawer>
  );
};

export default SearchDialog;
