import { PersonAddOutlined } from "@mui/icons-material";
import { Box, Typography } from "@mui/material";
import { useSelector } from "react-redux";
import FriendButton from "components/FriendButton";
import UserRow from "components/UserRow";
import SuggestionsWidget from "Pages/widgets/SuggestionsWidget";

/** Friend requests to answer, and people to ask. */
const RequestsPage = () => {
  const requests = useSelector((state) => state.receivedRequests);

  return (
    <Box maxWidth={520} mx="auto" px={2} py={{ xs: 3, md: 0 }}>
      <Typography component="h1" fontSize={22} fontWeight={700} mb={3}>
        Friend requests
      </Typography>
      {requests.length === 0 && (
        <Box textAlign="center" py={4}>
          <PersonAddOutlined sx={{ fontSize: 48 }} />
          <Typography color="text.secondary" mt={1}>
            When someone asks to be your friend, you will see it here.
          </Typography>
        </Box>
      )}
      <Box display="flex" flexDirection="column" gap={2} mb={5}>
        {requests.map((user) => (
          <Box key={user._id} display="flex" alignItems="center" gap={1}>
            <UserRow user={user} subtitle="Wants to be your friend" size={44} />
            <FriendButton
              friendId={user._id}
              name={`${user.firstName} ${user.lastName}`}
            />
          </Box>
        ))}
      </Box>
      <SuggestionsWidget />
    </Box>
  );
};

export default RequestsPage;
