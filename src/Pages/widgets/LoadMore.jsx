import { Box, Button, CircularProgress } from "@mui/material";

const LoadMore = ({ isLoading, hasMore, onClick }) => (
  <Box textAlign="center" py={3}>
    {isLoading && <CircularProgress size={28} aria-label="Loading posts" />}
    {!isLoading && hasMore && <Button onClick={onClick}>Load more</Button>}
  </Box>
);

export default LoadMore;
